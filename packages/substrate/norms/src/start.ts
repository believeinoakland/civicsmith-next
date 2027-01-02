// Starting the core: its bundle's checks and its fact id kind registered with `kernel/record`, its ops provided,
// and its handle made, open for the layers' kinds.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OffendingItems,
  type Op,
  type OpNameTaken,
  type OpNotOwned,
  provideOp,
} from "@civicsmith/kernel-ops";
import {
  declareMechanicalOperation,
  registerCheck,
  registerFileReferences,
  registerFocusReader,
  registerRowKind,
} from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import { normFormed, normNeverRevised, supersededOnce, TAKE_EXPUNGED } from "./checks.ts";
import * as D from "./declare.ts";
import { declareNormRun } from "./declare-norm.ts";
import {
  confirmLimitRun,
  factSeen,
  holdPortionRun,
  recordForceRun,
  recordKnownThroughRun,
  withdrawFactRun,
} from "./facts.ts";
import { normFileReferences } from "./file-references.ts";
import { inForceAtRun } from "./inforce.ts";
import { accept, refuse } from "./outcome.ts";
import { namesOfNormsRun, normsInRun, versionsOfRun } from "./reads.ts";
import { relationsOfRun } from "./relations.ts";
import { NormsState } from "./state.ts";

type Run<T extends JsonValue> = (
  state: NormsState,
  ctx: CallContext,
  given: unknown,
) => Promise<Outcome<T, string, OffendingItems>>;

/** Takes what the core is given and starts it. Each handler marks the core as serving, closing its slot, and runs its
 *  op's parser first, as the door does, so a package's call is held to the same checks as a request from outside. */
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
// canon:w039b7 — A norm is superseded by at most one norm
// canon:3ztqd4 — Each fact has one owner, and the one-owner rule is a check at the record's gate
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startNorms(
  start: C.NormsStart,
): Outcome<
  C.Norms,
  C.RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new NormsState(start);
  for (const check of [normFormed, normNeverRevised, supersededOnce(state)]) {
    const registered = registerCheck(start.record, check as never);
    if (!registered.ok) return refuse("registration_refused", { kernel: "kernel/record", kernelCode: registered.code });
  }
  // The one field it may change is the one that every write refreshes: it takes words out of a file, and no more.
  // canon:ja743p — A mechanical write changes only its operation's declared fields
  const operation = declareMechanicalOperation(start.record, TAKE_EXPUNGED, ["last_updated"]);
  if (!operation.ok) return refuse("registration_refused", { kernel: "kernel/record", kernelCode: operation.code });
  state.operation = operation.value;
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  const row = registerRowKind(start.record, D.FACT_ID, (id, ctx) => factSeen(state, ctx, id) !== null);
  if (!row.ok) return refuse("registration_refused", { kernel: "kernel/record", kernelCode: row.code });
  const files = registerFileReferences(start.record, D.NORM_TYPE, normFileReferences(state));
  if (!files.ok) return refuse("registration_refused", { kernel: "kernel/record", kernelCode: files.code });
  // A norm is about no project, but one kept to projects' sight was captured from their confidential material, and
  // still was once it is released.
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  const focus = registerFocusReader(start.record, D.NORM_TYPE, (_norm, restrictedTo) => ({
    ok: true,
    value: restrictedTo ?? [],
  }));
  if (!focus.ok) return refuse("registration_refused", { kernel: "kernel/record", kernelCode: focus.code });
  const held: object = state;
  const norms = held as C.Norms;
  const provide = <A, T extends JsonValue, Codes extends string, N extends "look" | "authored">(
    op: Op<A, T, Codes, N>,
    run: Run<T>,
  ) =>
    provideOp(
      start.ops,
      op,
      (ctx, given) => run(state.serve(), ctx, given) as Promise<Outcome<T, Codes, OffendingItems>>,
      null,
      null,
    );
  const provisions = [
    provide(D.declareNorm, declareNormRun),
    provide(D.holdPortion, holdPortionRun),
    provide(D.recordForce, recordForceRun),
    provide(D.relationsOf, relationsOfRun),
    provide(D.recordKnownThrough, recordKnownThroughRun),
    provide(D.confirmLimit, confirmLimitRun),
    provide(D.inForceAt, inForceAtRun),
    provide(D.withdrawFact, withdrawFactRun),
    provide(D.normsIn, normsInRun),
    provide(D.versionsOf, versionsOfRun),
    provide(D.namesOfNorms, namesOfNormsRun),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("norms: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  return accept(norms);
}
