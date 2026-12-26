// What the packages that prepare and sign a case take of a copy: a draft whole with how it stood, and who wrote and who
// read its statement of what was left out.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import { draftNaming, draftReached, draftsStating } from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { wholeOf } from "./drawing.ts";
import { saidBy } from "./links.ts";
import { accept } from "./outcome.ts";
import { standingReadings } from "./reads.ts";
import { CopiesState, type Shelf } from "./state.ts";

export const draftFor: typeof C.draftFor = (copies, ctx, project, draft) => {
  const state = CopiesState.of(copies);
  const reached = draftReached(state.given.drafts, ctx, project, draft);
  if (!reached.ok) return reached;
  return accept({ draft: wholeOf(state.shelf(project), reached.value), seen: reached.value.seen });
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

/** The naming that stands of a draft for the edition asked of, or `null`. */
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
function namingOf(shelf: Shelf, { draft, as }: NonNullable<C.StatementAsked["named"]>) {
  const naming = draftNaming(shelf.state.given.drafts, shelf.project, draft);
  return naming !== null && naming.as.case === as.case && naming.as.edition === as.edition ? naming : null;
}

// canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
// canon:q976zz — A recipient's reading is never withheld as the writer's; with the writer undetermined, every participant's is withheld and counted
export const statementFacts: typeof C.statementFacts = (copies, { project, statement, named, publisher }) => {
  const state = CopiesState.of(copies);
  const shelf = state.shelf(project);
  const naming = named === null ? null : namingOf(shelf, named);
  const saying = draftsStating(state.given.drafts, project, statement);
  const its = naming === null ? undefined : saying.find(({ draft }) => draft === named?.draft);
  const writer = writerOf(
    its?.writer ?? null,
    saying.map((one) => one.writer),
    publisher,
  );
  const tied = naming === null ? null : { by: naming.by, at: naming.at };
  if (its === undefined) {
    // No draft the publisher named holds these words, so no reading of them can be bound to this case.
    const undetermined = saying.flatMap(({ draft, stamp }) => standingReadings(shelf, draft, stamp)).length;
    return { writer, read: [], leftOut: { writer: 0, publisher: 0, undetermined }, draft: tied };
  }
  const leftOut = { writer: 0, publisher: 0, undetermined: 0 };
  const read: C.StatementFacts["read"][number][] = [];
  for (const row of standingReadings(shelf, its.draft, its.stamp)) {
    const at = String(row.at) as Instant;
    if (row.member !== null) {
      const member = String(row.member) as Actor;
      if (member === its.writer) leftOut.writer += 1;
      else if (member === publisher) leftOut.publisher += 1;
      else read.push({ by: { member }, at });
      continue;
    }
    const grant = String(row.grant_id) as C.GrantId;
    const recipient = saidBy(shelf, grant);
    if (recipient === null) leftOut.undetermined += 1;
    else read.push({ by: { recipient, grant }, at });
  }
  return { writer, read, leftOut, draft: tied };
};
