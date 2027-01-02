// Expunging what a guide says, a review of one, the reason for an act on one, or a proposal. The rows that say who
// wrote, reviewed, acted or proposed, and when, stay.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, WouldRefuse } from "@civicsmith/kernel-ops";
import {
  type Actor,
  askHoldOf,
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
  type Transaction,
  tombstonesFor,
} from "@civicsmith/kernel-store";
import { askedToForget, type LeftWordsTaker, type WordsForgetter, type WorkProposalId } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import type {
  CapabilityMissing,
  DemandKindUnlisted,
  GuideId,
  GuideIsCivicsmiths,
  GuideUnknown,
  GuideWordsItem,
  MachineBeginning,
  NothingToExpunge,
  ProposalUnknown,
  WordsExpunged,
  WordsUnknown,
} from "../contract.ts";
import { move, record } from "./acts.ts";
import { isTheAis, readsAllOf } from "./free-words.ts";
import { find } from "./held.ts";
import { PAGE_MAX } from "./limits.ts";
import { accept, must, refuse } from "./outcome.ts";
import { proposalRow, rowTold } from "./proposals.ts";
import { json, shows, textOrNull } from "./shapes.ts";
import { all, first, mayContribute, type Refusals } from "./standing.ts";
import { add, GuidesState, ITSELF, runIn } from "./state.ts";
import {
  ACT,
  ACT_REASON,
  ASIDE_REASON,
  GUIDE_TEXT,
  PROPOSAL,
  PROPOSAL_TEXT,
  REVIEW,
  REVIEW_WORDS,
  STANDING,
  UNDER_HOLD,
} from "./tables.ts";

type Args = { readonly item: GuideWordsItem; readonly ground: ExpungeGround };

type Code =
  | CapabilityMissing
  | GuideUnknown
  | GuideIsCivicsmiths
  | ProposalUnknown
  | WordsUnknown
  | NothingToExpunge
  | GroundIncomplete
  | DemandKindUnlisted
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

/** Of these, those that the call is told of: not why another set a proposal aside, where that is kept from it. */
function toldIn(state: GuidesState, ctx: CallContext, item: GuideWordsItem): readonly Words[] {
  const row = "proposal" in item ? rowTold(state, ctx, item.proposal) : null;
  return heldIn(state, item).filter(({ table }) => table !== ASIDE_REASON || textOrNull(row?.reason) !== null);
}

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

/** Whether an active profile lists a lawful demand of the kind, though the profiles differ on what it covers. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function demandListed(state: GuidesState, kind: string): boolean {
  const { view, conflicts } = state.given.jurisdiction();
  const listed = (view.lawful_demands ?? []) as unknown as readonly { readonly kind: string }[];
  return listed.some((one) => one.kind === kind) || conflicts.some(({ at }) => at === `lawful_demands[${kind}]`);
}

/** Every refusal of an expunging, in the order the act meets them. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function* refusals(state: GuidesState, ctx: CallContext, { item, ground }: Args, hold: HoldAnswer): Refusals<Code> {
  yield* mayContribute(state, ctx);
  const refused = first(itemRefusals(state, ctx, item));
  if (refused !== null) yield refused;
  else if (toldIn(state, ctx, item).length === 0) yield "nothing_to_expunge";
  if (!groundNamed(ground)) yield "ground_incomplete";
  else if (ground.ground === "lawful_demand" && !demandListed(state, ground.demandKind)) yield "demand_kind_unlisted";
  if (ground.ground === "confidential" && hold.stands !== false)
    yield hold.stands === null ? "hold_unknown" : "hold_in_place";
}

/** The project a proposal's run was over, or `null` for what belongs to none. */
const projectOf = (state: GuidesState, ctx: CallContext, item: GuideWordsItem): string | null => {
  const project = "proposal" in item ? (proposalRow(state, ctx, item.proposal)?.project ?? null) : null;
  return project === null ? null : String(project);
};

/** Whether a proposal holds words that rest on what an AI's run had read, its own that no member made theirs or why it was
 *  set aside: `told` where the call may be told all of them, `beneath` where some are kept from it; else `null`. */
function resting(state: GuidesState, ctx: CallContext, item: GuideWordsItem): "told" | "beneath" | null {
  const row = "proposal" in item ? proposalRow(state, ctx, item.proposal) : null;
  if (row === null || Number(row.machine) !== 1) return null;
  const rests = heldIn(state, item).some(({ table }) => table === ASIDE_REASON || isTheAis(row));
  return !rests ? null : readsAllOf(state, ctx, row) ? "told" : "beneath";
}

/** Asks the litigation hold of the project of a proposal's run, and of the whole store for what belongs to none, and for
 *  words that rest on what an AI's run had read, which may be anything in the team. Where such words lie beneath what the
 *  call is told, and that answer keeps them, what is confidential goes by the project's hold without them, and nothing
 *  says so. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
async function asked<T extends object>(
  state: GuidesState,
  ctx: CallContext,
  { item, ground }: Args,
  work: (hold: HoldAnswer, going: () => readonly Words[]) => T,
): Promise<T> {
  const { store } = state.given;
  const whole = { form: "whole" } as const;
  const every = () => heldIn(state, item);
  const project = projectOf(state, ctx, item);
  const ofProject = {
    over: { form: "bundle", bundle: project as OneBundle["bundle"] },
    ground: ground.ground,
  } as const;
  const rests = project === null ? null : resting(state, ctx, item);
  if (project !== null && rests === null) return askHoldOf(store, ofProject, (hold) => work(hold, every));
  // The project's own hold covers them too.
  const asking = { over: whole, ground: ground.ground, about: project === null ? [] : [project as Id<string>] };
  if (project === null || rests === "told" || ground.ground !== "confidential")
    return askHoldOf(store, asking, (hold) => work(hold, every));
  const done = await askHoldOf(store, asking, (hold) => (hold.stands === false ? work(hold, every) : null));
  if (done !== null) return done;
  return askHoldOf(store, ofProject, (hold) => work(hold, () => toldIn(state, ctx, item)));
}

/** What an expunging would be refused for now. */
export const expungeForeseen = (
  state: GuidesState,
  ctx: CallContext,
  args: Args,
): Promise<readonly WouldRefuse<Code>[]> => asked(state, ctx, args, (hold) => all(refusals(state, ctx, args, hold)));

/** What may still hold the words of an item now expunged: the proposal its guide was taken up from, or the guide its
 *  proposal became, whichever is held; of a proposal that the caller isn't told of, nothing. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
function remaining(state: GuidesState, ctx: CallContext, item: GuideWordsItem): WordsExpunged["remains"] {
  let other: NonNullable<WordsExpunged["remains"]> | null = null;
  if ("proposal" in item) {
    const guide = proposalRow(state, ctx, item.proposal)?.guide ?? null;
    if (guide !== null) other = { guide: String(guide) as GuideId };
  } else if (!("review" in item || "act" in item)) {
    const found = find(state, item.guide);
    const began = found !== null && "held" in found ? (found.held.began ?? null) : null;
    const from = began === null ? null : json<MachineBeginning>(began);
    if (from !== null && "proposal" in from && rowTold(state, ctx, from.proposal) !== null)
      other = { proposal: from.proposal as WorkProposalId };
  }
  return other !== null && toldIn(state, ctx, other).length > 0 ? other : null;
}

/** Keeps that an act went on under a hold, once whatever it removed, for the feed below. */
function noteHold(
  state: GuidesState,
  tx: Transaction,
  {
    project,
    ground,
    by,
    stands,
  }: { readonly project: string | null } & Pick<Args, "ground"> & {
      readonly by: Actor;
      readonly stands: true | null;
    },
): void {
  const [last] = runIn(tx, sql`SELECT max(position) AS position FROM ${UNDER_HOLD}`);
  add(tx, UNDER_HOLD, {
    position: Math.max(Number(last?.position ?? 0) + 1, state.given.clock.now()),
    project,
    ground: ground.ground,
    by,
    at: state.now(),
    hold: stands === null ? "unknown" : "in_place",
  });
}

/** Removes the words through the store, all or none, leaving a tombstone for each row. A guide whose text goes is
 *  retired in the same commit, and what its kind was called goes with it. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export async function expungeGuideWordsRun(
  state: GuidesState,
  ctx: CallContext,
  args: Args,
): Promise<Outcome<WordsExpunged, Code, OffendingItems>> {
  const done = await asked(state, ctx, args, (hold, going) =>
    state.act<WordsExpunged, Code>(ctx.caller, (tx) => {
      const refused = first(refusals(state, ctx, args, hold));
      if (refused !== null) return refuse(refused);
      const { stands, over } = hold;
      const project = over.form === "whole" ? null : over.bundle;
      if (stands !== false) noteHold(state, tx, { ...args, project, by: ctx.caller, stands });
      for (const { table, key } of going()) {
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
      return accept({ expunged: true as const, remains: remaining(state, ctx, args.item) });
    }),
  );
  return done.ok || done.code !== "hold_unknown" ? done : unknown(ctx, projectOf(state, ctx, args.item));
}
/** That no hold could be told, with the project that it was asked over, where the call may name that: a member's answer
 *  whether it bears on a dispute goes by it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const unknown = ({ sight: { projects } }: CallContext, project: string | null) =>
  refuse(
    "hold_unknown",
    project !== null && (projects === "all" || (projects as readonly string[]).includes(project))
      ? { items: [project as Id<string>] }
      : {},
  );

/** Removes for good what an AI proposed in one run from an instant on, and why each was set aside, but for what a member
 *  made theirs, by the hold's answer for the whole store, since what the words rest on is another thing. That each was
 *  proposed and decided, by whom and when, stays. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const forgetProposedWords =
  (state: GuidesState): WordsForgetter =>
  ({ by, from }, on) => {
    const { ground, by: member } = on;
    return askHoldOf(state.given.store, askedToForget(on), (hold) =>
      state.act<boolean, GroundIncomplete | HoldInPlace | HoldUnknown>(member, (tx) => {
        const going = state
          .rows(
            sql`SELECT * FROM ${PROPOSAL} WHERE machine = 1 AND proposer = ${by} AND made_at >= ${from} ORDER BY seq`,
          )
          .flatMap((row) => {
            const words = heldIn(state, { proposal: String(row.id) });
            return isTheAis(row) ? words : words.filter(({ table }) => table === ASIDE_REASON);
          });
        for (const { table, key } of going) {
          const done = expunge(tx, table, key, ground, member, hold);
          if (done.ok) continue;
          const { code } = done;
          if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return refuse(code);
          throw new TypeError(`guides: the removal of an AI's words was refused (${code})`);
        }
        const { stands } = hold;
        if (going.length > 0 && stands !== false) noteHold(state, tx, { project: null, ground, by: member, stands });
        return accept(going.length > 0);
      }),
    );
  };

/** Takes for good why an AI's proposal was set aside, where a hold kept that as somebody removed its text, once no hold
 *  stands: in the name of whoever did, by the last tombstone of the text. With no hold no reason outlives an AI's text. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const takeLeftReasons =
  (state: GuidesState): LeftWordsTaker =>
  (hold, most) => {
    const left = state.rows(
      sql`SELECT r.proposal FROM ${ASIDE_REASON} AS r JOIN ${PROPOSAL} AS p ON p.id = r.proposal WHERE p.machine = 1 AND NOT EXISTS (SELECT 1 FROM ${PROPOSAL_TEXT} AS x WHERE x.proposal = p.id) ORDER BY p.seq LIMIT ${most}`,
    );
    if (left.length === 0) return 0;
    const done = state.act(ITSELF, (tx) => {
      for (const row of left) {
        const key = { proposal: String(row.proposal) };
        const { tombstones } = must(tombstonesFor(state.given.store, PROPOSAL_TEXT, key, 0, 1000), "the tombstones");
        const by = tombstones.at(-1)?.by ?? ITSELF;
        must(expunge(tx, ASIDE_REASON, key, { ground: "confidential" }, by, hold), "what a hold had kept");
      }
      return accept(true);
    });
    must(done, "what a hold had kept");
    return left.length;
  };

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const guideWordsExpungedUnderHold: typeof C.guideWordsExpungedUnderHold = (guides, after, limit) => {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError("guides: a page holds one entry at least");
  const expunged = GuidesState.of(guides)
    .rows(
      sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${Math.min(limit, PAGE_MAX)}`,
    )
    .map((row) => {
      const project = row.project === null ? null : (String(row.project) as Id<string>);
      return {
        position: Number(row.position) as C.GuideWordsExpungedPosition,
        project,
        // The hold was asked of the project, and of the whole store for any other words (`asked`).
        over: project,
        ground: String(row.ground) as ExpungeGround["ground"],
        by: String(row.by) as Actor,
        at: String(row.at) as Instant,
        hold: String(row.hold) as "in_place" | "unknown",
      };
    });
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
