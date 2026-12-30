// The reader's door: a link opened, and what its reader sends. Whoever holds a live link reads the copy; every link that
// opens nothing is answered alike, whatever is wrong with it. What is sent goes to the inbox and writes no row here.
import { receiveItem } from "@civicsmith/intake-inbox";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import { againstOfficePlaces, type CaseDocument } from "@civicsmith/slice-case-document";
import {
  type CaseDraftId,
  type DraftHeld,
  type DraftPart,
  draftHeld,
  draftNaming,
} from "@civicsmith/slice-case-drafts";
import { isPublished } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type About, written } from "./about.ts";
import { copyOf } from "./copy.ts";
import { coverOf } from "./cover.ts";
import { digestOf } from "./grants.ts";
import { endOf, saidBy } from "./links.ts";
import { accept, refuse } from "./outcome.ts";
import { entered, isSession } from "./reach.ts";
import { standingReadings } from "./reads.ts";
import type { RunOf } from "./runs.ts";
import type { CopiesState, Shelf } from "./state.ts";
import { COMMENT, GRANT, SECRET } from "./tables.ts";
import { kept } from "./told.ts";
import { idOf, textOrNull } from "./values.ts";

/** What stands in for a project and an edition where a link names none, so that the same is read either way. */
const NONE = { project: idOf("PROJ-0000-none"), edition: { case: "CASE-0000-none" as Id<"CASE">, edition: 1 } };

type Opened = { readonly shelf: Shelf; readonly grant: Row; readonly draft: DraftHeld };

/** What a link opens, or `null`: for a secret that never was, one that ended, however it did, and a project, a grant or
 *  a draft that is not held alike. Whatever is wrong with a link, the same three reads are made before it is
 *  answered: the grant with its digest, where one whose day has passed is not found, as one that never was; what the
 *  draft was named for, asked for no draft too; and whether one edition is published, the grant's or a stand-in.
 *  Nothing more is read until none of these shuts it. */
// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
function opened(state: CopiesState, link: C.LinkPresented): Opened | null {
  const { drafts, projects, counselMatter, publication } = state.given;
  const isHeld = projects().some((project) => project === link.project);
  const shelf = state.shelf(isHeld ? idOf(link.project) : NONE.project);
  const grant = shelf.row(
    sql`SELECT g.* FROM ${GRANT} AS g JOIN ${SECRET} AS s ON s.project = g.project AND s.grant_id = g.grant_id WHERE g.project = ${shelf.project} AND g.grant_id = ${link.grant} AND s.digest = ${digestOf(link)} AND g.ended IS NULL AND (g.ends_ms IS NULL OR g.ends_ms > ${state.now()})`,
  );
  const naming = draftNaming(drafts, shelf.project, textOrNull<CaseDraftId>(grant?.draft));
  // A link for a case's first edition is for whichever case the draft was since named for.
  const of = textOrNull<Id<"CASE">>(grant?.case_id);
  const its = of === null ? naming?.as : { case: of, edition: Number(grant?.edition) };
  const isOver = isPublished(publication, its ?? NONE.edition);
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  const isShut = counselMatter(shelf.project);
  if (grant === null || isOver || isShut) return null;
  const draft = draftHeld(drafts, shelf.project, String(grant.draft));
  if (draft === null || draft.aside) return null;
  return endOf(shelf, grant, draft.stands) === null ? { shelf, grant, draft } : null;
}

/** Where what is stated against an office stands in the evidence a copy shows. */
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
function againstOfficeIn({ evidence }: C.ReviewCopy): C.CopyForReader["againstOffice"] {
  const { chain = null, determinations = null } = evidence?.facts ?? {};
  // Kept as data, both have the form that a case document gives them.
  return chain === null || determinations === null
    ? []
    : againstOfficePlaces({ chain, determinations } as unknown as CaseDocument);
}

// canon:krxpqp — A review copy, from outside
export const openRun: RunOf<typeof C.openReviewCopy> = async (state, _ctx, args) => {
  const open = opened(state, args);
  if (open === null) return refuse("link_unknown");
  const { shelf, grant, draft } = open;
  const id = String(grant.grant_id);
  const { stamp } = draft.parts.left_out;
  const theirs = shelf.rows(
    sql`SELECT * FROM ${COMMENT} WHERE project = ${shelf.project} AND draft = ${draft.draft} AND grant_id = ${id} ORDER BY n`,
  );
  const copy = copyOf(shelf, draft, "outside");
  return accept({
    recipient: saidBy(shelf, id),
    lastDay: textOrNull(grant.last_day),
    copy,
    againstOffice: againstOfficeIn(copy),
    comments: theirs.flatMap((row) => {
      const text = saidBy(shelf, String(row.comment));
      const on = textOrNull<DraftPart>(row.on_part);
      return text === null ? [] : [{ text, on, at: String(row.at) as Instant }];
    }),
    acknowledged: standingReadings(shelf, draft.draft, stamp).some((row) => row.grant_id === id),
    leftOut: "comments_by_others" as const,
    told: "may_be_published_by_name" as const,
  });
};

// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:y34vs4 — Only an authenticated member's act writes record state
export const sendRun: RunOf<typeof C.sendReading> = async (state, ctx, args) => {
  const open = opened(state, args);
  if (open === null) return refuse("link_unknown");
  const { shelf, grant, draft } = open;
  // canon:n55d14 — Who may acknowledge the statement
  if (isSession(ctx) && entered(state, ctx, shelf.project) !== null) return refuse("reader_has_joined");
  const { sent } = args;
  if (sent.is === "acknowledgment") {
    const { left_out: statement } = draft.parts;
    if (statement.words === null) return refuse("statement_missing");
    if (statement.stamp !== sent.statement) return refuse("draft_moved");
    if (isSession(ctx) && statement.by === ctx.caller) return refuse("own_statement");
    // Nobody could say that they read what they weren't shown.
    const isShort = coverOf(state, draft).covered.some(({ part, why }) => part === "left_out" && why !== "contact");
    if (isShort) return refuse("statement_covered");
  }
  const words = kept(state, sent.is === "comment" ? sent.text : sent.words, "words");
  if (!words.ok) return words;
  const through = {
    project: shelf.project,
    draft: draft.draft,
    grant: String(grant.grant_id) as C.GrantId,
  };
  const about: About =
    sent.is === "comment"
      ? { ...through, is: "comment", on: sent.on }
      : { ...through, is: "acknowledgment", statement: sent.statement };
  // canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
  const received = await receiveItem(
    state.inbox,
    ctx,
    written(about),
    { words: words.value, contact: null, file: null },
    { sender: through.grant, whole: through.draft },
  );
  if (received.ok) return accept({ receipt: received.value.receipt, at: received.value.received });
  switch (received.code) {
    // Which bound was reached would tell a reader that others are sending.
    case "bound_reached_all":
    case "bound_reached_sender":
      return refuse("readings_full");
    case "words_malformed":
      return refuse("text_malformed");
    default:
      throw new TypeError(`review-copies: a reader's words were refused as a file is (${received.code})`);
  }
};
