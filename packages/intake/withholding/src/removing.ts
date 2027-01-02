// A document removed for good, with all that every package keeps of it.
import { forgetDocument } from "@civicsmith/intake-attestations";
import { armCapture, documentsSeen, forgetCaptured, INFORMATION_ID, WORDS_MAX } from "@civicsmith/intake-capture";
import { letFilesGo } from "@civicsmith/intake-captured-files";
import { forgetGathered } from "@civicsmith/intake-gathering";
import { forgetReviewed } from "@civicsmith/intake-review";
import { type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { tellFileGone } from "@civicsmith/kernel-provenance";
import { expungedSeen, wholeExpunging } from "@civicsmith/kernel-record";
import {
  append,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { holderGone, holdersYet, keepBeside, untoldOf } from "./remains.ts";
import { actRefused, addressIn, factsOf, isSeen, isSession, keep, nextNumber, runIn, type State } from "./state.ts";
import { APPROVAL, CANDIDATE, COPY_REFUSED, COPY_WENT, PASSAGE, PUBLISHED_IN, REDACTION, REMOVED } from "./tables.ts";
import { accept, isReason, isSaid, isWords, must, refuse } from "./values.ts";

type Expunging = { readonly document: string; readonly ground: ExpungeGround; readonly reason: string };

/** Whether a ground names no order or demand where it needs one. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const isIncomplete = (ground: ExpungeGround): boolean =>
  (ground.ground === "court_order" && !isSaid(ground.order)) ||
  (ground.ground === "lawful_demand" && !(isSaid(ground.demandKind) && isSaid(ground.demand)));
/** Whether the words of a ground and the reason can be kept. */
export function areWords(ground: ExpungeGround, reason: string): boolean {
  const { ground: _, ...named } = ground;
  return [reason, ...Object.values(named)].every((words) => isWords(words, WORDS_MAX));
}
/** Why a litigation hold keeps a document from being removed on a ground. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function holdRefused(ground: ExpungeGround, hold: HoldAnswer): HoldInPlace | HoldUnknown | null {
  if (ground.ground !== "confidential" || hold.stands === false) return null;
  return hold.stands === null ? "hold_unknown" : "hold_in_place";
}

/** Removes a document, in the order that the contract's head states, in the open transaction of an act that has judged
 *  all of it. A throw by any package undoes the whole act. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
export function remove(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { document: named, ground, reason }: Expunging,
  hold: HoldAnswer,
): C.DocumentExpunged {
  const { given } = state;
  const document = named as Id<string>;
  const by = ctx.caller;
  const [facts] = factsOf(state, [document]);
  const [seen] = documentsSeen(given.captureHold, ctx, [document]);
  if (!facts || !seen) throw new TypeError("withholding: the document to remove is not one the call sees");
  const { capture } = seen;
  const isAsked = capture !== null && ground.ground !== "confidential";

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  const untold = isAsked ? untoldOf(state, document) : [];
  const places = isAsked && state.published !== null ? state.published(capture) : [];
  forgetAbove(state, tx, document, { ground, by }, hold, "document");
  forgetGathered(given.gathering, tx, document, ground, by, hold, "document");
  forgetReviewed(given.reviewing, tx, document, ground, by, hold, "document");
  forgetDocument(given.attesting, tx, document);
  const gone = forgetCaptured(given.captureHold, tx, ctx, document, ground, reason, hold);

  forgetOwn(state, tx, document, ground, by, hold);
  const at = state.instant();
  const removal = keepRemoval(tx, document, { ground, by }, hold, at, false);
  keep(tx, "removed", at);
  places.forEach((place, i) => {
    must(append(tx, PUBLISHED_IN, { removal, i, document, place: JSON.stringify(place) }), "a place in public");
  });
  if (capture !== null)
    keepBeside(state, tx, removal, {
      document,
      captures: [capture, ...untold],
      limitedTo: facts.limitedTo,
      ground,
      numbers: [
        ...gone.removals,
        ...untold.flatMap((file) => tellFileGone(given.provenance, tx, document, file) ?? []),
      ],
    });
  return {
    expunged: facts.document,
    ground,
    underHold: hold.stands !== false,
    cutFrom: gone.cutFrom as DocumentIds,
    stillHeld: holdersYet(state, removal).filter((holder) => isSeen(state, ctx, holder)),
  };
}
type Act = { readonly ground: ExpungeGround; readonly by: CallContext["caller"] };
/** Has every package above remove what it holds of a document that goes, or of the file of one that stays, of which
 *  those that keep the document's name alone hold nothing. */
export function forgetAbove(
  state: State,
  tx: Transaction,
  document: Id<string>,
  { ground, by }: Act,
  hold: HoldAnswer,
  goes: Parameters<C.DocumentForgetter>[5],
): void {
  const { forgetters, namesAlone = [] } = state.given;
  for (const owner of forgetters) {
    const forget = state.forgetters.get(owner);
    if (forget === undefined) throw new TypeError(`withholding: ${owner} has not said how it forgets a document`);
    if (goes === "document" || !namesAlone.includes(owner)) forget(tx, document, ground, by, hold, goes);
  }
}
/** Keeps a removal, of a document or of a passage out of one that stays, and answers its number. */
export function keepRemoval(
  tx: Transaction,
  document: string,
  { ground, by }: Act,
  hold: HoldAnswer,
  at: Instant,
  isPassage: boolean,
): number {
  const n = nextNumber(tx, REMOVED.name);
  const stood = hold.stands === null ? "unknown" : hold.stands ? "in_place" : "none";
  const row = {
    n,
    document,
    ground: JSON.stringify(ground),
    by_actor: by,
    at,
    hold: stood,
    passage: Number(isPassage),
  };
  must(append(tx, REMOVED, row), "a removal");
  return n;
}
type DocumentIds = C.DocumentExpunged["cutFrom"];

/** Removes what this package itself holds of a document: the redactions made of it with the files that wait, the places
 *  flagged on it, and the approval by which it became a document. Only its own rows are expunged, since the hold was
 *  asked of it alone: that another document was redacted, where, why and by whom stays with that one, less what tells
 *  what this copy held; and who approved a copy that stays goes with that copy. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function forgetOwn(
  state: State,
  tx: Transaction,
  document: Id<string>,
  ground: ExpungeGround,
  by: CallContext["caller"],
  hold: HoldAnswer,
): void {
  letFilesGo(state.given.fileHold, tx, { document, as: "waiting_copy", copy: null }, null);
  for (const table of [REDACTION, CANDIDATE, COPY_REFUSED]) removeFrom(tx, table, { document }, { ground, by }, hold);
  runIn(
    tx,
    sql`UPDATE ${REDACTION} SET state = 'gone', copy = NULL, bytes = NULL, media_type = NULL, told = NULL WHERE redaction IN (SELECT redaction FROM ${APPROVAL} WHERE document = ${document})`,
  );
  for (const table of [APPROVAL, PASSAGE]) removeFrom(tx, table, { document }, { ground, by }, hold);
  holderGone(tx, document);
  runIn(tx, sql`DELETE FROM ${COPY_WENT} WHERE document = ${document}`);
}
const removeFrom = (
  tx: Transaction,
  table: TableDeclaration,
  key: { readonly document: string; readonly redaction?: string },
  { ground, by }: Act,
  hold: HoldAnswer,
): void => {
  const left = expunge(tx, table, key, ground, by, hold);
  if (!left.ok && left.code !== "nothing_to_expunge") must(left, `an expunging from ${table.name}`);
};
/** Removes what stands of a document's file by a place in it, where the document stays: the redactions that wait, with
 *  their files, and the places flagged. A redaction whose copy was approved stays, with what was withheld, why and by
 *  whom. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export function forgetWaiting(state: State, tx: Transaction, document: Id<string>, act: Act, hold: HoldAnswer): void {
  letFilesGo(state.given.fileHold, tx, { document, as: "waiting_copy", copy: null }, null);
  for (const row of state.rows(
    sql`SELECT redaction FROM ${REDACTION} WHERE document = ${document} AND state = 'waiting'`,
  ))
    removeFrom(tx, REDACTION, { document, redaction: String(row.redaction) }, act, hold);
  for (const table of [CANDIDATE, COPY_REFUSED]) removeFrom(tx, table, { document }, act, hold);
}

/** The ops' act: judged, then judged again under the hold's answer, since anything may have changed while it was asked. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export async function expungeRun(state: State, ctx: CallContext, args: Expunging) {
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    if (!isSeen(state, ctx, args.document)) return refuse("document_unknown");
    if (isIncomplete(args.ground)) return refuse("ground_incomplete");
    if (args.ground.ground === "lawful_demand" && !state.given.demandKnown(args.ground.demandKind))
      return refuse("demand_kind_unlisted");
    const isAddress = addressIn(state, ctx, args.document, args.reason) !== null;
    if (!areWords(args.ground, args.reason) || !isReason(args.reason) || isAddress) return refuse("words_malformed");
    return accept(true);
  };
  const first = judge();
  if (!first.ok) return first;
  const over = { form: "bundle", bundle: args.document as Id<string> } as const;
  const done = await askHoldOf(state.given.store, { over, ground: args.ground.ground }, (hold) =>
    state.transact(ctx, (tx) => {
      const judged = judge();
      if (!judged.ok) return judged;
      const stopped = holdRefused(args.ground, hold);
      return stopped === null ? accept(remove(state, tx, ctx, args, hold)) : refuse(stopped);
    }),
  );
  if (done.ok) await armCapture(state.given.capturing);
  return done;
}

/** What the record tells of a document that went, to a call that could see it then. The act is the record's own of that
 *  removal, and not looked for among the rows here by its instant. The record would answer of an observation too. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function removalToldRun(
  state: State,
  ctx: CallContext,
  { document: named }: { readonly document: string },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const document = named as Id<string>;
  if (!parseId(INFORMATION_ID, document).ok) return refuse("document_unknown");
  const at = expungedSeen(state.given.record, ctx, document);
  if (at === null) return refuse("document_unknown");
  const act = wholeExpunging(state.given.record, document);
  return accept({ document, at, act: act === null ? null : { by: act.by, ground: act.ground.ground } });
}
