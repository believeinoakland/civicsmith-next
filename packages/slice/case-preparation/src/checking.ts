// What a draft's case would be and all that stands against it, shown to an owner; and how all of that stood, by which
// an owner prepares what they were shown and nothing else.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import {
  type CaseAsked,
  type CaseComposed,
  type CaseJudged,
  composeCase,
  type DraftCheck,
  judgeCase,
} from "@civicsmith/slice-case-checks";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { type DraftSeen, draftHeld } from "@civicsmith/slice-case-drafts";
import { type DraftNamed, evidenceAlike } from "@civicsmith/slice-case-evidence";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { draftFor } from "@civicsmith/slice-review-copies";
import type * as C from "../contract.ts";
import { isOpen, lastOf, stateOf } from "./held.ts";
import { isSession, positionIn, State } from "./state.ts";
import { DRAWN_CASE } from "./tables.ts";
import { accept, asJson, refuse } from "./values.ts";

/** The one door by which an owner comes to a draft that may be prepared, asked at each call and again after whatever
 *  waited, in the turn that writes (rule: who may act). */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function ownerOn(state: State, ctx: CallContext, { project, draft }: DraftNamed) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const position = positionIn(state, ctx, project);
  if (position === null) return refuse("draft_unknown");
  const held = draftHeld(state.given.caseDrafts, project as Id<string>, draft);
  if (held === null) return refuse("draft_unknown");
  if (position !== "owner") return refuse("not_an_owner");
  if (held.stands.as === "published") return refuse("draft_published");
  return held.aside ? refuse("draft_aside") : accept(held);
}

/** The case and edition a draft would be: of a new case the id drawn for the draft, `null` before its first
 *  preparation. */
export function editionOf(state: State, { project, draft, stands }: CaseAsked["draft"]): EditionRef | null {
  if (stands.as !== "new_case") return { case: stands.case, edition: stands.edition };
  const [row] = state.rows(
    project,
    sql`SELECT case_id FROM ${DRAWN_CASE} WHERE project = ${project} AND draft = ${draft}`,
  );
  return row === undefined ? null : { case: String(row.case_id) as Id<"CASE">, edition: 1 };
}
/** The prepared case that another of this edition would take the place of: the last one, while it has its check. */
export function replacedBy(state: State, project: string, as: EditionRef | null): C.PreparationId | null {
  const last = as === null ? null : lastOf(state, project, as);
  return last !== null && isOpen(stateOf(state, last).stands) ? last.preparation : null;
}

export type Checked = {
  readonly seen: DraftSeen;
  readonly composed: CaseComposed;
  readonly judged: CaseJudged;
  readonly replaces: C.PreparationId | null;
  readonly over: C.CheckedOver;
};
/** Composes the case of a draft as it stands, judges it whole, and says how all of it stood. `attested` is the id under
 *  which the owner gave their word on their ties, `null` for not yet. */
export async function checked(
  state: State,
  ctx: CallContext,
  named: DraftNamed,
  opens: C.PreparedShown["opens"],
  attested: C.PreparationId | null,
) {
  const door = ownerOn(state, ctx, named);
  if (!door.ok) return door;
  const { project } = door.value;
  // Read before anything of the case is, so that whatever moves while it is composed moved since.
  const at: Instant = state.instant();
  const read = draftFor(state.given.copies, ctx, project, named.draft);
  if (!read.ok) return read;
  const { draft, seen } = read.value;
  const as = editionOf(state, draft);
  const replaces = replacedBy(state, project, as);
  const composed = await composeCase(state.given.checking, ctx, { draft, opens, as, attested, at });
  if (!composed.ok) return composed;
  const judged = await judgeCase(state.given.checking, ctx, composed.value);
  if (!judged.ok) return judged;
  const again = ownerOn(state, ctx, named);
  if (!again.ok) return again;
  const over = overOf(state, { seen, composed: composed.value, judged: judged.value, replaces });
  return accept<Checked>({ seen, composed: composed.value, judged: judged.value, replaces, over });
}

/** What of a case says when it was composed or which edition it is, which moves without anybody's doing: when it was
 *  prepared, when the owner gave their word, the counts of what was searched, and the draft named for it. */
function standing({ preparedAt: _, case: _case, searched, ties, acknowledgments, ...rest }: Partial<CaseDocument>) {
  return {
    ...rest,
    looks: searched?.looks ?? null,
    ties: ties?.map(({ at, ...tie }) => (tie.signs ? tie : { ...tie, at })) ?? null,
    acknowledgments: acknowledgments === undefined ? null : { ...acknowledgments, draft: null },
  };
}
/** How a case stood when it was checked: everything it was composed of and everything told of it, what is withheld from
 *  the owner included, so that something they may not see refuses a later act and says no more. When any of it was read is
 *  no part of it: the owner prepares some time after they checked. */
// canon:343836 — A write over a stale base is never silently applied
function overOf(state: State, { seen, composed, judged, replaces }: Omit<Checked, "over">): C.CheckedOver {
  const { asked, document, evidence, cites, absent, wants, withheld, files, notes, evidencePins } = composed;
  const stood = {
    seen,
    opens: asked.opens,
    replaces,
    judged,
    made: standing(document ?? (evidence.facts as Partial<CaseDocument>)),
    rest: {
      undrawn: evidence.undrawn,
      cites,
      absent,
      wants,
      withheld,
      files,
      notes,
      rests: evidenceAlike(evidencePins),
    },
  };
  // On which day a standard was found to bind a body is the day it was asked, which the case says and nobody did.
  const told: unknown = JSON.parse(JSON.stringify(asJson(stood)), (key, value: unknown) =>
    key === "because" && typeof value === "string" ? value.replace(/^as of \d{4}-\d\d-\d\d, /, "") : value,
  );
  return state.sealed(asked.draft.project, "checked", told) as string as C.CheckedOver;
}

// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
export async function checkRun(state: State, ctx: CallContext, args: DraftNamed & Pick<C.PreparedShown, "opens">) {
  const made = await checked(state, ctx, args, args.opens, null);
  if (!made.ok) return made;
  return accept(answerOf(made.value));
}
const answerOf = ({ judged, composed, over, replaces }: Omit<Checked, "seen">): C.CaseChecked => ({
  ...judged,
  over,
  stands: composed.asked.draft.stands,
  replaces,
});

/** The same answer, from what the copy of a draft was just composed of for this owner, so that a save composes the case
 *  once. */
export function draftCheck(preparing: C.Preparing): DraftCheck {
  const state = State.of(preparing);
  return (ctx, composed, judged) => {
    const { draft, as } = composed.asked;
    if (!ownerOn(state, ctx, draft).ok) return null;
    const read = draftFor(state.given.copies, ctx, draft.project, draft.draft);
    if (!read.ok || JSON.stringify(read.value.draft) !== JSON.stringify(draft)) return null;
    const now = editionOf(state, draft);
    // The copy of a new case is composed without the id that was drawn for it, and a preparation with it.
    if ((now?.case ?? null) !== (as?.case ?? null)) return null;
    const replaces = replacedBy(state, draft.project, now);
    const over = overOf(state, { seen: read.value.seen, composed, judged, replaces });
    return answerOf({ judged, composed, over, replaces });
  };
}
