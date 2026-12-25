// One question asked of an AI outside any run, once however often it is asked for under one id. What it came to is kept
// for ten minutes and then dropped; the leave it goes out by, and what is asked, are never written.

import type { Adapter, CallTold, OneAnswered, OneAsk } from "../../contract.ts";
import { inPieces, piecesOf, type Storage, textAt, write } from "./kept.ts";
import { chargeOwed, type Owed, owedAs } from "./owed.ts";
import { LEAVE_MS, type Sender, type Sent, settingsOf } from "./send.ts";
import { isAnswered, openingId, replyTo, statementAsked, toldLost, toldOf, withoutResults } from "./told.ts";

export type OnceDeps = {
  readonly storage: Storage;
  readonly sender: Pick<Sender, "send">;
  readonly adapters: readonly Adapter[];
  readonly now: () => number;
  readonly draw: () => string;
  readonly pause: (ms: number) => Promise<void>;
  /** Sets the alarm for the calls still to be told of, and no later than an instant. */
  readonly schedule: (also: number | null) => Promise<void>;
};

const BEGUN = "once:begun";
const CAME = "once:came";
const KEEP_MS = 10 * 60_000;
/** Longer than its call and the statement before it can take. */
const LOST_MS = LEAVE_MS + 5 * 60_000;
const BUSY_EACH_MS = 3_000;
const BUSY_MOST_MS = 5 * 60_000;
const TELL_AFTER_MS = 60_000;

type Begun = { readonly made: readonly CallTold[]; readonly until: number };

export class Once {
  readonly #deps: OnceDeps;
  #asking: Promise<OneAnswered> | null = null;

  constructor(deps: OnceDeps) {
    this.#deps = deps;
  }

  /** Asks, or answers as before. */
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  ask(asked: OneAsk): Promise<OneAnswered> {
    this.#asking ??= this.#asked(asked).finally(() => {
      this.#asking = null;
    });
    return this.#asking;
  }

  /** Drops what is kept once its time is over, and answers when that is, or `null` where nothing is kept. */
  async tend(): Promise<number | null> {
    const { storage, now } = this.#deps;
    const begun = await storage.get<Begun>(BEGUN);
    if (begun === undefined) return null;
    if (begun.until > now()) return begun.until;
    // One that was under way when the program was stopped, and that nobody asked for since.
    const isLost = (await storage.get(CAME)) === undefined && this.#asking === null;
    await write(storage, {
      drop: [BEGUN, ...piecesOf(CAME, await storage.get<number>(CAME))],
      put: isLost ? this.#owed(begun.made, now()) : {},
    });
    return null;
  }

  #owed(calls: readonly CallTold[], due: number): Record<string, Owed> {
    return Object.assign({}, ...calls.map((told) => owedAs(told, due)));
  }

  async #asked(asked: OneAsk): Promise<OneAnswered> {
    const { storage, now, schedule } = this.#deps;
    const came = await textAt(storage, CAME);
    const begun = await storage.get<Begun>(BEGUN);
    if (came !== null) {
      // It may have been stopped just before it set this.
      await schedule(begun?.until ?? null);
      return JSON.parse(came) as OneAnswered;
    }
    const { answered, charges } =
      begun === undefined
        ? await this.#one(asked)
        : { answered: { ok: true, calls: begun.made, answer: { what: "down" } } as OneAnswered, charges: {} };
    const until = now() + KEEP_MS;
    await write(storage, {
      put: {
        [BEGUN]: { made: [], until } satisfies Begun,
        ...inPieces(CAME, JSON.stringify(answered)),
        // Told of besides, since whoever asked may never have this answer.
        ...this.#owed(answered.calls, now() + TELL_AFTER_MS),
        ...charges,
      },
    });
    await schedule(until);
    return answered;
  }

  async #one({ call, ai, leave, told, messages, answer }: OneAsk) {
    const { storage, sender, adapters, now, draw, pause, schedule } = this.#deps;
    const { presents, connecting, opening, mostWritten } = leave;
    const over = now() + LEAVE_MS;
    const calls: CallTold[] = [];
    const charges: Record<string, Owed> = {};
    const main = { call, connecting, at: new Date(now()).toISOString() };
    const ended = (answer: OneAnswered["answer"]) => ({
      answered: { ok: true, calls, answer } as OneAnswered,
      charges,
    });
    const adapter = adapters.find(({ name }) => name === ai.adapter.name);
    const settings = settingsOf(ai);
    const isPicture = messages.some(({ kind }) => kind === "picture");
    if (adapter === undefined || !adapter.settings(settings) || (isPicture && !adapter.pictures)) {
      calls.push({ ...toldLost(main, false), trouble: { what: "form_refused" } });
      return ended({ what: "form_refused" });
    }
    const conversation = draw();
    const send = async (
      id: string,
      more: Pick<Parameters<Adapter["write"]>[0], "told" | "tools" | "answer" | "turns">,
    ) => {
      const { turns } = more;
      const outgoing = adapter.write({
        model: ai.model,
        settings,
        endUser: ai.endUser,
        mostWritten,
        mostSearches: 0,
        ...more,
      });
      const since = now();
      for (;;) {
        const sent = await sender.send({ call: id, ai, adapter, presents, outgoing, turns, conversation, until: over });
        if (sent !== "busy") return sent;
        if (now() - since > BUSY_MOST_MS)
          return { got: { what: "down" }, reached: false, charged: "account", log: null } satisfies Sent;
        await pause(BUSY_EACH_MS);
      }
    };
    /** Writes which calls may have been made, before one is. */
    const begin = async (made: readonly CallTold[]) => {
      const until = now() + LOST_MS;
      await write(storage, { put: { [BEGUN]: { made, until } satisfies Begun, ...charges } });
      await schedule(until);
    };
    const keep = (one: CallTold, sent: Sent) => {
      calls.push(one);
      Object.assign(charges, chargeOwed(one, sent, now()));
    };

    // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
    if (opening !== null) {
      const first = { ...main, call: openingId(call) };
      await begin([toldLost(first, true), toldLost(main, false)]);
      const sent = await send(first.call, statementAsked(opening));
      keep(withoutResults(toldOf(first, sent, replyTo(opening, sent))), sent);
      if (!isAnswered(sent.got)) {
        calls.push(toldLost(main, false));
        return ended(sent.got ?? { what: "down" });
      }
    }
    await begin([...calls, toldLost(main, true)]);
    const sent = await send(call, { told, tools: [], answer, turns: [{ from: "us", messages }] });
    keep(withoutResults(toldOf(main, sent)), sent);
    if (!isAnswered(sent.got)) return ended(sent.got ?? { what: "down" });
    const { text, stopped, model } = sent.got;
    return ended({ text, stopped, model });
  }
}
