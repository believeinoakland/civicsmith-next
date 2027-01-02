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
  isMadeAbout,
  judgeUptake,
  newProposalId,
  type ProposalSetAside,
  type ProposalsAsked,
  type Proposed,
  type SettingAside,
  type Uptake,
  uptakeKept,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type {
  CitationRefused,
  CitedPassage,
  DocumentId,
  Page,
  PositionMalformed,
  Removed,
  UncheckedBound,
} from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  EndUnknown,
  NotAMember,
  NotThePlacer,
  OpenThemeProposal,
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
  type ThemesOfArgs,
  type WithdrawPlacementArgs,
} from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { type Aside, standingFor, type Tells, telling } from "./placed.ts";
import { membersRemoved, themesLeft } from "./removed.ts";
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

/** A hunch as every reading shows it, whatever became of it since. */
const hunchAs = (row: Row): Placement => placementOf({ ...row, standing: "hunch" });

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

/** A hunch that a member rejected or set aside and one took up since, as it stood, with both acts; `null` for any
 *  other. Where its content was placed elsewhere the hunch ended with that act, and else became the membership. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function asideOf(row: Row): TakenOut | null {
  if (row.aside === null) return null;
  const { by, at, reason } = JSON.parse(text(row.aside)) as Aside;
  const isElsewhere = row.standing === "hunch";
  return {
    placement: hunchAs(row),
    ended: "rejected",
    endedByHandle: by,
    endedAt: at,
    reason,
    taken: {
      byHandle: text(isElsewhere ? row.ended_by : row.placed_by),
      at: text(isElsewhere ? row.ended_at : row.placed_at) as Instant,
    },
  };
}
/** What is kept of that as a hunch is taken up, as JSON, or `null` where it stood. */
const asideKept = (hunch: Row): string | null =>
  hunch.ended === null
    ? null
    : JSON.stringify({
        by: text(hunch.ended_by),
        at: text(hunch.ended_at) as Instant,
        reason: textOrNull(hunch.ended_reason),
      } satisfies Aside);

/** The key of a target's place, whatever the document. */
const placeKeyOf = ({ document: _, ...place }: CitedPassage): string => keyOf(place);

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
function placedIn(state: TiesState, tells: Tells, rows: Reads, theme: string, targetKey: string): readonly Row[] {
  const stands = state.standing();
  return rows(sql`SELECT * FROM ${PLACEMENT} WHERE theme = ${theme} AND target_key = ${targetKey} ORDER BY seq`).filter(
    (row) => stands(text(row.document), placedAt(row)) && tells(row) !== null,
  );
}

/** The placement standing for the call in the theme at the target. */
const standingAt = (state: TiesState, tells: Tells, rows: Reads, theme: string, targetKey: string): Row | null =>
  standingFor(
    tells,
    placedIn(state, tells, rows, theme, targetKey).filter((row) => row.ended === null),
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
 *  keeping who proposed it, and how it was taken up where the act is the acceptance of its proposal, which `taken`
 *  gives, with the hunch's row, set aside before or not; a membership standing there is answered as it is. */
function placeIn(
  tx: Transaction,
  state: TiesState,
  ctx: CallContext,
  theme: string,
  target: CitedPassage,
  note: string | null,
  unchecked: UncheckedBound | null,
  taken: { readonly uptake: Uptake<ThemeProposal>; readonly hunch: Row } | null = null,
): Placement {
  const targetKey = keyOf(target);
  const at = state.readAt(target.document);
  const rows: Reads = (statement) => runIn(tx, statement);
  const tells = telling(state, ctx);
  const standing = standingAt(state, tells, rows, theme, targetKey);
  if (standing !== null && standing.standing === "member") return placementOf(standing);
  const hunch = taken?.hunch ?? standing;
  if (hunch !== null)
    runIn(
      tx,
      sql`UPDATE ${PLACEMENT} SET standing = 'member', unchecked = ${heldBound(unchecked)}, placed_by = ${ctx.caller}, placed_at = ${at}, note = ${note}, uptake = ${taken === null ? null : JSON.stringify(taken.uptake)}, aside = ${asideKept(hunch)}, ended = NULL, ended_by = NULL, ended_at = NULL, ended_reason = NULL WHERE seq = ${Number(hunch.seq)}`,
    );
  else
    runIn(
      tx,
      sql`INSERT INTO ${PLACEMENT} (theme, target_key, target, document, unchecked, standing, placed_by, placed_at, note) VALUES (${theme}, ${targetKey}, ${JSON.stringify(target)}, ${target.document}, ${heldBound(unchecked)}, 'member', ${ctx.caller}, ${at}, ${note})`,
    );
  const placed = standingAt(state, tells, rows, theme, targetKey);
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

/** A proposal's content from outside, or `null`; with a text of nothing for a note, which a machine may give, and whoever
 *  takes up one that they were told so. */
function proposalOf(value: unknown): ThemeProposal | null {
  if (!isObject(value) || Object.keys(value).some((key) => !["theme", "target", "note"].includes(key))) return null;
  const target = passage(value.target);
  if (typeof value.theme !== "string" || target === null || typeof value.note !== "string") return null;
  const note = value.note === "" ? "" : memberText(value.note, PROSE_MAX);
  return note === null ? null : { theme: value.theme, target, note };
}

/** Holds a proposal as a hunch at its target, apart from membership: a membership standing there is answered as it is
 *  and never demoted; a hunch standing there is answered as it is, under the proposal that made it, so one target never
 *  shows two placements; one a member set aside there is not held again while the text is the same, nor in another
 *  document of that text. The assistant's is of the project its run is over, since its note may tell of that project,
 *  and what the call may not be told of there, standing or set aside, is as if it were not; and one set aside in a
 *  project bars that project's runs alone. */
// canon:y3drm9 — `kernel/work`: how a package asks for work that returns a proposal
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
  const isMachine = ctx.class !== "interface";
  if (proposal === null || (proposal.note === "" && !isMachine)) return refuse("arguments_malformed");
  // The note is the member's reason once the proposal is taken up, whoever wrote it.
  if (proposal.note !== "" && memberReason(proposal.note) === null)
    return refuse("text_malformed", textTold("theme_note", proposal.note));
  if (themeRow(state, proposal.theme) === null) return refuse("theme_unknown");
  if (!state.sees(ctx, proposal.target.document)) return refuse("passage_unknown");
  const { document } = proposal.target;
  const place = placeKeyOf(proposal.target);
  const project = ctx.class === "assistant" && ctx.run?.context.kind === "project" ? ctx.run.context.item : null;
  // Each run reads the same documents, so a placement a member set aside would come back with every one. What was set
  // aside in a project bars that project's runs alone; and what was in a document out of sight, or no more as it was
  // read, bars none. One that a machine's call isn't told of bars it all the same, and is told no more than that; a
  // member, who would be told by it of something hidden, is stopped by none of those.
  const asides = (rows: Reads, tells: Tells): readonly Row[] => {
    const stands = state.standing();
    return rows(
      sql`SELECT * FROM ${PLACEMENT} WHERE theme = ${proposal.theme} AND (place_key = ${place} OR target_key = ${keyOf(proposal.target)}) AND standing = 'hunch' AND ended = 'rejected' ORDER BY seq`,
    ).filter(
      (row) =>
        (row.project === null || row.project === project) &&
        state.sees(ctx, text(row.document)) &&
        stands(text(row.document), placedAt(row)) &&
        (isMachine || tells(row) !== null),
    );
  };
  // The whole text is read for it, so only where something was set aside whose text is known.
  const isMarked = asides((statement) => state.rows(statement), telling(state, ctx)).some(
    (row) => row.text_mark !== null,
  );
  const mark = isMarked ? await markOf(state, ctx, document) : null;
  const judged = await mayCite(state, ctx, [proposal.target]);
  if (!judged.ok) return judged;
  if (!judged.value.isOfNow()) return proposeRun(state, ctx, args);
  const unchecked = heldBound(judged.value.bounds[0] ?? null);
  return transact(state.store, state.attribution(ctx), (tx): Outcome<Placement, ProposalAside> => {
    const targetKey = keyOf(proposal.target);
    const rows: Reads = (statement) => runIn(tx, statement);
    const tells = telling(state, ctx);
    const standing = standingAt(state, tells, rows, proposal.theme, targetKey);
    if (standing !== null) return accept(placementOf(tells(standing) ?? standing));
    // In its own document one whose text, then or now, is unknown bars it too.
    const isBarredBy = (row: Row) =>
      mark === null || row.text_mark === null ? row.document === document : row.text_mark === mark;
    if (asides(rows, tells).some(isBarredBy)) return refuse("proposal_set_aside");
    const [held] = rows(
      sql`INSERT INTO ${PLACEMENT} (theme, target_key, target, document, unchecked, standing, proposed_by, proposed_at, proposal_note, proposal, request, project, machine) VALUES (${proposal.theme}, ${targetKey}, ${JSON.stringify(proposal.target)}, ${proposal.target.document}, ${unchecked}, 'hunch', ${ctx.caller}, ${state.readAt(proposal.target.document)}, ${proposal.note}, ${newProposalId(state.work)}, ${args.request}, ${project}, ${isMachine ? 1 : 0}) RETURNING *`,
    );
    if (held === undefined) throw new TypeError("ties: a hunch written was not read back");
    return accept(placementOf(held));
  });
}

/** The digest of a document's text as it is read now, or `null` where none is told. */
const markOf = async (state: TiesState, ctx: CallContext, document: string): Promise<string | null> =>
  (await state.textMark?.(ctx, document as DocumentId)) ?? null;

/** The hunch of a proposal that a call may decide, or `null`: it may see the document, and be told of the hunch, whose
 *  target stands there now, with no membership and no earlier hunch before it. With `untaken` also one that a member
 *  set aside or rejected, where nothing stands at its target now: it gives way to one that does, taken up in its stead.
 *  */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function hunchOf(state: TiesState, ctx: CallContext, proposal: string, which: "open" | "untaken"): Row | null {
  const rows: Reads = (statement) => state.rows(statement);
  const [hunch] = rows(sql`SELECT * FROM ${PLACEMENT} WHERE proposal = ${proposal} AND standing = 'hunch'`);
  if (hunch === undefined || !state.sees(ctx, text(hunch.document))) return null;
  const [theme, target] = [text(hunch.theme), text(hunch.target_key)];
  const tells = telling(state, ctx);
  const standing = standingAt(state, tells, rows, theme, target);
  if (hunch.ended === null) return standing?.seq === hunch.seq ? hunch : null;
  if (which === "open" || hunch.ended !== "rejected" || standing !== null) return null;
  return placedIn(state, tells, rows, theme, target).some((row) => row.seq === hunch.seq) ? hunch : null;
}

/** A hunch being taken up, and what the member places in its stead. */
type Taken = {
  readonly hunch: Row;
  readonly placed: Omit<ThemeProposal, "note"> & { readonly note: string | null };
  readonly kept: Uptake<ThemeProposal>;
};

/** Takes a proposal up as the member's act: as proposed, edited, or in the member's own words. The content is placed,
 *  and how the proposal was taken up is kept on the row it was held in, in the same transaction: a hunch at the
 *  content's target becomes the membership; one the member placed elsewhere ends as taken up, and no longer stands as a
 *  hunch. One set aside or rejected before is taken up alike, and that it was stays kept beside. */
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
  const read = (): Outcome<
    Taken,
    ArgumentsMalformed | ProposalUnknown | ThemeUnknown | PassageUnknown | TextMalformed,
    OffendingItems
  > => {
    const hunch = hunchOf(state, ctx, args.proposal, "untaken");
    // What is taken up is what the member was told, a note that they weren't told among it.
    const shown = hunch === null ? null : telling(state, ctx)(hunch);
    if (hunch === null || shown === null) return refuse("proposal_unknown");
    const note = text(shown.proposal_note);
    const told: ThemeProposal = {
      theme: text(hunch.theme),
      target: JSON.parse(text(hunch.target)) as CitedPassage,
      note,
    };
    const kept = uptakeKept({ ...told, note: text(hunch.proposal_note) }, told, uptake);
    const sent = content ?? told;
    if (sent.note === "" && note !== "") return refuse("arguments_malformed");
    // The note becomes the member's reason, as proposed too: a hunch may be held from before such a one was refused.
    if (sent.note !== "" && memberReason(sent.note) === null)
      return refuse("text_malformed", textTold("theme_note", sent.note));
    const placed = { ...sent, note: sent.note === "" ? null : sent.note };
    if (themeRow(state, placed.theme) === null) return refuse("theme_unknown");
    return state.sees(ctx, placed.target.document) ? accept({ hunch, placed, kept }) : refuse("passage_unknown");
  };
  const first = read();
  if (!first.ok) return first;
  const cited = await mayCite(state, ctx, [first.value.placed.target]);
  if (!cited.ok) return cited;
  if (!cited.value.isOfNow()) return acceptRun(state, ctx, args);
  const unchecked = cited.value.bounds[0] ?? null;
  // Read again, since the hunch may have been taken up while its passage was read.
  const now = read();
  if (!now.ok) return now;
  const { hunch, placed, kept } = now.value;
  return transact(state.store, state.attribution(ctx), (tx) => {
    if (placed.theme === hunch.theme && keyOf(placed.target) === hunch.target_key)
      return accept(
        placeIn(tx, state, ctx, placed.theme, placed.target, placed.note, unchecked, { uptake: kept, hunch }),
      );
    runIn(
      tx,
      sql`UPDATE ${PLACEMENT} SET uptake = ${JSON.stringify(kept)}, aside = ${asideKept(hunch)}, ended_reason = NULL, ended = 'taken_up', ended_by = ${ctx.caller}, ended_at = ${state.readAt(placed.target.document)} WHERE seq = ${Number(hunch.seq)}`,
    );
    return accept(placeIn(tx, state, ctx, placed.theme, placed.target, placed.note, unchecked));
  });
}

/** Sets a proposed placement aside as the member's own act: the hunch ends as rejected, with who, when and the reason
 *  given or none, and the digest of the text it was in. */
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
  const first = hunchOf(state, ctx, proposal, "open");
  if (first === null) return refuse("proposal_unknown");
  const mark = await markOf(state, ctx, text(first.document));
  // Read again, since another act may have decided it meanwhile.
  const hunch = hunchOf(state, ctx, proposal, "open");
  if (hunch === null) return refuse("proposal_unknown");
  const at = state.now();
  return transact(state.store, state.attribution(ctx), (tx) => {
    runIn(
      tx,
      sql`UPDATE ${PLACEMENT} SET ended = 'rejected', ended_by = ${ctx.caller}, ended_at = ${at}, ended_reason = ${reason}, place_key = ${placeKeyOf(JSON.parse(text(hunch.target)) as CitedPassage)}, text_mark = ${mark} WHERE seq = ${Number(hunch.seq)}`,
    );
    return accept({ proposal, by: ctx.caller, at, reason });
  });
}

/** What became of a hunch that a member set aside or rejected: who did it, when and why, and who took it up since, where
 *  somebody did. */
function becameOf(row: Row): Pick<OpenThemeProposal, "aside" | "taken"> {
  const { endedByHandle, endedAt: at, reason, taken } = asideOf(row) ?? takenOutOf(row);
  return {
    aside: { by: endedByHandle as Actor, at, reason },
    ...(taken === undefined ? {} : { taken: { by: taken.byHandle as Actor, at: taken.at } }),
  };
}

/** A page of the proposed placements that stand for the call, or of those set aside or rejected, in whatever theme,
 *  oldest first, each as it was proposed and told to those alone who may be told of the hunch. */
// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export async function openProposalsRun(
  state: TiesState,
  ctx: CallContext,
  { request, after, limit, aside = false, about = null }: ProposalsAsked,
): Answer<Page<OpenThemeProposal>, PositionMalformed> {
  const memo = new Map<string, boolean>();
  const stands = state.standing();
  const tells = telling(state, ctx);
  /** The row as the call is told it, or `null`. */
  const told = (row: Row): Row | null =>
    state.sees(ctx, text(row.document), memo) && stands(text(row.document), placedAt(row)) ? tells(row, "hunch") : null;
  const rows: Reads = (statement) => state.rows(statement);
  let position = 0;
  if (after !== null) {
    const [row] = rows(sql`SELECT * FROM ${PLACEMENT} WHERE proposal = ${after}`);
    if (row === undefined || told(row) === null) return refuse("position_malformed");
    position = Number(row.seq);
  }
  const isAsked = (row: Row): boolean =>
    isMadeAbout(state.work, ctx, { by: text(row.proposed_by), project: textOrNull(row.project) }, about);
  const isStanding = (row: Row): boolean =>
    standingAt(state, tells, rows, text(row.theme), text(row.target_key))?.seq === row.seq;
  const items: OpenThemeProposal[] = [];
  for (const held of rows(
    sql`SELECT p.*, t.name AS theme_name FROM ${PLACEMENT} p JOIN ${THEME} t ON t.id = p.theme WHERE p.proposal IS NOT NULL AND iif(${aside ? 1 : 0}, p.aside IS NOT NULL OR p.ended = 'rejected', p.standing = 'hunch' AND p.ended IS NULL) AND p.seq > ${position} AND (${request} IS NULL OR p.request = ${request}) ORDER BY p.seq`,
  )) {
    const row = isAsked(held) ? told(held) : null;
    if (row === null || !(aside || isStanding(held))) continue;
    if (items.length === limit) return accept({ items, next: items.at(-1)?.id ?? null });
    items.push({
      id: text(row.proposal) as WorkProposalId,
      request: textOrNull(row.request) as WorkRequestId | null,
      proposal: {
        theme: text(row.theme),
        target: JSON.parse(text(row.target)) as CitedPassage,
        note: text(row.proposal_note),
      },
      themeName: text(row.theme_name),
      by: text(row.proposed_by) as Actor,
      machine: Number(row.machine) === 1,
      at: text(row.proposed_at) as Instant,
      ...uncheckedOf(row),
      ...(aside ? becameOf(row) : {}),
    });
  }
  return accept({ items, next: null });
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
  // As with one set aside, the text a hunch was rejected in is known again by its digest.
  const before = standingAt(
    state,
    telling(state, ctx),
    (statement) => state.rows(statement),
    args.theme,
    keyOf(target),
  );
  const isRead = reason !== null && before?.standing === "hunch" && state.sees(ctx, target.document);
  const mark = isRead ? await markOf(state, ctx, target.document) : null;
  return transact(
    state.store,
    state.attribution(ctx),
    (tx): Outcome<{ readonly theme: ThemeId }, PlacementAbsent | NotThePlacer | TextMalformed> => {
      const standing = standingAt(
        state,
        telling(state, ctx),
        (statement) => runIn(tx, statement),
        args.theme,
        keyOf(target),
      );
      if (standing === null || !state.sees(ctx, target.document)) return refuse("placement_absent");
      const member = standing.standing === "member";
      if (member && standing.placed_by !== ctx.caller) return refuse("not_the_placer");
      if (reason === null) return refuse("text_malformed", textTold("reason", args.reason));
      runIn(
        tx,
        sql`UPDATE ${PLACEMENT} SET ended = ${member ? "withdrawn" : "rejected"}, ended_by = ${ctx.caller}, ended_at = ${state.now()}, ended_reason = ${reason}, place_key = ${member ? null : placeKeyOf(target)}, text_mark = ${member ? null : mark} WHERE seq = ${Number(standing.seq)}`,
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

/** A theme with its memberships, its hunches and what was taken out apart, each list at most the limit, the first two
 *  in the order placed and the last newest first, one taken up since among it, every placement in a document the call
 *  cannot see, and every hunch it may not be told of, left out uncounted. */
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
  const tells = telling(state, ctx);
  const seen = (placement: Row) =>
    state.sees(ctx, text(placement.document), memo) && stands(text(placement.document), placedAt(placement));
  const standing = standingFor(
    tells,
    state.rows(sql`SELECT * FROM ${PLACEMENT} WHERE theme = ${args.theme} AND ended IS NULL ORDER BY seq`).filter(seen),
  );
  const told = standing.map((row) => tells(row)).filter((row) => row !== null);
  const list = (as: "member" | "hunch") => told.filter((row) => row.standing === as).map(placementOf);
  const members = list("member");
  const hunches = list("hunch");
  // A hunch whose content was placed elsewhere ended as taken up, which takes nothing out. One that was set aside before
  // it was taken up is told as it was then, and so to those alone who may be told of the hunch.
  const takenOut = state
    .rows(
      sql`SELECT * FROM ${PLACEMENT} WHERE theme = ${args.theme} AND (ended IN ('withdrawn', 'rejected') OR aside IS NOT NULL) ORDER BY seq DESC`,
    )
    .filter(seen)
    .flatMap((held) => {
      const row = tells(held);
      const hunch = tells(held, "hunch");
      const aside = hunch === null ? null : asideOf(hunch);
      const isOut = row !== null && (row.ended === "withdrawn" || row.ended === "rejected");
      return [...(isOut ? [takenOutOf(row)] : []), ...(aside === null ? [] : [aside])];
    })
    .sort((a, b) => (a.endedAt === b.endedAt ? 0 : a.endedAt < b.endedAt ? 1 : -1));
  return accept({
    theme: themeOf(row),
    members: members.slice(0, args.limit),
    hunches: hunches.slice(0, args.limit),
    truncated: members.length > args.limit || hunches.length > args.limit,
    takenOut: {
      placements: takenOut.slice(0, args.limit),
      truncated: takenOut.length > args.limit,
    },
    removed: membersRemoved(state, ctx, args.theme),
  });
}

/** The themes that a document was placed in or proposed for by a placement that nobody ended, by the first of each; and after
 *  them those that something placed of it went from with a passage, since a theme alone tells that. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
export async function themesOfRun(
  state: TiesState,
  ctx: CallContext,
  { document }: ThemesOfArgs,
): Answer<{ readonly themes: readonly ThemeId[] }, ArgumentsMalformed | EndUnknown> {
  if (!state.sees(ctx, document, new Map())) return refuse("end_unknown");
  const stands = state.standing();
  const tells = telling(state, ctx);
  const placed = state
    .rows(sql`SELECT * FROM ${PLACEMENT} WHERE document = ${document} AND ended IS NULL ORDER BY seq`)
    .filter((row) => stands(document, placedAt(row)) && tells(row) !== null);
  const all = [...placed.map((row) => text(row.theme)), ...themesLeft(state, ctx, document)];
  return accept({ themes: [...new Set(all)] as ThemeId[] });
}
