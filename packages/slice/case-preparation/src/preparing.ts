// Preparing a case, in the order the contract gives (its section "a case prepared, checked and held"). What waits comes
// before the one transaction that records the case, and nothing is written before it but the ids drawn and the owner's
// word on their ties, which the same owner's next attempt takes up.
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { allocateId, sql } from "@civicsmith/kernel-store";
import { judgeCaseNow } from "@civicsmith/slice-case-checks";
import { nameDraft } from "@civicsmith/slice-case-drafts";
import type { DraftNamed } from "@civicsmith/slice-case-evidence";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { drawCaseId } from "@civicsmith/slice-publication";
import { attestTies } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { type Checked, checked, editionOf, ownerOn, replacedBy } from "./checking.ts";
import { PREPARATION_ID } from "./declare.ts";
import { type Ended, type FindingHeld, lastOf, type Pinned, rulesMoved, stateOf, wordsOf } from "./held.ts";
import { shownAgain } from "./shown.ts";
import { nextAct, putPieces, runIn, type State } from "./state.ts";
import { CASE_TEXT, DEALT, DRAWN_CASE, DRAWN_PREPARATION, PINNED, PREPARED, WITHHELD } from "./tables.ts";
import { accept, json, must, refuse } from "./values.ts";
import { drawSecret, veiled } from "./veil.ts";
import { writeVoid } from "./voiding.ts";

export type PrepareArgs = DraftNamed &
  Pick<C.PreparedShown, "opens"> & { readonly over: string; readonly noUndeclaredTie: boolean };

// canon:v3y5jf — An owner may run a case through every publication check and hold it unsigned
// canon:36t8tj — The checks before signing
export async function prepareRun(state: State, ctx: CallContext, args: PrepareArgs) {
  const door = ownerOn(state, ctx, args);
  if (!door.ok) return door;
  // canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
  if (!args.noUndeclaredTie) return refuse("ties_unattested");
  const shown = await checked(state, ctx, args, args.opens, null);
  if (!shown.ok) return shown;
  const first = asShown(shown.value, args);
  if (!first.ok) return first;

  const preparation = drawIds(state, ctx, shown.value);
  if (!preparation.ok) return preparation;
  const entities = shown.value.judged.concerns.map(({ entity }) => entity as string);
  const attested = await call(state.given.ops, ctx, attestTies, { work: preparation.value, entities });
  if (!attested.ok) {
    // Someone the case concerned was merged or removed since: it is read again. Any other refusal is a defect here.
    if (attested.code === "entity_refused") return refuse("check_moved");
    throw new TypeError(`case-preparation: the owner's word on their ties was refused (${attested.code})`);
  }

  const made = await checked(state, ctx, args, args.opens, preparation.value);
  if (!made.ok) return made;
  const second = asShown(made.value, args);
  if (!second.ok) return second;
  // What has moved up to here and only a session can weigh is weighed by judging the case once more, whole; so nothing
  // up to this mark is untold again.
  const { checking } = state.given;
  const before = judgeCaseNow(checking, ctx, made.value.composed, null);
  if (before.faults.length > 0 || before.moved.causes.length > 0) return refuse("check_moved");
  if (before.moved.untold) {
    const weighed = await checked(state, ctx, args, args.opens, preparation.value);
    if (!weighed.ok) return weighed;
    const third = asShown(weighed.value, args);
    if (!third.ok) return third;
  }
  return record(state, ctx, args, made.value, preparation.value, before);
}
/** Whether a case is as the owner was shown it, and ready. */
// canon:343836 — A write over a stale base is never silently applied
const asShown = ({ over, judged }: Checked, args: PrepareArgs) =>
  (over as string) !== args.over ? refuse("check_moved") : judged.ready ? accept(true) : refuse("case_not_ready");

/** The ids this owner's next preparation of the draft goes under, drawn where none is kept, in a commit of their own.
 *  A new case's is the draft's for good; the prepared case's is this owner's, so that their word is of it alone. */
// canon:dcw5xt — An id carries no count and is never issued again
function drawIds(state: State, ctx: CallContext, { composed }: Checked) {
  const { draft } = composed.asked;
  const { project } = draft;
  const isNew = editionOf(state, draft) === null;
  const drawn = isNew ? must(drawCaseId(state.given.publication), "a case's id") : null;
  return state.transact(ctx, project, (tx) => {
    const again = ownerOn(state, ctx, draft);
    if (!again.ok) return again;
    if (drawn !== null)
      runIn(
        tx,
        sql`INSERT INTO ${DRAWN_CASE} (project, draft, case_id) VALUES (${project}, ${draft.draft}, ${drawn}) ON CONFLICT DO NOTHING`,
      );
    const [kept] = runIn(
      tx,
      sql`SELECT preparation FROM ${DRAWN_PREPARATION} WHERE project = ${project} AND draft = ${draft.draft} AND by_actor = ${ctx.caller}`,
    );
    if (kept !== undefined) return accept(String(kept.preparation) as C.PreparationId);
    const year = new Date(state.given.clock.now()).getUTCFullYear();
    const id: C.PreparationId = must(allocateId(tx, PREPARATION_ID, year, null), "a prepared case's id");
    runIn(
      tx,
      sql`INSERT INTO ${DRAWN_PREPARATION} (project, draft, by_actor, preparation) VALUES (${project}, ${draft.draft}, ${ctx.caller}, ${id})`,
    );
    return accept(id);
  });
}

/** Records the case, in the turn after the last wait: it is judged once more without waiting; and in one commit the
 *  draft is named for the edition, the case before it voided, and this one written, together or not at all. Whatever is
 *  read of others is read before that commit is opened, and nothing comes between. */
// canon:cs1yvh — A draft is bound to its case only by the publisher's named act
function record(
  state: State,
  ctx: CallContext,
  args: PrepareArgs,
  { seen, composed, replaces }: Checked,
  preparation: C.PreparationId,
  before: ReturnType<typeof judgeCaseNow>,
) {
  const { given } = state;
  const { asked, document, text, withheld, files, notes, pins, evidencePins } = composed;
  const as = asked.as;
  if (document === null || text === null || as === null) return refuse("case_not_ready");
  const { project, draft, stands } = asked.draft;
  const door = ownerOn(state, ctx, args);
  if (!door.ok) return door;
  if (replacedBy(state, project, as) !== replaces) return refuse("check_moved");
  const now = judgeCaseNow(given.checking, ctx, composed, before.moved.mark);
  if (now.faults.length > 0 || now.moved.causes.length > 0 || now.moved.untold) return refuse("check_moved");
  const replaced = replacing(state, project, as);
  const words = wordsOf(door.value);
  const versions = new Map(document.chain.map((one) => [one.key, one]));
  const findings = document.findings.flatMap(({ key, role }): FindingHeld[] => {
    const one = versions.get(key);
    return one === undefined
      ? []
      : [{ finding: one.inquiry as FindingHeld["finding"], version: one.version, role, key }];
  });

  const recorded = state.transact(ctx, project, (tx) => {
    // Of one act sent twice, or two owners over one check, the first takes the id or the place, and the second is
    // refused.
    const taken = runIn(
      tx,
      sql`DELETE FROM ${DRAWN_PREPARATION} WHERE project = ${project} AND draft = ${draft} AND by_actor = ${ctx.caller} AND preparation = ${preparation} RETURNING preparation`,
    );
    if (taken.length === 0) return refuse("check_moved");
    const named = nameDraft(given.caseDrafts, tx, ctx, project, draft, seen, as);
    if (!named.ok) {
      const { code } = named;
      return code === "draft_moved" || code === "draft_stands_elsewhere" ? refuse("check_moved") : refuse(code);
    }
    if (replaced !== null) writeVoid(state, tx, replaced.held, replaced.ended, ctx.caller, replaced.moved);
    const secret = drawSecret(state, tx, project, preparation);
    const digest = veiled(secret, "text", sha256(text));
    const pinned = json({ pins, evidencePins, files } satisfies Pinned);
    runIn(
      tx,
      sql`INSERT INTO ${PREPARED} (project, preparation, act, draft, stands, case_id, edition, by_actor, at, sha256, opens, words, findings, notes, named_at) VALUES (${project}, ${preparation}, ${nextAct(state, tx, project)}, ${draft}, ${json(stands)}, ${as.case}, ${as.edition}, ${ctx.caller}, ${asked.at}, ${digest}, ${asked.opens}, ${words}, ${json(findings)}, ${json(notes)}, ${named.value.at})`,
    );
    putPieces(tx, PINNED, project, preparation, veiled(secret, "pinned", pinned));
    putPieces(tx, WITHHELD, project, preparation, veiled(secret, "withheld", json(withheld)));
    putPieces(tx, CASE_TEXT, project, preparation, text);
    runIn(
      tx,
      sql`INSERT INTO ${DEALT} (project, preparation, mark, looked) VALUES (${project}, ${preparation}, ${json(now.moved.mark)}, ${state.instant()})`,
    );
    return accept(true);
  });
  return recorded.ok ? accept(shownAgain(state, ctx, project, preparation)) : recorded;
}
/** The case prepared before for the edition that another voids now, with every cause: whatever had moved under it, and
 *  that it was replaced; `null` where none is left to void. */
function replacing(state: State, project: Id<string>, as: EditionRef) {
  const held = lastOf(state, project, as);
  if (held === null || held.ended !== null) return null;
  const { stands, moved } = stateOf(state, held);
  if (stands.is === "published") return null;
  const [why, findings] = stands.is === "void" ? [stands.why, stands.findings] : [[], []];
  const rules = rulesMoved(held, moved);
  const ended: Ended = { why: [...new Set<C.VoidCause>([...why, "replaced"])], findings, rules };
  return { held, ended, moved };
}
