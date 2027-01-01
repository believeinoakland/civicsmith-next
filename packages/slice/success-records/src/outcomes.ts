// What a member carries into a case's next edition: a success, a harm put right or a cure. Where one stands is in its
// row alone, and moves by the table of `state.ts`; whether one that waits holds is worked out at each read, by the one
// function by which carrying it is refused.
import { type Id, type Instant, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { consequenceOf, cureOf, outcomeStands, undoingOf } from "@civicsmith/slice-breach-effects";
import {
  type CureShown,
  type DeterminationActId,
  determinationOf,
  determinationSight,
  type Evidence,
} from "@civicsmith/slice-determinations";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { CASE_KIND, editionsOf, isPublished, publishedEdition } from "@civicsmith/slice-publication";
import { eventWithdrawn } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { actShownBy } from "./act-told.ts";
import { actRefused, mayAct, readsProject, Showing } from "./eyes.ts";
import { stillHeld } from "./held.ts";
import { heldFor, heldSeen } from "./once.ts";
import { type Gathered, ownActsOf } from "./own-acts.ts";
import { removedBeneath } from "./removed.ts";
import { showedBy } from "./showed.ts";
import { idOf, OUTCOME_MOVES, type OutcomeState, runIn, type State, tell } from "./state.ts";
import { dayOf, ownActRefused, replacedBy, shownFor, successHeld, successSeen } from "./successes.ts";
import { CARRIED } from "./tables.ts";
import { accept, must, type Refusal, refuse, textOrNull } from "./values.ts";
import { whyInNoCase, whyOver } from "./why-out.ts";
import { inLine, isActLost, lineIn, outcomeLost } from "./withdrawn.ts";
import { keepWords, wordsJudged, writtenIn } from "./words.ts";

/** What an outcome is of, and, of a harm put right, the statement it is carried on. */
export type Subject = {
  readonly kind: "success" | "addressed" | "cure";
  readonly id: string;
  readonly statement: string | null;
};
/** An outcome carried as its row holds it. */
export type Carried = {
  readonly n: number;
  readonly carried: C.SuccessActId;
  readonly project: Id<string>;
  readonly case: Id<"CASE">;
  readonly of: Subject;
  readonly state: OutcomeState;
  /** The edition that states it, `null` while none does. */
  readonly edition: number | null;
  readonly by: Actor;
  readonly at: Instant;
};
const carriedIn = (row: Row): Carried => ({
  n: Number(row.n),
  carried: String(row.carried) as C.SuccessActId,
  project: idOf(row.project),
  case: String(row.case_id) as Id<"CASE">,
  of: { kind: String(row.kind) as Subject["kind"], id: String(row.id), statement: textOrNull(row.statement) },
  state: String(row.state) as OutcomeState,
  edition: row.edition === null ? null : Number(row.edition),
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
});
/** An outcome by the act that carried it, whoever may see it. */
export function carriedHeld(state: State, carried: string): Carried | null {
  const [row] = state.rows(sql`SELECT * FROM ${CARRIED} WHERE carried = ${carried}`);
  return row === undefined ? null : carriedIn(row);
}
/** The outcomes that wait for a case's next edition, the first carried first. */
export const waitingFor = (state: State, project: Id<string>, of: string): readonly Carried[] =>
  state
    .rows(sql`SELECT * FROM ${CARRIED} WHERE case_id = ${of} AND state = 'waits' AND project = ${project} ORDER BY n`)
    .map(carriedIn);
/** Those that wait for it no more, the first carried first. */
const pastFor = (state: State, project: Id<string>, of: string): readonly Carried[] =>
  state
    .rows(sql`SELECT * FROM ${CARRIED} WHERE case_id = ${of} AND state <> 'waits' AND project = ${project} ORDER BY n`)
    .map(carriedIn);
/** Those that an edition states, the first carried first. */
export const publishedAs = (state: State, project: Id<string>, as: EditionRef): readonly Carried[] =>
  state
    .rows(
      sql`SELECT * FROM ${CARRIED} WHERE case_id = ${as.case} AND edition = ${as.edition} AND state = 'published' AND project = ${project} ORDER BY n`,
    )
    .map(carriedIn);

/** Moves an outcome as the table of its states has it, and tells of it; one the table leaves as it is, or doesn't move,
 *  changes nothing. Answers whether it had such a move. */
export function moveOutcome(
  state: State,
  tx: Transaction,
  { carried, project, case: of, state: from }: Carried,
  by: { readonly withdrawn: Actor } | { readonly stated: EditionRef },
): boolean {
  const move = "withdrawn" in by ? "withdrawn" : "stated";
  const to = OUTCOME_MOVES[from][move];
  if (to === null || to === from) return to !== null;
  if ("withdrawn" in by)
    runIn(
      tx,
      sql`UPDATE ${CARRIED} SET state = ${to}, withdrawn_by = ${by.withdrawn}, withdrawn_at = ${state.instant()} WHERE carried = ${carried}`,
    );
  else runIn(tx, sql`UPDATE ${CARRIED} SET state = ${to}, edition = ${by.stated.edition} WHERE carried = ${carried}`);
  tell(state, tx, to, { project, what: carried, case: of });
  return true;
}

// ---- does it hold ----

/** What only waiting tells of outcomes: for each success among them, what the questions that show it rest on. */
export async function outcomesGathered(
  state: State,
  project: Id<string>,
  of: readonly Subject[],
): Promise<ReadonlyMap<string, Gathered>> {
  const gathered = new Map<string, Gathered>();
  for (const { kind, id } of of)
    if (kind === "success" && !gathered.has(id))
      gathered.set(id, await ownActsOf(state, project, evidenceOf(state, id)));
  return gathered;
}
export const evidenceOf = (state: State, success: string): readonly Evidence[] =>
  shownFor(state, success, "shows").map(({ shown }) => shown);

/** How an outcome of a determination that rests on a held finding stands, of which `outcomeStands` tells nothing, so
 *  that no prepared case asks another in turn. This is asked for a member who carries or reads one, never for a case. */
function standsOnHeld(state: State, project: Id<string>, { kind, id, statement }: Subject): boolean {
  const { effects, whole } = state.given;
  const isLive = (determination: string) => {
    return heldFor(state, project, determination)?.standing.is === "live";
  };
  if (kind === "cure") {
    const cure = cureOf(effects, whole(), id);
    return cure.ok && cure.value.stands && isLive(cure.value.breach);
  }
  const part = consequenceOf(effects, whole(), id);
  if (!part.ok || part.value.replacedBy !== null || part.value.breachReads !== "not_followed") return false;
  const [latest] = part.value.addressed;
  return latest?.addressed === true && latest.why.act === statement && isLive(part.value.determination);
}

/** The later determination of a cure as the breach's project goes by it: where not all there know its act any more, the last of
 *  its line that they are told of. */
function laterHeld(state: State, breach: string, followed: string) {
  const project = inLine(state, breach)?.project;
  if (project === undefined) return null;
  const last = isActLost(state, project, followed) ? (lineIn(state, project, followed).at(-1) ?? followed) : followed;
  return heldFor(state, project, last);
}
/** What shows an outcome, of what the record holds still: what was given to show the statement; of a cure, the act of the
 *  later determination, or the office's own document. None where nothing shows it any more (rule: what no paper shows any
 *  more). */
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export function outcomeShownBy(state: State, { kind, id, statement }: Subject): readonly Evidence[] {
  const { effects, whole } = state.given;
  if (kind === "success") return stillHeld(state, evidenceOf(state, id));
  if (kind === "addressed") {
    const part = consequenceOf(effects, whole(), id);
    const said = part.ok ? part.value.addressed.find(({ why }) => why.act === statement) : undefined;
    return stillHeld(state, said?.shownBy ?? []);
  }
  const cure = cureOf(effects, whole(), id);
  if (!cure.ok) return [];
  const { by, breach, norm, portion } = cure.value;
  if ("undone" in by) return stillHeld(state, [{ piece: by.undone }]);
  const later = laterHeld(state, breach, by.followed);
  if (later === null) return [];
  // A case has the cure by the norm that was broken: what was laid before another alone is told of only where nothing
  // else shows the act.
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  const norms = later.norms.filter((one) => one.norm === norm && one.portion === portion);
  const own = actShownBy(state, { ...later, norms });
  return (own.length > 0 ? own : actShownBy(state, later)).map((piece) => ({ piece }));
}
/** What was laid before the norm that was broken for the later act of a cure, whatever was named for that act; none for
 *  any other outcome. A case that states how that act kept the rule carries these papers, and by them it can show the
 *  cure, where it doesn't carry what was named. */
// canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
export function cureLaid(state: State, { kind, id }: Subject): readonly Evidence[] {
  const cure = kind === "cure" ? cureOf(state.given.effects, state.given.whole(), id) : null;
  if (!cure?.ok || "undone" in cure.value.by) return [];
  const { by, breach, norm, portion } = cure.value;
  const later = laterHeld(state, breach, by.followed);
  if (later === null) return [];
  const norms = later.norms.filter((one) => one.norm === norm && one.portion === portion);
  return actShownBy(state, { ...later, act: { ...later.act, shownBy: [] }, norms }).map((piece) => ({ piece }));
}
/** Whether a cure or a harm holds to a call as far as the events go that it could see: where one was withdrawn for it, as
 *  recorded by mistake, or every paper went by which it knew one, neither does, whether or not a paper out of its sight still
 *  holds that event, since an answer that differed by it would tell of the paper. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function holdsFor({ given: { effects } }: State, ctx: CallContext, { kind, id }: Subject): boolean {
  if (kind === "cure") {
    const cure = cureOf(effects, ctx, id);
    return !cure.ok || cure.value.stands;
  }
  const part = consequenceOf(effects, ctx, id);
  return !part.ok || !part.value.stirred.some((one) => one === "event_withdrawn" || one === "act_gone");
}
/** Whether a cure or a harm was carried only once the event of an act that it joins was withdrawn or gone for the call, or the one
 *  by which the document that shows the act undone is told as the office's own, where another paper alone holds that still.
 *  Who sees that paper alone can have carried it then, so that it would tell of the paper, as a cure or a harm recorded
 *  since does (`cureOf`, `consequenceOf`). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function isCarriedSince({ given }: State, ctx: CallContext, { of: { kind, id }, at }: Carried): boolean {
  const { effects, whole, determinations, time } = given;
  const isSince = (act: string, norm: string | null, portion: string | null, that: "followed" | "not_followed") => {
    if (norm === null) return false;
    const before = determinationSight(determinations, ctx, act)?.toldBefore({ norm, portion }, that) ?? null;
    return before !== null && at >= before;
  };
  if (kind === "success") return false;
  if (kind === "addressed") {
    const part = consequenceOf(effects, whole(), id);
    return part.ok && isSince(part.value.determination, part.value.norm, part.value.portion, "not_followed");
  }
  const [cure, seen] = [cureOf(effects, whole(), id), cureOf(effects, ctx, id)];
  if (!cure.ok || !seen.ok) return false;
  const { breach, by, norm, portion, because } = cure.value;
  if (isSince(breach, norm, portion, "not_followed")) return true;
  if ("followed" in by) return isSince(by.followed, norm, portion, "followed");
  if (seen.value.because !== "not_the_office" || because === "not_the_office") return false;
  const told = undoingOf(effects, cure.value.cure);
  const withdrawn = told === null ? [] : eventWithdrawn(time, ctx, told.shownIn);
  return withdrawn.length > 0 && withdrawn.every((one) => at >= one.at);
}
/** Why an outcome is none to publish, by the sight of the whole record but for what `holdsFor` says, or `null` where it is
 *  one: `carryOutcome` refuses by this alone, and one that waits holds while this is `null`. Where nothing held shows it
 *  any more that is told by no item. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export function outcomeRefused(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  of: Subject,
  gathered: ReadonlyMap<string, Gathered>,
): Refusal<C.NothingToCarry | C.CauseOwnActOnly | C.OwnActsUnreadable> | null {
  if (of.kind === "success") {
    const later = replacedBy(state, of.id);
    if (later !== null) return refuse("nothing_to_carry", { items: [later] });
    if (outcomeShownBy(state, of).length === 0) return refuse("nothing_to_carry");
    return ownActRefused(state, ctx, gathered.get(of.id) ?? { project, rests: new Map() }, evidenceOf(state, of.id));
  }
  const now = outcomeStands(state.given.effects, of.id as Id<"HARM"> | DeterminationActId);
  const same = now !== null && (of.kind === "cure" || (now.statement !== null && now.statement === of.statement));
  const isShown = outcomeShownBy(state, of).length > 0 && outcomeLost(state, project, of) === null;
  const holds = same && (now.stands ?? standsOnHeld(state, project, of)) && isShown && holdsFor(state, ctx, of);
  return holds ? null : refuse("nothing_to_carry");
}
/** Why a cure stands no more, where it is for the later act alone; `null` where it stands. */
const OF_THE_ACT: ReadonlySet<CureShown["because"]> = new Set(["act_reads_otherwise", null] as const);
/** Whether an outcome is over for that alone, that nothing held shows it any more. */
// canon:tnxf4b — The removal of cited material is never silent
export function isShownNoMore(state: State, of: Subject): boolean {
  if (outcomeShownBy(state, of).length > 0) return false;
  if (of.kind === "success") return replacedBy(state, of.id) === null;
  if (of.kind === "cure") {
    const cure = cureOf(state.given.effects, state.given.whole(), of.id);
    if (!cure.ok || cure.value.ended !== null) return false;
    // With the papers of the later act goes that it followed the rule, so that is over for no other reason; and so is an
    // act undone with the document that showed it.
    const { by, because } = cure.value;
    return "undone" in by ? because === "document_gone" || because === null : OF_THE_ACT.has(because);
  }
  const now = outcomeStands(state.given.effects, of.id as Id<"HARM">);
  return now?.stands === true && now.statement !== null && now.statement === of.statement;
}

// ---- reading what waits ----

/** What an outcome's day and evidence are to the call, or `null` where it may not see what the outcome is of, or that it was
 *  carried. What is withheld of it beside, `showing` remembers. */
export function outcomeSeen(
  state: State,
  showing: Showing,
  one: Carried,
): { on: string; shownBy: readonly Evidence[] } | null {
  const { ctx } = showing;
  const { of } = one;
  const { effects } = state.given;
  if (isCarriedSince(state, ctx, one)) return null;
  if (of.kind === "success") {
    const held = successHeld(state, of.id);
    return held === null ? null : { on: held.day, shownBy: showing.evidence(evidenceOf(state, of.id)) };
  }
  if (of.kind === "addressed") {
    const part = consequenceOf(effects, ctx, of.id);
    const said = part.ok ? part.value.addressed.find(({ why }) => why.act === of.statement) : undefined;
    if (said === undefined || !part.ok) return null;
    showing.withheld ||= part.value.withheld;
    return { on: dayOf(state, said.at), shownBy: said.shownBy };
  }
  const cure = cureOf(effects, ctx, of.id);
  if (!cure.ok) return null;
  const { by: cured } = cure.value;
  if ("undone" in cured) {
    showing.withheld ||= cure.value.withheld;
    return { on: cured.on ?? dayOf(state, cure.value.at), shownBy: [{ piece: cured.undone }] };
  }
  // What shows a cure is what shows the later act that is one, and of one that the evidence shows no more what showed it
  // as the outcome was carried: another determination since may say otherwise by other papers.
  const [shown = cured.followed] = showedBy(state, one).cured;
  const by = heldSeen(state, ctx, shown);
  const shownBy = by?.act.shownBy.map((piece) => ({ piece })) ?? [];
  showing.withheld ||= cure.value.withheld || by === null || by.withheld;
  return { on: dayOf(state, cure.value.at), shownBy };
}
/** The determination of the breach that an outcome is of, `null` for a success, as the call that sees the outcome reads it. */
function breachSeen({ given: { effects } }: State, ctx: CallContext, { kind, id }: Subject) {
  if (kind === "success") return null;
  if (kind === "cure") {
    const cure = cureOf(effects, ctx, id);
    return cure.ok ? cure.value.breach : null;
  }
  const part = consequenceOf(effects, ctx, id);
  return part.ok ? part.value.determination : null;
}
const whatOf = ({ of: { kind, id } }: Carried) => ({ [kind]: id }) as unknown as C.OutcomeCarried["what"];
/** What a member wrote as they carried it. */
function saysOf(state: State, one: Carried, showing: Showing): C.Written {
  const says = writtenIn(state, one.carried, showing.tells(one.carried))("says");
  if (says === null) throw new TypeError("success-records: an outcome was carried without words");
  return says;
}
/** Whether the words it was carried with were expunged, by which no edition may state it. */
const isUnworded = (state: State, carried: string): boolean => writtenIn(state, carried)("says")?.gone === "expunged";
function carriedShown(
  state: State,
  ctx: CallContext,
  one: Carried,
  reads: Showing["reads"],
  gathered: ReadonlyMap<string, Gathered>,
): C.OutcomeCarried | null {
  const showing = new Showing(state, ctx, one.project, reads);
  const seen = outcomeSeen(state, showing, one);
  if (seen === null) return null;
  const says = saysOf(state, one, showing);
  const holds = says.gone !== "expunged" && outcomeRefused(state, ctx, one.project, one.of, gathered) === null;
  return {
    carried: one.carried,
    case: one.case,
    what: whatOf(one),
    determination: breachSeen(state, ctx, one.of),
    on: seen.on,
    says,
    shownBy: seen.shownBy,
    by: one.by,
    at: one.at,
    holds,
    out: holds ? whyInNoCase(state, ctx, one) : whyOver(state, ctx, one, gathered),
    withheld: showing.withheld,
    removed: removedBeneath(state, ctx, one).filter(({ document }) => !showing.tells(document)),
  };
}
/** The same of one that waits no more, `null` where the call may not see what it is of. */
// canon:2fvj3r — Expunging
function pastShown(state: State, ctx: CallContext, one: Carried, reads: Showing["reads"]): C.OutcomePast | null {
  const showing = new Showing(state, ctx, one.project, reads);
  if (outcomeSeen(state, showing, one) === null) return null;
  const { carried, by, at, edition } = one;
  return { carried, what: whatOf(one), says: saysOf(state, one, showing), by, at, edition };
}

// ---- once an edition states them ----

/** All of them in one commit, so that asked again after a stop it finds none told of or all. */
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
export function publishedIn(
  state: State,
  project: Id<string>,
  carried: readonly C.SuccessActId[],
  as: EditionRef,
): Outcome<true, C.CarriedUnknown | "edition_unknown"> {
  if (!isPublished(state.given.publication, as)) return refuse("edition_unknown");
  return state.transact(null, (tx) => {
    for (const id of carried) {
      const one = carriedHeld(state, id);
      if (one === null || one.project !== project || one.case !== as.case) return refuse("carried_unknown");
      moveOutcome(state, tx, one, { stated: as });
    }
    return accept(true as const);
  });
}

// ---- to whom they are told ----

/** The project whose case it is, or `null` for one of which no edition is published. */
function projectOfCase(state: State, asked: string): Id<string> | null {
  const { publication } = state.given;
  const id = parseId(CASE_KIND, asked);
  const newest = id.ok ? editionsOf(publication, id.value).at(-1) : undefined;
  if (!id.ok || newest === undefined) return null;
  const edition = publishedEdition(publication, { case: id.value, edition: newest.edition });
  return edition.ok ? edition.value.project : null;
}

/** To whom may not read the case's project, nothing waits: a published case is known to all, what its project carries
 *  is not. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function waitingRun(state: State, ctx: CallContext, asked: { readonly case: string }) {
  const project = projectOfCase(state, asked.case);
  if (project === null) return refuse("case_unknown", { items: [idOf(asked.case)] });
  if (readsProject(state, ctx, project) === null) return accept({ carried: [], past: [] });
  const gathered = await outcomesGathered(
    state,
    project,
    waitingFor(state, project, asked.case).map(({ of }) => of),
  );
  const reads = readsProject(state, ctx, project);
  if (reads === null) return accept({ carried: [], past: [] });
  const carried = waitingFor(state, project, asked.case).flatMap(
    (one) => carriedShown(state, ctx, one, reads, gathered) ?? [],
  );
  const past =
    mayAct(state, ctx, project) !== null
      ? []
      : pastFor(state, project, asked.case).flatMap((one) => pastShown(state, ctx, one, reads) ?? []);
  return accept({ carried, past });
}

// ---- carrying and withdrawing ----

/** What a member asks to carry, seen by them, with its project: a harm's and a cure's is the breach's. */
function subjectSeen(
  state: State,
  ctx: CallContext,
  what: C.OutcomeCarriedAsked,
): Outcome<
  { readonly project: Id<string>; readonly of: Subject },
  "success_unknown" | "consequence_unknown" | "cure_unknown" | "nothing_to_carry"
> {
  const { determinations, effects, whole } = state.given;
  if ("success" in what) {
    const seen = successSeen(state, ctx, what.success);
    if (seen === null) return refuse("success_unknown", { items: [idOf(what.success)] });
    const { project, success: id } = seen.held;
    return accept({ project, of: { kind: "success", id, statement: null } });
  }
  const projectOf = (breach: string) => must(determinationOf(determinations, whole(), breach), "a breach").project;
  if ("addressed" in what) {
    const part = consequenceOf(effects, ctx, what.addressed);
    if (!part.ok) return refuse("consequence_unknown", { items: [idOf(what.addressed)] });
    const { consequence: id, determination } = part.value;
    const statement = outcomeStands(effects, id)?.statement ?? null;
    if (what.statement !== undefined && what.statement !== statement) return refuse("nothing_to_carry");
    return accept({ project: projectOf(determination), of: { kind: "addressed", id, statement } });
  }
  const cure = cureOf(effects, ctx, what.cure);
  if (!cure.ok) return refuse("cure_unknown", { items: [idOf(what.cure)] });
  return accept({ project: projectOf(cure.value.breach), of: { kind: "cure", id: cure.value.cure, statement: null } });
}

export async function carryRun(
  state: State,
  ctx: CallContext,
  asked: {
    readonly what: C.OutcomeCarriedAsked;
    readonly case: string;
    readonly says: Parameters<typeof wordsJudged>[1];
  },
) {
  const judge = () => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refused;
    const subject = subjectSeen(state, ctx, asked.what);
    if (!subject.ok) return subject;
    return mayAct(state, ctx, subject.value.project) ?? subject;
  };
  const first = judge();
  if (!first.ok) return first;
  const gathered = await outcomesGathered(state, first.value.project, [first.value.of]);
  const carried = state.transact(ctx, (tx) => {
    const again = judge();
    if (!again.ok) return again;
    const { project, of } = again.value;
    const says = wordsJudged("says", asked.says);
    if (!says.ok) return says;
    if (projectOfCase(state, asked.case) !== project) return refuse("case_unknown", { items: [idOf(asked.case)] });
    const none = outcomeRefused(state, ctx, project, of, gathered);
    if (none !== null) return none;
    const waits = waitingFor(state, project, asked.case).some(
      ({ of: one, carried: by }) =>
        one.kind === of.kind && one.id === of.id && one.statement === of.statement && !isUnworded(state, by),
    );
    if (waits) return refuse("already_carried");
    const act = state.drawn() as C.SuccessActId;
    const begins: OutcomeState = "waits";
    runIn(
      tx,
      sql`INSERT INTO ${CARRIED} (carried, project, case_id, kind, id, statement, state, by_actor, at) VALUES (${act}, ${project}, ${asked.case}, ${of.kind}, ${of.id}, ${of.statement}, ${begins}, ${ctx.caller}, ${state.instant()})`,
    );
    keepWords(tx, act, project, [says.value]);
    tell(state, tx, "carried", { project, what: act, case: asked.case });
    return accept(act);
  });
  if (!carried.ok) return carried;
  const one = carriedHeld(state, carried.value);
  const reads = one === null ? null : readsProject(state, ctx, one.project);
  const shown = one === null || reads === null ? null : carriedShown(state, ctx, one, reads, gathered);
  if (shown === null) throw new TypeError("success-records: an outcome just carried is not to be seen");
  return accept({ carried: shown });
}

export async function withdrawRun(state: State, ctx: CallContext, asked: { readonly carried: string }) {
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refused;
    const one = carriedHeld(state, asked.carried);
    const reads = one === null ? null : readsProject(state, ctx, one.project);
    const seen =
      one === null || reads === null ? null : outcomeSeen(state, new Showing(state, ctx, one.project, reads), one);
    if (one === null || seen === null) return refuse("carried_unknown");
    const not = mayAct(state, ctx, one.project);
    if (not !== null) return not;
    return moveOutcome(state, tx, one, { withdrawn: ctx.caller })
      ? accept({ withdrawn: true as const })
      : refuse("carried_unknown");
  });
}
