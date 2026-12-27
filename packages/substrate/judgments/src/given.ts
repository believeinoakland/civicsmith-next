// Whom a facet's number and description are given to: they were read where the version's caption lies, so they follow
// that document's sight, and stay where an earlier version, unbroken since, says the same from a source the call may see.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { FACET } from "./declare.ts";
import type { JudgmentsState } from "./state.ts";

/** What is read where a caption lies. */
const READ_THERE = ["number", "description"] as const;
type ReadThere = (typeof READ_THERE)[number];

/** A proceeding's versions up to one of them, that one first. */
export const versionsUpTo = (proceeding: Id<string>, version: number) =>
  sql`SELECT * FROM ${FACET} WHERE proceeding = ${proceeding} AND version <= ${version} ORDER BY version DESC`;

const isRestated = (row: Row, field: ReadThere): boolean =>
  typeof row.restated === "string" && (JSON.parse(row.restated) as readonly string[]).includes(field);

/** What the first of the versions says in a field: its own words, or, where they were taken out as the same as the
 *  version before said, that one's. */
function saidIn(versions: readonly Row[], field: ReadThere): string {
  const own = versions.find((row) => !isRestated(row, field));
  return own === undefined ? "" : String(own[field]);
}

/** The fields in which the first of the versions says what the one before it says still. */
export const restatedIn = (versions: readonly Row[]): readonly ReadThere[] =>
  READ_THERE.filter((field) => {
    const said = saidIn(versions, field);
    return said !== "" && saidIn(versions.slice(1), field) === said;
  });

/** Whether what a version says is open to the call: stated with no caption, or read in a file that its document still
 *  has and the call may see. */
function isOpen(state: JudgmentsState, ctx: CallContext, row: Row): boolean {
  if (row.caption === null) return true;
  const caption = JSON.parse(String(row.caption)) as CitedPassage;
  return state.stands(caption, String(row.made_at) as Instant) && state.sees(ctx, caption.document);
}

/** The number and the description of a facet's version as the call is given them, each empty where it may not see what
 *  it was read in. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function readThere(state: JudgmentsState, ctx: CallContext, row: Row): Readonly<Record<ReadThere, string>> {
  if (typeof row.restated !== "string" && isOpen(state, ctx, row))
    return { number: String(row.number), description: String(row.description) };
  const versions = state.rows(versionsUpTo(row.proceeding as Id<string>, Number(row.version)));
  const given = (field: ReadThere): string => {
    const said = saidIn(versions, field);
    for (const [at, one] of versions.entries()) {
      if (saidIn(versions.slice(at), field) !== said) return "";
      if (!isRestated(one, field) && isOpen(state, ctx, one)) return said;
    }
    return "";
  };
  return { number: given("number"), description: given("description") };
}
