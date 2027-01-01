// One stretch of a run, walked to its end. Where it is stands in storage before anything is asked of anybody, and it
// goes on by an alarm, so whatever stops this program, the platform wakes another that goes on from there. The
// conversation with the AI is kept only while the stretch lasts, and a leave never.

import type { JsonValue } from "@civicsmith/found-ai-gate";
import type {
  Adapter,
  AiAsked,
  Answered,
  Asking,
  CallTold,
  CallToldNow,
  Desk,
  Halt,
  Held,
  Leave,
  Outgoing,
  StepOrder,
  Turn,
} from "../../contract.ts";
import { CALL_MINUTES } from "../bounds.ts";
import { isHalt } from "../checks.ts";
import { DeskSilent } from "../desk.ts";
import { SAID } from "../instructions.ts";
import { fits, jsonIn } from "../json-in.ts";
import { inPieces, piecesOf, type Storage, textAt, type Writing, write } from "./kept.ts";
import { ASKED_AFTER, chargeOwed, OWED, type Owed, owedAs } from "./owed.ts";
import { type Busy, LEAVE_MS, type Sender, type Sent, settingsOf } from "./send.ts";
import { isAnswered, openingId, replyTo, statementAsked, toldLost, toldOf } from "./told.ts";

/** What is to be done next in a step: ask its AI; use the tools it called, in the answer to that call; or give the step
 *  in. */
type Then = { readonly do: "ask" } | { readonly do: "use"; readonly by: string } | { readonly do: "give" };

/** Where a step is. `call` is one that leave is asked for; from `given` on it was given, and from `opening` on its AI may
 *  have had it. */
type Talk = {
  readonly turns: number;
  readonly then: Then;
  readonly call: {
    readonly id: string;
    readonly at: string;
    readonly connecting: number;
    readonly stage: "asked" | "given" | "opening" | "sent";
  } | null;
  /** Brief failures since the AI last answered. */
  readonly tries: number;
  /** Times running that it stopped for tools of its provider's own. */
  readonly pauses: number;
  /** It was asked once more for an answer in its form. */
  readonly isAgain: boolean;
};

type Given = { readonly step: string; readonly answer: JsonValue | null; readonly cut: boolean };

export type StretchDeps = {
  readonly storage: Storage;
  readonly desk: Desk;
  readonly sender: Pick<Sender, "send" | "chargedBy">;
  readonly adapters: readonly Adapter[];
  readonly now: () => number;
  /** A name drawn at random. */
  readonly draw: () => string;
  /** Keeps work going that nobody waits for any more. */
  readonly later: (work: Promise<unknown>) => void;
};

const HELD = "held";
const BEGUN = "begun";
const WAKE = "wake";
const SILENT = "silent";
const TALK = "talk";
const ORDER = "order";
const GIVEN = "given";
const CALLS = "calls";
const TELLING = "telling";
const turnAt = (n: number): string => `turn:${n}`;
const CONVERSATION = "conversation";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
/** While a stretch works, the platform is to wake this object again so soon after, should it have been stopped. */
const BEAT_MS = MINUTE;
/** How long one waking goes on, whatever it did, before it has itself woken anew, with time and processor of its own. The
 *  platform ends an alarm's run after 15 minutes, and what is begun just before this may last ten. */
const SLICE_MS = 4 * MINUTE;
/** Longer than any bearer lasts, after which nobody would answer. */
const LONGEST_MS = 65 * MINUTE;
/** How long a run's name for its conversation is kept after its last stretch, for the next to go on under. */
const NAME_MS = 24 * 60 * MINUTE;
const TRIES_MOST = 3;
const WAITS = [5 * SECOND, 20 * SECOND, MINUTE] as const;
/** The longest wait a provider may ask for that is taken for a brief failure. */
const BRIEF_MS = MINUTE;
const BUSY_MS = 15 * SECOND;
/** Longer than a call takes, after which one that nobody told of is told of as lost. */
const LOST_MS = (CALL_MINUTES + 2) * MINUTE;
const PAUSES_MOST = 5;
const TELLINGS_MOST = 20;

const utf8 = new TextEncoder();
const lengthOf = (outgoing: Outgoing): number =>
  outgoing.by === "request"
    ? utf8.encode(outgoing.body).length
    : utf8.encode(outgoing.ask.instructions).length + utf8.encode(outgoing.ask.prompt).length;

const FRESH = { call: null, tries: 0, pauses: 0, isAgain: false } as const;
const LATER: Then = { do: "ask" };

const wordsFor = (value: JsonValue): string => (typeof value === "string" ? value : JSON.stringify(value));

/** The first turn of a step. What is asked and what was found stand in it as what is said to the AI, and never among
 *  what it is told. Where plain words are asked for, what is asked is a message made whole by who asks it, and goes out
 *  with no word of ours. */
const firstTurn = ({ asked, soFar, answer }: StepOrder): Turn => ({
  from: "us",
  messages: [
    { kind: "words", text: answer === null ? wordsFor(asked) : `${SAID.asked}\n${wordsFor(asked)}` },
    ...(soFar.length === 0
      ? []
      : [{ kind: "words" as const, text: `${SAID.soFar}\n${soFar.map(wordsFor).join("\n")}` }]),
  ],
});

/** The stretch was ended, or another began, while something was waited for. */
class Over extends Error {}

export class Stretch {
  readonly #deps: StretchDeps;
  /** Changes with each stretch begun or ended here, so that work of an earlier one is known for that. */
  #turn = 0;
  /** The writing that ends a stretch. Nothing of the object's is read for work before it is done, or a stretch being
   *  ended would be taken up once more. */
  #closing: Promise<void> = Promise.resolve();
  #ending: { readonly over: Promise<"over">; readonly end: () => void } = Stretch.#untilEnded();

  constructor(deps: StretchDeps) {
    this.#deps = deps;
  }

  static #untilEnded() {
    let end = (): void => undefined;
    const over = new Promise<"over">((resolve) => {
      end = () => resolve("over");
    });
    return { over, end };
  }

  /** Begins a stretch, ending the one under way. The same one asked for again goes on as it was. */
  async takeUp(held: Held): Promise<void> {
    const { storage, now, draw } = this.#deps;
    const before = await storage.get<Held>(HELD);
    // The program that wrote it may have been stopped just before it set the alarm.
    if (before?.segment === held.segment && before.run === held.run) return this.schedule();
    await this.#close(async () => {
      const name = await storage.get<{ readonly name: string }>(CONVERSATION);
      return {
        [HELD]: held,
        [BEGUN]: now(),
        [WAKE]: now(),
        [CONVERSATION]: { name: name?.name ?? draw(), until: now() + LONGEST_MS + NAME_MS },
      };
    });
    await this.schedule();
  }

  /** Ends the stretch under way. */
  async drop(): Promise<void> {
    await this.#close(async () => ({}));
    await this.schedule();
  }

  /** Ends what is under way, and writes what is to stand in its place. */
  #close(next: () => Promise<{ readonly [key: string]: unknown }>): Promise<void> {
    this.#over();
    const before = this.#closing;
    const closing = (async () => {
      await before;
      const begun = await next();
      const { put, drop = [] } = await this.#ended();
      await this.#write({ drop, put: { ...put, ...begun } });
    })();
    this.#closing = closing.catch(() => undefined);
    return closing;
  }

  #over(): void {
    this.#turn += 1;
    this.#ending.end();
    this.#ending = Stretch.#untilEnded();
  }

  #write(writing: Writing): Promise<void> {
    return write(this.#deps.storage, writing);
  }

  /** What ending the stretch writes: nothing of it is left but what its calls took. One under way is told of once it
   *  comes to its end, and as lost where it never does. */
  async #ended(): Promise<Writing> {
    const { storage, now } = this.#deps;
    const keys = [HELD, BEGUN, WAKE, SILENT, TALK];
    const talk = await storage.get<Talk>(TALK);
    const texts = [ORDER, GIVEN, CALLS, TELLING, ...Array.from({ length: talk?.turns ?? 0 }, (_, n) => turnAt(n))];
    for (const key of texts) keys.push(...piecesOf(key, await storage.get<number>(key)));
    const put: Record<string, unknown> = {};
    const telling = await this.#telling();
    if (telling !== null) Object.assign(put, owedAs(telling, now()));
    // One never sent has no end to wait for. A leave that is asked for may still be given, so that is told of later too.
    const due = talk?.call?.stage === "given" ? now() : now() + LOST_MS;
    const lost = this.#lost(talk?.call ?? null).map((told) => owedAs(told, due));
    // It may have come to its end since, and then what is known of it stands.
    const ended = await storage.get(lost.flatMap((one) => Object.keys(one)));
    for (const one of lost) for (const [key, owed] of Object.entries(one)) if (!ended.has(key)) put[key] = owed;
    return { drop: keys, put };
  }

  /** The calls of whose end nothing is known, and those that were given leave, or may have been, and never sent. */
  #lost(call: Talk["call"]): readonly CallTold[] {
    if (call === null) return [];
    const made = { call: call.id, connecting: call.connecting, at: call.at };
    if (call.stage === "asked" || call.stage === "given") return [toldLost(made, false)];
    return call.stage === "sent"
      ? [toldLost(made, true)]
      : [toldLost({ ...made, call: openingId(call.id) }, true), toldLost(made, false)];
  }

  async #telling(): Promise<CallToldNow | null> {
    const text = await textAt(this.#deps.storage, TELLING);
    return text === null ? null : (JSON.parse(text) as CallToldNow);
  }

  /** What the object does when it is woken. */
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  async wake(): Promise<void> {
    const { storage, now } = this.#deps;
    const began = now();
    const isLate = () => now() - began >= SLICE_MS;
    await this.#tellOwed(isLate);
    await this.#closing;
    const wake = await storage.get<number>(WAKE);
    if (wake !== undefined && wake <= now()) await this.#work(isLate);
    const name = await storage.get<{ readonly until: number }>(CONVERSATION);
    if (name !== undefined && name.until <= now()) await storage.delete(CONVERSATION);
    await this.schedule();
  }

  /** Sets the alarm for the first thing there is to do, at `also` where that is sooner. */
  async schedule(also: number | null = null): Promise<void> {
    const { storage } = this.#deps;
    await this.#closing;
    const [wake, name, owed] = await Promise.all([
      storage.get<number>(WAKE),
      storage.get<{ readonly until: number }>(CONVERSATION),
      storage.list<Owed>({ prefix: OWED }),
    ]);
    const times = [also, wake, name?.until, ...[...owed.values()].map(({ due }) => due)].filter(
      (one) => one !== undefined && one !== null,
    );
    await (times.length === 0 ? storage.deleteAlarm() : storage.setAlarm(Math.min(...times)));
  }

  /** Tells of the calls that are due. One that nobody hears of is tried again, ever more rarely, and then given up: the
   *  main program counts it as made by itself. What a waking has no time left for is due in the next. */
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  async #tellOwed(isLate: () => boolean): Promise<void> {
    const { storage, desk, sender, now } = this.#deps;
    for (const [key, owed] of await storage.list<Owed>({ prefix: OWED })) {
      if (isLate()) return;
      if (owed.due > now()) continue;
      const { log, tries } = owed;
      let { told } = owed;
      if (log !== null) {
        const charged = await sender.chargedBy(log);
        const wait = ASKED_AFTER[tries + 1];
        if (charged === null && wait !== undefined) {
          await storage.put(key, { ...owed, tries: tries + 1, due: now() + wait });
          continue;
        }
        // It was told already of all that is known.
        if (charged === null) {
          await storage.delete(key);
          continue;
        }
        told = { ...told, charged };
      }
      try {
        await desk.toldLater(told);
        await storage.delete(key);
      } catch {
        if (tries >= TELLINGS_MOST) await storage.delete(key);
        else {
          const wait = Math.min(60 * MINUTE, 10 * SECOND * 2 ** tries);
          await storage.put(key, { told, log: null, tries: tries + 1, due: now() + wait } satisfies Owed);
        }
      }
    }
  }

  async #work(isLate: () => boolean): Promise<void> {
    await this.#closing;
    const mine = this.#turn;
    const { over } = this.#ending;
    const { storage, now } = this.#deps;
    const [held, began] = [await storage.get<Held>(HELD), await storage.get<number>(BEGUN)];
    if (held === undefined || began === undefined) return;
    const walk = new Walk(this.#deps, held, isLate, {
      write: async (writing) => {
        if (this.#turn !== mine) throw new Over();
        await this.#write(writing);
      },
      wait: async (work, orphaned) => {
        // Its failure is seen below, and must not pass for one that nobody saw while the alarm is set.
        work.catch(() => undefined);
        // Set while the work is waited for, so that where this program is stopped another goes on soon after.
        await storage.setAlarm(now() + BEAT_MS);
        const came = await Promise.race([work, over]);
        if (came !== "over" && this.#turn === mine) return came as Awaited<typeof work>;
        if (orphaned !== undefined) this.#deps.later(work.then(orphaned).catch(() => undefined));
        throw new Over();
      },
      owe: async (owed) => {
        await this.#write({ put: owed });
        await this.schedule();
      },
      lost: (call) => this.#lost(call),
      telling: () => this.#telling(),
    });
    try {
      for (;;) {
        if (now() - began > LONGEST_MS) return await this.drop();
        const came = await walk.on();
        if (came === "halted") return await this.drop();
        const wake = came === "on" ? now() : came;
        if (came === "on" && !isLate()) continue;
        if (this.#turn === mine) await this.#write({ put: { [WAKE]: wake }, drop: [SILENT] });
        return;
      }
    } catch (failure) {
      if (failure instanceof Over || this.#turn !== mine) return;
      // The desk is silent, or something here is at fault: gone on with after a while, until the bearer has ended.
      const times = ((await storage.get<number>(SILENT)) ?? 0) + 1;
      const wait = Math.min(MINUTE, (failure instanceof DeskSilent ? 2 : 10) * SECOND * 2 ** (times - 1));
      if (this.#turn === mine) await this.#write({ put: { [SILENT]: times, [WAKE]: now() + wait } });
    }
  }
}

type Hold = {
  readonly write: (writing: Writing) => Promise<void>;
  /** Waits for work done elsewhere, unless the stretch is over before it is; what it then comes to goes to `orphaned`. */
  readonly wait: <T>(work: Promise<T>, orphaned?: (came: T) => Promise<void>) => Promise<T>;
  /** Has calls told of by their ids, whether or not the stretch still goes on. */
  readonly owe: (owed: { readonly [key: string]: Owed }) => Promise<void>;
  readonly lost: (call: Talk["call"]) => readonly CallTold[];
  readonly telling: () => Promise<CallToldNow | null>;
};
/** What going on came to: more may be done now, or from an instant on; or the main program halted it. */
type Went = "on" | "halted" | number;

/** The steps of a stretch, one thing done at a time. */
class Walk {
  readonly #deps: StretchDeps;
  readonly #held: Held;
  readonly #hold: Hold;
  /** What storage holds, read once in a waking. */
  #order: StepOrder | null = null;
  #talk: Talk | null = null;
  readonly #turns: Turn[] = [];
  #isLoaded = false;
  /** Whether this waking has gone on so long that no call is begun in it: with one of ten minutes it could outlast the 15
   *  that the platform gives one alarm, and a call cut off there would be made, and paid for, once more. */
  readonly #isLate: () => boolean;

  constructor(deps: StretchDeps, held: Held, isLate: () => boolean, hold: Hold) {
    this.#deps = deps;
    this.#isLate = isLate;
    this.#held = held;
    this.#hold = hold;
  }

  async #load(): Promise<void> {
    if (this.#isLoaded) return;
    const { storage } = this.#deps;
    const order = await textAt(storage, ORDER);
    this.#order = order === null ? null : (JSON.parse(order) as StepOrder);
    this.#talk = (await storage.get<Talk>(TALK)) ?? null;
    for (let n = 0; n < (this.#talk?.turns ?? 0); n++)
      this.#turns.push(JSON.parse((await textAt(storage, turnAt(n))) ?? "null") as Turn);
    this.#isLoaded = true;
  }

  /** Writes where the step now is, with the turns added to its conversation. */
  async #put(talk: Omit<Talk, "turns">, added: readonly Turn[] = [], more: Writing = {}): Promise<void> {
    const from = this.#turns.length;
    const next: Talk = { ...talk, turns: from + added.length };
    const turns = added.map((turn, n) => inPieces(turnAt(from + n), JSON.stringify(turn)));
    await this.#hold.write({ ...more, put: Object.assign({ ...more.put, [TALK]: next }, ...turns) });
    this.#talk = next;
    this.#turns.push(...added);
  }

  async on(): Promise<Went> {
    await this.#load();
    const { desk } = this.#deps;
    if (this.#order === null || this.#talk === null) return this.#next();
    const order = this.#order;
    const telling = await this.#hold.telling();
    if (telling !== null) {
      const heard = await this.#hold.wait(desk.told(this.#held, order.step, telling));
      if (isHalt(heard)) {
        await this.#dropText(TELLING);
        return "halted";
      }
      await this.#dropText(TELLING);
    }
    const { then, call } = this.#talk;
    if (call !== null && call.stage !== "asked" && call.stage !== "given") return this.#cutOff();
    if (then.do === "ask") return this.#ask(order);
    return then.do === "use" ? this.#use(order, then.by) : this.#next();
  }

  async #dropText(key: string): Promise<void> {
    await this.#hold.write({ drop: piecesOf(key, await this.#deps.storage.get<number>(key)) });
  }

  /** Gives in the step just done, where there is one, and takes the next. */
  async #next(): Promise<Went> {
    const { storage, desk } = this.#deps;
    const given = await textAt(storage, GIVEN);
    const did = given === null ? null : (JSON.parse(given) as Given);
    const order = await this.#hold.wait(desk.next(this.#held, did));
    if (isHalt(order)) return "halted";
    const drop: string[] = [];
    const before = [GIVEN, ORDER, ...this.#turns.map((_, n) => turnAt(n))];
    for (const key of before) drop.push(...piecesOf(key, await storage.get<number>(key)));
    this.#turns.length = 0;
    await this.#put({ ...FRESH, then: LATER }, [firstTurn(order)], {
      drop,
      put: inPieces(ORDER, JSON.stringify(order)),
    });
    this.#order = order;
    return "on";
  }

  /** A call was under way when this program was stopped. It is told of before another is made, and counts as one that
   *  failed. */
  async #cutOff(): Promise<Went> {
    const talk = this.#talk as Talk;
    for (const lost of this.#hold.lost(talk.call)) await this.#hold.wait(this.#deps.desk.toldLater(lost));
    return this.#failed(talk);
  }

  /** Goes on after a brief failure, or gives the step in with no answer after too many. */
  async #failed(talk: Talk, until: number | null = null, more: Writing = {}): Promise<Went> {
    const tries = talk.tries + 1;
    if (tries > TRIES_MOST) return this.#give(null, false, [], more);
    await this.#put({ ...talk, call: null, tries, then: LATER }, [], more);
    return Math.max(until ?? 0, this.#deps.now() + (WAITS[tries - 1] ?? BRIEF_MS));
  }

  async #give(answer: JsonValue | null, cut: boolean, added: readonly Turn[], more: Writing = {}): Promise<Went> {
    const given: Given = { step: (this.#order as StepOrder).step, answer, cut };
    await this.#put({ ...FRESH, then: { do: "give" } }, added, {
      ...more,
      put: { ...more.put, ...inPieces(GIVEN, JSON.stringify(given)) },
    });
    return "on";
  }

  /** Uses the tools the AI called, each at the desk. The ids are ours, since an AI may give two calls one id, and are
   *  the same each time it is asked, so what was used before this program was stopped is not used twice. */
  async #use({ step, tools }: StepOrder, by: string): Promise<Went> {
    const { storage, desk } = this.#deps;
    const calls = JSON.parse((await textAt(storage, CALLS)) ?? "[]") as Answered["calls"];
    const messages = [];
    for (const [n, { id, tool, takes }] of calls.entries()) {
      // Refused here, and not left to the desk: an AI may name any tool it has read of.
      // canon:247219 — A rule the assistant is told is an instruction; a rule the system refuses is a fence
      if (!tools.some(({ name }) => name === tool)) {
        messages.push({ kind: "result" as const, call: id, text: SAID.notOffered });
        continue;
      }
      const used = await this.#hold.wait(desk.use(this.#held, step, { id: `${by}:${n}`, tool, takes }));
      if (isHalt(used)) return "halted";
      messages.push({ kind: "result" as const, call: id, text: used.said });
    }
    await this.#put({ ...(this.#talk as Talk), then: LATER }, [{ from: "us", messages }], {
      drop: piecesOf(CALLS, await storage.get<number>(CALLS)),
    });
    return "on";
  }

  #asking({ ai, told, tools, answer }: StepOrder, leave: Pick<Leave, "mostWritten" | "mostSearches">): Asking {
    const { model, endUser } = ai;
    const { mostWritten, mostSearches } = leave;
    const turns = [...this.#turns];
    return { model, settings: settingsOf(ai), told, tools, answer, turns, endUser, mostWritten, mostSearches };
  }

  /** Makes one call of a step, by a leave asked for it, with the statement before it where there is one to make. */
  async #ask(order: StepOrder): Promise<Went> {
    const { desk, adapters, draw, now, storage, sender } = this.#deps;
    const talk = this.#talk as Talk;
    const adapter = adapters.find(({ name }) => name === order.ai.adapter.name);
    if (adapter === undefined || !adapter.settings(settingsOf(order.ai))) return this.#give(null, false, []);
    // An id once asked leave for goes on being this call's until it is sent.
    const id = talk.call?.id ?? draw();
    // Until the leave says which connecting it presents, the first stands for it: every account has had that one.
    if (talk.call === null)
      await this.#put({ ...talk, call: { id, at: new Date(now()).toISOString(), connecting: 1, stage: "asked" } });
    const sends = lengthOf(adapter.write(this.#asking(order, { mostWritten: 1, mostSearches: 0 })));
    const conversation = (await storage.get<{ readonly name: string }>(CONVERSATION))?.name ?? id;
    // Reckoned from before the leave is given, however long that takes to be heard.
    const until = now() + LEAVE_MS;
    const leave: Leave | Halt = await this.#hold.wait(
      desk.leave(this.#held, { id, step: order.step, sends }),
      async (late) => {
        if (isHalt(late)) return;
        const never = { call: id, connecting: late.connecting, at: new Date(now()).toISOString() };
        await this.#hold.owe(owedAs(toldLost(never, false), now()));
      },
    );
    if (isHalt(leave)) {
      // Heard now that it has no leave, a call first asked for here is nothing to tell of.
      if (talk.call === null) await this.#put(talk);
      return "halted";
    }
    const { connecting, opening, presents } = leave;
    const at = new Date(now()).toISOString();
    const main = { call: id, connecting, at };
    const send = (call: string, ai: AiAsked, outgoing: Outgoing, turns: readonly Turn[]) =>
      sender.send({ call, ai, adapter, presents, outgoing, turns, conversation, until });

    // The next waking asks leave for it anew.
    const putOff = async (): Promise<Went> => {
      await this.#put({ ...talk, call: { id, at, connecting, stage: "given" } });
      return now();
    };
    if (this.#isLate()) return putOff();

    if (opening !== null) {
      const first = { ...main, call: openingId(id) };
      await this.#put({ ...talk, call: { id, at, connecting, stage: "opening" } });
      const { model, settings, endUser, mostWritten } = this.#asking(order, leave);
      const asked = { model, settings, endUser, mostWritten, mostSearches: 0, ...statementAsked(opening) };
      const tell = (sent: Sent) => toldOf(first, sent, replyTo(opening, sent));
      const never = toldLost(main, false);
      const sent = await this.#sent(send(first.call, order.ai, adapter.write(asked), asked.turns), tell, [never]);
      if (sent === "busy") return this.#busy(talk, main);
      const told = tell(sent);
      const put = this.#telling(told, sent);
      if (!isAnswered(sent.got)) return this.#came(talk, sent, { put: { ...put, ...owedAs(never, now()) } }, id);
      // Told of before the work's own call is made, so that a halt then still finds it unsent.
      await this.#put({ ...talk, call: { id, at, connecting, stage: "given" } }, [], { put });
      const heard = await this.#hold.wait(desk.told(this.#held, order.step, told));
      await this.#dropText(TELLING);
      if (isHalt(heard)) return "halted";
      if (this.#isLate()) return putOff();
    }

    await this.#put({ ...talk, call: { id, at, connecting, stage: "sent" } });
    const asking = this.#asking(order, leave);
    const sending = send(id, order.ai, adapter.write(asking), asking.turns);
    const sent = await this.#sent(sending, (came) => toldOf(main, came), []);
    if (sent === "busy") return this.#busy(talk, main);
    return this.#came(talk, sent, { put: this.#telling(toldOf(main, sent), sent) }, id);
  }

  /** What storage holds of a call that came to its end: the telling of it, and that the gateway is to be asked who paid.
   *  Both are of one writing, with where the step then is. */
  #telling(told: CallToldNow, sent: Sent): { readonly [key: string]: unknown } {
    return { ...inPieces(TELLING, JSON.stringify(told)), ...chargeOwed(told, sent, this.#deps.now()) };
  }

  /** Waits for a call. Where the stretch is over before it ends, it is told of by its id once it does, and its answer
   *  dropped; `more` are calls of the same leave that were never sent. */
  // canon:r5nsz0 — A run is driven and closed only by its principal
  #sent(
    sending: Promise<Sent | Busy>,
    tell: (sent: Sent) => CallToldNow,
    more: readonly CallTold[],
  ): Promise<Sent | Busy> {
    const { now } = this.#deps;
    return this.#hold.wait(sending, async (came) => {
      const sent: Sent = came === "busy" ? { got: null, reached: false, charged: "account", log: null } : came;
      const told = tell(sent);
      const owed = [told, ...more].map((one) => owedAs(one, now()));
      await this.#hold.owe(Object.assign({}, ...owed, chargeOwed(told, sent, now())));
    });
  }

  /** The sign-in answers another call. Nothing was sent, so the same call waits, and asks leave anew. */
  async #busy(
    talk: Talk,
    { call: id, connecting, at }: { call: string; connecting: number; at: string },
  ): Promise<Went> {
    await this.#put({ ...talk, call: { id, at, connecting, stage: "given" } });
    return this.#deps.now() + BUSY_MS;
  }

  /** What a call came to, for the step. It is written with the telling of it, which goes out before anything else. */
  async #came(talk: Talk, { got }: Sent, more: Writing, id: string): Promise<Went> {
    const { now } = this.#deps;
    if (!isAnswered(got)) {
      if (got === null || got.what === "down") return this.#failed(talk, null, more);
      const until = got.what === "limit" && got.until !== null ? Date.parse(got.until) : null;
      return until !== null && until - now() <= BRIEF_MS
        ? this.#failed(talk, until, more)
        : this.#give(null, false, [], more);
    }
    const kept: readonly Turn[] = got.kept.length === 0 ? [] : [{ from: "ai", kept: got.kept }];
    const { stopped, calls, text } = got;
    if (stopped === "refused") return this.#give(null, false, [], more);
    if (stopped === "calls" && calls.length > 0) {
      await this.#put({ ...FRESH, isAgain: talk.isAgain, then: { do: "use", by: id } }, kept, {
        ...more,
        put: { ...more.put, ...inPieces(CALLS, JSON.stringify(calls)) },
      });
      return "on";
    }
    if (stopped === "calls") {
      if (talk.pauses >= PAUSES_MOST) return this.#give(null, false, [], more);
      await this.#put({ ...FRESH, isAgain: talk.isAgain, pauses: talk.pauses + 1, then: LATER }, kept, more);
      return "on";
    }
    const { answer: form } = this.#order as StepOrder;
    // Plain words are read by who asked for them, an empty answer too: asked again here, a paid call would go unheard of.
    const value = form === null ? text : jsonIn(text);
    const isRead = value !== undefined && (form === null || fits(form, value));
    const isCut = stopped === "length" || (stopped === "length_unknown" && (form === null || !isRead));
    if (isRead) return this.#give(value, isCut, [], more);
    if (stopped === "length" || talk.isAgain) return this.#give(null, isCut, [], more);
    const again: Turn = { from: "us", messages: [{ kind: "words", text: SAID.putRight }] };
    await this.#put({ ...FRESH, isAgain: true, then: LATER }, [...kept, again], more);
    return "on";
  }
}
