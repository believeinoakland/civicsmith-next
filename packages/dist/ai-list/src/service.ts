// The service's door: each request read, held to its credential and size, and answered; and the upkeep.
import { type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { AiId, AiPlanId, Day } from "@civicsmith/slice-ai-accounts";
import type { ListActs, OpenAnswers, Published } from "../contract.ts";
import { fits, isServing, publish, serviceState } from "./issue.ts";
import { accept, refuse } from "./outcome.ts";
import * as results from "./results.ts";
import { AI_LIST_ROUTES, SEALED_MAX } from "./routes.ts";
import { day, digest, nothing, orNull, type Reader, readAs, record, said, whole } from "./shapes.ts";
import * as standings from "./standings.ts";
import type { Maker, ServiceStart } from "./state.ts";
import { ServiceState } from "./state.ts";

type Answer = Outcome<unknown, string, object>;
type Kept = {
  readonly state: ServiceState;
  readonly maker: Maker;
  readonly publish: () => Promise<Published>;
  /** Publishes, and mends what is served where that is not the newest list. */
  readonly renew: () => Promise<Published>;
};
type Act = { readonly isBobs: boolean; readonly run: (kept: Kept, given: unknown) => Promise<Answer> };

/** The longest argument of an act, and the longest counts, in bytes. */
const ARGUMENT_MAX = 8 * 1024 * 1024;
const COUNTS_MAX = 2 * 1024 * 1024;

type Run<A> = (kept: Kept, given: A) => Promise<Answer> | Answer;
/** An act that reads its argument and answers what it holds. */
const looks = <A>(read: Reader<A>, run: Run<A>, isBobs = false): Act => ({
  isBobs,
  run: async (kept, given) => {
    const args = readAs(read, given);
    return args.ok ? run(kept, args.value) : args;
  },
});
/** An act that changes what is held, and publishes the list before it answers. */
const changes = <A>(read: Reader<A>, run: Run<A>, isBobs = false): Act =>
  looks(
    read,
    async (kept, given) => {
      const done = await run(kept, given);
      return done.ok ? accept(await kept.publish()) : done;
    },
    isBobs,
  );

const receipt = record<{ receipt: ReturnType<typeof digest> }>({ receipt: digest });

const ACTS: { readonly [N in keyof ListActs]: Act } = {
  setFacts: changes(standings.listFacts, ({ state, maker }, given) =>
    standings.setFacts(state, maker, given, () => fits(state)),
  ),
  statedFacts: looks(nothing, ({ state }) => accept(standings.heldFacts(state))),
  // canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
  admitAi: changes(
    record<{ ai: AiId; model: string }>({ ai: said, model: said }),
    ({ state, maker }, given) => standings.admitAi(state, maker, given),
    true,
  ),
  restorePlan: changes(
    record<{ plan: AiPlanId }>({ plan: said }),
    ({ state, maker }, given) => standings.restorePlan(state, maker, given),
    true,
  ),
  mark: changes(standings.marked, ({ state, maker }, given) => standings.mark(state, maker, given)),
  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  marksSeen: looks(
    record<{ upTo: number }>({ upTo: whole }),
    ({ state, maker }, given) => {
      standings.marksSeen(state, maker, given);
      return accept(null);
    },
    true,
  ),
  waitingResults: looks(orNull(receipt), ({ state }, after) => results.waitingResults(state, after)),
  takeSealed: looks(receipt, ({ state }, given) => results.takeSealed(state, given)),
  recordResult: changes(results.resultGiven, ({ state, maker }, given) =>
    results.recordResult(state, maker, given, (ai) => fits(state, ai)),
  ),
  discardSealed: changes(receipt, ({ state, maker }, given) => results.discardSealed(state, maker, given)),
  claimedNames: looks(nothing, ({ state }) => accept(results.claimedNames(state))),
  // canon:npzxaq — Results other teams sent
  checkName: changes(
    record<{ receipt: ReturnType<typeof digest>; team: string }>({ receipt: digest, team: said }),
    ({ state, maker }, given) => results.checkName(state, maker, given),
    true,
  ),
  withdrawName: changes(receipt, ({ state, maker }, given) => results.withdrawName(state, maker, given)),
  sharedCounts: looks(record<{ from: Day; to: Day }>({ from: day, to: day }), ({ state }, given) =>
    accept(results.sharedCounts(state, given)),
  ),
  state: looks(nothing, async (kept) => accept(serviceState(kept.state, await kept.renew()))),
};

/** Reads a body of at most `most` bytes, or answers `null` for a longer one, taking in no more of it. */
async function bodyOf(request: Request, most: number): Promise<string | null> {
  const parts: Uint8Array[] = [];
  let length = 0;
  for await (const part of request.body ?? []) {
    length += part.length;
    if (length > most) return null;
    parts.push(part);
  }
  const decoder = new TextDecoder();
  return parts.map((part) => decoder.decode(part, { stream: true })).join("") + decoder.decode();
}

const parsed = (text: string): unknown => {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
};

const STATUS: { readonly [code: string]: number } = {
  not_authorised: 401,
  route_unknown: 404,
  body_too_long: 413,
  waiting_full: 503,
  files_unavailable: 503,
};
/** Answers an outcome as JSON, which nothing on the way may keep. */
export const answered = (answer: Answer): Response =>
  Response.json(answer, {
    status: answer.ok ? 200 : (STATUS[answer.code] ?? 400),
    headers: { "cache-control": "no-store" },
  });

/** The service over one storage object. */
export class AiListService {
  readonly #state: ServiceState;

  constructor(start: ServiceStart) {
    this.#state = new ServiceState(start);
  }

  async answer(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (request.method !== "POST") return answered(refuse("route_unknown"));
    if (pathname.startsWith(AI_LIST_ROUTES.acts))
      return answered(await this.#act(pathname.slice(AI_LIST_ROUTES.acts.length), request));
    switch (pathname) {
      case AI_LIST_ROUTES.challenge:
        return answered(accept(await results.newChallenge(this.#state)));
      case AI_LIST_ROUTES.results:
        return answered(await this.#results(request));
      case AI_LIST_ROUTES.counts:
        return answered(await this.#counts(request));
      default:
        return answered(refuse("route_unknown"));
    }
  }

  async #results(request: Request): Promise<OpenAnswers["results"]> {
    const sealed = await bodyOf(request, SEALED_MAX);
    return sealed === null ? refuse("body_too_long") : results.receiveSealed(this.#state, sealed);
  }

  async #counts(request: Request): Promise<OpenAnswers["counts"]> {
    const body = await bodyOf(request, COUNTS_MAX);
    if (body === null) return refuse("body_too_long");
    const counts = readAs(results.countsGiven, parsed(body));
    if (!counts.ok) return counts;
    results.receiveCounts(this.#state, counts.value);
    return accept(null);
  }

  async #act(name: string, request: Request): Promise<Answer> {
    const maker = this.#maker(request);
    const act = Object.hasOwn(ACTS, name) ? ACTS[name as keyof ListActs] : undefined;
    if (maker === null || (act?.isBobs === true && maker !== "bob")) return refuse("not_authorised");
    if (act === undefined) return refuse("route_unknown");
    const body = await bodyOf(request, ARGUMENT_MAX);
    if (body === null) return refuse("body_too_long");
    const kept = { state: this.#state, maker, publish: () => this.#publish(), renew: () => this.#renew() };
    return act.run(kept, parsed(body));
  }

  /** Whose credential the request carries. What is compared is its digest, so the time taken tells nothing of it. */
  #maker(request: Request): "bob" | "keeper" | null {
    const [, given] = /^Bearer (\S+)$/.exec(request.headers.get("authorization") ?? "") ?? [];
    if (given === undefined) return null;
    const { bob, keeper } = this.#state.given.credentials;
    const held = sha256(given);
    if (held === bob) return "bob";
    return held === keeper ? "keeper" : null;
  }

  /** Applies the standing rule, and publishes what is held now. */
  async #publish(again = false): Promise<Published> {
    standings.applyRule(this.#state);
    return publish(this.#state, again);
  }

  async #renew(): Promise<Published> {
    return this.#publish(!(await isServing(this.#state)));
  }

  /** What time alone brings: an end day reached, a result that counts no more, a list that did not get through,
   *  and sealed results to remove. Safe to run at any time and to cut short. */
  async upkeep(): Promise<void> {
    await this.#renew();
    await results.sweepSealed(this.#state);
  }
}
