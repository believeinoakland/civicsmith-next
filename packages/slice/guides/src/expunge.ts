// Expunging what a guide says, a review of one, the reason for an act on one, or a proposal. The rows that say who
// wrote, reviewed, acted or proposed, and when, stay.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, WouldRefuse } from "@civicsmith/kernel-ops";
import {
  askHold,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type OneBundle,
  type Row,
  sql,
  type TableDeclaration,
  type WholeStore,
} from "@civicsmith/kernel-store";
import type {
  CapabilityMissing,
  GuideIsCivicsmiths,
  GuideUnknown,
  GuideWordsItem,
  NothingToExpunge,
  ProposalUnknown,
  WordsUnknown,
} from "../contract.ts";
import { move, record } from "./acts.ts";
import { find } from "./held.ts";
import { accept, refuse } from "./outcome.ts";
import { proposalRow } from "./proposals.ts";
import { shows } from "./shapes.ts";
import { all, first, mayContribute, type Refusals } from "./standing.ts";
import { type GuidesState, runIn } from "./state.ts";
import { ACT, ACT_REASON, ASIDE_REASON, GUIDE_TEXT, PROPOSAL_TEXT, REVIEW, REVIEW_WORDS, STANDING } from "./tables.ts";

type Args = { readonly item: GuideWordsItem; readonly ground: ExpungeGround };

type Code =
  | CapabilityMissing
  | GuideUnknown
  | GuideIsCivicsmiths
  | ProposalUnknown
  | WordsUnknown
  | NothingToExpunge
  | GroundIncomplete
  | HoldInPlace
  | HoldUnknown;

/** Words held in one row, by its key. */
type Words = { readonly table: TableDeclaration; readonly key: Row };

/** Where the words of an item are kept, whether or not they still are. */
function keptIn(item: GuideWordsItem): readonly Words[] {
  if ("proposal" in item) return [PROPOSAL_TEXT, ASIDE_REASON].map((table) => ({ table, key: { ...item } }));
  const { guide } = item;
  if ("review" in item) return [{ table: REVIEW_WORDS, key: { guide, n: item.review } }];
  if ("act" in item) return [{ table: ACT_REASON, key: { guide, n: item.act } }];
  return [{ table: GUIDE_TEXT, key: { guide } }];
}

/** The words of an item that are still held. */
const heldIn = (state: GuidesState, item: GuideWordsItem): readonly Words[] =>
  keptIn(item).filter(({ table, key }) => {
    const { proposal = null, guide = null, n = null } = key;
    const held =
      proposal !== null
        ? sql`SELECT 1 AS held FROM ${table} WHERE proposal = ${proposal}`
        : n !== null
          ? sql`SELECT 1 AS held FROM ${table} WHERE guide = ${guide} AND n = ${n}`
          : sql`SELECT 1 AS held FROM ${table} WHERE guide = ${guide}`;
    return state.rows(held).length > 0;
  });

/** The refusal of an item that names nothing the call may expunge the words of. */
function* itemRefusals(
  state: GuidesState,
  ctx: CallContext,
  item: GuideWordsItem,
): Refusals<GuideUnknown | GuideIsCivicsmiths | ProposalUnknown | WordsUnknown> {
  if ("proposal" in item) {
    if (proposalRow(state, ctx, item.proposal) === null) yield "proposal_unknown";
    return;
  }
  const found = find(state, item.guide);
  if (found === null) return yield "guide_unknown";
  if ("review" in item || "act" in item) {
    const [table, n] = "review" in item ? [REVIEW, item.review] : [ACT, item.act];
    if (state.rows(sql`SELECT 1 AS held FROM ${table} WHERE guide = ${item.guide} AND n = ${n}`).length === 0)
      yield "words_unknown";
  } else if ("library" in found) yield "guide_is_civicsmiths";
}

/** Whether the ground names the order or the demand it rests on. */
const groundNamed = (ground: ExpungeGround): boolean =>
  Object.entries(ground).every(([key, value]) => key === "ground" || shows(String(value)));

/** Every refusal of an expunging, in the order the act meets them. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function* refusals(state: GuidesState, ctx: CallContext, { item, ground }: Args, hold: HoldAnswer): Refusals<Code> {
  yield* mayContribute(state, ctx);
  const refused = first(itemRefusals(state, ctx, item));
  if (refused !== null) yield refused;
  else if (heldIn(state, item).length === 0) yield "nothing_to_expunge";
  if (!groundNamed(ground)) yield "ground_incomplete";
  if (ground.ground === "confidential" && hold.stands !== false)
    yield hold.stands === null ? "hold_unknown" : "hold_in_place";
}

/** What the litigation hold is asked of: the project a proposal's run was over, and the whole store for what belongs to
 *  none. */
function covering(state: GuidesState, ctx: CallContext, item: GuideWordsItem): WholeStore | OneBundle {
  const project = "proposal" in item ? (proposalRow(state, ctx, item.proposal)?.project ?? null) : null;
  return project === null ? { form: "whole" } : { form: "bundle", bundle: String(project) as OneBundle["bundle"] };
}

/** What an expunging would be refused for now. */
export const expungeForeseen = (
  state: GuidesState,
  ctx: CallContext,
  args: Args,
): Promise<readonly WouldRefuse<Code>[]> =>
  askHold(state.given.store, covering(state, ctx, args.item), (hold) => all(refusals(state, ctx, args, hold)));

/** Removes the words through the store, all or none, leaving a tombstone for each row. A guide whose text goes is
 *  retired in the same commit, and what its kind was called goes with it. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const expungeGuideWordsRun = (
  state: GuidesState,
  ctx: CallContext,
  args: Args,
): Promise<Outcome<{ readonly expunged: true }, Code>> =>
  askHold(state.given.store, covering(state, ctx, args.item), (hold) =>
    state.act<{ readonly expunged: true }, Code>(ctx.caller, (tx) => {
      const refused = first(refusals(state, ctx, args, hold));
      if (refused !== null) return refuse(refused);
      for (const { table, key } of heldIn(state, args.item)) {
        const done = expunge(tx, table, key, args.ground, ctx.caller, hold);
        if (!done.ok) throw new TypeError(`guides: an expunging judged allowed was refused (${done.code})`);
      }
      if (!("proposal" in args.item || "review" in args.item || "act" in args.item)) {
        const { guide } = args.item;
        const [stands] = runIn(tx, sql`SELECT state FROM ${STANDING} WHERE guide = ${guide}`);
        if (stands?.state === "retired") record(state, tx, ctx, guide, { did: "text_expunged" }, state.now());
        else move(state, tx, ctx, guide, "retired", { did: "text_expunged" });
        runIn(tx, sql`UPDATE ${STANDING} SET purpose = '', kind = '' WHERE guide = ${guide}`);
      }
      return accept({ expunged: true as const });
    }),
  );
