// Asking a question: by a member, by the assistant in a run, or for another package; taking one up; its words, what it
// is about, and opening one to the team.

import { parsePortionPath } from "@civicsmith/found-passages";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, releaseRestriction, wholeRestriction } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { Leg } from "@civicsmith/slice-basis";
import { entityOf } from "@civicsmith/substrate-entities";
import { normOf, portionOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { type ActRefused, type Answer, act, hasMoved, isHeldByCase, type Judged } from "./acting.ts";
import { INSTANCES_MAX, SUBJECTS_MAX, TEXT_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { personsIn, unacknowledged } from "./persons.ts";
import {
  BLANK,
  type Draft,
  EMPTY_BASIS,
  type Extras,
  isLimited,
  type LegMarks,
  legKey as legKeyOf,
  marksOf,
  NO_MARKS,
  type OriginHeld,
  type Question,
  questionOf,
  seenAs,
  statementName,
} from "./question.ts";
import { Eyes } from "./sight.ts";
import { actRefused, type InquiryState, runIn } from "./state.ts";
import { ASKED_IN, INSTANCE, OPENED, QUESTION, SURFACED } from "./tables.ts";
import { lineOf, plain } from "./values.ts";
import { keepAct, legsHeld, REASON_HELD, type StoodNow, subjectId, tell, writeQuestion } from "./write.ts";

// ---- what is given ----

type Position = "project_absent" | "not_a_participant" | "not_joined" | "not_an_owner";

/** Why a member may not work in a project they name; `null` where they joined it, or name none. */
export function positionRefused(state: InquiryState, ctx: CallContext, project: string | null): Position | null {
  if (project === null) return null;
  const held = state.given.position(ctx, project as Id<string>);
  if (held === null) return "project_absent";
  if (held === "uninvited") return "not_a_participant";
  return held === "invited" ? "not_joined" : null;
}

/** Reads what a question is to be about: each a registered thing, or a document the call sees and, unless the question
 *  is limited to a project of its own, that is not limited to some. */
export function subjectsRead(
  state: InquiryState,
  ctx: CallContext,
  asked: readonly C.SubjectAsked[],
  limitedTo: readonly Id<string>[] | null,
): Judged<readonly C.Subject[], C.SubjectUnknown> {
  const bad = asked.filter((one) => {
    if ("entity" in one) return !entityOf(state.given.entities, ctx, one.entity).ok;
    const id = one.document as Id<string>;
    const held = heldAndVisible(state.given.record, ctx, id);
    if (!held.ok || held.value.held !== "bundle" || !/^(INFO|OBS)-/.test(id)) return true;
    const within = wholeRestriction(state.given.record, id);
    return within !== null && (limitedTo === null || !limitedTo.every((project) => within.includes(project)));
  });
  if (bad.length > 0) return refuse("subject_unknown", { items: bad.map((one) => subjectId(one) as Id<string>) });
  const by = new Map(asked.map((one) => [subjectId(one), one as C.Subject]));
  return by.size > SUBJECTS_MAX ? refuse("subject_unknown") : accept([...by.values()]);
}

/** Whether a member must first say that they mean to name somebody. */
export function warned(
  state: InquiryState,
  ctx: CallContext,
  text: string,
  subjects: readonly C.SubjectAsked[],
  acknowledged: readonly string[],
): Judged<true, C.PersonUnacknowledged> {
  const named = unacknowledged(personsIn(state, ctx, text, subjects), acknowledged);
  return named.length > 0 ? refuse("person_unacknowledged", { items: named }) : accept(true);
}

// ---- making one ----

export type Making = {
  readonly words: string;
  readonly state: "open" | "surfaced";
  readonly drafted: DraftMark | null;
  readonly origin: OriginHeld;
  readonly askedBy: C.QuestionListed["askedBy"];
  readonly about: readonly C.Subject[];
  readonly requirement?: Extras["requirement"];
  readonly limitedTo: readonly Id<string>[] | null;
  /** The project it is asked in, or that its run is over. */
  readonly project: string | null;
  readonly legs?: readonly { readonly leg: Leg; readonly marks: LegMarks }[];
  readonly stood?: StoodNow;
  readonly did?: C.QuestionAct["did"];
};

/** Makes a question in the transaction given. */
export function makeQuestion(state: InquiryState, tx: Transaction, ctx: CallContext, making: Making): Question {
  const at = state.instant();
  const by = ctx.class === "interface" ? ctx.caller : null;
  const { legs = [] } = making;
  const draft: Draft = {
    words: making.words,
    state: making.state,
    live: { ...EMPTY_BASIS, legs: legs.map((one) => one.leg) },
    versions: [],
    extras: {
      ...BLANK,
      at,
      askedBy: making.askedBy,
      origin: making.origin,
      drafted: making.drafted,
      about: making.about.map((subject) => ({ subject, by, at })),
      requirement: making.requirement ?? null,
      legs: Object.fromEntries(legs.flatMap(({ leg, marks }) => (marks === NO_MARKS ? [] : [[legKeyOf(leg), marks]]))),
    },
  };
  const { limitedTo } = making;
  const made = writeQuestion(state, tx, ctx, null, draft, {
    limitedTo,
    ...(making.stood === undefined ? {} : { stood: making.stood }),
  });
  if (!made.ok) throw new RangeError(`inquiry: a new question outgrew its document (${made.code})`);
  const question = made.value;
  if (making.project !== null)
    runIn(tx, sql`INSERT INTO ${ASKED_IN} (question, project) VALUES (${question.id}, ${making.project})`);
  keepAct(state, tx, ctx, question.id, { did: making.did ?? "asked", by, words: null });
  tell(state, tx, question.id, "words");
  if (making.state === "surfaced")
    runIn(tx, sql`UPDATE ${QUESTION} SET waits_since = ${state.now()} WHERE question = ${question.id}`);
  return question;
}

/** The project a question asked in one is limited to: one nobody but its creator ever joined. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
export const keptIn = (state: InquiryState, project: string | null): readonly Id<string>[] | null =>
  project !== null && state.given.ownMatter(project as Id<string>) ? [project as Id<string>] : null;

// canon:bc7et1 — A member opens a question, and cites and withdraws its legs
// canon:gs4p67 — A project does not own a line of inquiry
export async function openRun(
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly project: string | null;
    readonly about: readonly C.SubjectAsked[];
    readonly requirement: C.RequirementAsked | null;
    readonly acknowledged: readonly string[];
    readonly drafted: DraftMark | null;
  },
): Answer<
  C.QuestionJudged & { readonly limited: boolean },
  | Exclude<ActRefused, "question_unknown">
  | Position
  | C.TextMalformed
  | C.SubjectUnknown
  | C.PersonUnacknowledged
  | C.RequirementUnknown
  | C.RequirementHeld
> {
  const made = state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx) ?? positionRefused(state, ctx, args.project);
    if (refused !== null) return refuse(refused);
    const words = lineOf(args.question, TEXT_MAX.question);
    if (words === null) return refuse("text_malformed");
    const limitedTo = keptIn(state, args.project);
    const about = subjectsRead(state, ctx, args.about, limitedTo);
    if (!about.ok) return about;
    const requirement = requirementRead(state, ctx, args.requirement);
    if (!requirement.ok) return requirement;
    const warn = warned(state, ctx, words, about.value, args.acknowledged);
    if (!warn.ok) return warn;
    const question = makeQuestion(state, tx, ctx, {
      words,
      state: "open",
      drafted: args.drafted,
      origin: { from: "member" },
      askedBy: ctx.caller,
      about: about.value,
      requirement: requirement.value,
      limitedTo,
      project: args.project,
    });
    return accept({ question: question.id, seen: seenAs(state, question), limited: limitedTo !== null });
  });
  if (made.ok) await arm(state.given.scheduler);
  return made;
}

// canon:3k3wbp — A requirement can become a question, one question per requirement
function requirementRead(
  state: InquiryState,
  ctx: CallContext,
  asked: C.RequirementAsked | null,
): Judged<Extras["requirement"], C.RequirementUnknown | C.RequirementHeld> {
  if (asked === null) return accept(null);
  const { norms } = state.given;
  const norm = normOf(norms, ctx, asked.norm as Id<"STD">);
  if (!norm.ok) return refuse("requirement_unknown");
  // The portion is known by its path as read, so that one requirement is one however it was written.
  let portion: string | null = null;
  if (asked.portion !== null) {
    const path = parsePortionPath(asked.portion);
    if (!path.ok || !portionOf(norms, ctx, norm.value.id, path.path).ok) return refuse("requirement_unknown");
    portion = path.path;
  }
  const held = state
    .rows(sql`SELECT question FROM ${QUESTION} WHERE norm = ${norm.value.id} AND portion IS ${portion} ORDER BY seq`)
    .map((row) => String(row.question) as Id<string>)
    .filter((id) => questionOf(state, ctx, id) !== null);
  return held.length > 0 ? refuse("requirement_held", { items: held }) : accept({ norm: norm.value.id, portion });
}

export async function personsRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly text: string; readonly subjects: readonly C.SubjectAsked[] },
): Answer<ReturnType<typeof personsIn>, never> {
  return accept(personsIn(state, ctx, args.text, args.subjects));
}

// ---- the machine's ----

/** The words of a question as those raised again are known by: spacing, case and end marks apart. */
const wordsKey = (words: string): string =>
  sha256(
    canonicalJson(
      words
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[\s\p{P}]+/gu, " ")
        .trim(),
    ),
  );

/** Reads what the machine raises a question from. */
export function instancesRead(
  state: InquiryState,
  ctx: CallContext,
  from: C.SurfacedFrom,
): Judged<{ readonly instances: readonly string[]; readonly why: string }, C.InstanceUnknown | C.TextMalformed> {
  const why = lineOf(from.why, TEXT_MAX.reason);
  if (why === null) return refuse("text_malformed");
  const instances = [...new Set(from.instances)];
  if (instances.length === 0 || instances.length > INSTANCES_MAX) return refuse("instance_unknown");
  const eyes = new Eyes(state, ctx);
  const unknown = instances.filter((id) => !eyes.held(id));
  return unknown.length > 0
    ? refuse("instance_unknown", { items: unknown as Id<string>[] })
    : accept({ instances, why });
}

export function addInstances(tx: Transaction, question: string, instances: readonly string[]): void {
  for (const instance of instances)
    runIn(tx, sql`INSERT OR IGNORE INTO ${INSTANCE} (question, instance) VALUES (${question}, ${instance})`);
}

/** Where a run's work is held: the hidden project it is over, or nowhere. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export function runHeld(
  state: InquiryState,
  ctx: CallContext,
): {
  readonly run: string | null;
  readonly project: Id<string> | null;
  readonly limitedTo: readonly Id<string>[] | null;
} {
  const { run } = ctx;
  if (run === null) return { run: null, project: null, limitedTo: null };
  const project = run.context.kind === "project" ? run.context.item : null;
  // An id that names no project hides one, as far as anybody can tell.
  const isHidden = project !== null && (state.given.hidden(project)?.hidden ?? true);
  return { run: run.id, project, limitedTo: isHidden ? [project] : null };
}

/** Surfaces a question for the machine, or adds to the one already surfaced that is held alike. */
// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export function surface(
  state: InquiryState,
  tx: Transaction,
  ctx: CallContext,
  given: {
    readonly words: string;
    readonly about: readonly C.Subject[];
    readonly from: { readonly instances: readonly string[]; readonly why: string };
    readonly held: ReturnType<typeof runHeld>;
    readonly making: Partial<Making>;
    /** The questions already raised that would be this one again, where they are held alike. */
    readonly again: readonly string[];
  },
): { readonly question: C.QuestionId; readonly already: boolean } {
  const key = wordsKey(given.words);
  const { run, project, limitedTo } = given.held;
  for (const id of given.again) {
    const question = questionOf(state, ctx, id);
    if (question === null) continue;
    const kept = isLimited(question) ? wholeRestriction(state.given.record, question.id) : null;
    if (canonicalJson(plain(kept)) !== canonicalJson(plain(limitedTo))) continue;
    if (question.state !== "divided") addInstances(tx, question.id, given.from.instances);
    return { question: question.id, already: true };
  }
  const question = makeQuestion(state, tx, ctx, {
    words: given.words,
    state: "surfaced",
    drafted: null,
    origin: { from: "machine" },
    // One surfaced in a member's own matter is that member's, whoever takes it up.
    askedBy: ownerOf(state, limitedTo),
    about: given.about,
    limitedTo,
    project,
    did: "surfaced",
    ...given.making,
  });
  runIn(
    tx,
    sql`INSERT INTO ${SURFACED} (question, words_key, run, fenced, why) VALUES (${question.id}, ${key}, ${run}, ${limitedTo === null ? 0 : 1}, ${given.from.why})`,
  );
  addInstances(tx, question.id, given.from.instances);
  return { question: question.id, already: false };
}

function ownerOf(state: InquiryState, limitedTo: readonly Id<string>[] | null): C.QuestionListed["askedBy"] {
  const [project] = limitedTo ?? [];
  if (project === undefined || !state.given.ownMatter(project)) return null;
  return state.given.owners(project)?.owners[0] ?? null;
}

// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:g2e3qw — A machine authors no division, no grouping and no leg role
export async function surfaceRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly about: readonly C.SubjectAsked[]; readonly from: C.SurfacedFrom },
): Answer<
  { readonly question: C.QuestionId; readonly already: boolean },
  C.TextMalformed | C.SubjectUnknown | C.InstanceUnknown | "arguments_malformed"
> {
  if (ctx.run === null) return refuse("arguments_malformed");
  const made = state.transact(ctx, (tx) => {
    const words = lineOf(args.question, TEXT_MAX.question);
    if (words === null) return refuse("text_malformed");
    const held = runHeld(state, ctx);
    const about = subjectsRead(state, ctx, args.about, held.limitedTo);
    if (!about.ok) return about;
    const from = instancesRead(state, ctx, args.from);
    if (!from.ok) return from;
    const again = state
      .rows(
        sql`SELECT s.question FROM ${SURFACED} s JOIN ${QUESTION} q ON q.question = s.question LEFT JOIN ${OPENED} o ON o.question = s.question WHERE s.words_key = ${wordsKey(words)} AND o.question IS NULL ORDER BY q.seq`,
      )
      .map((row) => String(row.question));
    return accept(surface(state, tx, ctx, { words, about: about.value, from: from.value, held, making: {}, again }));
  });
  if (made.ok) await arm(state.given.scheduler);
  return made;
}

// ---- taking one up, and opening one ----

type TakingUp = { readonly question: string; readonly words: string | null; readonly acknowledged: readonly string[] };

/** Whether a question the machine raised was taken up by nobody, whatever a member has made of it since: one set aside
 *  has still been asked by none. */
export const isUntaken = ({ extras }: Question): boolean => {
  const { origin, takenUp } = extras;
  return takenUp === null && (origin.from === "machine" || (origin.from === "package" && origin.surfaced));
};

/** Judges the words a member takes a question up with, and what it becomes. */
function takenUp(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  args: TakingUp,
): Judged<Draft, C.NotSurfaced | C.TextMalformed | C.PersonUnacknowledged> {
  const isWaiting = question.state === "surfaced" || question.state === "deferred";
  if (!isUntaken(question) || !isWaiting) return refuse("not_surfaced");
  const given = args.words === null ? question.words : lineOf(args.words, TEXT_MAX.question);
  if (given === null) return refuse("text_malformed");
  const { extras } = question;
  const warn = warned(
    state,
    ctx,
    given,
    extras.about.map((one) => one.subject),
    args.acknowledged,
  );
  if (!warn.ok) return warn;
  const at = state.instant();
  return accept({
    ...question,
    words: given,
    state: "open",
    extras: {
      ...extras,
      askedBy: extras.askedBy ?? ctx.caller,
      takenUp: { by: ctx.caller, at, reworded: given !== question.words },
    },
  });
}

/** Whether a question held to a project was surfaced while that was nobody's matter but one member's. */
const isOwnMatter = (question: Question): boolean => question.extras.askedBy !== null;

// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
export const takeUpRun = (
  state: InquiryState,
  ctx: CallContext,
  args: TakingUp,
): Answer<
  C.QuestionWritten & { readonly limited: boolean },
  ActRefused | C.NotSurfaced | C.OpensToTeam | C.TextMalformed | C.PersonUnacknowledged
> =>
  act(state, ctx, args.question, (tx, question) => {
    const next = takenUp(state, ctx, question, args);
    if (!next.ok) return next;
    if (isLimited(question) && !isOwnMatter(question)) return refuse("opens_to_team");
    const made = writeQuestion(state, tx, ctx, question, next.value);
    if (!made.ok) return refuse("text_malformed");
    keepTaken(state, tx, ctx, question, next.value.words);
    return accept({ question: question.id, limited: isLimited(question) });
  });

function keepTaken(state: InquiryState, tx: Transaction, ctx: CallContext, before: Question, words: string) {
  keepAct(state, tx, ctx, before.id, { did: "taken_up", words: before.words });
  if (words !== before.words) tell(state, tx, before.id, "words");
  tell(state, tx, before.id, "state");
}

/** Judges whether a member may open a limited question to the team, and that it rests on nothing the team could not
 *  then read. One nobody has asked is opened only as it is taken up (`isTakingUp`), which warns of whom it names. */
// canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
function mayOpen(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  isTakingUp: boolean,
): Judged<true, C.NotLimited | C.NotTheAsker | C.RestsOnLimited> {
  if (!isLimited(question)) return refuse("not_limited");
  const isFree = isTakingUp && question.extras.askedBy === null;
  if (!isFree && (isTakingUp ? !isAskers(state, ctx, question) : !mayRelease(state, ctx, question)))
    return refuse("not_the_asker");
  const on = new Set<Id<string>>();
  for (const { leg } of legsHeld(question))
    if (leg.target.kind === "inquiry" && wholeRestriction(state.given.record, leg.target.inquiry) !== null)
      on.add(leg.target.inquiry);
  return on.size > 0 ? refuse("rests_on_limited", { items: [...on] }) : accept(true);
}

/** Whether a member may open a question that was asked: its asker, or once they have left an owner of a project it is
 *  limited to. */
export const mayRelease = (state: InquiryState, ctx: CallContext, question: Question): boolean =>
  !isUntaken(question) && isAskers(state, ctx, question);

function isAskers(state: InquiryState, ctx: CallContext, question: Question): boolean {
  const { askedBy } = question.extras;
  if (askedBy === null) return false;
  if (askedBy === ctx.caller) return true;
  if (state.given.activeMember(askedBy)) return false;
  const limitedTo = wholeRestriction(state.given.record, question.id) ?? [];
  return limitedTo.some((project) => state.given.owners(project)?.owners.includes(ctx.caller) ?? false);
}

/** Opens a question to the whole team. A statement recorded on it under a project's lens comes off, since only the
 *  team's stand on a shared question: off every leg it holds, one withdrawn or in a version among them. A version is
 *  frozen and keeps its form and its digest, so there the statement is said to be off, and is read no longer. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
function openToTeam(
  state: InquiryState,
  tx: Transaction,
  ctx: CallContext,
  question: Question,
  next: Draft,
): Judged<Question, C.TextMalformed> {
  const isOff = ({ project }: C.AppliedHere): boolean => project !== null;
  const clear = (leg: Leg, marks: LegMarks): Leg => {
    const off = marks.applied.filter(isOff).map((one) => statementName(one.statement));
    return off.length === 0 ? leg : { ...leg, applied: leg.applied.filter((one) => !off.includes(one.statement)) };
  };
  const cleared = (marks: LegMarks): LegMarks => ({ ...marks, applied: marks.applied.filter((one) => !isOff(one)) });
  const every = (legs: Extras["legs"], of: (marks: LegMarks) => LegMarks): Extras["legs"] =>
    Object.fromEntries(Object.entries(legs).map(([key, marks]) => [key, of(marks)]));
  const versions = Object.entries(next.extras.versions).map(([name, held]) => {
    const isTouched = Object.values(held.legs).some((marks) => marks.applied.some(isOff));
    const legs = every(held.legs, (marks) => ({
      ...cleared(marks),
      off: marks.applied.filter(isOff).map((one) => statementName(one.statement)),
    }));
    return { name, isTouched, held: isTouched ? { ...held, legs } : held };
  });
  const extras: Extras = {
    ...next.extras,
    legs: every(next.extras.legs, cleared),
    withdrawn: next.extras.withdrawn.map((one) => ({
      ...one,
      leg: clear(one.leg, one.marks),
      marks: cleared(one.marks),
    })),
    versions: Object.fromEntries(versions.map(({ name, held }) => [name, held])),
  };
  const legs = next.live.legs.map((leg) => clear(leg, marksOf(next, null, legKeyOf(leg))));
  const live = { ...next.live, legs };
  const made = writeQuestion(state, tx, ctx, question, { ...next, live, extras });
  if (!made.ok) return refuse("text_malformed");
  const released = releaseRestriction(state.given.record, tx, ctx, { bundle: question.id, reason: REASON_HELD });
  if (!released.ok) throw new TypeError(`inquiry: the record would not open a question (${released.code})`);
  runIn(tx, sql`UPDATE ${QUESTION} SET limited = 0 WHERE question = ${question.id}`);
  if (legs.some((leg, i) => leg !== next.live.legs[i])) tell(state, tx, question.id, "basis");
  for (const { name, isTouched } of versions) if (isTouched) tell(state, tx, question.id, "version", name);
  const open = questionOf(state, ctx, question.id);
  if (open === null) throw new TypeError("inquiry: a question opened to the team does not read back");
  return accept(open);
}

// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const takeUpForTeamRun = (
  state: InquiryState,
  ctx: CallContext,
  args: TakingUp & { readonly seen: string; readonly reason: string },
): Answer<
  C.QuestionJudged,
  | ActRefused
  | C.NotSurfaced
  | C.NotLimited
  | C.NotTheAsker
  | C.RestsOnLimited
  | C.QuestionMoved
  | C.TextMalformed
  | C.PersonUnacknowledged
> =>
  act(state, ctx, args.question, (tx, question) => {
    const next = takenUp(state, ctx, question, args);
    if (!next.ok) return next;
    const may = mayOpen(state, ctx, question, true);
    if (!may.ok) return may;
    if (hasMoved(state, question, args.seen)) return refuse("question_moved");
    const reason = lineOf(args.reason, TEXT_MAX.reason);
    if (reason === null) return refuse("text_malformed");
    const open = openToTeam(state, tx, ctx, question, next.value);
    if (!open.ok) return open;
    keepTaken(state, tx, ctx, question, next.value.words);
    keepAct(state, tx, ctx, question.id, { did: "made_team_question", reason });
    return accept({ question: question.id, seen: seenAs(state, open.value) });
  });

// canon:79rgdn — A member's own matter is seen by the member alone unless they add others, and a public pattern may start a team question
export const makeTeamRun = (
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly seen: string; readonly reason: string },
): Answer<
  C.QuestionJudged,
  ActRefused | C.NotLimited | C.NotTheAsker | C.RestsOnLimited | C.QuestionMoved | C.TextMalformed
> =>
  act(state, ctx, args.question, (tx, question) => {
    const may = mayOpen(state, ctx, question, false);
    if (!may.ok) return may;
    if (hasMoved(state, question, args.seen)) return refuse("question_moved");
    const reason = lineOf(args.reason, TEXT_MAX.reason);
    if (reason === null) return refuse("text_malformed");
    const open = openToTeam(state, tx, ctx, question, question);
    if (!open.ok) return open;
    keepAct(state, tx, ctx, question.id, { did: "made_team_question", reason });
    tell(state, tx, question.id, "state");
    return accept({ question: question.id, seen: seenAs(state, open.value) });
  });

// ---- its words, and what it is about ----

// canon:nfz835 — One proposition has one falsifier
export const rewordRun = (
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly seen: string;
    readonly words: string;
    readonly reason: string;
    readonly acknowledged: readonly string[];
    readonly drafted: DraftMark | null;
  },
): Answer<
  C.QuestionJudged,
  | ActRefused
  | C.QuestionDivided
  | C.QuestionMoved
  | C.ConclusionStands
  | C.InPublishedCase
  | C.TextMalformed
  | C.PersonUnacknowledged
> =>
  act(state, ctx, args.question, (tx, question) => {
    if (question.state === "divided") return refuse("question_divided");
    if (question.state === "concluded") return refuse("conclusion_stands");
    if (isHeldByCase(state, question)) return refuse("in_published_case");
    if (hasMoved(state, question, args.seen)) return refuse("question_moved");
    const words = lineOf(args.words, TEXT_MAX.question);
    const reason = lineOf(args.reason, TEXT_MAX.reason);
    if (words === null || reason === null) return refuse("text_malformed");
    const { extras } = question;
    const warn = warned(
      state,
      ctx,
      words,
      extras.about.map((one) => one.subject),
      args.acknowledged,
    );
    if (!warn.ok) return warn;
    const next = { ...question, words, extras: { ...extras, drafted: args.drafted } };
    const made = writeQuestion(state, tx, ctx, question, next);
    if (!made.ok) return refuse("text_malformed");
    keepAct(state, tx, ctx, question.id, { did: "reworded", reason, words: question.words });
    tell(state, tx, question.id, "words");
    return accept({ question: question.id, seen: seenAs(state, made.value) });
  });

// canon:h4q6j7 — The assistant gathers about a person only when a member has tied that person to the question, and only up to a fixed amount per run
export const tieRun = (
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly tie: readonly C.SubjectAsked[];
    readonly untie: readonly C.SubjectAsked[];
    readonly reason: string | null;
    readonly acknowledged: readonly string[];
  },
): Answer<
  C.QuestionWritten,
  ActRefused | C.QuestionDivided | C.SubjectUnknown | C.PersonUnacknowledged | C.TextMalformed
> =>
  act(state, ctx, args.question, (tx, question) => {
    if (question.state === "divided") return refuse("question_divided");
    const reason = args.reason === null ? null : lineOf(args.reason, TEXT_MAX.reason);
    if (args.reason !== null && reason === null) return refuse("text_malformed");
    const limitedTo = isLimited(question) ? wholeRestriction(state.given.record, question.id) : null;
    const tie = subjectsRead(state, ctx, args.tie, limitedTo);
    if (!tie.ok) return tie;
    const { extras } = question;
    const held = new Set(extras.about.map((one) => subjectId(one.subject)));
    // One the call may not see is not told apart from one the question is not about.
    const eyes = new Eyes(state, ctx);
    const unheld = args.untie.filter((one) => !held.has(subjectId(one)) || !eyes.seesSubject(one as C.Subject));
    if (unheld.length > 0)
      return refuse("subject_unknown", { items: unheld.map((one) => subjectId(one) as Id<string>) });
    const warn = warned(state, ctx, "", tie.value, args.acknowledged);
    if (!warn.ok) return warn;
    const off = new Set(args.untie.map(subjectId));
    const at: Instant = state.instant();
    const kept = extras.about.filter((one) => !off.has(subjectId(one.subject)));
    const have = new Set(kept.map((one) => subjectId(one.subject)));
    const added = tie.value.filter((one) => !have.has(subjectId(one)));
    const about = [...kept, ...added.map((subject) => ({ subject, by: ctx.caller, at }))];
    if (about.length > SUBJECTS_MAX) return refuse("subject_unknown");
    if (added.length > 0 || kept.length < extras.about.length) {
      const made = writeQuestion(state, tx, ctx, question, { ...question, extras: { ...extras, about } });
      if (!made.ok) return refuse("text_malformed");
      keepAct(state, tx, ctx, question.id, { did: "subjects_tied", reason });
      tell(state, tx, question.id, "subjects");
    }
    return accept({ question: question.id });
  });
