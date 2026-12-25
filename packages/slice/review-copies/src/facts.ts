// What the packages that prepare and sign a case take of a copy: a draft whole with how it stood, and who wrote and who
// read its statement of what was left out.

import type { Instant } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type EditionRef } from "@civicsmith/slice-public-docket";
import { editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type Draft, endGrants, isSession, reach, readDraft, saidBy } from "./drafts.ts";
import { wholeOf } from "./drawing.ts";
import { keep } from "./keeping.ts";
import { accept, refuse } from "./outcome.ts";
import { leftOutWords, PARTS, partsOf } from "./parts.ts";
import { standingReadings } from "./reads.ts";
import { DraftsState, runIn, type Shelf } from "./state.ts";
import { DRAFT, NAMING, PART } from "./tables.ts";
import { keyOf } from "./values.ts";

export const draftFor: typeof C.draftFor = (drafts, ctx, project, draft) => {
  const state = DraftsState.of(drafts);
  if (typeof draft !== "string") return refuse("draft_unknown");
  const reached = reach(state, ctx, project, draft, []);
  if (!reached.ok) return reached;
  const whole = wholeOf(reached.value.shelf, reached.value.draft);
  return accept({ draft: whole, seen: seenAs(reached.value.draft, whole.parts) });
};

// ---- who wrote and who read the statement ----

/** Who wrote the words: who did in the named draft; else whoever did in the others, where they agree; else the
 *  publisher, whose act of publishing they came in. */
// canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
// canon:zphd5r — An unknown writer or case is stated as undetermined and counted, never as "nobody"
function writerOf(named: Actor | null, others: readonly Actor[], publisher: Actor): C.StatementFacts["writer"] {
  if (named !== null) return { by: named, from: "draft" };
  const [first, ...more] = new Set(others);
  if (first === undefined) return { by: publisher, from: "publishing" };
  return more.length === 0 ? { by: first, from: "draft" } : { undetermined: true };
}

// canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
// canon:q976zz — A recipient's reading is never withheld as the writer's; with the writer undetermined, every participant's is withheld and counted
export const statementFacts: typeof C.statementFacts = (drafts, { project, statement, named, publisher }) => {
  const shelf = DraftsState.of(drafts).shelf(project);
  const naming = named === null ? null : namingOf(shelf, named.draft, named.as);
  const saying = draftsSaying(shelf, leftOutWords(statement));
  const its = naming === null ? undefined : saying.find(({ id }) => id === naming.draft);
  const writer = writerOf(
    its?.writer ?? null,
    saying.map((one) => one.writer),
    publisher,
  );
  const tied =
    naming === null ? null : { by: String(naming.named_by) as Actor, at: String(naming.named_at) as Instant };
  if (its === undefined) {
    // No draft the publisher named holds these words, so no reading of them can be bound to this case.
    const undetermined = saying.flatMap(({ id, leftOut }) => standingReadings(shelf, id, leftOut)).length;
    return { writer, read: [], leftOut: { writer: 0, publisher: 0, undetermined }, draft: tied };
  }
  const leftOut = { writer: 0, publisher: 0, undetermined: 0 };
  const read: C.StatementFacts["read"][number][] = [];
  for (const row of standingReadings(shelf, its.id, its.leftOut)) {
    const at = String(row.at) as Instant;
    if (row.member !== null) {
      const member = String(row.member) as Actor;
      if (member === its.writer) leftOut.writer += 1;
      else if (member === publisher) leftOut.publisher += 1;
      else read.push({ by: { member }, at });
      continue;
    }
    const recipient = saidBy(shelf, String(row.grant_id));
    if (recipient === null) leftOut.undetermined += 1;
    else read.push({ by: { recipient }, at });
  }
  return { writer, read, leftOut, draft: tied };
};
