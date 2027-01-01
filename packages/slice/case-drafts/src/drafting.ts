// Writing a draft: starting one, writing its parts, moving it to another case, and setting it aside. Each act is one
// commit, in which the keeper of copies takes the evidence away where the act changes what that was held to, and ends the
// links where it ends them; the evidence is then drawn again for the member who acted.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import { CASE_LIMITS } from "@civicsmith/slice-case-document";
import { editionsOf, publishedEdition } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { carriedFrom } from "./carrying.ts";
import {
  ENDS,
  entered,
  isSession,
  nextChange,
  noteWork,
  placeOf,
  RESUMES,
  type Reached,
  reach,
  readDraft,
  touch,
  WRITES,
} from "./drafts.ts";
import { evidenceOf, evidenceWritten } from "./evidence.ts";
import { closeFlags } from "./flags.ts";
import { CASE_DRAFT_ID } from "./ids.ts";
import { letsOut } from "./inside.ts";
import { type Against, exclusionsOf, givesReason, judgePart, type PartRefused } from "./judge.ts";
import { keep } from "./keeping.ts";
import { DRAFT_LIMITS } from "./limits.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isConfirmed, isDraftable, newStamp, PARTS, partsOf, putPart, rewritten } from "./parts.ts";
import type { RunOf } from "./runs.ts";
import { Eyes } from "./sight.ts";
import { runIn, type Shelf } from "./state.ts";
import { DRAFT, NAMING } from "./tables.ts";
import { boundTold, partTold, type Told, tells } from "./told.ts";
import { keyOf, lineOf, utf8 } from "./values.ts";

/** Whether a project published a case, and the number of its newest edition; `null` for a case it did not. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function newestOf(shelf: Shelf, of: string): number | null {
  const { publication } = shelf.state.given;
  const newest = editionsOf(publication, of as Id<"CASE">).at(-1);
  if (newest === undefined) return null;
  const edition = publishedEdition(publication, { case: of as Id<"CASE">, edition: newest.edition });
  return edition.ok && edition.value.project === shelf.project ? newest.edition : null;
}

// ---- starting ----

// canon:mhq2kj — Draft a review copy
export const startRun: RunOf<typeof C.startDraft> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const place = entered(state, ctx, args.project);
  if (place === null) return refuse("project_unknown");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const { shelf } = place;
  const newest = args.case === null ? null : newestOf(shelf, args.case);
  if (args.case !== null && newest === null) return refuse("case_unknown");
  const given = args.title === null ? null : lineOf(args.title, DRAFT_LIMITS.line);
  if (given !== null && !given.ok) return refuse("text_malformed", tells(partTold("title"), ...(given.facts ?? [])));
  const title = given === null ? null : given.value;
  const carried = newest === null ? null : carriedFrom(shelf, { case: args.case as Id<"CASE">, edition: newest });
  const { id, stamps } = shelf.write(ctx.caller, (tx) => {
    const at = state.instant();
    const id = must(allocateId(tx, CASE_DRAFT_ID, new Date(state.now()).getUTCFullYear(), null), "a draft's id");
    const order = nextChange(tx, shelf);
    runIn(
      tx,
      sql`INSERT INTO ${DRAFT} (project, draft, case_id, started_by, started_at, author, aside, changed, changed_what, changed_at, changed_by) VALUES (${shelf.project}, ${id}, ${args.case}, ${ctx.caller}, ${at}, ${ctx.caller}, 0, ${order}, 'words', ${at}, ${ctx.caller})`,
    );
    noteWork(tx, shelf, id);
    const words: Readonly<Record<string, unknown>> = {
      ...carried?.words,
      ...(title === null ? {} : { title }),
    };
    const stamps = PARTS.flatMap((part) => {
      const isWritten = Object.hasOwn(words, part);
      const isGiven = part === "title" && title !== null;
      const stamp = newStamp(shelf);
      putPart(tx, shelf, id, part, {
        words: (isWritten ? words[part] : null) as C.DraftWords[typeof part],
        removed: null,
        stamp,
        by: isWritten ? ctx.caller : null,
        at: isWritten ? at : null,
        began: isWritten && !isGiven ? (carried?.began(part) ?? null) : null,
      });
      return isWritten ? [{ part, stamp }] : [];
    });
    const begun = readDraft(shelf, id);
    if (begun === null) throw new TypeError("case-drafts: a draft begun is not held");
    state.keeper.takeAway(tx, placeOf(shelf, begun));
    return { id, stamps };
  });
  return accept({ draft: id, stamps, drawn: await evidenceOf(shelf, ctx, id, "draw") });
};

// ---- writing ----

type Made = {
  readonly part: C.DraftPart;
  readonly was: C.PartShown<C.DraftPart>;
  readonly now: C.PartShown<C.DraftPart>;
};
/** Parts of a draft judged, and not yet written: each that changes, with how the draft stands before and after. */
type Judged = {
  readonly before: C.DraftParts;
  readonly after: C.DraftParts;
  readonly changes: readonly Made[];
  readonly isReworded: boolean;
  readonly stamps: C.DraftWritten["stamps"];
};
export type Put = {
  readonly part: C.DraftPart;
  readonly words: C.DraftWordsAsked[C.DraftPart];
  readonly over: string;
  readonly began: C.Began | "clear" | null;
  /** Whether a proposal is taken up by it. */
  readonly isTaken?: true;
};

/** Judges parts of a draft that an act is to write, all or none. It runs before the act's transaction, since the keeper
 *  of copies is asked what the member may see and which comments stand. */
// canon:343836 — A write over a stale base is never silently applied
export function judgeParts(
  ctx: CallContext,
  { shelf, draft }: Reached,
  puts: readonly Put[],
): Outcome<Judged, C.DraftMoved | PartRefused, Told> {
  const parts = partsOf(shelf, draft.id);
  const moved = puts.filter(({ part, over }) => parts[part].stamp !== over);
  if (moved.length > 0) return refuse("draft_moved", tells(...moved.map(({ part }) => partTold(part))));
  const leftOut = puts.find(({ part }) => part === "left_out")?.words as C.DraftWordsAsked["left_out"] | undefined;
  const exclusions =
    leftOut === undefined || leftOut === null ? null : exclusionsOf(shelf, leftOut.exclusions, parts.left_out);
  if (exclusions !== null && !exclusions.ok) return exclusions;
  // What is written now may cite what this same write leaves out, or no longer does.
  const named = leftOut === undefined ? (parts.left_out.words?.exclusions ?? []) : (exclusions?.value ?? []);
  const { stands } = draft;
  const { publication } = shelf.state.given;
  const last = stands.as === "new_case" ? null : (editionsOf(publication, stands.case).at(-1)?.publishedAt ?? null);
  const against: Against = {
    shelf,
    ctx,
    eyes: new Eyes(shelf, ctx),
    draft: draft.id,
    stands,
    parts,
    exclusions: new Set(named.map(({ key }) => key)),
  };
  let now = parts;
  let isReworded = false;
  const changes: Made[] = [];
  for (const { part, words, began, isTaken = false } of puts) {
    const judged = judgePart(against, part, words, exclusions?.value ?? null);
    if (!judged.ok) return judged;
    const was = parts[part] as C.PartShown<typeof part>;
    const isOwnAct = (isTaken && was.by !== ctx.caller) || (judged.value !== null && isConfirmed(part, was, last));
    const made = rewritten(shelf, ctx.caller, part, was, judged.value, began, isOwnAct);
    now = { ...now, [part]: made.now };
    isReworded ||= made.isReworded;
    if (made.isChanged) changes.push({ part, was, now: made.now });
  }
  // The size would count what the member may not see.
  if (isPastDocument(now)) return refuse("too_many", tells(boundTold(CASE_LIMITS.documentBytes)));
  const stamps = puts.map(({ part }) => ({ part, stamp: now[part].stamp }));
  return accept({ before: parts, after: now, changes, isReworded, stamps });
}

/** Writes parts judged, in the open transaction of an act on their draft, and takes the evidence away. */
export function writeParts(tx: Transaction, ctx: CallContext, { shelf, draft }: Reached, judged: Judged): void {
  const { before, after, changes, isReworded } = judged;
  for (const { part, was, now } of changes) {
    keep(tx, shelf, draft.id, ctx.caller, { [part]: was });
    putPart(tx, shelf, draft.id, part, now);
  }
  if (after.account !== before.account) closeFlags(tx, shelf, draft.id, before.account, after.account);
  // canon:8rgn3f — A review copy's author does not move with its date
  if (isReworded)
    runIn(tx, sql`UPDATE ${DRAFT} SET author = ${ctx.caller} WHERE project = ${shelf.project} AND draft = ${draft.id}`);
  touch(tx, shelf, draft.id, changes.length > 0 ? "words" : "evidence", ctx.caller);
  shelf.state.keeper.takeAway(tx, placeOf(shelf, draft));
}
/** Whether a draft's own words are already longer than a whole case document may be. */
const isPastDocument = (parts: C.DraftParts): boolean =>
  PARTS.reduce((bytes, part) => bytes + (parts[part].words === null ? 0 : utf8(keyOf(parts[part].words)).length), 0) >
  CASE_LIMITS.documentBytes;

export const writeRun: RunOf<typeof C.writeDraft> = async (state, ctx, args) => {
  const names = args.parts.map(({ part }) => part);
  if (names.length === 0 || new Set(names).size < names.length) return refuse("arguments_malformed");
  const first = reach(state, ctx, args.project, args.draft, WRITES);
  if (!first.ok) return first;
  const { shelf, draft, isOwner } = first.value;
  // canon:1m777p — The acknowledgment is authored by the publisher, never prefilled
  // canon:ybm701 — The publisher is the owner whose signature commits the case
  if (names.includes("acknowledgment") && !isOwner) return refuse("not_an_owner", tells(partTold("acknowledgment")));
  const people = args.parts.find(({ part }) => part === "people")?.words as C.DraftWordsAsked["people"] | undefined;
  const { words: before } = partsOf(shelf, draft.id).people;
  if (
    !isOwner &&
    people !== undefined &&
    (givesReason(people ?? [], before ?? []) || letsOut(people ?? [], before ?? []))
  )
    return refuse("not_an_owner", tells(partTold("people")));
  // canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
  const never = args.parts.find(({ part, began }) => began !== null && !isDraftable(part));
  if (never !== undefined) return refuse("never_drafted", tells(partTold(never.part)));
  const judged = judgeParts(ctx, first.value, args.parts as readonly Put[]);
  if (!judged.ok) return judged;
  shelf.write(ctx.caller, (tx) => writeParts(tx, ctx, first.value, judged.value));
  return accept({
    draft: draft.id,
    stamps: judged.value.stamps,
    ...(await evidenceWritten(shelf, ctx, draft.id)),
  });
};

// ---- moving, setting aside ----

export const setCaseRun: RunOf<typeof C.setDraftCase> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, ENDS);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  if (args.case === draft.caseId) {
    const drawn = await evidenceOf(shelf, ctx, draft.id, "ask");
    return accept({ draft: draft.id, stands: draft.stands, grantsEnded: 0, drawn });
  }
  if (keyOf(args.from) !== keyOf(draft.stands)) return refuse("draft_moved");
  if (args.case !== null && newestOf(shelf, args.case) === null) return refuse("case_unknown");
  const grantsEnded = shelf.write(ctx.caller, (tx) => {
    const found = placeOf(shelf, draft);
    const ended = state.keeper.endLinks(tx, found, { how: "draft_moved", by: ctx.caller, at: state.instant() });
    state.keeper.takeAway(tx, found);
    const [project, id] = [shelf.project, draft.id];
    // What it held for the case it leaves is that case's draft as it stood.
    keep(tx, shelf, id, ctx.caller);
    runIn(tx, sql`UPDATE ${DRAFT} SET case_id = ${args.case} WHERE project = ${project} AND draft = ${id}`);
    runIn(tx, sql`DELETE FROM ${NAMING} WHERE project = ${project} AND draft = ${id}`);
    // canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
    putPart(tx, shelf, id, "left_out", { ...partsOf(shelf, id).left_out, stamp: newStamp(shelf) });
    touch(tx, shelf, id, "case", ctx.caller);
    return ended;
  });
  const drawn = await evidenceOf(shelf, ctx, draft.id, "draw");
  const { stands } = readDraft(shelf, draft.id) ?? draft;
  return accept({ draft: draft.id, stands, grantsEnded, drawn });
};

export const asideRun: RunOf<typeof C.setDraftAside> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, ENDS);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const grantsEnded = shelf.write(ctx.caller, (tx) => {
    const how = { how: "draft_aside", by: ctx.caller, at: state.instant() } as const;
    const ended = state.keeper.endLinks(tx, placeOf(shelf, draft), how);
    setAside(tx, shelf, draft.id, true);
    return ended;
  });
  return accept({ draft: draft.id, grantsEnded });
};
function setAside(tx: Transaction, shelf: Shelf, draft: string, isAside: boolean): void {
  runIn(tx, sql`UPDATE ${DRAFT} SET aside = ${isAside ? 1 : 0} WHERE project = ${shelf.project} AND draft = ${draft}`);
  noteWork(tx, shelf, draft);
}

export const takeUpRun: RunOf<typeof C.takeUpDraft> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, RESUMES);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  shelf.write(ctx.caller, (tx) => setAside(tx, shelf, draft.id, false));
  return accept({ draft: draft.id });
};
