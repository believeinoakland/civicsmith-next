// Starting provenance: the member's determination provided to ops, its checks added to the record's catalog, and the
// handle returned.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { type OpNameTaken, type OpNotOwned, type PackageOps, provideOp } from "@civicsmith/kernel-ops";
import { type RecordHold, registerAuditCheck, registerCheck } from "@civicsmith/kernel-record";
import type { Clock, PackageName, PackageStore } from "@civicsmith/kernel-store";
import type { CheckUnregistered, Provenance } from "../contract.ts";
import { bytesCheck, publishedCheck, registerCheck as theRegisterCheck } from "./checks.ts";
import { determineAuthority, dryRun, handler } from "./determine.ts";
import { Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";

// canon:r6x1v0 — A capture may be published only with its route and authority stated
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startProvenance(
  store: PackageStore,
  record: RecordHold,
  ops: PackageOps,
  clock: Clock,
): Outcome<
  Provenance,
  CheckUnregistered | OpNotOwned | OpNameTaken,
  { readonly recordCode?: string; readonly heldBy?: PackageName }
> {
  const kernel = new Kernel(store, record, clock);
  // The op is provided first: its refusals are the ones a corrected start can follow, and a check, once added to the
  // catalog, is never taken out, so the checks are added only once nothing else can refuse.
  const provided = provideOp(ops, determineAuthority, handler(kernel), dryRun(kernel), null);
  if (!provided.ok) {
    if (provided.code !== "op_not_owned" && provided.code !== "op_name_taken") {
      throw new Error(`provenance: its op's provision is malformed (${provided.code})`);
    }
    return provided.heldBy === undefined ? refuse(provided.code) : refuse(provided.code, { heldBy: provided.heldBy });
  }
  for (const add of [
    () => registerCheck(record, theRegisterCheck(kernel)),
    () => registerAuditCheck(record, bytesCheck(kernel)),
    () => registerCheck(record, publishedCheck(kernel)),
  ]) {
    const added = add();
    if (!added.ok) return refuse("check_unregistered", { recordCode: added.code });
  }
  return accept(kernel as unknown as Provenance);
}
