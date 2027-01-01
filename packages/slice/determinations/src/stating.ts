// Civicsmith's own statement of one norm of a determination, for whoever places it whole, and whether it is still what it
// was. `slice/norm-answers` works it out; what is added here is that the determination stands.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { normStatement } from "@civicsmith/slice-norm-answers";
import type * as C from "../contract.ts";
import { heldFor, pairOf } from "./answers.ts";
import { determinationSeen } from "./eyes.ts";
import { determinationKept, type NormKept } from "./kept.ts";
import { normKey } from "./spelling.ts";
import { isActSeen, standingOf, standingTold } from "./standing.ts";
import { State } from "./state.ts";
import { accept, because, refuse } from "./values.ts";

/** What a mark holds: the determination and the norm by which it is found again, and a digest of what stood behind the
 *  statement, sealed under this copy's secret. */
type Marked = readonly [determination: string, norm: string, portion: string | null, by: string];
const sealedBy = (state: State, { norm, portion }: Pick<NormKept, "norm" | "portion">, on: string, mark: string) =>
  state.sealed("statement", on, normKey(norm, portion), mark);

// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export const statementOf: typeof C.statementOf = (handle, ctx, id, of, mayGo, undated, within) => {
  const state = State.of(handle).during(within);
  const seen = determinationSeen(state, ctx, id);
  if (seen === null) return refuse("determination_unknown");
  const { kept, eyes } = seen;
  const norm = kept.norms.find((one) => normKey(one.norm, one.portion) === normKey(of.norm, of.portion));
  // One that isn't among its norms, or that the call may not see, has no statement, and nothing says which.
  if (norm === undefined || !eyes.sees(norm.norm)) return refuse("no_statement", because("not_stated"));
  if (standingTold(eyes, kept).is !== "live") return refuse("no_statement", because("not_live"));
  // Of an act whose event the call doesn't see, or didn't know before that was joined to one that it sees, it is told neither
  // the day nor how a norm reads, as a read tells neither.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  if (!isActSeen(eyes, kept)) return refuse("no_statement", because("not_stated"));
  const stated = normStatement(state.given.answers, ctx, pairOf(kept, norm), mayGo, undated, within);
  if (!stated.ok) {
    const why = ["withheld", "not_publishable"].find((one) => one === stated.code) ?? "not_stated";
    return refuse("no_statement", because(why));
  }
  const { states, mark } = stated.value;
  const { determination } = kept;
  const marked: Marked = [determination, norm.norm, norm.portion, sealedBy(state, norm, determination, mark)];
  return accept({ ...states, determination, at: state.instant(), mark: canonicalJson(marked) as C.StatementMark });
};
/** One of whose norm no outcome is stated now, or whose determination no longer stands, is gone. */
export const statementStands: typeof C.statementStands = (handle, mark, within) => {
  const state = State.of(handle);
  const [determination, norm, portion, by] = JSON.parse(mark) as Marked;
  const kept = determinationKept(state, determination);
  const one = kept?.norms.find((its) => normKey(its.norm, its.portion) === normKey(norm, portion));
  if (kept === null || one === undefined || standingOf(state, kept).is !== "live") return "gone";
  const [held = null] = heldFor(state, kept, [one], within ?? null);
  if (held === null || held.reads === null) return "gone";
  return sealedBy(state, one, determination, held.mark) === by ? "same" : "moved";
};
