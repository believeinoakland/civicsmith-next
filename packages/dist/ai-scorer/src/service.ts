// The scorer's door: each request held to its credential and size, read and answered; and what the schedule has it do.
import { type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { ScorerActs, ScorerState as Told } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { pruneJudged, scoreAgain, scoreWaiting, told } from "./results.ts";
import { ACTS_PATH } from "./routes.ts";
import { followAll, readRun, runs, startRun, stopRun } from "./runs.ts";
import { byReceipt, byRun, nothing, type Reader, readAs, runAsked } from "./shapes.ts";
import { type ScorerStart, ScorerState } from "./state.ts";

type Answer = Outcome<unknown, string, object>;
type Act = (state: ScorerState, given: unknown) => Promise<Answer>;

/** The longest argument, in bytes. */
const ARGUMENT_MOST = 64 * 1024;

const act =
  <A>(read: Reader<A>, run: (state: ScorerState, given: A) => Promise<Answer> | Answer): Act =>
  async (state, given) => {
    const args = readAs(read, given);
    return args.ok ? run(state, args.value) : args;
  };

async function stateNow(state: ScorerState): Promise<Told> {
  const { key, list, tester, build } = state.given;
  const [held, version] = await Promise.all([list.state(), tester.version()]);
  return {
    key: typeof key === "string" ? key : "ready",
    publicHalf: typeof key === "string" ? null : key.publicHalf,
    waiting: held.ok ? { ok: true, value: held.value.waiting } : { ok: false, service: held.code },
    tester: version,
    build,
    ...told(state),
  };
}

const ACTS: { readonly [N in keyof ScorerActs]: Act } = {
  state: act(nothing, async (state) => accept(await stateNow(state))),
  scoreWaiting: act(nothing, scoreWaiting),
  scoreAgain: act(byReceipt, scoreAgain),
  startRun: act(runAsked, startRun),
  runs: act(nothing, (state) => accept(runs(state))),
  readRun: act(byRun, readRun),
  stopRun: act(byRun, stopRun),
};

/** Reads a body of at most `most` bytes, or answers `null` for a longer one, taking in no more of it. */
async function bodyOf(request: Request, most: number): Promise<string | null> {
  const decoder = new TextDecoder();
  let text = "";
  let length = 0;
  for await (const part of request.body ?? []) {
    length += part.length;
    if (length > most) return null;
    text += decoder.decode(part, { stream: true });
  }
  return text + decoder.decode();
}

const parsed = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

const STATUS: { readonly [code: string]: number } = { not_authorised: 401, route_unknown: 404, body_too_long: 413 };
const answered = (answer: Answer): Response =>
  Response.json(answer, {
    status: answer.ok ? 200 : (STATUS[answer.code] ?? 400),
    headers: { "cache-control": "no-store" },
  });

/** The scorer over one storage object. */
export class AiScorer {
  readonly #state: ScorerState;

  constructor(start: ScorerStart) {
    this.#state = new ScorerState(start);
  }

  async answer(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (request.method !== "POST" || !pathname.startsWith(ACTS_PATH)) return answered(refuse("route_unknown"));
    const [, given] = /^Bearer (\S+)$/.exec(request.headers.get("authorization") ?? "") ?? [];
    // Digests are compared, so the time taken tells nothing of the credential.
    if (given === undefined || sha256(given) !== this.#state.given.credential)
      return answered(refuse("not_authorised"));
    const name = pathname.slice(ACTS_PATH.length);
    if (!Object.hasOwn(ACTS, name)) return answered(refuse("route_unknown"));
    const body = await bodyOf(request, ARGUMENT_MOST);
    if (body === null) return answered(refuse("body_too_long"));
    return answered(await ACTS[name as keyof ScorerActs](this.#state, parsed(body)));
  }

  /** What time brings: tests that ended, and results that wait. Safe to run at any time, twice at once, and to cut
   *  short. A step that fails keeps no other from being done, and each that did is then told of. */
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  async upkeep(): Promise<void> {
    const failures: unknown[] = [];
    for (const step of [followAll, scoreWaiting, pruneJudged])
      try {
        await step(this.#state);
      } catch (failure) {
        failures.push(failure);
      }
    if (failures.length > 1) throw new AggregateError(failures, failures.map(String).join("; "));
    if (failures.length === 1) throw failures[0];
  }
}
