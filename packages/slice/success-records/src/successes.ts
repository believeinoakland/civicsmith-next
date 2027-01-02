// Success records: one as it is held, as a call reads it, and the act that makes one. A later one takes the place of an
// earlier, whose row stays as it was: that it was replaced is told by the later alone.
import { isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import { type Id, type Instant, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type CascadeEvent, flagOn } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  DETERMINATIONS_PAGE_MAX,
  determinationOf,
  type Evidence,
  type FigureFrom,
  type FigurePin,
  figureNow,
} from "@civicsmith/slice-determinations";
import { INQUIRY_ID, questionOf } from "@civicsmith/slice-inquiry";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import { movesSeen } from "@civicsmith/slice-question-reading";
import { eventKnownAs, eventMovesSeen, eventOf, eventWithdrawn, keptAt, knownBy } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { bundleReplaced, type Cites, documentOf, machineWrote, makeBundle, type Said } from "./bundles.ts";
import { evidenceJudged, type Given, piecesTaken, SUCCESS_RECORDS_MAX } from "./evidence.ts";
import { mayAct, readsProject, Showing } from "./eyes.ts";
import { answerNow, type Gathered, ownActsOf, showsOtherwise } from "./own-acts.ts";
import { SUCCESS_ID } from "./package.ts";
import { idOf, orderAfter, positionAt, runIn, type State, tell } from "./state.ts";
import { FIGURE, LEFT, SHOWN, SUCCESS } from "./tables.ts";
import { accept, fieldRefused, limitOf, overBound, type Refusal, refuse, textOrNull } from "./values.ts";
import { type Kept, keepWords, labelOf, wordsJudged, writtenIn } from "./words.ts";

type AboutKind = "determination" | "event" | "question";
/** A success as its row holds it. */
export type Held = {
  readonly n: number;
  readonly success: C.SuccessId;
  readonly project: Id<string>;
  readonly act: string;
  readonly about: { readonly kind: AboutKind; readonly id: Id<string> };
  readonly day: string;
  readonly replaces: C.SuccessId | null;
  readonly by: Actor;
  readonly at: Instant;
};
const heldIn = (row: Row): Held => ({
  n: Number(row.n),
  success: String(row.success) as C.SuccessId,
  project: idOf(row.project),
  act: String(row.act),
  about: { kind: String(row.about_kind) as AboutKind, id: idOf(row.about) },
  day: String(row.day),
  replaces: textOrNull(row.replaces) as C.SuccessId | null,
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
});

/** A success by its id, whoever may see it. */
export function successHeld(state: State, asked: unknown): Held | null {
  const id = parseId(SUCCESS_ID, asked);
  if (!id.ok) return null;
  const [row] = state.rows(sql`SELECT * FROM ${SUCCESS} WHERE success = ${id.value}`);
  return row === undefined ? null : heldIn(row);
}
/** The one that took a success's place, or `null` while it stands. */
export function replacedBy(state: State, success: string): C.SuccessId | null {
  const [row] = state.rows(sql`SELECT success FROM ${SUCCESS} WHERE replaces = ${success}`);
  return row === undefined ? null : (String(row.success) as C.SuccessId);
}
type ShownRow = { readonly shown: Evidence; readonly answer: string | null };
/** What shows a success, or what brought it about, with the mark of each answer that stood. */
export const shownFor = (state: State, success: string, of: "shows" | "cause"): readonly ShownRow[] =>
  state.rows(sql`SELECT * FROM ${SHOWN} WHERE success = ${success} AND of = ${of} ORDER BY n`).map((row) => ({
    shown: (row.question === null
      ? { piece: { document: row.document, address: row.address } }
      : { question: row.question }) as Evidence,
    answer: textOrNull(row.answer),
  }));
const figuresOf = (state: State, success: string) =>
  state.rows(sql`SELECT * FROM ${FIGURE} WHERE success = ${success} ORDER BY n`).map((row) => ({
    from: (row.kind === "calculation" ? { calculation: String(row.id) } : { fact: String(row.id) }) as FigureFrom,
    id: idOf(row.id),
    pin: String(row.pin) as FigurePin,
  }));

/** What a success's document says, and whom it cites, by the tables. */
export function documentHeld(state: State, { success, project, act, about, day, replaces, by }: Held) {
  const written = writtenIn(state, act);
  const words = (slot: Parameters<typeof written>[0]) => written(slot)?.words ?? null;
  const figures = figuresOf(state, success);
  const said: Said = {
    project,
    about: about.id,
    changed_on: day,
    replaces,
    says: words("says"),
    sequence: words("sequence"),
    cause: words("cause"),
    why: words("why"),
    labels: figures.map((_, n) => words(labelOf(n))),
    machine_written: machineWrote(written("says")),
  };
  const cites = citesOf(about.id, shownFor(state, success, "shows"), shownFor(state, success, "cause"), figures);
  return { said, text: documentOf(said, cites, by) };
}
const citesOf = (
  about: string,
  shows: readonly ShownRow[],
  cause: readonly ShownRow[],
  figures: readonly { readonly id: string }[],
): Cites => [
  { target: about, as: "about" },
  ...shows.map(({ shown }) => ({
    target: "piece" in shown ? shown.piece.document : shown.question,
    as: "shown_by" as const,
  })),
  ...cause.map(({ shown }) => ({
    target: "piece" in shown ? shown.piece.document : shown.question,
    as: "cause" as const,
  })),
  ...figures.map(({ id }) => ({ target: id, as: "figure" as const })),
];

// ---- reading one ----

type Flagged = Pick<CascadeEvent, "source" | "cause"> & { readonly at: Instant };
/** What stands under the record's flag on a success, and what it took over of one whose place it took. */
// canon:cqpe2q — A cascade flags every direct dependent
function flaggedOn(state: State, success: Id<string>): readonly Flagged[] {
  const { record, whole } = state.given;
  const flag = flagOn(record, whole(), success);
  const under = flag.ok && flag.value !== null ? flag.value : null;
  return [
    ...state
      .rows(sql`SELECT source, cause, at FROM ${LEFT} WHERE success = ${success} ORDER BY at, source`)
      .map((row) => ({
        source: idOf(row.source),
        cause: String(row.cause) as CascadeEvent["cause"],
        at: String(row.at) as Instant,
      })),
    ...(under === null
      ? []
      : [{ event: under.event, at: under.setAt }, ...under.later].map(({ event: { source, cause }, at }) => ({
          ...{ source, cause, at },
        }))),
  ];
}
/** What of that a member who makes another in its place leaves to be told: whatever they weren't told of, and somebody
 *  else may be, of the matter's own event, by whichever id it was cited, or of something that the new one cites too. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
function flagsLeft(
  state: State,
  ctx: CallContext,
  held: Held,
  about: Held["about"],
  cites: ReadonlySet<string>,
): readonly Flagged[] {
  const seenBy = (call: CallContext, reads: Showing["reads"]) => new Showing(state, call, held.project, reads);
  const whole = state.given.whole();
  const [own, all] = [readsProject(state, ctx, held.project), readsProject(state, whole, held.project)];
  if (own === null || all === null) return [];
  const isSameEvent = about.kind === "event" && eventIdOf(state, about.id) === eventIdOf(state, held.about.id);
  return flaggedOn(state, held.success).filter(
    (one) =>
      (isOfTime(one) ? isSameEvent : cites.has(one.source)) &&
      !isTold(state, seenBy(ctx, own), one) &&
      isTold(state, seenBy(whole, all), one),
  );
}
const isOfTime = ({ cause }: Flagged): boolean =>
  cause === "date_moved" || cause === "participant_corrected" || cause === "event_withdrawn";

/** Whether a call may be told of one event under a flag: of a moved day, a corrected participant or an event withdrawn, as
 *  time answers; of an act on a question, as the question's owner does; and of anything else where it sees what set the flag. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
function isTold({ given: { time, reading } }: State, showing: Showing, { source, cause, at }: Flagged): boolean {
  const { ctx } = showing;
  if (isOfTime({ source, cause, at }))
    return !showing.tells(source) && eventMovesSeen(time, ctx, [{ source, at, cause }])[0] === "seen";
  if (!showing.sees([source]).includes(true)) return false;
  const isAct = cause === "source_status" && parseId(INQUIRY_ID, source).ok;
  return !isAct || movesSeen(reading, ctx, source, [at])[0] === "seen";
}
/** What moved under a success since it was made, told only of what the call may hear of; of anything else nothing is
 *  said. One that was replaced has nothing left to settle. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
function stirredOf(
  state: State,
  showing: Showing,
  { success, project }: Held,
  evidence: readonly ShownRow[],
  figureMoved: boolean,
): C.SuccessShown["stirred"] {
  const stirred: C.SuccessShown["stirred"][number][] = [];
  const moved = evidence.flatMap(({ shown, answer }) =>
    "question" in shown && answerNow(state, project, shown.question)?.mark !== answer ? [shown.question] : [],
  );
  if (showing.sees(moved).includes(true)) stirred.push("finding_reopened");
  if (figureMoved) stirred.push("figure_moved");
  if (flaggedOn(state, success).some((one) => isTold(state, showing, one))) stirred.push("flagged");
  return stirred;
}

/** A success as the call reads it, whose project it may read as `reads` says. */
export function successShown(state: State, ctx: CallContext, held: Held, reads: Showing["reads"]): C.SuccessShown {
  const { success, project, act, about } = held;
  const showing = new Showing(state, ctx, project, reads);
  const written = writtenIn(state, act, showing.tells(act));
  const words = (slot: Parameters<typeof written>[0]): C.Written => {
    const one = written(slot);
    if (one === null) throw new TypeError(`success-records: a success holds no text in ${slot}`);
    return one;
  };
  const later = replacedBy(state, success);
  const shows = shownFor(state, success, "shows");
  const cause = shownFor(state, success, "cause");
  let moved = false;
  const figures = figuresOf(state, success).map(({ from, pin }, n) => {
    const now = figureNow(state.given.determinations, ctx, project, from, pin);
    if (!now.ok) throw new TypeError(`success-records: a figure kept was refused (${now.code})`);
    if (now.value.figure.from === null) showing.withheld = true;
    moved ||= now.value.moved;
    return { label: words(labelOf(n)), ...now.value.figure };
  });
  const [sees] = showing.sees([about.id]);
  // An event is told by the id that the call knows it by, and to whom knew it by the one kept, before another was joined to
  // it or by then.
  const isEvent = about.kind === "event";
  const seesAbout = sees === true && (!isEvent || knownBy(state.given.time, ctx, about.id, held.at).length > 0);
  if (!seesAbout) showing.withheld = true;
  const id = isEvent ? eventKnownAs(state.given.time, ctx, about.id) : about.id;
  const matter = seesAbout ? ({ [about.kind]: id } as unknown as C.SuccessShown["matter"]) : null;
  const stirred = later === null ? stirredOf(state, showing, held, [...shows, ...cause], moved) : [];
  return {
    success,
    project,
    matter,
    says: words("says"),
    on: held.day,
    shownBy: showing.evidence(shows.map(({ shown }) => shown)),
    figures,
    sequence: written("sequence"),
    cause:
      written("cause") === null
        ? null
        : { says: words("cause"), shownBy: showing.evidence(cause.map(({ shown }) => shown)) },
    replaces: held.replaces === null ? null : { success: held.replaces, why: words("why") },
    replacedBy: later,
    stirred,
    withheld: showing.withheld,
    by: held.by,
    at: held.at,
  };
}

/** The only way to a success for a call: one of a project it may not read is not there for it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function successSeen(
  state: State,
  ctx: CallContext,
  asked: unknown,
): { readonly held: Held; readonly reads: Showing["reads"] } | null {
  const held = successHeld(state, asked);
  const reads = held === null ? null : readsProject(state, ctx, held.project);
  return held === null || reads === null ? null : { held, reads };
}
export function successRead(state: State, ctx: CallContext, asked: unknown): Outcome<C.SuccessShown, C.SuccessUnknown> {
  const seen = successSeen(state, ctx, asked);
  return seen === null ? refuse("success_unknown") : accept(successShown(state, ctx, seen.held, seen.reads));
}
export async function readRun(state: State, ctx: CallContext, { success }: { readonly success: string }) {
  const read = successRead(state, ctx, success);
  return read.ok ? accept({ success: read.value }) : read;
}

/** An event by the one id it has now, since two found to be one keep both; one withdrawn since has it still. */
const eventIdOf = ({ given: { time, whole } }: State, id: unknown): string => {
  const held = eventOf(time, whole(), id);
  return held.ok ? held.value.id : (eventWithdrawn(time, whole(), String(id))[0]?.event ?? String(id));
};
/** The same as a call is told it: by an id that it knew the event by, the one it has now if that is such, so that who knew two
 *  that were joined finds the successes of both by either; and of one that was withdrawn for the call, by the id that it had
 *  then, so that who wasn't told of a joining since finds what they found before. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const eventKnown = (state: State, ctx: CallContext, id: unknown): string => {
  const { time } = state.given;
  const then = eventWithdrawn(time, ctx, String(id))[0]?.event ?? eventIdOf(state, id);
  return eventKnownAs(time, ctx, then as Id<string>);
};

const LIST = "successes";
/** Rows are read a batch at a time until the page is full, so that its length tells nothing of what was passed over. */
export async function listRun(
  state: State,
  ctx: CallContext,
  asked: {
    readonly project: string | null;
    readonly about: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
) {
  const from = orderAfter(state, LIST, asked.after);
  if (!from.ok) return from;
  const limit = limitOf(asked.limit, DETERMINATIONS_PAGE_MAX);
  const event = asked.about === null ? null : eventKnown(state, ctx, asked.about);
  const reads = new Map<string, Showing["reads"] | null>();
  const items: C.SuccessShown[] = [];
  const BATCH = 200;
  for (let before = from.value, last = 0; ; ) {
    const rows = state.rows(
      sql`SELECT a.* FROM ${SUCCESS} a WHERE a.n < ${before} AND (${asked.project} IS NULL OR a.project = ${asked.project}) AND NOT EXISTS (SELECT 1 FROM ${SUCCESS} b WHERE b.replaces = a.success) ORDER BY a.n DESC LIMIT ${BATCH}`,
    );
    for (const held of rows.map(heldIn)) {
      if (!reads.has(held.project)) reads.set(held.project, readsProject(state, ctx, held.project));
      const how = reads.get(held.project);
      if (how === undefined || how === null) continue;
      const { about } = held;
      if (
        asked.about !== null &&
        about.id !== asked.about &&
        !(about.kind === "event" && eventKnown(state, ctx, about.id) === event)
      )
        continue;
      const shown = successShown(state, ctx, held, how);
      // One whose matter is withheld isn't told by asking after it.
      if (asked.about !== null && shown.matter === null) continue;
      if (items.length === limit) return accept({ items, next: positionAt(state, LIST, last) });
      items.push(shown);
      last = held.n;
    }
    if (rows.length < BATCH) return accept({ items, next: null });
    before = Number(rows.at(-1)?.n);
  }
}

// ---- making one ----

/** The zone a day is read in, `null` where the team's profiles state none. */
export function zoneOf(state: State): string | null {
  const { view } = state.given.jurisdiction();
  const zone = (view as { readonly time_zone?: { readonly value?: unknown } }).time_zone?.value;
  return typeof zone === "string" ? zone : null;
}
/** Today where the team is, by which a day that lies ahead is told. */
export function dayOf(state: State, at: Instant): string {
  // An instant is written to the second there.
  const day = localDay(`${at.slice(0, 19)}Z`, zoneOf(state) ?? "UTC");
  if (typeof day !== "string") throw new TypeError(`success-records: no day could be told (${day.refused})`);
  return day;
}

type Matter = C.SuccessAsked["matter"];
/** The one matter, held and seen by the call, by its own id. */
function aboutJudged(state: State, ctx: CallContext, matter: Matter) {
  const { determinations, time, inquiries } = state.given;
  if ("determination" in matter) {
    const items = [idOf(matter.determination)];
    const held = determinationOf(determinations, ctx, matter.determination);
    return held.ok
      ? accept({ kind: "determination" as const, id: held.value.determination as Id<string> })
      : refuse("determination_unknown", { items });
  }
  if ("event" in matter) {
    const held = eventOf(time, ctx, matter.event);
    return held.ok
      ? accept({ kind: "event" as const, id: eventKnownAs(time, ctx, idOf(matter.event)) as Id<string> })
      : refuse("event_unknown", { items: [idOf(matter.event)] });
  }
  const held = questionOf(inquiries, ctx, matter.question);
  return held.ok
    ? accept({ kind: "question" as const, id: held.value.id as Id<string> })
    : refuse("question_unknown", { items: [idOf(matter.question)] });
}

/** Every text the act states, judged in the order stated. */
function textsJudged(asked: C.SuccessAsked) {
  const kept: Kept[] = [];
  const stated = [
    ["says", asked.says] as const,
    ...asked.figures.map(({ label }, n) => [labelOf(n), label] as const),
    ...(asked.sequence === null ? [] : [["sequence", asked.sequence] as const]),
    ...(asked.cause === null ? [] : [["cause", asked.cause.says] as const]),
    ...(asked.replaces === null ? [] : [["why", { words: asked.replaces.why, drafted: null }] as const]),
  ];
  for (const [slot, wording] of stated) {
    const judged = wordsJudged(slot, wording);
    if (!judged.ok) return judged;
    kept.push(judged.value);
  }
  return accept(kept);
}

type FigurePinned = { readonly kind: string; readonly id: Id<string>; readonly pin: string };
/** The pin of a figure that the success whose place is taken has too: what moved of it and wasn't told to this member
 *  goes on (`figureNow`). */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
function pinAnew(state: State, ctx: CallContext, earlier: Held | null, { id, pin }: FigurePinned): string {
  const before = earlier === null ? [] : figuresOf(state, earlier.success);
  const was = before.find((one) => one.id === id);
  if (earlier === null || was === undefined) return pin;
  const now = figureNow(state.given.determinations, ctx, earlier.project, was.from, was.pin);
  return now.ok ? now.value.pin : pin;
}
function figuresJudged(state: State, ctx: CallContext, project: Id<string>, asked: C.SuccessAsked["figures"]) {
  const pinned: FigurePinned[] = [];
  for (const { from } of asked) {
    const [kind, id] = "calculation" in from ? ["calculation", from.calculation] : ["fact", from.fact];
    const now = figureNow(state.given.determinations, ctx, project, from, null);
    if (!now.ok) {
      const { ok: _, code, ...told } = now;
      return refuse(code, { items: [idOf(id)], ...told });
    }
    pinned.push({ kind: String(kind), id: idOf(id), pin: now.value.pin });
  }
  return accept(pinned);
}

/** Refuses what shows a thing by the team's own acts alone, naming what fell short among what the call may see. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export function ownActRefused(
  state: State,
  ctx: CallContext,
  gathered: Gathered,
  given: readonly Evidence[],
): Refusal<C.CauseOwnActOnly | C.OwnActsUnreadable> | null {
  const { shows, short } = showsOtherwise(state, gathered, given);
  if (shows === "yes") return null;
  if (shows === "untold") return refuse("own_acts_unreadable");
  const seen = thingsSeen(state.given.stances, ctx, short);
  return refuse("cause_own_act_only", { items: short.filter((_, n) => seen[n] === "seen" || seen[n] === "gone") });
}

/** Records a success. What must be waited for is taken first: the pieces, and what the questions said to show the cause
 *  rest on. Everything is judged in the transaction, in the order stated. */
// canon:fnwdmj — Success record
export async function recordRun(state: State, ctx: CallContext, asked: C.SuccessAsked) {
  const refused = mayAct(state, ctx, asked.project);
  if (refused !== null) return refused;
  const project = idOf(asked.project);
  const within = [asked.shownBy, asked.cause?.shownBy ?? []]
    .filter((all) => all.length <= SUCCESS_RECORDS_MAX.evidence)
    .flat();
  const taken = await piecesTaken(state, ctx, within);
  const causes = asked.cause === null ? null : evidenceJudged(state, ctx, project, "cause", asked.cause.shownBy, taken);
  const gathered = causes?.ok
    ? await ownActsOf(
        state,
        project,
        causes.value.map(({ shown }) => shown),
      )
    : null;

  const made = state.transact(ctx, (tx) => {
    const not = mayAct(state, ctx, project);
    if (not !== null) return not;
    const texts = textsJudged(asked);
    if (!texts.ok) return texts;
    if (!isCalendarDate(asked.on) || asked.on > dayOf(state, state.instant()))
      return fieldRefused("day_malformed", "on");
    const about = aboutJudged(state, ctx, asked.matter);
    if (!about.ok) return about;
    const shows = evidenceJudged(state, ctx, project, "shown_by", asked.shownBy, taken);
    if (!shows.ok) return shows;
    if (shows.value.length === 0) return refuse("success_unshown");
    const over = overBound("figures", asked.figures.length, SUCCESS_RECORDS_MAX.figures);
    if (over !== null) return over;
    const figures = figuresJudged(state, ctx, project, asked.figures);
    if (!figures.ok) return figures;
    const cause =
      asked.cause === null ? accept([]) : evidenceJudged(state, ctx, project, "cause", asked.cause.shownBy, taken);
    if (!cause.ok) return cause;
    if (asked.cause !== null) {
      const alone = ownActRefused(
        state,
        ctx,
        gathered ?? { project, rests: new Map() },
        cause.value.map(({ shown }) => shown),
      );
      if (alone !== null) return alone;
    }
    const earlier = asked.replaces === null ? null : successSeen(state, ctx, asked.replaces.success);
    if (asked.replaces !== null && earlier?.held.project !== project)
      return refuse("success_unknown", { items: [idOf(asked.replaces.success)] });
    const replaces = earlier?.held.success ?? null;
    const later = replaces === null ? null : replacedBy(state, replaces);
    if (later !== null) return refuse("already_revised", { items: [later] });
    const pinned = figures.value.map((one) => ({ ...one, pin: pinAnew(state, ctx, earlier?.held ?? null, one) }));
    const cites = citesOf(about.value.id, shows.value, cause.value, pinned).map(({ target }) => target);
    const left = earlier === null ? [] : flagsLeft(state, ctx, earlier.held, about.value, new Set(cites));
    if (replaces !== null) bundleReplaced(state, tx, ctx, replaces);
    const success = writeSuccess(
      state,
      tx,
      ctx,
      { project, about: about.value, day: asked.on, replaces, texts: texts.value },
      shows.value,
      cause.value,
      pinned,
    );
    for (const { source, cause: why, at } of left)
      runIn(
        tx,
        sql`INSERT INTO ${LEFT} (success, source, cause, at) VALUES (${success}, ${source}, ${why}, ${at}) ON CONFLICT DO NOTHING`,
      );
    return accept(success);
  });
  return made.ok ? readRun(state, ctx, { success: made.value }) : made;
}

/** Writes a success judged fit: its bundle, its rows and words, and what is told of it. */
function writeSuccess(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  its: Pick<Held, "project" | "about" | "day" | "replaces"> & { readonly texts: readonly Kept[] },
  shows: readonly Given[],
  cause: readonly Given[],
  figures: readonly { readonly kind: string; readonly id: Id<string>; readonly pin: string }[],
): C.SuccessId {
  const { project, about, day, replaces, texts } = its;
  const words = (slot: string) => texts.find((one) => one.slot === slot);
  const said: Said = {
    project,
    about: about.id,
    changed_on: day,
    replaces,
    says: words("says")?.words ?? null,
    sequence: words("sequence")?.words ?? null,
    cause: words("cause")?.words ?? null,
    why: words("why")?.words ?? null,
    labels: figures.map((_, n) => words(labelOf(n))?.words ?? null),
    machine_written: words("says")?.drafted?.edited === false,
  };
  const success = makeBundle(state, tx, ctx, said, citesOf(about.id, shows, cause, figures));
  const act = state.drawn();
  // So that its member is told of it by the event it is about, from then on.
  const now = state.instant();
  const at = about.kind === "event" ? keptAt(state.given.time, ctx, [about.id], now) : now;
  runIn(
    tx,
    sql`INSERT INTO ${SUCCESS} (success, project, act, about_kind, about, day, replaces, by_actor, at) VALUES (${success}, ${project}, ${act}, ${about.kind}, ${about.id}, ${day}, ${replaces}, ${ctx.caller}, ${at})`,
  );
  for (const [of, all] of [["shows", shows] as const, ["cause", cause] as const])
    for (const [n, { shown, answer }] of all.entries()) {
      const { document, address } = "piece" in shown ? shown.piece : { document: null, address: null };
      const question = "question" in shown ? shown.question : null;
      runIn(
        tx,
        sql`INSERT INTO ${SHOWN} (success, of, n, document, address, question, answer) VALUES (${success}, ${of}, ${n}, ${document}, ${address}, ${question}, ${answer})`,
      );
    }
  for (const [n, { kind, id, pin }] of figures.entries())
    runIn(tx, sql`INSERT INTO ${FIGURE} (success, n, kind, id, pin) VALUES (${success}, ${n}, ${kind}, ${id}, ${pin})`);
  keepWords(tx, act, success, texts);
  tell(state, tx, "success_made", { project, what: success, case: null });
  if (replaces !== null) tell(state, tx, "success_replaced", { project, what: replaces, case: null });
  return success;
}
