// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type { registerOutwardActSource } from "@civicsmith/slice-action-dates";
import type {
  Attached,
  answerStage,
  attachAction,
  changePursuit,
  ExitShown,
  endEscalation,
  escalationActs,
  evaluateResponse,
  openEscalation,
  STAGE_EDGES,
} from "../contract.ts";

/** What an op takes. */
type Takes<O> = O extends Op<infer Input, infer _Answer, infer _Refusal, infer _Class> ? Input : never;
/** What an op refuses with. */
type Refuses<O> = O extends Op<infer _Input, infer _Answer, infer Refusal, infer _Class> ? Refusal : never;
/** What an op does: looks, proposes or is a member's own act. */
type Does<O> = O extends Op<infer _Input, infer _Answer, infer _Refusal, infer Nature> ? Nature : never;

/** No stage is skipped: from the first, only the second is reached. */
// canon:0r1tpf — A member moves an escalation only along an edge of the stage table, and no stage is skipped
export const next: (typeof STAGE_EDGES)["documentation"][number] = "notification";
// canon:0r1tpf — A member moves an escalation only along an edge of the stage table, and no stage is skipped
// @ts-expect-error the clock is not reached from documentation
export const skipped: (typeof STAGE_EDGES)["documentation"][number] = "clock";

/** Every act that moves an escalation is a member's own, none a proposal. */
// canon:maxbp9 — Nothing the machine writes moves an escalation, and every escalation act is kept with who, when and why, never edited
export const members: Does<
  | typeof openEscalation
  | typeof attachAction
  | typeof evaluateResponse
  | typeof answerStage
  | typeof changePursuit
  | typeof endEscalation
> = "authored";

/** Moving one that is not open, and stopping one that is over, are refused by codes of their own. */
// canon:0qs7q8 — Advancing or declining is refused unless the escalation is open, with its own sentence
export const notOpen: Refuses<typeof answerStage> = "escalation_not_open";
// canon:414594 — An open or suspended escalation may be stopped directly; stopping one ended or stopped is refused with its own sentence
export const over: Refuses<typeof changePursuit> = "escalation_over";
// canon:414594 — An open or suspended escalation may be stopped directly; stopping one ended or stopped is refused with its own sentence
// @ts-expect-error a suspended one is stopped directly
export const resumedFirst: Refuses<typeof changePursuit> = "escalation_not_open";

/** Nothing recorded of what a breach did is never read as put right. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
export const unrecorded: ExitShown["consequences"] = "none_recorded";
/** Whoever ends one says which ending is meant, and "no breach" is refused by a code of its own. */
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
// @ts-expect-error `ending` is required
export const unsaidEnding: Takes<typeof endEscalation> = {} as Omit<Takes<typeof endEscalation>, "ending">;
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
export const endings: readonly Takes<typeof endEscalation>["ending"][] = ["restored", "no_breach"];
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
export const notCleared: Refuses<typeof endEscalation> = "breach_not_cleared";
/** No opening goes without the member's reason. */
// canon:wd1f1s — Opening an escalation takes the member's reason in their own words; the system may show what the record holds, and never offers the reason
// @ts-expect-error `reason` is required
export const unreasoned: Takes<typeof openEscalation> = { determination: "" };

declare const source: ReturnType<typeof escalationActs>;
/** What this package gives of its public acts is what `slice/action-dates` takes. */
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
export const given: Parameters<typeof registerOutwardActSource>[2] = source;

/** Silence is not recorded where something came, or where nothing says that it was late. */
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
export const silence: Refuses<typeof evaluateResponse> = "not_unanswered";
/** An attached action gives its dates with their basis, which are the stage's timeline, and none is an empty list. */
// canon:vgb53y — A stage's timeline is the clock entries on its attached actions, each with its basis; a stage with none says so
export const noneStated: Attached["dates"] = [];
// canon:vgb53y — A stage's timeline is the clock entries on its attached actions, each with its basis; a stage with none says so
export const based: Exclude<"basis" | "due", keyof Attached["dates"][number]> extends never ? true : false = true;
