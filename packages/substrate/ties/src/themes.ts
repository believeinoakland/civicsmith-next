// Themes: a member declares one with its test; members place documents and passages in it; a proposal is held as a
// hunch apart from membership until a member takes it up; a placement is withdrawn or rejected with its act kept. A
// theme is never an entity and never evidence: its id is its own kind, and no act here writes a bundle or an edge.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import {
  type Actor,
  allocateId,
  append,
  type Row,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import {
  type Acceptance,
  judgeUptake,
  newProposalId,
  type ProposalSetAside,
  type Proposed,
  type SettingAside,
  type Uptake,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import type {
  CitationRefused,
  CitedPassage,
  Page,
  PositionMalformed,
  Removed,
  UncheckedBound,
} from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  NotAMember,
  NotThePlacer,
  PassageUnknown,
  Placement,
  PlacementAbsent,
  ProposalAside,
  ProposalUnknown,
  TakenOut,
  TextMalformed,
  Theme,
  ThemeId,
  ThemeProposal,
  ThemeUnknown,
} from "../contract.ts";
import { mayCite } from "./citing.ts";
import { testimony } from "./connections.ts";
import {
  type DeclareThemeArgs,
  type PlaceArgs,
  type ReadThemeArgs,
  THEME_ID,
  THEME_PLACEMENT_WORK,
  type ThemesArgs,
  type WithdrawPlacementArgs,
} from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isToldOf, standingFor } from "./placed.ts";
import { membersRemoved } from "./removed.ts";
import {
  fold,
  heldBound,
  isObject,
  keyOf,
  memberReason,
  memberText,
  NAME_MAX,
  PROSE_MAX,
  passage,
  uncheckedOf,
} from "./shapes.ts";
import { isMember, placedAt, runIn, type TiesState, text, textOrNull } from "./state.ts";
import { PLACEMENT, THEME } from "./tables.ts";
import { textTold } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most themes, or placements in each list, one read answers. */
const READ_MAX = 2000;

/** A theme as every reading shows it: the declarer's handle. The member id and cover behind a handle are
 *  `kernel/authority`'s to give an administrator's session; ties holds neither. */
// canon:8989en — Every reading of a theme shows the declarer's handle; member id and cover reach administrators alone
function themeOf(row: Row): Theme {
  const declarer = text(row.declarer) as Actor;
  return {
    id: text(row.id) as ThemeId,
    name: text(row.name),
    test: text(row.test),
    declarerHandle: declarer,
    at: text(row.made_at) as Instant,
  };
}

/** A placement as every reading shows it: membership graded at D on its placer's word, or a hunch, ungraded. */
// canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export function placementOf(row: Row): Placement {
  const member = row.standing === "member";
  return {
    theme: text(row.theme) as ThemeId,
    target: JSON.parse(text(row.target)) as CitedPassage,
    standing: member ? "member" : "hunch",
    grade: member ? testimony(text(row.placed_by) as Actor) : null,
    byHandle: text(member ? row.placed_by : row.proposed_by),
    note: textOrNull(member ? row.note : row.proposal_note),
    at: text(member ? row.placed_at : row.proposed_at) as Instant,
    proposal: textOrNull(row.proposal) as WorkProposalId | null,
    ...uncheckedOf(row),
  };
}

/** A placement that was taken out, as it stood, with who ended it, when and why. */
const takenOutOf = (row: Row): TakenOut => ({
  placement: placementOf(row),
  ended: row.ended === "withdrawn" ? "withdrawn" : "rejected",
  endedByHandle: text(row.ended_by),
  endedAt: text(row.ended_at) as Instant,
  reason: textOrNull(row.ended_reason),
});

/** The theme's row, if one of that id is held. */
function themeRow(state: TiesState, id: string): Row | null {
  if (!parseId(THEME_ID, id).ok) return null;
  const [row] = state.rows(sql`SELECT * FROM ${THEME} WHERE id = ${id}`);
  return row ?? null;
}

/** How rows are read: through a transaction, or outside any. */
type Reads = (statement: Statement) => readonly Row[];

/** The placements in the theme at the target that the call may be told of, ended or not, in the order made, whose target
 *  is read in the file its document has now: the same words of a file that gave way may be placed or set aside here
 *  still. */
function placedIn(state: TiesState, ctx: CallContext, rows: Reads, theme: string, targetKey: string): readonly Row[] {
  const stands = state.standing();
  return rows(sql`SELECT * FROM ${PLACEMENT} WHERE theme = ${theme} AND target_key = ${targetKey} ORDER BY seq`).filter(
    (row) => isToldOf(ctx, row) && stands(text(row.document), placedAt(row)),
  );
}

/** The placement standing for the call in the theme at the target. */
const standingAt = (state: TiesState, ctx: CallContext, rows: Reads, theme: string, targetKey: string): Row | null =>
  standingFor(
    ctx,
    placedIn(state, ctx, rows, theme, targetKey).filter((row) => row.ended === null),
  )[0] ?? null;

/** Declares a theme with its test, as the member's act. */
// canon:xwvn6w — A theme is declared by a member, never by a machine, and is never anonymous
// canon:gq7zq1 — A theme carries its test, and cannot be declared without one
// canon:qqtdmh — A theme is not an entity; the entity kinds stay named things
export async function declareThemeRun(
  state: TiesState,
  ctx: CallContext,
  args: DeclareThemeArgs,
): Answer<Theme, ArgumentsMalformed | NotAMember | TextMalformed> {
  if (!isMember(ctx)) return refuse("not_a_member");
  const name = memberText(args.name, NAME_MAX);
  if (name === null) return refuse("text_malformed", textTold("theme_name", args.name, NAME_MAX));
  const test = memberText(args.test, PROSE_MAX);
  if (test === null) return refuse("text_malformed", textTold("theme_test", args.test));
  return transact(state.store, state.attribution(ctx), (tx) => {
    const id = must(allocateId(tx, THEME_ID, state.year(), null), "a theme's id");
    const row = { id, name, test, fold: fold(`${name} ${test}`), declarer: ctx.caller, made_at: state.now() };
    must(append(tx, THEME, row), "a theme");
    return accept(themeOf(row));
  });
}

/** Places the target in the theme as the member's act, in the transaction: a hunch standing there becomes membership,
 *  keeping who proposed it, and how it was taken up where the act is the acceptance of its proposal; a membership
 *  standing there is answered as it is. */
function placeIn(
  tx: Transaction,
  state: TiesState,
  ctx: CallContext,
  theme: string,
  target: CitedPassage,
  note: string | null,
  unchecked: UncheckedBound | null,
  uptake: Uptake<ThemeProposal> | null = null,
): Placement {
  const targetKey = keyOf(target);
  const at = state.readAt(target.document);
  const rows: Reads = (statement) => runIn(tx, statement);
  const standing = standingAt(state, ctx, rows, theme, targetKey);
  if (standing !== null && standing.standing === "member") return placementOf(standing);
  if (standing !== null)
    runIn(
      tx,
      sql`UPDATE ${PLACEMENT} SET standing = 'member', unchecked = ${heldBound(unchecked)}, placed_by = ${ctx.caller}, placed_at = ${at}, note = ${note}, uptake = ${uptake === null ? null : JSON.stringify(uptake)} WHERE seq = ${Number(standing.seq)}`,
    );
  else
    runIn(
      tx,
      sql`INSERT INTO ${PLACEMENT} (theme, target_key, target, document, unchecked, standing, placed_by, placed_at, note) VALUES (${theme}, ${targetKey}, ${JSON.stringify(target)}, ${target.document}, ${heldBound(unchecked)}, 'member', ${ctx.caller}, ${at}, ${note})`,
    );
  const placed = standingAt(state, ctx, rows, theme, targetKey);
  if (placed === null) throw new TypeError("ties: a placement written was not read back");
  return placementOf(placed);
}

/** Places a document or a passage in a theme, as the member's act. */
// canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
export async function placeRun(
  state: TiesState,
  ctx: CallContext,
  args: PlaceArgs,
): Answer<
  Placement,
  ArgumentsMalformed | CitationRefused | NotAMember | ThemeUnknown | PassageUnknown | TextMalformed
> {
  const target = passage(args.target);
  if (target === null) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  if (themeRow(state, args.theme) === null) return refuse("theme_unknown");
  if (!state.sees(ctx, target.document)) return refuse("passage_unknown");
  // The note is the reason of the act.
  const note = args.note === null ? null : memberReason(args.note);
  if (args.note !== null && note === null) return refuse("text_malformed", textTold("theme_note", args.note));
  const judged = await mayCite(state, ctx, [target]);
  if (!judged.ok) return judged;
  if (!judged.value.isOfNow()) return placeRun(state, ctx, args);
  return transact(state.store, state.attribution(ctx), (tx) =>
    accept(placeIn(tx, state, ctx, args.theme, target, note, judged.value.bounds[0] ?? null)),
  );
}

/** A proposal's content from outside, or `null`. */
function proposalOf(value: unknown): ThemeProposal | null {
  if (!isObject(value) || Object.keys(value).some((key) => !["theme", "target", "note"].includes(key))) return null;
  const target = passage(value.target);
  if (typeof value.theme !== "string" || target === null || typeof value.note !== "string") return null;
  const note = memberText(value.note, PROSE_MAX);
  return note === null ? null : { theme: value.theme, target, note };
}

/** Holds a proposal as a hunch at its target, apart from membership: a membership standing there is answered as it
 *  is and never demoted; a hunch standing there is answered as it is, under the proposal that
 *  made it, so one target never shows two placements; one a member set aside there is not held again. The assistant's is
 *  of the project its run is over, since its note may tell of that project, and what the call may not be told of there,
 *  standing or set aside, is as if it were not; and one set aside in a project bars that project's runs alone. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
export async function proposeRun(
  state: TiesState,
  ctx: CallContext,
  args: Proposed<ThemeProposal>,
): Answer<
  Placement,
  ArgumentsMalformed | CitationRefused | ThemeUnknown | PassageUnknown | TextMalformed | ProposalAside
> {
  const proposal = proposalOf(args.proposal);
  if (proposal === null) return refuse("arguments_malformed");
  // The note is the member's reason once the proposal is taken up, whoever wrote it.
  if (memberReason(proposal.note) === null) return refuse("text_malformed", textTold("theme_note", proposal.note));
  if (themeRow(state, proposal.theme) === null) return refuse("theme_unknown");
  if (!state.sees(ctx, proposal.target.document)) return refuse("passage_unknown");
  const judged = await mayCite(state, ctx, [proposal.target]);
  if (!judged.ok) return judged;
  if (!judged.value.isOfNow()) return proposeRun(state, ctx, args);
  const unchecked = heldBound(judged.value.bounds[0] ?? null);
  return transact(state.store, state.attribution(ctx), (tx): Outcome<Placement, ProposalAside> => {
    const targetKey = keyOf(proposal.target);
    const rows: Reads = (statement) => runIn(tx, statement);
    const standing = standingAt(state, ctx, rows, proposal.theme, targetKey);
    if (standing !== null) return accept(placementOf(standing));
    const project = ctx.class === "assistant" && ctx.run?.context.kind === "project" ? ctx.run.context.item : null;
    // Each run reads the same documents, so a placement a member set aside would come back with every one. What was set
    // aside in a project bars that project's runs alone.
    const isAside = (row: Row) =>
      row.standing === "hunch" && row.ended === "rejected" && (row.project === null || row.project === project);
    if (placedIn(state, ctx, rows, proposal.theme, targetKey).some(isAside)) return refuse("proposal_set_aside");
    const [held] = rows(
      sql`INSERT INTO ${PLACEMENT} (theme, target_key, target, document, unchecked, standing, proposed_by, proposed_at, proposal_note, proposal, request, project) VALUES (${proposal.theme}, ${targetKey}, ${JSON.stringify(proposal.target)}, ${proposal.target.document}, ${unchecked}, 'hunch', ${ctx.caller}, ${state.readAt(proposal.target.document)}, ${proposal.note}, ${newProposalId(state.work)}, ${args.request}, ${project}) RETURNING *`,
    );
    if (held === undefined) throw new TypeError("ties: a hunch written was not read back");
    return accept(placementOf(held));
  });
}

/** The hunch of a proposal that stands for the call, or `null`: it may see the document, and be told of the hunch, whose
 *  target stands there now, with no membership and no earlier hunch before it. */
function hunchOf(state: TiesState, ctx: CallContext, proposal: string): Row | null {
  const rows: Reads = (statement) => state.rows(statement);
  const [hunch] = rows(
    sql`SELECT * FROM ${PLACEMENT} WHERE proposal = ${proposal} AND standing = 'hunch' AND ended IS NULL`,
  );
  if (hunch === undefined || !state.sees(ctx, text(hunch.document))) return null;
  const standing = standingAt(state, ctx, rows, text(hunch.theme), text(hunch.target_key));
  return standing?.seq === hunch.seq ? hunch : null;
}

/** A hunch being taken up, and what the member places in its stead. */
type Taken = { readonly hunch: Row; readonly placed: ThemeProposal };

/** Takes a proposal up as the member's act: as proposed, edited, or in the member's own words. The content is placed,
 *  and how the proposal was taken up is kept on the row it was held in, in the same transaction: a hunch at the
 *  content's target becomes the membership; one the member placed elsewhere ends as taken up, and no longer stands as a
 *  hunch. */
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:3c03sk — Proposal
export async function acceptRun(
  state: TiesState,
  ctx: CallContext,
  args: Acceptance<ThemeProposal>,
): Answer<
  Placement,
  | ArgumentsMalformed
  | CitationRefused
  | NotAMember
  | ThemeUnknown
  | PassageUnknown
  | TextMalformed
  | ProposalUnknown
  | ForeignCode
> {
  const taken = args.taken as { readonly uptake?: unknown; readonly content?: unknown };
  const edited = taken.uptake === "edited" || taken.uptake === "own_words";
  if (!edited && taken.uptake !== "as_proposed") return refuse("arguments_malformed");
  const content = edited ? proposalOf(taken.content) : null;
  if (edited && content === null) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  const judged = judgeUptake(THEME_PLACEMENT_WORK, args.taken);
  if (!judged.ok) return refuse(judged.code as ForeignCode);
  const uptake = judged.value;
  // The hunch as it stands and what the member places, or why it cannot be taken up.
  const read = (): Outcome<Taken, ProposalUnknown | ThemeUnknown | PassageUnknown | TextMalformed, OffendingItems> => {
    const hunch = hunchOf(state, ctx, args.proposal);
    if (hunch === null) return refuse("proposal_unknown");
    const placed: ThemeProposal = content ?? {
      theme: text(hunch.theme),
      target: JSON.parse(text(hunch.target)) as CitedPassage,
      note: text(hunch.proposal_note),
    };
    // The note becomes the member's reason, as proposed too: a hunch may be held from before such a one was refused.
    if (memberReason(placed.note) === null) return refuse("text_malformed", textTold("theme_note", placed.note));
    if (themeRow(state, placed.theme) === null) return refuse("theme_unknown");
    return state.sees(ctx, placed.target.document) ? accept({ hunch, placed }) : refuse("passage_unknown");
  };
  const first = read();
  if (!first.ok) return first;
  const cited = await mayCite(state, ctx, [first.value.placed.target]);
  if (!cited.ok) return cited;
  if (!cited.value.isOfNow()) return acceptRun(state, ctx, args);
  const unchecked = cited.value.bounds[0] ?? null;
  // Read again, since the hunch may have been taken up or rejected while its passage was read.
  const now = read();
  if (!now.ok) return now;
  const { hunch, placed } = now.value;
  return transact(state.store, state.attribution(ctx), (tx) => {
    if (placed.theme === hunch.theme && keyOf(placed.target) === hunch.target_key)
      return accept(placeIn(tx, state, ctx, placed.theme, placed.target, placed.note, unchecked, uptake));
    runIn(
      tx,
      sql`UPDATE ${PLACEMENT} SET uptake = ${JSON.stringify(uptake)}, ended = 'taken_up', ended_by = ${ctx.caller}, ended_at = ${state.readAt(placed.target.document)} WHERE seq = ${Number(hunch.seq)}`,
    );
    return accept(placeIn(tx, state, ctx, placed.theme, placed.target, placed.note, unchecked));
  });
}

/** Sets a proposed placement aside as the member's own act: the hunch ends as rejected, with who, when and the reason
 *  given or none. */
// canon:3c03sk — Proposal
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export async function setAsideRun(
  state: TiesState,
  ctx: CallContext,
  { proposal, reason }: SettingAside,
): Answer<ProposalSetAside, ArgumentsMalformed | NotAMember | TextMalformed | ProposalUnknown> {
  if (!isMember(ctx)) return refuse("not_a_member");
  if (reason !== null && memberReason(reason) === null) return refuse("text_malformed", textTold("reason", reason));
  const hunch = hunchOf(state, ctx, proposal);
  if (hunch === null) return refuse("proposal_unknown");
  const at = state.now();
  return transact(state.store, state.attribution(ctx), (tx) => {
    runIn(
      tx,
      sql`UPDATE ${PLACEMENT} SET ended = 'rejected', ended_by = ${ctx.caller}, ended_at = ${at}, ended_reason = ${reason} WHERE seq = ${Number(hunch.seq)}`,
    );
    return accept({ proposal, by: ctx.caller, at, reason });
  });
}

/** Withdraws a membership (its placer alone) or rejects a hunch (any member), the act kept with who,
 *  when and why. */
// canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
// canon:e59nnh — Only the member who made a connection, attached a source or placed material in a theme withdraws it
export async function withdrawPlacementRun(
  state: TiesState,
  ctx: CallContext,
  args: WithdrawPlacementArgs,
): Answer<
  { readonly theme: ThemeId },
  ArgumentsMalformed | NotAMember | ThemeUnknown | PlacementAbsent | NotThePlacer | TextMalformed
> {
  const target = passage(args.target);
  if (target === null) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  if (themeRow(state, args.theme) === null) return refuse("theme_unknown");
  const reason = memberReason(args.reason);
  return transact(
    state.store,
    state.attribution(ctx),
    (tx): Outcome<{ readonly theme: ThemeId }, PlacementAbsent | NotThePlacer | TextMalformed> => {
      const standing = standingAt(state, ctx, (statement) => runIn(tx, statement), args.theme, keyOf(target));
      if (standing === null || !state.sees(ctx, target.document)) return refuse("placement_absent");
      const member = standing.standing === "member";
      if (member && standing.placed_by !== ctx.caller) return refuse("not_the_placer");
      if (reason === null) return refuse("text_malformed", textTold("reason", args.reason));
      runIn(
        tx,
        sql`UPDATE ${PLACEMENT} SET ended = ${member ? "withdrawn" : "rejected"}, ended_by = ${ctx.caller}, ended_at = ${state.now()}, ended_reason = ${reason} WHERE seq = ${Number(standing.seq)}`,
      );
      return accept({ theme: args.theme as ThemeId });
    },
  );
}

/** A page of the themes whose name or test holds the words, folded, newest first; a position is the last theme's
 *  id. */
export async function themesRun(
  state: TiesState,
  ctx: CallContext,
  args: ThemesArgs,
): Answer<Page<Theme>, ArgumentsMalformed | PositionMalformed> {
  if (!Number.isInteger(args.limit) || args.limit < 1 || args.limit > READ_MAX) return refuse("arguments_malformed");
  let before = Number.MAX_SAFE_INTEGER;
  if (args.after !== null) {
    const row = themeRow(state, args.after);
    if (row === null) return refuse("position_malformed");
    before = Number(row.write_order);
  }
  const words = args.words === null ? "" : fold(args.words);
  const rows = state.rows(
    sql`SELECT * FROM ${THEME} WHERE write_order < ${before} AND instr(fold, ${words}) > 0 ORDER BY write_order DESC LIMIT ${args.limit + 1}`,
  );
  const items = rows.slice(0, args.limit).map((row) => themeOf(row));
  const last = items[items.length - 1];
  return accept({ items, next: rows.length > args.limit && last !== undefined ? last.id : null });
}

/** A theme with its memberships, its hunches and what was taken out apart, each list at most the limit, the first two in
 *  the order placed and the last newest first, every placement in a document the call cannot see, and every hunch it may
 *  not be told of, left out uncounted. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export async function readThemeRun(
  state: TiesState,
  ctx: CallContext,
  args: ReadThemeArgs,
): Answer<
  {
    readonly theme: Theme;
    readonly members: readonly Placement[];
    readonly hunches: readonly Placement[];
    readonly truncated: boolean;
    readonly takenOut: { readonly placements: readonly TakenOut[]; readonly truncated: boolean };
  } & Removed,
  ArgumentsMalformed | ThemeUnknown
> {
  if (!Number.isInteger(args.limit) || args.limit < 1 || args.limit > READ_MAX) return refuse("arguments_malformed");
  const row = themeRow(state, args.theme);
  if (row === null) return refuse("theme_unknown");
  const memo = new Map<string, boolean>();
  const stands = state.standing();
  const seen = (placement: Row) =>
    isToldOf(ctx, placement) &&
    state.sees(ctx, text(placement.document), memo) &&
    stands(text(placement.document), placedAt(placement));
  const standing = standingFor(
    ctx,
    state.rows(sql`SELECT * FROM ${PLACEMENT} WHERE theme = ${args.theme} AND ended IS NULL ORDER BY seq`).filter(seen),
  );
  const list = (as: "member" | "hunch") => standing.filter((row) => row.standing === as).map(placementOf);
  const members = list("member");
  const hunches = list("hunch");
  // A hunch whose content was placed elsewhere ended as taken up, which takes nothing out.
  const takenOut = state
    .rows(
      sql`SELECT * FROM ${PLACEMENT} WHERE theme = ${args.theme} AND ended IN ('withdrawn', 'rejected') ORDER BY ended_at DESC, seq DESC`,
    )
    .filter(seen);
  return accept({
    theme: themeOf(row),
    members: members.slice(0, args.limit),
    hunches: hunches.slice(0, args.limit),
    truncated: members.length > args.limit || hunches.length > args.limit,
    takenOut: {
      placements: takenOut.slice(0, args.limit).map(takenOutOf),
      truncated: takenOut.length > args.limit,
    },
    removed: membersRemoved(state, ctx, args.theme),
  });
}
