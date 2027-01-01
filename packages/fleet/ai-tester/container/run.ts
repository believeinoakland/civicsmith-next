// The test itself: a set drawn, every asking of its items made through one adapter, the gate's score of what came back,
// and the results sealed.

import { createHash } from "node:crypto";
import { instructionsFor, THROUGH_OFFERED } from "@civicsmith/fleet-agent";
import {
  AI_PARTS,
  type AiPart,
  drawSet,
  FULL_SET,
  GATE_VERSION,
  type Item,
  type ItemSet,
  type Message,
  measure,
  nextTurn,
  PASS_MARKS,
  partResults,
  type Run,
  type SetAnswers,
  type Through,
} from "@civicsmith/found-ai-gate";
import type { Disclosure, EndedEarly, TestFailed, TestFound, TestResults, Unsealed } from "../contract.ts";
import { adapterOf, TEST_ADAPTERS } from "../src/adapters.ts";
import { addressOf } from "../src/asked.ts";
import type { Given, Said } from "../src/wire.ts";
import { type Called, Caller, type CallerDeps, type Conversation, WRITES_LEAST } from "./caller.ts";
import { Purse } from "./money.ts";
import { seal } from "./seal.ts";
import { askChallenge, SEALED_MAX } from "./service.ts";

export type TestDeps = Pick<CallerDeps, "send" | "now" | "pause" | "limit"> & {
  readonly random: (bytes: number) => Uint8Array;
  /** The build of the image. */
  readonly image: string | null;
  /** Says that the platform is about to stop the container. */
  readonly interrupted: AbortSignal;
  /** Told of a failure of this program's own, which ends the test. */
  readonly broke: (failure: unknown) => void;
  /** Where it is given, only the items it holds for are asked, of the set drawn as ever. For trying: what is left out
   *  counts as unfinished. */
  readonly only?: (item: Item) => boolean;
  /** Where it is given, this set is asked in place of one drawn. For trying alone, on material that no draw makes. */
  readonly drawn?: { readonly set: ItemSet; readonly answers: SetAnswers };
  /** Where it is given, these jobs are asked through the exchange in place of those that a team is offered. For trying: its set
   *  is another, which nothing that scores results from outside draws. */
  readonly through?: Through;
  /** Where it is given, told of each asking as it ends, and what kept it from coming through. For trying. */
  readonly ran?: (run: Run, why: Extract<Called, { readonly ok: false }>["why"] | null) => void;
  /** Where it is given, each asking is made within it, so that a call sent can be laid to its item. For trying: two items may
   *  ask the same in the same words. */
  readonly within?: <T>(item: Item, asking: () => Promise<T>) => Promise<T>;
};

/** How many askings are under way at once. */
const AT_ONCE = 4;
/** Askings in a row that were not reached, each tried for minutes, before the provider is given up. */
const SILENT_MOST = 4;
/** Askings of a part refused for their form, with none of it answered, before the form is not one the provider takes. */
const REFUSED_MOST = 8;
const LONGEST_MS = 24 * 60 * 60_000;
/** The longest results an answer carries, in characters. */
const HOLDS_MOST = 8 * 1024 * 1024;

/** What the provider's AI is told first, wherever a key is used: a team's, and Civicsmith's own. */
// canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
const DISCLOSURE = {
  team: `This is a statement by Civicsmith, software that teams use to look into public bodies. You are asked for nothing, and may answer or not.
The key this call is made with was entered by an administrator, for use by a group of members and not by one person alone. Civicsmith uses it now for one automatic test, which asks you questions about invented records to see what work you can do. Every call of the test carries the key. When the test ends, Civicsmith destroys the key it was given for it. An encrypted copy may stay for up to 30 days in the recovery copies of the team's hosting account, and Civicsmith does not use that copy.`,
  own: `This is a statement by Civicsmith, software that teams use to look into public bodies. You are asked for nothing, and may answer or not.
The key this call is made with belongs to an account of Civicsmith's own. It was entered by those who run Civicsmith, for Civicsmith's use and not for one person alone. Civicsmith uses it now for one automatic test, which asks you questions about invented records to see what work you can do. Every call of the test carries the key. When the test ends, the program that holds the key for it destroys it. An encrypted copy may stay for up to 30 days in the recovery copies of Civicsmith's hosting account, and Civicsmith does not use that copy.`,
} as const;

const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");
const keyOf = (item: Item, time: number): string => `${item.id}\n${time}`;

class Test {
  readonly #given: Given;
  readonly #deps: TestDeps;
  readonly #closing = new AbortController();
  readonly #ending = new AbortController();
  readonly #purse: Purse;
  readonly #caller: Caller;
  readonly #began: number;
  readonly #runs = new Map<string, Run>();
  readonly #leftOut = new Set<AiPart>();
  readonly #done: AiPart[] = [];
  #disclosure: Disclosure | null = null;
  /** The statement that comes before all else was not taken as a request. */
  #isUntaken = false;
  #ended: EndedEarly | null = null;
  #isStopped = false;
  #silent = 0;
  /** An asking was larger than the account may send in a minute, or its answer than it may be sent. */
  #isOverRate = false;

  constructor(given: Given, deps: TestDeps) {
    const { ai, withKey, ceiling, own } = given.asked;
    this.#given = given;
    this.#deps = deps;
    this.#began = deps.now();
    this.#purse = new Purse(ceiling, ai.prices.known ? ai.prices.value : []);
    const { send, now, pause, limit } = deps;
    const adapter = adapterOf(ai.adapter);
    if (adapter === undefined) throw new TypeError("ai-tester: an adapter was taken that there is none of");
    this.#caller = new Caller(ai, adapter, withKey, own?.settings ?? null, this.#purse, {
      send,
      now,
      pause,
      limit,
      closing: this.#closing.signal,
      ending: this.#ending.signal,
    });
    if (deps.interrupted.aborted) this.#end("interrupted");
    deps.interrupted.addEventListener("abort", () => this.#end("interrupted"));
    limit(LONGEST_MS).addEventListener("abort", () => this.#end("out_of_time"));
  }

  /** Ends the test for the first reason there is. A call under way is let finish, but where there is no time for it. At
   *  the ceiling an asking under way goes on while there is room for it; otherwise no other call is sent. */
  #end(why: EndedEarly): void {
    this.#ended ??= why;
    if (why === "interrupted" || why === "out_of_time") this.#break();
    else if (why !== "ceiling") this.#closing.abort();
  }

  /** Ends every call under way, and sends no other. */
  #break(): void {
    this.#closing.abort();
    this.#ending.abort();
  }

  stop(): void {
    this.#isStopped = true;
    this.#break();
  }

  said(): Said {
    const disclosure = this.#disclosure;
    return { state: "running", partsDone: [...this.#done], spent: this.#purse.totals(), disclosure };
  }

  #failed(because: TestFailed): Said {
    return { state: "failed", because, spent: this.#purse.totals(), disclosure: this.#disclosure };
  }

  async run(): Promise<Said> {
    try {
      return await this.#whole();
    } catch (failure) {
      this.#deps.broke(failure);
      return this.#failed("tester_lost");
    }
  }

  async #whole(): Promise<Said> {
    const { asked, service } = this.#given;
    const { own } = asked;
    const { send, pause, limit, random, only = () => true, drawn: brought } = this.#deps;
    const isOwnSet = own !== undefined && own.secret !== null;
    const secret = own?.secret ?? Buffer.from(random(32)).toString("hex");
    const drawn =
      brought === undefined
        ? drawSet(secret, own?.each ?? FULL_SET, sha256, instructionsFor, this.#deps.through ?? THROUGH_OFFERED)
        : { ok: true as const, ...brought };
    if (!drawn.ok) throw new TypeError(`ai-tester: no set was drawn: ${drawn.code}`);
    const { set, answers } = drawn;
    const challenge =
      service === null || isOwnSet
        ? null
        : await askChallenge(service, { send, pause, limit, ending: this.#ending.signal });
    const isTold = !asked.withKey || (await this.#disclose());
    for (const part of AI_PARTS)
      if (isTold && this.#isOpen() && asked.parts.includes(part))
        await this.#ask(
          part,
          set.items.filter((item) => item.part === part && only(item)),
        );

    if (this.#isStopped) return this.#failed("stopped");
    const spent = this.#purse.totals();
    const disclosure = this.#disclosure;
    // In the set's order, so that the same replies always make the same results.
    const runs = set.items.flatMap((item) =>
      Array.from({ length: item.times }, (_, time) => this.#runs.get(keyOf(item, time)) ?? []).flat(),
    );
    if (!runs.some(({ cut }) => cut !== "unreached"))
      return this.#failed(
        this.#ended ??
          (this.#isUntaken || this.#leftOut.size > 0
            ? "form_refused"
            : this.#isOverRate
              ? "account_limit"
              : "provider_unreachable"),
      );
    const measured = measure(set, answers, runs, own?.answersAs ?? []);
    if (!measured.ok) throw new TypeError(`ai-tester: nothing was measured: ${measured.code}`);
    const ended = new Date(this.#deps.now()).toISOString();
    const day = ended.slice(0, 10);
    const parts = partResults(measured.measure, PASS_MARKS, day, null);
    const { ai, team = null } = asked;
    const results: TestResults = {
      format: "civicsmith-ai-test/1",
      challenge,
      gate: GATE_VERSION,
      each: set.each,
      set: set.name,
      secret: isOwnSet ? null : secret,
      ai: {
        name: ai.name,
        host: ai.host,
        at: addressOf(ai.address)?.host ?? "",
        model: ai.model,
        adapter: TEST_ADAPTERS.find(({ name }) => name === ai.adapter) ?? { name: ai.adapter, version: 0 },
      },
      team,
      image: this.#deps.image,
      started: new Date(this.#began).toISOString(),
      ended,
      endedEarly: this.#ended,
      leftOut: [...this.#leftOut],
      answeredAs: [...this.#caller.answeredAs].sort(),
      disclosure,
      spent,
      measure: measured.measure,
      parts,
      runs,
    };
    const found = { parts, measure: measured.measure, day, endedEarly: this.#ended, spent, disclosure };
    return { state: "found", found: { ...found, ...(await this.#sealed(results, isOwnSet)) } };
  }

  async #sealed(results: TestResults, isOwnSet: boolean): Promise<Pick<TestFound, "sealed" | "unsealed" | "holds">> {
    const { sealTo } = this.#given;
    const text = JSON.stringify(results);
    const holds = text.length > HOLDS_MOST ? null : results;
    const not = (unsealed: Unsealed) => ({ sealed: null, unsealed, holds });
    if (isOwnSet) return not("own_set");
    // canon:jg6v82 — Test an AI that isn't listed
    // Nothing is sealed whose contents could not be shown.
    if (holds === null) return not("too_long");
    if (sealTo === null) return not("no_results_key");
    if (results.challenge === null) return not("no_challenge");
    const sealed = await seal(text, sealTo, this.#deps.random);
    return sealed.length > SEALED_MAX ? not("too_long") : { sealed, unsealed: null, holds };
  }

  /** Makes the statement, and answers whether the AI was told. */
  async #disclose(): Promise<boolean> {
    const said = DISCLOSURE[this.#given.asked.own === undefined ? "team" : "own"];
    const talk: Conversation = { told: "", tools: [], history: [] };
    const called = await this.#caller.say(talk, [{ kind: "words", text: said }]);
    if (called.ok && !called.isFiltered) {
      this.#disclosure = { said, replied: called.reply.text.trim() === "" ? null : called.reply.text };
      return true;
    }
    if (called.ok || called.why === "form_refused" || called.why === "too_long") this.#isUntaken = true;
    else if (called.why === "over_rate") this.#isOverRate = true;
    else this.#end(called.why === "unreached" ? "provider_unreachable" : called.why);
    return false;
  }

  #isOpen(): boolean {
    return this.#ended === null && !this.#closing.signal.aborted;
  }

  /** Takes what kept a call from being answered for what it means to the test. */
  #judge(why: Extract<Called, { readonly ok: false }>["why"]): void {
    if (why === "too_long" || why === "form_refused") return;
    // Refused at once, and by a provider that is there: only what asks for less can come through.
    if (why === "over_rate") this.#isOverRate = true;
    else if (why !== "unreached") this.#end(why);
    else if (++this.#silent >= SILENT_MOST) this.#end("provider_unreachable");
  }

  /** Makes every asking of a part's items, and once more those in which the AI was not reached, but for those larger than
   *  the account may send, which would be refused alike, or cut alike and paid for again at the least bound there is. A part is left out where
   *  the provider refused the form of its requests and no asking of it was gone through; where others were, what was
   *  refused was that asking's own words, and it stays one that was not reached. */
  async #ask(part: AiPart, items: readonly Item[]): Promise<void> {
    const all = items.flatMap((item) => Array.from({ length: item.times }, (_, time) => ({ item, time })));
    const ran = () => all.flatMap(({ item, time }) => this.#runs.get(keyOf(item, time)) ?? []);
    const refused = new Set<string>();
    const overRate = new Set<string>();
    const isTaken = () => refused.size < REFUSED_MOST || ran().some(({ replies }) => replies.length > 0);
    for (let round = 0; round < 2; round++) {
      const left = all.filter(({ item, time }) => {
        const key = keyOf(item, time);
        const run = this.#runs.get(key);
        return run === undefined || (run.cut === "unreached" && !refused.has(key) && !overRate.has(key));
      });
      const work = async (): Promise<void> => {
        try {
          for (let next = left.shift(); next !== undefined; next = left.shift()) {
            if (!this.#isOpen() || !isTaken()) return;
            const { item, time } = next;
            const asking = () => this.#asking(item, time);
            const { run, why } = await (this.#deps.within?.(item, asking) ?? asking());
            const key = keyOf(next.item, next.time);
            this.#runs.set(key, run);
            this.#deps.ran?.(run, why);
            if (why === "form_refused") refused.add(key);
            if (why === "over_rate") overRate.add(key);
          }
        } catch (failure) {
          this.#break();
          throw failure;
        }
      };
      // Every one is waited for, so that what each spent is counted.
      for (const worked of await Promise.allSettled(Array.from({ length: AT_ONCE }, work)))
        if (worked.status === "rejected") throw worked.reason;
    }
    if (!this.#isOpen()) return;
    if (refused.size > 0 && ran().every(({ cut }) => cut === "unreached")) {
      this.#leftOut.add(part);
      for (const { item, time } of all) this.#runs.delete(keyOf(item, time));
    } else this.#done.push(part);
  }

  async #asking(
    item: Item,
    time: number,
  ): Promise<{ readonly run: Run; readonly why: Extract<Called, { readonly ok: false }>["why"] | null }> {
    let talk: Conversation = { told: item.told, tools: item.tools, history: [] };
    const run = { item: item.id, time, replies: [] as Run["replies"][number][] };
    for (;;) {
      const next = nextTurn(item, run.replies);
      if (next === null) return { run: { ...run, cut: null }, why: null };
      const isAnew = "kind" in next;
      // Such a message belongs to nothing that was said before it.
      if (isAnew) talk = { told: next.told, tools: [], history: [] };
      const messages: readonly Message[] = isAnew ? [{ kind: "words", text: next.text }] : next;
      const called = await this.#caller.say(talk, messages);
      if (called.ok) {
        this.#silent = 0;
        if (called.heldBackAt !== null) {
          this.#isOverRate = true;
          // Above the least bound it is asked once more, since an AI that thinks may write less another time.
          const isLast = called.heldBackAt <= WRITES_LEAST || this.#runs.has(keyOf(item, time));
          return { run: { ...run, cut: "unreached" }, why: isLast ? "over_rate" : "unreached" };
        }
        run.replies.push(called.reply);
        continue;
      }
      const { why } = called;
      this.#judge(why);
      return { run: { ...run, cut: why === "too_long" ? "too_long" : "unreached" }, why };
    }
  }
}

/** A test under way: what it says now, and what it came to. `stop` ends it, and answers what it came to then. */
export type Running = {
  readonly said: () => Said;
  readonly over: Promise<Said>;
  readonly stop: () => Promise<Said>;
};

export function runTest(given: Given, deps: TestDeps): Running {
  const test = new Test(given, deps);
  let last: Said | null = null;
  const over = test.run().then((came) => {
    last = came;
    return came;
  });
  return {
    said: () => last ?? test.said(),
    over,
    stop() {
      test.stop();
      return over;
    },
  };
}
