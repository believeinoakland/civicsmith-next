// Whether anything a case is given may have changed since a position: by what happened here and beneath since, though it
// was undone, and by how everything stands now, though nobody noted it yet. A position holds how far each feed was read,
// and a mark of how things stood. Which words a case states it says itself, so that one removed for good is told however
// what it was of stands by then.
//
// | It is told of | By |
// |---|---|
// | a determination of which the case has a rule, another on its findings of the same act, or one that an outcome names | how it stands and, while live, the mark of how it reads, with what is said of another team's work it rests on; of one with a rule of the case, all that the record gives of its act, and whether what the case told of it (`acts`) fits another act, where it didn't before, or no more; `determinationsChangedAfter` |
// | a cure carried | whether it stands, what is held of what shows it, and the mark of both its determinations, or, of an act undone, of its breach's, with the words and the day of the document that shows it; `determinationsChangedAfter`, of its breach |
// | a harm carried | its latest statement, whether it stands, what is held of what shows it, and the mark of its determination |
// | a success carried | what took its place; what the questions that show it come to, and whether that is more than the team's own acts; `questionsChangedAfter` and `projectChangedAfter`, of each question under it; but of a flag, or a look again, that the project's own sight isn't told of, only that the case is to be judged again |
// | an outcome carried, withdrawn, stated or expunged | the feed here |
// | an event withdrawn, as recorded by mistake, or brought back: of the act of a determination told of, or by which a cure of a rule of the case goes | whether the case goes by it (`withdrawn.ts`), and of what stands by it since nothing; of what not all of the project could see, only that the case is to be judged again |
// | anything that rests on a held finding | nothing, until its case is known to be published |
//
// It asks how a determination or an outcome stands of `determinationsOnFindings` and `outcomeStands` alone: anything
// else might ask how a prepared case stands, which asks this in turn, without end.
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, type ExpungeGround, type Row, sql } from "@civicsmith/kernel-store";
import { outcomeStands } from "@civicsmith/slice-breach-effects";
import type { RuleMovement } from "@civicsmith/slice-case-check-forms";
import type { DeterminationsForCases, SlotMoved } from "@civicsmith/slice-case-checks";
import {
  type DeterminationsChanged,
  type DeterminationsPosition,
  determinationLine,
  determinationsChangedAfter,
  determinationsExpungedUnderHold,
  determinationsOnFindings,
} from "@civicsmith/slice-determinations";
import { type QuestionPosition, questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { type ProjectPosition, projectChangedAfter, projectChangesSeen } from "@civicsmith/slice-project-stances";
import { flagOf } from "@civicsmith/slice-question-reading";
import { actNow } from "./act-told.ts";
import { thingOf } from "./eyes.ts";
import { type Carried, carriedHeld, evidenceOf, outcomeShownBy, waitingFor } from "./outcomes.ts";
import { ownSight, restsNow, showsOtherwise } from "./own-acts.ts";
import type { Happened, State } from "./state.ts";
import { ruleKey } from "./stating.ts";
import { replacedBy } from "./successes.ts";
import { EXPUNGING, FEED } from "./tables.ts";
import { undoingHeld } from "./undone.ts";
import { breachIs, type EventIs, eventIs, isActLost, outcomeGone, outcomeLost } from "./withdrawn.ts";
import { writtenIn } from "./words.ts";

type Slot = DeterminationsForCases["movedAfter"];
/** The case asked about, as the slot names it, with the words it states. */
export type MovedOf = Parameters<Slot>[1];

/** How far each feed was read, `null` for not at all, and the mark. */
type Position = {
  readonly here: number | null;
  readonly determinations: number | null;
  readonly questions: number | null;
  readonly project: number | null;
  /** `null` of one kept before each thing had marks of its own, by which nobody can tell any more what moved. */
  readonly stood: Stood | null;
  /** The mark of what counts no more for an event of which not all of the project could see what was withdrawn, and of how
   *  what goes by a withdrawn event stands since. */
  readonly unseen: string;
};
/** Two marks of each thing a case is given, by what it is: a determination of which it has a rule (`of`), another of the
 *  same act (`same`), or an outcome carried (`outcome`), with its id. By the first it moved. By the second it may be said
 *  that it was this: it takes nothing that may have moved by what only another project holds, and is empty where all may. */
type Stood = Readonly<Record<string, Marks>>;
type Marks = readonly [all: string, told: string];
const markOf = (stands: readonly unknown[]): string => sha256(JSON.stringify(stands));
/** Everything a case was given before any position: nothing. */
const START: Position = {
  ...{ here: null, determinations: null, questions: null, project: null },
  ...{ stood: {}, unseen: markOf([]) },
};
const written = ({ here, determinations, questions, project, stood, unseen }: Position): string =>
  JSON.stringify([here, determinations, questions, project, stood, unseen]);
const isStood = (value: unknown): value is Stood =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  Object.values(value).every(
    (one) => Array.isArray(one) && one.length === 2 && one.every((its) => typeof its === "string"),
  );
function positionIn(text: string): Position | null {
  try {
    // One kept before `unseen` was has none, and knew of no event withdrawn.
    const [here, determinations, questions, project, stood, unseen = START.unseen, ...more] = JSON.parse(
      text,
    ) as unknown[];
    const places = [here, determinations, questions, project];
    const isPlace = (one: unknown) => one === null || Number.isSafeInteger(one);
    if (more.length > 0 || typeof unseen !== "string" || !places.every(isPlace)) return null;
    if (typeof stood !== "string" && !isStood(stood)) return null;
    return { here, determinations, questions, project, stood: isStood(stood) ? stood : null, unseen } as Position;
  } catch {
    return null;
  }
}

/** Everything a feed gives after a position, and the position to read on from. */
function readOn<T, P extends number>(
  from: number | null,
  read: (after: P | null) => { readonly found: readonly T[]; readonly next: P | null },
): { readonly found: readonly T[]; readonly next: number | null } {
  const found: T[] = [];
  for (let after = from; ; ) {
    const page = read(after as P | null);
    found.push(...page.found);
    if (page.found.length === 0 || page.next === null || page.next === after) return { found, next: after };
    after = page.next;
  }
}
const PAGE = 500;
/** That the words an outcome was carried in were removed for good. */
const EXPUNGED: Happened = "carried_expunged";

/** Whether what an outcome is of rests on a held finding. */
const isOnHeld = (state: State, { of }: Carried): boolean =>
  of.kind !== "success" && outcomeStands(state.given.effects, of.id as Id<"HARM">)?.stands === null;

/** What of a determination changes what a case says of it. That it was made, that another took its place and what was
 *  said of its harm is in how things stand, as are words of it that no case states. That something was laid, left out or
 *  asked for, or that an outcome came to be another (`restated`), isn't told by the feed: what bears on an outcome is in
 *  the mark, which is another also where it was put back; and the feed tells of it only at the next firing, by which a
 *  case prepared in between would be void for nothing. */
const TELLS: ReadonlySet<DeterminationsChanged["did"]> = new Set<DeterminationsChanged["did"]>([
  "unsettled",
  "settled",
  "republished",
  "cause",
  "cause_expunged",
]);
/** What moved on a question that bears on what its answer rests on. */
const UNDER: ReadonlySet<string> = new Set(["state", "conclusion", "version", "flagged", "version_expunged"]);
const ANSWERS: ReadonlySet<string> = new Set(["stood_on", "concluded", "looked_again", "withdrawn", "expunged"]);

const second = (instant: string): number => Math.floor(Date.parse(instant) / 1000);
/** Whether what the feed told of at an instant, as come under the flag on a question, may be told to all who read the case,
 *  by the project's own sight: the last that came by then, since the feed may tell of it only at a later firing. Of a flag
 *  that was looked at and cleared since nobody knows any more by what it was set. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function isFlagTold(state: State, project: Id<string>, question: string, told: string): boolean {
  const flag = flagOf(state.given.reading, ownSight(state, project), question as Id<string>);
  const events = (flag.ok ? (flag.value?.events ?? []) : []).filter(({ at }) => second(at) <= second(told));
  const last = Math.max(...events.map(({ at }) => second(at)));
  return events.some(({ seen, at }) => seen && second(at) === last);
}

/** How everything a case is given stands now, and what to look for in the feeds; `null` where something can't be told
 *  now, which is no move. */
function standsNow(state: State, project: Id<string>, of: Pick<MovedOf, "case" | "findings" | "rules" | "acts">) {
  const { determinations, effects } = state.given;
  const told = new Set<string>();
  const breaches = new Set<string>();
  const questions = new Set<string>();
  const stood = new Map<string, Marks>();
  /** Keeps a thing by what may be told of it, where anything may, and by what else of it changes what a case says. */
  const stands = (thing: string, known: readonly unknown[], beside: readonly unknown[] = [], isTold = true): void =>
    void stood.set(thing, [markOf([known, beside]), isTold ? markOf(known) : ""]);
  const unseen: unknown[] = [];
  /** Keeps what the case doesn't go by since an event was withdrawn, and for which determination that is. */
  const notes = (is: EventIs, determination: string | null, ...what: readonly string[]): void => {
    if (is === "withdrawn") stands(["withdrawn", determination ?? "", ...what].join(" "), [is]);
    else if (is === "unseen") unseen.push([is, determination, ...what]);
  };
  const lost = new Set<string>();
  /** Whether the case has nothing of an act, where no event withdrawn says why. */
  const isLost = ({ determination, event }: { readonly determination: string; readonly event: string }): boolean =>
    eventIs(state, project, event) === "counts" && isActLost(state, project, determination);
  const loses = (id: string, is: string | null): void => {
    lost.add(id);
    stood.set(`of ${id}`, [markOf(["lost", is]), ""]);
  };
  /** The breach that each outcome carried is of, where the case has a rule of it. */
  const ofOutcomes = new Map<string, Id<string>>();
  const fitsOther = new Set<Id<string>>();
  /** All that the record gives of an act, sealed, since a prepared case keeps it and an act has few days to try; and it looks whether what the case told of it fits another otherwise than then. */
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  const actGiven = (determination: string, within: Id<string>, act: Parameters<typeof actNow>[2]) => {
    const { named, fitsAnother } = actNow(state, within, act);
    const its = of.acts.find((one) => one.determination === determination);
    if (its !== undefined && fitsAnother(its.told, its.zone) !== its.fitted) fitsOther.add(its.determination);
    return state.sealed("act", JSON.stringify(named));
  };
  // One of another act changes nothing by being made; one of the same act may have to be named as left out.
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  const chosen = new Set<string>(of.rules.map(({ determination }) => determination));
  const all = determinationsOnFindings(determinations, project, of.findings, state.within ?? undefined);
  const actOf = ({ event, office }: { readonly event: string; readonly office: string }) =>
    JSON.stringify([event, office]);
  /** The acts of the chosen rules, each with a determination of it that the case states. */
  const acts = new Map(
    all.flatMap((one) =>
      chosen.has(one.determination) && !isLost(one) ? [[actOf(one), one.determination as Id<string>] as const] : [],
    ),
  );
  // One that only an outcome brings in, or whose place another took, is asked for its act by itself.
  for (const id of chosen) {
    if (all.some((one) => one.determination === id)) continue;
    const its = determinationLine(determinations, id as Id<string>).find((one) => one.determination === id);
    if (its === undefined) continue;
    const is = eventIs(state, project, its.event);
    if (!isLost(its)) acts.set(actOf(its), its.determination as Id<string>);
    notes(is, id);
    if (is === "withdrawn") continue;
    if (isLost(its)) {
      loses(id, null);
      continue;
    }
    const mark = markOf([actGiven(id, its.project, its)]);
    stood.set(`of ${id}`, [mark, is === "counts" ? mark : ""]);
  }
  // Of an act of which the case has nothing, it is kept that this is so and how the determination stands, and no more: what else
  // the record reads of it, or another determination made of it, may go by a paper that not all of the project see.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  for (const one of all) {
    const { determination, standing } = one;
    if (standing === null) continue;
    if (!chosen.has(determination) && !acts.has(actOf(one))) continue;
    // Of one that isn't live a case is given its id and no more, so what else it reads counts for nothing.
    const isLive = standing.is === "live";
    const event = eventIs(state, project, one.event);
    if (chosen.has(determination)) notes(event, determination);
    // No case goes by an act whose event was withdrawn, nor names another determination of it. What becomes of it since is
    // told to nobody, for only a paper that not all see may let somebody determine it anew.
    if (event === "withdrawn") {
      unseen.push([determination, standing.is, isLive ? one.mark : null]);
      continue;
    }
    if (chosen.has(determination) && isLost(one)) {
      loses(determination, standing.is);
      continue;
    }
    told.add(determination);
    const act = isLive && chosen.has(determination) ? actGiven(determination, project, one) : null;
    const is = chosen.has(determination) ? "of" : "same";
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    const mark = markOf([standing.is, isLive ? one.mark : null, act]);
    stood.set(`${is} ${determination}`, [mark, event === "counts" ? (one.told ?? "") : ""]);
  }
  for (const rule of of.rules)
    if (told.has(rule.determination)) notes(breachIs(state, project, rule), rule.determination, ruleKey(rule));
  for (const one of of.case === null ? [] : waitingFor(state, project, of.case)) {
    const { carried } = one;
    const { kind, id, statement } = one.of;
    const gone = writtenIn(state, carried)("says")?.gone ?? null;
    if (kind === "success") {
      const evidence = evidenceOf(state, id);
      const rests = restsNow(state, project, evidence);
      const answers = [...rests.rests].map(([question, { answer }]) => [question, answer?.mark ?? null]);
      for (const question of rests.rests.keys()) questions.add(question);
      const later = replacedBy(state, id);
      const { shows } = showsOtherwise(state, rests, evidence);
      const shownBy = outcomeShownBy(state, one.of).map(thingOf);
      // One that is over by its own record is so whatever its evidence comes to.
      if (shows === "untold" && later === null && gone !== "expunged") return null;
      stands(`outcome ${carried}`, [gone, later, shows, answers, shownBy]);
      continue;
    }
    const now = outcomeStands(effects, id as Id<"HARM">);
    if (now?.stands === null) continue;
    const breach = (now?.of ?? []).find((one) => chosen.has(one)) ?? null;
    if (breach !== null) ofOutcomes.set(carried, breach as Id<string>);
    const event = outcomeGone(state, project, one.of);
    if (event !== null) notes(event.is, breach, carried);
    // Of one that no case states for that, the same holds as of such an act.
    if (event?.is === "withdrawn") {
      unseen.push([carried, now?.of ?? null, now?.stands ?? null, now?.mark ?? null]);
      continue;
    }
    if (outcomeLost(state, project, one.of) !== null) {
      stands(`outcome ${carried}`, [gone, "lost"], [], false);
      continue;
    }
    for (const determination of now?.of ?? []) told.add(determination);
    if (kind === "cure") for (const determination of now?.of ?? []) breaches.add(determination);
    // What showed it may have gone, by which it is stated no more.
    const shownBy = outcomeShownBy(state, one.of).map(thingOf);
    const same = now?.statement === statement;
    // Of an act undone a case gives the day and the words of its document, which a prepared case keeps.
    const undone = kind === "cure" ? undoingHeld(state, id) : null;
    const words = undone === null ? [] : [state.sealed("undone", JSON.stringify(undone))];
    const known = [gone, now?.of ?? null, now?.stands ?? null, same, shownBy, ...words];
    // Where not all of the project could see the event that was withdrawn, whether it stands may be what that changed.
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    stands(`outcome ${carried}`, known, [now?.mark ?? null], event === null);
  }
  const sameAs = new Map(all.map((one) => [one.determination as string, acts.get(actOf(one)) ?? null]));
  return {
    ...{ stood: Object.fromEntries(stood), unseen: markOf(unseen), told, breaches, questions },
    ...{ fitsOther, ofOutcomes, chosen, sameAs, lost },
  };
}

/** Something whose words the case gives and that was removed for good, as `QuotedGone` of `intake/withholding` has it: what
 *  it was of; when; by which act, `null` where that isn't told here; and that it was a part of what bears the id. */
type Gone = {
  readonly of: Id<string>;
  readonly at: Instant;
  readonly act: { readonly ground: ExpungeGround; readonly by: Actor } | null;
  readonly isWhole: false;
};
/** The act of an expunging, on the two grounds by which a text that quotes its words goes as they did; of an order or a
 *  demand none is told. */
function actOf(ground: string, by: unknown): Gone["act"] {
  return ground === "confidential" || ground === "unlawful_to_hold"
    ? { ground: { ground }, by: String(by) as Actor }
    : null;
}
/** What went of an outcome carried. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function carriedGone(state: State, { what, at }: Row): Gone {
  const [row] = state.rows(
    sql`SELECT json_extract(ground, '$.ground') AS ground, by_actor FROM ${EXPUNGING} WHERE EXISTS (SELECT 1 FROM json_each(acts) WHERE value = ${what ?? null}) ORDER BY at LIMIT 1`,
  );
  const act = row === undefined ? null : actOf(String(row.ground), row.by_actor);
  return { of: String(what) as Id<string>, at: String(at) as Instant, act, isWhole: false };
}
/** What went of why an act fell short, of the causes that the case states: of each determination the one that stood as it was
 *  read, at `from`, by the acts that the feed names; an earlier cause is nothing to the case, whose own text, which
 *  a hold may cover, would else go for good. `isEach`: whether that is known of each; `isOther` says of a change that it
 *  was of such another. Only what went while a hold stood, or could not be asked, is told with its act, and by that alone is
 *  anything locked. */
// canon:8ghvb1 — Undetermined is a first-class answer
function causesGone(state: State, changes: readonly DeterminationsChanged[], from: number | null) {
  const { determinations } = state.given;
  if (changes.length === 0) return { causes: [], isEach: true, isOther: () => false };
  const { found } = readOn(null, (last: DeterminationsPosition | null) => {
    const { expunged, next } = determinationsExpungedUnderHold(determinations, last, PAGE);
    return { found: expunged, next };
  });
  const told = readOn(null, (last: DeterminationsPosition | null) => {
    const { changes: all, next } = determinationsChangedAfter(determinations, last, PAGE);
    return { found: all, next };
  }).found;
  /** The act by which the cause was said that the case states; `null` where the feed doesn't tell, as of one from before a
   *  copy was put back, in which it begins anew. */
  const statedBy = ({ determination, position }: DeterminationsChanged): string | null =>
    told.findLast(
      (one) =>
        one.determination === determination &&
        (one.did === "made" || one.did === "cause") &&
        one.position <= (from ?? position),
    )?.causes?.[0] ?? null;
  /** Whether a cause was said only after the position, which was taken before the case was composed: it may state that one,
   *  as a copy does of which a cause was said meanwhile. */
  const isSince = (act: string): boolean =>
    from !== null &&
    told.some(
      ({ did, position, causes }) =>
        did !== "cause_expunged" && position > from && causes?.some((its) => its === act) === true,
    );
  const ofStated = (one: DeterminationsChanged): boolean | null => {
    const by = statedBy(one);
    if (by === null || one.causes === null) return null;
    if (one.causes.some((act) => act === by)) return true;
    return one.causes.some(isSince) ? null : false;
  };
  const causes = changes
    .filter((one) => ofStated(one) === true)
    .map(({ determination: of, at }): Gone => {
      const its = found.find((one) => one.over === of && one.at === at);
      return { of, at, act: its === undefined ? null : actOf(its.ground, its.by), isWhole: false };
    });
  return {
    causes,
    isEach: changes.every((one) => ofStated(one) !== null),
    isOther: (one: DeterminationsChanged): boolean => changes.includes(one) && ofStated(one) === false,
  };
}

// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
export function movedSince(
  state: State,
  project: Id<string>,
  of: MovedOf,
  after: string | null,
): (NonNullable<SlotMoved> & { readonly gone?: readonly Gone[] }) | null {
  const { determinations, inquiries, stances } = state.given;
  const from = after === null ? START : positionIn(after);
  if (from === null) return null;
  const now = standsNow(state, project, of);
  if (now === null) return null;
  const { stood, unseen, told, breaches, questions, fitsOther, ofOutcomes, chosen, sameAs, lost } = now;
  const here = readOn(from.here, (last) => {
    const rows = state.rows(
      sql`SELECT position, did, what, case_id, at FROM ${FEED} WHERE project = ${project} AND position > ${last ?? 0} ORDER BY position LIMIT ${PAGE}`,
    );
    return { found: rows, next: rows.length === 0 ? last : Number(rows.at(-1)?.position) };
  });
  const judged = readOn(from.determinations, (last: DeterminationsPosition | null) => {
    const { changes, next } = determinationsChangedAfter(determinations, last, PAGE);
    return { found: changes, next };
  });
  const asked = readOn(from.questions, (last: QuestionPosition | null) => {
    const { changes, next } = questionsChangedAfter(inquiries, last, PAGE);
    return { found: changes, next };
  });
  const answered = readOn(from.project, (last: ProjectPosition | null) => {
    const { changes, next } = projectChangedAfter(stances, project, last, PAGE);
    return { found: changes, next };
  });
  const isTold = (carried: string): boolean => {
    const one = carriedHeld(state, carried);
    return one !== null && !isOnHeld(state, one);
  };
  const carried = here.found.filter(
    ({ what, case_id }) => of.case !== null && case_id === of.case && isTold(String(what)),
  );
  const words = new Set<string>(of.words.map((one) => ("carried" in one ? one.carried : one.determination)));
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  const { causes, isEach, isOther } = causesGone(
    state,
    judged.found.filter(({ determination, did }) => did === "cause_expunged" && words.has(determination)),
    from.determinations,
  );
  const gone = [
    ...here.found
      .filter(({ did, what }) => did === EXPUNGED && words.has(String(what)))
      .map((one) => carriedGone(state, one)),
    ...causes,
  ];
  const expunged = gone.length > 0 || !isEach;
  // What went is named where that is all of it, or where one of it alone settles that the text goes for good.
  const isNamed = isEach || gone.some(({ act }) => act?.ground.ground === "unlawful_to_hold");
  const isUnder = (question: string | null): boolean => question !== null && questions.has(question);
  const under = asked.found.filter(({ question, what }) => UNDER.has(what) && isUnder(question));
  const answers = answered.found.filter(({ question, did }) => ANSWERS.has(did) && isUnder(question));
  const positions = answers.map(({ position }) => position);
  // That somebody looked again at what only another project may see is told to nobody, and may have changed nothing.
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  const mayTell = [
    ...under.map(({ question, what, at }) => what !== "flagged" || isFlagTold(state, project, question, at)),
    ...projectChangesSeen(stances, ownSight(state, project), project, positions).map((seen) => seen === "seen"),
  ];
  const rules = new Map<string, RuleMovement>();
  /** Notes what moved, and of which determination that the case states. */
  const move = (what: RuleMovement["what"], of: string | null): void => {
    const determination = of !== null && chosen.has(of) ? (of as Id<string>) : null;
    rules.set(JSON.stringify([what, determination]), { what, determination });
  };
  const before = from.stood ?? {};
  let isMoved = expunged || fitsOther.size > 0 || from.stood === null;
  /** The determinations and the outcomes that no case states since an event was withdrawn, or didn't until it was brought
   *  back: of these that alone is told. */
  const byEvent = new Set(
    [...Object.keys(stood), ...Object.keys(before)].flatMap((key) => {
      const [kind, of = "", ...what] = key.split(" ");
      return kind === "withdrawn" ? [what[0] ?? of] : [];
    }),
  );
  for (const key of from.stood === null ? [] : new Set([...Object.keys(stood), ...Object.keys(before)])) {
    const [now, then] = [stood[key], before[key]];
    if (now?.[0] === then?.[0]) continue;
    isMoved = true;
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    if (now?.[1] === then?.[1] || now?.[1] === "" || then?.[1] === "") continue;
    const [kind, id = ""] = key.split(" ");
    const act = kind === "same" ? (sameAs.get(id) ?? null) : id;
    if (kind === "withdrawn") move("withdrawn", id);
    else if (act !== null && byEvent.has(act)) continue;
    else if (kind === "outcome") move("outcome", ofOutcomes.get(id) ?? null);
    else move(kind === "of" ? "worked_out" : "same_act", act);
  }
  for (const determination of fitsOther) move("act_fits", determination);
  for (const one of judged.found) {
    if (isOther(one)) continue;
    const { determination, did } = one;
    // Which cure of a breach moved, one that the case doesn't carry or none that its project may see, isn't told here.
    isMoved ||= (did === "cure_moved" && breaches.has(determination)) || (TELLS.has(did) && told.has(determination));
    const isStated = chosen.has(determination) && !byEvent.has(determination);
    if (((did === "cause" && !lost.has(determination)) || did === "cause_expunged") && isStated)
      move("cause", determination);
  }
  const isOfOutcome = here.found.some(({ did, what }) => did === EXPUNGED && words.has(String(what)));
  if (isOfOutcome || mayTell.includes(true)) move("outcome", null);
  for (const { what } of carried) move("outcome", ofOutcomes.get(String(what)) ?? null);
  const moved = isMoved || rules.size > 0;
  const next = {
    here: here.next,
    determinations: judged.next,
    questions: asked.next,
    project: answered.next,
    ...{ stood, unseen },
  };
  return {
    ...{ moved, expunged, next: written(next) },
    ...(isNamed ? { gone } : {}),
    ...(rules.size > 0 && { rules: [...rules.values()] }),
    ...(mayTell.includes(false) || unseen !== from.unseen ? { again: true } : {}),
  };
}
