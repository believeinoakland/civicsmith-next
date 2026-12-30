// The one way to write a question that is held. Everything is judged before anything is written, against the question as
// it is read again within the act's transaction; what an act may change and sets off is its row of `ACTS`.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { releaseRestriction } from "@civicsmith/kernel-record";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { keepActOn, legsTouched, type Touched, tiedOrUntied } from "./acts.ts";
import { SUBJECTS_MAX, textJudged } from "./declare.ts";
import { type EdgeOwed, edgesOf } from "./document.ts";
import { bySystem, citersOf, doneBy, filesOf, flagOthers, land, line, tell, tooLong } from "./effects.ts";
import { placeBefore, setOffAfter, tellOwed } from "./flag.ts";
import {
  basisSound,
  conclusionSound,
  limitedBeneath,
  never,
  same,
  shown,
  unacknowledged,
  versionSound,
} from "./judge.ts";
import { isWorkOn, keepWork, RAISED_TITLE, type Raised, raisedOf } from "./raised.ts";
import { planned, type Standing } from "./rows.ts";
import { mayOpen } from "./start.ts";
import {
  askerOf,
  editionsHaving,
  heldOf,
  isEarlier,
  joined,
  runIn,
  type State,
  shaped,
  versionNumber,
  viewOf,
  Writing,
} from "./state.ts";
import { ACTS, refusedAs, STATES, toldBy, versionGoes, versionRole } from "./states.ts";
import { LEG, QUESTION, SURFACED } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

type Told = C.QuestionChanged["what"];

/** A subject as one text, by which two are compared. */
export const subjectKey = (one: C.SubjectAsked): string => ("entity" in one ? one.entity : one.document);

/** Whether an act takes a leg out of its set of reasons, or parts the sets otherwise: a leg that stays has another set
 *  than it had, or a set has fewer legs. One that a leg moves to a narrower passage keeps as many. */
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
function regroups(was: C.HeldBasis, is: C.HeldBasis): boolean {
  const now = new Map(is.legs.map(({ leg, ground }) => [leg, ground]));
  const count = ({ legs }: C.HeldBasis, label: string) => legs.filter(({ ground }) => ground === label).length;
  return (
    was.legs.some(({ leg, ground }) => now.has(leg) && now.get(leg) !== ground) ||
    was.grounds.some(({ label }) => count(is, label) < count(was, label))
  );
}

/** What was held already keeps who did it and when; what the act adds is the caller's, now. */
function stamped<T extends { readonly by: Actor; readonly at: Instant }>(
  held: readonly T[],
  given: readonly T[],
  keyOf: (one: T) => string,
  by: Actor,
  at: Instant,
): readonly T[] {
  const had = new Map(held.map((one) => [keyOf(one), one]));
  return given.map((one) => {
    const { by: whose, at: when } = had.get(keyOf(one)) ?? { by, at };
    return { ...one, by: whose, at: when };
  });
}

/** The versions after an act: which are new, which moved, and each that moved with who moved it. */
function versionsAfter(
  was: C.HeldQuestion,
  given: C.HeldNext["versions"],
  { did, said }: C.HeldAct,
  by: Actor,
  at: Instant,
): { readonly versions: C.HeldQuestion["versions"]; readonly changed: readonly string[] } {
  if (given === undefined) return { versions: was.versions, changed: [] };
  const mayDiffer = did === "version_moved" ? "state" : did === "version_hidden" ? "hidden" : null;
  const plain = ({ state: _, hidden: __, moved: ___, ...rest }: C.HeldVersion) => rest;
  const moved = { by, at, reason: said.reason ?? null };
  const changed: string[] = [];
  const versions = was.versions.map((version, place): C.HeldVersion => {
    const next = given[place];
    if (next === undefined || !same(plain(version), plain(next)))
      throw new Error("question-keeping: a version is written otherwise than it was");
    never(version.state !== next.state && mayDiffer !== "state", "an act moves a version that is not its to move");
    never(version.hidden !== next.hidden && mayDiffer !== "hidden", "an act hides a version that is not its to hide");
    if (version.state === next.state) return { ...version, hidden: next.hidden };
    never(!versionGoes(version.state, next.state), "a version goes where its table doesn't let it");
    changed.push(version.name);
    return { ...version, state: next.state, moved };
  });
  const taken = new Set([...versions.map(({ name }) => name), ...was.namesGone]);
  for (const version of given.slice(was.versions.length)) {
    never(mayDiffer !== null, "an act on a version adds another");
    versionSound(version, taken, did === "suggestion_taken_up");
    taken.add(version.name);
    changed.push(version.name);
    versions.push({ ...version, moved: did === "suggestion_taken_up" ? moved : null });
  }
  return { versions, changed };
}

/** The waits after an act. None is taken away, and one that ended is as it was. Of one that stands, the day, the look and
 *  the end alone change; who set it follows from the act that did. */
// canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
function waitsAfter(
  was: C.HeldQuestion["waits"],
  given: C.HeldNext["waits"],
  ends: boolean,
  by: Actor,
  at: Instant,
): C.HeldQuestion["waits"] {
  const held = new Map(was.map((wait) => [wait.wait, wait]));
  if (given !== undefined)
    never(!was.every(({ wait }) => given.some((one) => one.wait === wait)), "a wait is left out");
  return (given ?? was).map((next): C.HeldWait => {
    const before = held.get(next.wait);
    if (before !== undefined && before.ended !== null) {
      never(!same(before, next), "a wait that ended is changed");
      return before;
    }
    never(
      before !== undefined && !same([before.what, before.from, before.setIn], [next.what, next.from, next.setIn]),
      "a wait is written otherwise than it was set",
    );
    const looked =
      next.looked === null || same(next.looked, before?.looked ?? null) ? next.looked : { ...next.looked, by, at };
    const ended = ends || next.ended !== null ? at : null;
    return before === undefined ? { ...next, setBy: by, looked, ended } : { ...before, by: next.by, looked, ended };
  });
}

/** What a division leaves: at least two questions made as its parts, each resting on the legs it is said to take and on one
 *  at least, and no leg of the divided question that none of them takes. */
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
function divisionSound(state: State, was: C.HeldQuestion, into: C.HeldQuestion["dividedInto"]): void {
  const made = new Set(
    state.rows(sql`SELECT question FROM ${QUESTION} WHERE parent = ${was.id}`).map((one) => String(one.question)),
  );
  const parts = into.map(({ question }) => question);
  never(
    parts.length < 2 || new Set(parts).size !== parts.length || !parts.every((part) => made.has(part)),
    "a question is divided into less than two made as its parts",
  );
  for (const { question, legs } of into) {
    const rests = state.rows(sql`SELECT leg FROM ${LEG} WHERE question = ${question} AND place = 'live'`);
    never(legs.length === 0, "a part of a division takes no leg");
    never(
      !same([...legs].sort(), rests.map(({ leg }) => String(leg)).sort()),
      "a part rests on other legs than it takes",
    );
  }
  const placed = new Set(into.flatMap(({ legs }) => legs));
  never(
    !same([...placed].sort(), was.live.legs.map(({ leg }) => leg).sort()),
    "a division places every leg, and no other",
  );
}

/** The run whose words an act's line holds beside the member's own: those that the member worded otherwise; and what a
 *  reason may quote for which they set aside a question that nobody has taken up. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function besideIn(
  raised: Raised | null,
  did: C.HeldAct["did"],
  reworded: boolean,
  by: Actor | null,
): C.RunWords | null {
  if (raised === null || raised.takenAt !== null) return null;
  if (reworded) return raised.isStanding ? raised.made : null;
  const isLeft = raised.isStanding || (raised.why !== null && !raised.isTheirs);
  return did === "set_aside" && by !== null && isLeft ? raised.made : null;
}

/** Names the parent on each part of a division, once the division has flagged what rests on the parent: a part made
 *  with its edge would be flagged by the act that makes it. */
// canon:7xjzw9 — A published child names its parent and its siblings
function joinParts(state: State, tx: Transaction, ctx: CallContext, parts: readonly C.QuestionId[], now: Instant) {
  for (const part of parts) {
    const view = viewOf(state, ctx, part);
    if (view === null) throw new Error("question-keeping: a part of a division is not held");
    const held = heldOf(state, ctx, view);
    const question = shaped(state, ctx, view);
    const edges: readonly EdgeOwed[] = edgesOf(question, held.origin.from === "division" ? held.origin.parent : null);
    const files = filesOf(state, view, question, { fields: {}, held, edges }, { did: "asked", ctx, now });
    land(state, tx, ctx, { bundle: view.id, base: view.version }, files);
  }
}

// canon:343836 — A write over a stale base is never silently applied
// canon:c9dcdt — State and its transitions are legal for the type
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const writeHeld: typeof C.writeHeld = (writing, open, ctx, before, next, act) => {
  const state = Writing.of(writing);
  const tx = joined(state, open);
  const { did, said } = act;
  const row = ACTS[did];
  const fields = (Object.keys(next) as (keyof C.HeldNext)[]).filter((field) => next[field] !== undefined);
  never(!fields.every((field) => row.changes.includes(field)), `${did} doesn't change ${fields.join(", ")}`);

  const view = viewOf(state, ctx, before.id);
  if (view === null) return refuse("question_moved");
  const was = shaped(state, ctx, view);
  // What the stamp leaves out is compared where the act writes it: two members may set a wait at once.
  if (was.seen !== before.seen || !fields.every((field) => same(was[field], before[field])))
    return refuse("question_moved");
  if (isEarlier(state, ctx, view)) return refuse("question_earlier");
  const { id } = was;
  const now = state.instant();
  const by = ctx.caller;

  // ---- the move ----
  const to = next.state ?? (row.to === null ? was.state : row.to.length === 1 ? row.to[0] : undefined);
  if (to === undefined || (row.to === null ? to !== was.state : !row.to.includes(to)))
    throw new Error(`question-keeping: ${did} leads to no such state`);
  const refused = refusedAs(did, was, to);
  if (refused !== null) return refuse(refused);
  if (was.published === "locked") {
    // What a machine proposes groups nothing, and to take it up is no regrouping.
    const written = (next.versions ?? []).slice(was.versions.length).filter(({ suggested }) => suggested === null);
    const cameFrom = ({ derivedFrom }: C.HeldVersion) =>
      derivedFrom === null ? was.live : was.versions.find(({ name }) => name === derivedFrom);
    const parted =
      (next.live !== undefined && regroups(was.live, next.live)) ||
      written.some((version) => regroups(cameFrom(version) ?? was.live, version));
    if (parted || (next.words !== undefined && next.words !== was.words)) return refuse("in_published_case");
  }

  const asks = row.asks && was.askedBy === null;
  const askedBy = asks ? askerOf(state, id, by) : was.askedBy;
  never(next.limitedTo !== undefined && next.limitedTo !== null, "a question is limited to nobody else");
  const opens = next.limitedTo === null && was.limitedTo !== null;
  never(did === "made_team_question" && !opens, "a question seen by the team is opened to it");
  if (opens && !mayOpen(state, ctx, askedBy, was.limitedTo ?? [])) return refuse("not_the_asker");
  const limited = opens ? null : was.limitedTo;

  // ---- what it is to be ----
  // canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
  let came = false;
  const freed = <T extends C.HeldLeg>(leg: T): T => {
    const applied = opens ? leg.applied.filter(({ project }) => project === null) : leg.applied;
    if (applied.length < leg.applied.length) came = true;
    return { ...leg, applied };
  };
  const freedAll = <T extends C.HeldBasis>(basis: T): T => ({ ...basis, legs: basis.legs.map(freed) });
  const after = versionsAfter(was, next.versions, act, by, now);
  const past = <T extends { readonly leg: C.HeldLeg; readonly by: Actor; readonly at: Instant }>(
    held: readonly T[],
    given: readonly T[] | undefined,
  ): readonly T[] =>
    stamped(held, given ?? held, ({ leg, at }) => `${leg.leg}/${at}`, by, now).map((one) => ({
      ...one,
      leg: freed(one.leg),
    }));
  const live = freedAll(next.live ?? was.live);
  const withdrawn = past(was.withdrawn, next.withdrawn);
  const cleared = past(was.cleared, next.cleared);
  const structure =
    next.structure == null || same(next.structure, was.structure)
      ? next.structure === undefined
        ? was.structure
        : next.structure
      : { by, at: now };
  const about =
    next.about === undefined
      ? was.about
      : stamped(was.about, next.about, ({ subject }) => subjectKey(subject), by, now);
  const waits = waitsAfter(was.waits, next.waits, row.endsWaits, by, now);

  let versions = after.versions.map(freedAll);
  let changed = after.changed;
  let { conclusion } = was;
  if (did === "concluded") {
    if (next.conclusion == null) throw new Error("question-keeping: a question is concluded with no conclusion");
    const { version: name, digest } = next.conclusion;
    const on = versions.find((version) => version.name === name);
    if (on === undefined || on.digest !== digest)
      throw new Error("question-keeping: a question is concluded on a version it doesn't hold");
    conclusion = { ...next.conclusion, by, at: now };
    if (!versionRole(on).stands) {
      const moved = { by, at: now, reason: said.reason ?? null };
      versions = versions.map((version) => (version === on ? { ...version, state: "accepted", moved } : version));
      changed = [name];
    }
  } else if (row.to !== null) {
    never(next.conclusion != null, `${did} makes no conclusion`);
    conclusion = null;
  } else if (next.conclusion !== undefined) {
    const { applied: _, ...stays } = was.conclusion ?? { applied: [] };
    const { applied, ...is } = next.conclusion ?? { applied: [] };
    never(was.conclusion === null || !same(stays, is), "a conclusion is written otherwise than it was made");
    conclusion = was.conclusion === null ? null : { ...was.conclusion, applied };
  }
  if (next.conclusion != null) conclusionSound(next.conclusion);
  const stoodOn = was.conclusion?.version;
  if (did === "version_moved" && stoodOn !== undefined && changed.includes(stoodOn))
    return refuse("version_concluded_on", { facts: [{ name: "version", value: stoodOn }] });
  if (did === "version_moved" && changed.length === 0) return refuse("state_unchanged");

  // ---- what rests on it, and what it rests on ----
  // canon:gse9ge — Retirement is refused while a live edge cites the item
  const retired = to !== was.state && STATES[to].retired;
  if (retired) {
    const items = citersOf(state, id, ctx);
    if (items.length > 0) return refuse("rested_on", { items });
  }
  // Every version the act writes or moves is judged, the one it concludes on among them.
  if (opens || next.live !== undefined || changed.length > 0) {
    const beneath = limitedBeneath(state, limited, { live, versions });
    if (beneath.length > 0) {
      const items = shown(state, ctx, beneath);
      return refuse("rests_on_limited", items.length > 0 ? { items } : {});
    }
  }
  // ---- whom it names ----
  const words = next.words ?? was.words;
  const reworded = words !== was.words;
  const had = new Set(was.about.map(({ subject }) => subjectKey(subject)));
  const named = about.map(({ subject }) => subject).filter((one) => asks || !had.has(subjectKey(one)));
  const persons = unacknowledged(state, ctx, asks || reworded ? words : "", named, act.acknowledged);
  if (persons.length > 0) return refuse("person_unacknowledged", { items: persons });

  // ---- what no act comes to ----
  if (reworded) must(textJudged(words, "question"), "a question's words");
  never(
    about.length > SUBJECTS_MAX || new Set(about.map(({ subject }) => subjectKey(subject))).size !== about.length,
    "a question has too many subjects, or one twice",
  );
  // A mark put on a leg withdrawn is owed by the live ones on the same thing.
  if (next.live !== undefined || next.withdrawn !== undefined) basisSound(live, { live, withdrawn }, limited);
  for (const version of versions.slice(was.versions.length)) basisSound(version, { live, withdrawn }, limited);
  if (did === "divided") divisionSound(state, was, next.dividedInto ?? []);

  // ---- written ----
  const document = heldOf(state, ctx, view);
  const raised = raisedOf(state, id);
  // Until a member asks the question as it stands or words it otherwise, the words are the AI's, and stand in no document.
  const isRaised = raised?.isStanding === true && !asks && !reworded;
  const isWordless = raised?.isWordless === true && !reworded;
  const isTheirs = raised !== null && (raised.isTheirs || (raised.isStanding && asks && !reworded));
  const moved = to !== was.state;
  const standing: Standing = {
    ...was,
    words,
    drafted: next.drafted === undefined ? was.drafted : next.drafted,
    state: to,
    origin: document.origin,
    about,
    limitedTo: limited,
    askedBy,
    live,
    structure,
    withdrawn,
    cleared,
    versions,
    conclusion,
    concludedBy: next.concludedBy === undefined ? was.concludedBy : next.concludedBy,
    dividedInto: next.dividedInto ?? was.dividedInto,
    waits,
    reopened: did === "reopened" ? editionsHaving(state, id) : document.reopened,
  };
  const plan = planned(state, standing, document);
  // What the system writes changes the state alone, so the words stay where they stand, as where no document is written.
  // canon:ja743p — A mechanical write changes only its operation's declared fields
  const isLeft = did === "handed_back" || bySystem(ctx);
  const title = isLeft ? String(view.fields.title) : isRaised || isWordless ? RAISED_TITLE : words;
  const titled = { ...standing, words: title };
  const files = filesOf(state, view, titled, plan, { did, ctx, now });
  if (tooLong(files)) return refuse("question_over");
  tellOwed(state, tx, id);
  // The record's own cascade of a retirement comes with the document.
  const feedAt = row.flags.length === 0 ? null : placeBefore(state);
  for (const statement of plan.statements) runIn(tx, statement);
  if (asks)
    runIn(
      tx,
      sql`UPDATE ${SURFACED} SET taken_by = ${by}, taken_at = ${now}, reworded = ${reworded ? 1 : 0} WHERE question = ${id}`,
    );
  if (raised !== null) {
    const kept = isLeft ? raised.words : isRaised ? was.words : null;
    runIn(
      tx,
      sql`UPDATE ${SURFACED} SET words = ${kept}, theirs = ${isTheirs ? 1 : isRaised || isWordless ? null : 0}, gone = ${isWordless ? 1 : null} WHERE question = ${id}`,
    );
    if (isWorkOn(ctx, did)) keepWork(tx, id);
  }
  // The rows say who asked it, by which the record lets them open it; and its document may then let a project's
  // statements go. The record keeps the reason for good, so it is given the act alone.
  if (opens) must(releaseRestriction(state.given.record, tx, ctx, { bundle: id, reason: did }), "an opening");
  if (did !== "handed_back") land(state, tx, ctx, { bundle: id, base: view.version }, files);

  // ---- set off ----
  const differs: Readonly<Record<Told, boolean>> = {
    state: moved,
    words: reworded,
    conclusion: !same(was.conclusion, conclusion),
    basis: came || !same([was.live, was.structure, was.withdrawn, was.cleared], [live, structure, withdrawn, cleared]),
    subjects: did === "subjects_tied",
    version: changed.length > 0,
    waits: !same(was.waits, waits),
    flagged: false,
    version_expunged: false,
  };
  const told = toldBy(row, differs);
  const isOn = ({ on }: (typeof row.flags)[number]) => on === "act" || told.includes(on);
  const setsOff = row.flags.some((flag) => isOn(flag) && !(flag.unless === "own_conclusion" && conclusion !== null));
  if (setsOff) flagOthers(state, tx, ctx, id, { retired, at: now });
  joinParts(
    state,
    tx,
    ctx,
    (next.dividedInto ?? []).map(({ question }) => question),
    now,
  );
  for (const what of told)
    if (what !== "version") tell(tx, id, what, null, now);
    else for (const name of changed) tell(tx, id, what, versionNumber(state, id, name), now);
  if (did !== "handed_back") {
    const place = line(
      state,
      tx,
      id,
      did,
      { ...said, words: reworded ? was.words : null },
      {
        by: doneBy(ctx),
        at: now,
        v: said.version == null ? null : versionNumber(state, id, said.version),
        made: said.suggestion?.made ?? besideIn(raised, did, reworded, doneBy(ctx)),
      },
    );
    // What flags or changes beside the legs and the subjects is the question's own, whatever else the act wrote.
    const ofItself = row.flags.some((flag) => isOn(flag) && flag.on !== "basis" && flag.on !== "subjects");
    const touched: readonly Touched[] = ofItself
      ? []
      : differs.basis
        ? legsTouched(was, { live, structure, withdrawn, cleared })
        : differs.subjects
          ? tiedOrUntied(was.about, about)
          : [];
    keepActOn(tx, { place, question: id }, touched, setsOff ? setOffAfter(state, tx, feedAt, id) : []);
  }
  return accept(shaped(state, ctx, viewOf(state, ctx, id) ?? view));
};
