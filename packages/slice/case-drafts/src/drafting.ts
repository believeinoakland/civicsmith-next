// Writing a draft: starting one, writing its parts, moving it to another case, drawing its copy again, and setting it
// aside. Each act is one commit, which takes the evidence away where it changes what that was held to; the evidence is
// then drawn again for the member who acted.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import { CASE_LIMITS } from "@civicsmith/slice-case-document";
import { editionsOf, publishedEdition } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { carriedFrom } from "./carrying.ts";
import {
  type Draft,
  ENDS,
  endGrants,
  entered,
  isSession,
  nextIn,
  noteWork,
  RESUMES,
  type Reached,
  reach,
  readDraft,
  touch,
  WRITES,
} from "./drafts.ts";
import { beginDrawing, draw, standingEvidence } from "./drawing.ts";
import { closeFlags } from "./flags.ts";
import { CASE_DRAFT_ID } from "./ids.ts";
import { type Against, exclusionsOf, judgePart, type PartRefused } from "./judge.ts";
import { keep } from "./keeping.ts";
import { DRAFT_LIMITS } from "./limits.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isDraftable, newStamp, PARTS, partsOf, putPart, rewritten } from "./parts.ts";
import type { RunOf } from "./runs.ts";
import { Eyes } from "./sight.ts";
import { runIn, type Shelf } from "./state.ts";
import { DRAFT, NAMING } from "./tables.ts";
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
  const title = args.title === null ? null : lineOf(args.title, DRAFT_LIMITS.line);
  if (args.title !== null && title === null) return refuse("text_malformed");
  const carried = newest === null ? null : carriedFrom(shelf, { case: args.case as Id<"CASE">, edition: newest });
  const { id, stamps } = shelf.write(ctx.caller, (tx) => {
    const at = state.instant();
    const id = must(allocateId(tx, CASE_DRAFT_ID, new Date(state.now()).getUTCFullYear(), null), "a draft's id");
    const order = nextIn(tx, shelf, "draft");
    runIn(
      tx,
      sql`INSERT INTO ${DRAFT} (project, draft, case_id, epoch, started_by, started_at, author, aside, changed, changed_what, changed_at, changed_by) VALUES (${shelf.project}, ${id}, ${args.case}, 1, ${ctx.caller}, ${at}, ${ctx.caller}, 0, ${order}, 'words', ${at}, ${ctx.caller})`,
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
    return { id, stamps };
  });
  return accept({ draft: id, stamps, drawn: await draw(shelf, ctx, id) });
};

// ---- writing ----

type Written = { readonly stamps: C.DraftWritten["stamps"] };
export type Put = {
  readonly part: C.DraftPart;
  readonly words: C.DraftWordsAsked[C.DraftPart];
  readonly over: string;
  readonly began: C.Began | "clear" | null;
  /** Whether a proposal is taken up by it. */
  readonly isTaken?: true;
};

/** Writes parts of a draft, all or none, in the open transaction of an act on it, and takes the evidence away. */
// canon:343836 — A write over a stale base is never silently applied
export function writeParts(
  tx: Transaction,
  ctx: CallContext,
  { shelf, draft }: Reached,
  puts: readonly Put[],
): Outcome<Written, C.DraftMoved | PartRefused> {
  const parts = partsOf(shelf, draft.id);
  if (puts.some(({ part, over }) => parts[part].stamp !== over)) return refuse("draft_moved");
  const leftOut = puts.find(({ part }) => part === "left_out")?.words as C.DraftWordsAsked["left_out"] | undefined;
  const exclusions =
    leftOut === undefined || leftOut === null ? null : exclusionsOf(shelf, leftOut.exclusions, parts.left_out);
  if (exclusions !== null && !exclusions.ok) return exclusions;
  // What is written now may cite what this same write leaves out, or no longer does.
  const named = leftOut === undefined ? (parts.left_out.words?.exclusions ?? []) : (exclusions?.value ?? []);
  const against: Against = {
    shelf,
    ctx,
    eyes: new Eyes(shelf, ctx),
    draft: draft.id,
    stands: draft.stands,
    parts,
    exclusions: new Set(named.map(({ key }) => key)),
  };
  let now = parts;
  let isReworded = false;
  let isChanged = false;
  for (const { part, words, began, isTaken = false } of puts) {
    const judged = judgePart(against, part, words, exclusions?.value ?? null);
    if (!judged.ok) return judged;
    const was = parts[part] as C.PartShown<typeof part>;
    const made = rewritten(shelf, ctx.caller, part, was, judged.value, began, isTaken);
    now = { ...now, [part]: made.now };
    isReworded ||= made.isReworded;
    isChanged ||= made.isChanged;
    if (!made.isChanged) continue;
    keep(tx, shelf, draft.id, ctx.caller, { [part]: was });
    putPart(tx, shelf, draft.id, part, made.now);
  }
  if (isPastDocument(now)) return refuse("too_many");
  if (now.account !== parts.account) closeFlags(tx, shelf, draft.id, parts.account, now.account);
  settle(tx, shelf, draft, ctx.caller, isChanged ? "words" : "evidence", isReworded);
  return accept({ stamps: puts.map(({ part }) => ({ part, stamp: now[part].stamp })) });
}
/** Whether a draft's own words are already longer than a whole case document may be. */
const isPastDocument = (parts: C.DraftParts): boolean =>
  PARTS.reduce((bytes, part) => bytes + (parts[part].words === null ? 0 : utf8(keyOf(parts[part].words)).length), 0) >
  CASE_LIMITS.documentBytes;

/** Dates the copy by an act on the draft, whose author is new only where its words are, and takes the evidence away. */
// canon:8rgn3f — A review copy's author does not move with its date
function settle(
  tx: Transaction,
  shelf: Shelf,
  draft: Draft,
  by: Actor,
  what: C.LastChange["what"],
  isReworded: boolean,
): void {
  if (isReworded)
    runIn(tx, sql`UPDATE ${DRAFT} SET author = ${by} WHERE project = ${shelf.project} AND draft = ${draft.id}`);
  touch(tx, shelf, draft.id, what, by);
  beginDrawing(tx, shelf, draft.id);
}

export const writeRun: RunOf<typeof C.writeDraft> = async (state, ctx, args) => {
  const names = args.parts.map(({ part }) => part);
  if (names.length === 0 || new Set(names).size < names.length) return refuse("arguments_malformed");
  const first = reach(state, ctx, args.project, args.draft, WRITES);
  if (!first.ok) return first;
  const { shelf, draft, isOwner } = first.value;
  // canon:1m777p — The acknowledgment is authored by the publisher, never prefilled
  // canon:ybm701 — The publisher is the owner whose signature commits the case
  if (names.includes("acknowledgment") && !isOwner) return refuse("not_an_owner");
  // canon:dfk3b4 — Whether a draft is a justification is decided by the field it is for, not by the kind of draft
  if (args.parts.some(({ part, began }) => began !== null && !isDraftable(part))) return refuse("never_drafted");
  const done = shelf.transact(ctx.caller, (tx) => writeParts(tx, ctx, first.value, args.parts as readonly Put[]));
  if (!done.ok) return done;
  return accept({ draft: draft.id, stamps: done.value.stamps, drawn: await draw(shelf, ctx, draft.id) });
};

// ---- moving, drawing again, setting aside ----

export const setCaseRun: RunOf<typeof C.setDraftCase> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, ENDS);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  if (args.case === draft.caseId) {
    const { drawn } = standingEvidence(shelf, draft).drawn;
    return accept({ draft: draft.id, stands: draft.stands, grantsEnded: 0, drawn });
  }
  if (keyOf(args.from) !== keyOf(draft.stands)) return refuse("draft_moved");
  if (args.case !== null && newestOf(shelf, args.case) === null) return refuse("case_unknown");
  const grantsEnded = shelf.write(ctx.caller, (tx) => {
    const ended = endGrants(tx, shelf, draft, { how: "draft_moved", by: ctx.caller, at: state.instant() });
    const [project, id] = [shelf.project, draft.id];
    // What it held for the case it leaves is that case's draft as it stood.
    keep(tx, shelf, id, ctx.caller);
    runIn(tx, sql`UPDATE ${DRAFT} SET case_id = ${args.case} WHERE project = ${project} AND draft = ${id}`);
    runIn(tx, sql`DELETE FROM ${NAMING} WHERE project = ${project} AND draft = ${id}`);
    // canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
    putPart(tx, shelf, id, "left_out", { ...partsOf(shelf, id).left_out, stamp: newStamp(shelf) });
    settle(tx, shelf, draft, ctx.caller, "case", false);
    return ended;
  });
  const drawn = await draw(shelf, ctx, draft.id);
  const { stands } = readDraft(shelf, draft.id) ?? draft;
  return accept({ draft: draft.id, stands, grantsEnded, drawn });
};

export const drawRun: RunOf<typeof C.drawCopy> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, WRITES);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  shelf.write(ctx.caller, (tx) => settle(tx, shelf, draft, ctx.caller, "evidence", false));
  return accept({ draft: draft.id, drawn: await draw(shelf, ctx, draft.id) });
};

export const asideRun: RunOf<typeof C.setDraftAside> = async (state, ctx, args) => {
  const reached = reach(state, ctx, args.project, args.draft, ENDS);
  if (!reached.ok) return reached;
  const { shelf, draft } = reached.value;
  const grantsEnded = shelf.write(ctx.caller, (tx) => {
    setAside(tx, shelf, draft.id, true);
    return endGrants(tx, shelf, draft, { how: "draft_aside", by: ctx.caller, at: state.instant() });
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
