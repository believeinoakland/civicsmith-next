// Where a script stands, worked out from its versions and the acts on it, and nowhere else: an act writes what was done
// and has it worked out again in the same commit, and a copy put back works it out for every script.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { runIn } from "./state.ts";
import { ACT, STANDING, VERSION } from "./tables.ts";

export function restand(tx: Transaction, script: string): void {
  const versions = runIn(
    tx,
    sql`SELECT version, how, write_order FROM ${VERSION} WHERE script = ${script} ORDER BY version`,
  );
  const [first] = versions;
  const last = versions.at(-1);
  if (first === undefined || last === undefined) throw new TypeError("wizard-scripts: a script has no version");
  let inUse: number | null = null;
  let by: string | null = null;
  // canon:qb6wyp — A shared script is approved by the importing team before use
  let approved = first.how !== "taken_in";
  let retired = false;
  for (const { did, version, by_actor } of runIn(
    tx,
    sql`SELECT did, version, by_actor FROM ${ACT} WHERE script = ${script} ORDER BY n`,
  )) {
    const done = did as C.ScriptAct["did"];
    if (done === "used") {
      inUse = Number(version);
      by = String(by_actor);
      retired = false;
    } else if (done === "approved") {
      approved = true;
      retired = false;
    } else if (done === "retired" || (done === "text_expunged" && Number(version) === inUse)) {
      inUse = null;
      by = null;
      retired ||= done === "retired";
    }
  }
  runIn(tx, sql`DELETE FROM ${STANDING} WHERE script = ${script}`);
  runIn(
    tx,
    sql`INSERT INTO ${STANDING} (script, begun, newest, in_use, used_by, approved, retired) VALUES (${script}, ${first.write_order as number}, ${last.version as number}, ${inUse}, ${by}, ${approved ? 1 : 0}, ${retired ? 1 : 0})`,
  );
}
