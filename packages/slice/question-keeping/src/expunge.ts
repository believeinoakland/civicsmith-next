// Removing for good what a question holds and may not hold. What a place shows is emptied in a new document, and every
// earlier one goes from the record's history; the rows that held words go from their tables, each table with its
// tombstone, and come back without them where something of them stays.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusalFact } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, type VersionKey } from "@civicsmith/kernel-record";
import {
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, textJudged } from "./declare.ts";
import { filesOf, land, line, tell } from "./effects.ts";
import { tellOwed } from "./flag.ts";
import { never } from "./judge.ts";
import { surfacedAs } from "./open.ts";
import { madeIn, RAISED_TITLE, raisedOf } from "./raised.ts";
import { planned, type Standing } from "./rows.ts";
import { heldOf, isEarlier, joined, runIn, type State, shaped, versionNumber, viewOf, Writing } from "./state.ts";
import { EXPUNGING, STATES, toldBy } from "./states.ts";
import { ACT, ACT_WORDS, LEG, LEG_NAMES, SURFACED, VERSION, WAIT } from "./tables.ts";
import { targetSeen } from "./targets.ts";
import { accept, must, refuse } from "./values.ts";

type Asked = Parameters<typeof C.expungeHeld>[4];
/** What one place is, as far as it can be emptied. */
type Judged = { readonly fact: RefusalFact; readonly holds: boolean; readonly changedFirst: boolean };

/** Whether the ground lacks the order or the demand it needs, and whether a hold stands in its way. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function groundRefused(ground: ExpungeGround, { stands }: HoldAnswer) {
  const blank = (text: string) => text.trim() === "";
  if (ground.ground === "court_order" && blank(ground.order)) return "ground_incomplete";
  if (ground.ground === "lawful_demand" && (blank(ground.demandKind) || blank(ground.demand)))
    return "ground_incomplete";
  if (ground.ground !== "confidential" || stands === false) return null;
  return stands ? "hold_in_place" : "hold_unknown";
}

/** Whether what an AI wrote on the question, and why that was set aside, is kept: it may rest on anything that the run had
 *  read, so an answer of the hold's check for the question alone lets none of it go as confidential. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const isKeepingRuns = ({ ground, hold }: Asked): boolean =>
  ground.ground === "confidential" && hold.over.form === "bundle";
/** Whether a place named holds such words. */
function isRuns(state: State, question: C.QuestionId, { at }: C.ExpungedPlace): boolean {
  const raised = raisedOf(state, question);
  if (raised === null) return false;
  return at === "surfaced_why" ? raised.why !== null && !raised.isTheirs : at === "words" && raised.isStanding;
}

const whyOf = (question: C.HeldQuestion): string | null => {
  const { origin } = question;
  return origin.from === "machine" ? origin.why : origin.from === "package" ? (origin.raised?.why ?? null) : null;
};
function judged(state: State, ctx: CallContext, question: C.HeldQuestion, place: C.ExpungedPlace): Judged {
  const { closed } = STATES[question.state];
  switch (place.at) {
    case "version":
      return {
        fact: { name: "version", value: place.version },
        holds: question.versions.some(({ name }) => name === place.version),
        changedFirst: false,
      };
    case "wait":
      return {
        fact: { name: "wait", value: place.wait },
        holds: question.waits.some(({ wait }) => wait === place.wait),
        changedFirst: false,
      };
    case "surfaced_why":
      return {
        fact: { name: "part", code: place.at, owner: PACKAGE_NAME },
        holds: whyOf(question) !== null,
        changedFirst: false,
      };
    case "words":
      // Where an AI's words went and nobody gave others, none stand there, and what was given in their place would be lost.
      return {
        fact: { name: "part", code: place.at, owner: PACKAGE_NAME },
        holds: raisedOf(state, question.id)?.isWordless !== true,
        changedFirst: !closed,
      };
    case "note": {
      const legs = [...question.live.legs, ...[...question.withdrawn, ...question.cleared].map(({ leg }) => leg)];
      const holds = legs.some(
        (leg) => leg.leg === place.leg && leg.note !== null && targetSeen(state, ctx, leg.target, leg.stood) === "seen",
      );
      return { fact: { name: "leg", value: place.leg }, holds, changedFirst: !closed };
    }
    case "ground": {
      const holds = question.live.grounds.some(({ label, statement }) => label === place.label && statement !== null);
      return { fact: { name: "ground", value: place.label }, holds, changedFirst: !closed };
    }
  }
}

/** Removes rows of a table, leaving one tombstone. What of them stays, the caller writes again. */
const emptied = (tx: Transaction, ctx: CallContext, { ground, hold }: Asked, table: TableDeclaration, key: Row) =>
  void must(expunge(tx, table, key, ground, ctx.caller, hold), "a table's rows");

/** The words of a question's past acts go, and whether any did that an AI's words are no part of. A line about a suggestion
 *  that some may not see is emptied as that suggestion goes, and is left by any other expunging, which would otherwise tell
 *  of it; and so is one of an AI's words where they are kept, but for the caller's own reason in it, which goes. */
function emptyActs(state: State, tx: Transaction, ctx: CallContext, question: C.QuestionId, asked: Asked): boolean {
  const raised = raisedOf(state, question);
  const isKept = (row: Row) => isKeepingRuns(asked) && madeIn(row, raised) !== null;
  const going = state
    .rows(
      sql`SELECT a.*, w.reason, w.words FROM ${ACT_WORDS} AS w JOIN ${ACT} AS a ON a.place = w.place WHERE w.question = ${question}`,
    )
    .map((row): { readonly row: Row; readonly left: Row | null } => {
      if (row.proposal !== (asked.suggestion?.proposal ?? null)) return { row, left: row };
      if (!isKept(row)) return { row, left: null };
      if (row.by_actor !== ctx.caller || row.reason === null) return { row, left: row };
      return { row, left: row.words === null ? null : { ...row, reason: null } };
    });
  if (going.every(({ row, left }) => left === row)) return false;
  emptied(tx, ctx, asked, ACT_WORDS, { question });
  for (const { row, left } of going) {
    if (left === null) continue;
    runIn(
      tx,
      sql`INSERT INTO ${ACT_WORDS} (place, question, reason, words) VALUES (${left.place ?? null}, ${question}, ${left.reason ?? null}, ${left.words ?? null})`,
    );
    if (left !== row) runIn(tx, sql`UPDATE ${ACT} SET worded = 2 WHERE place = ${left.place ?? null}`);
  }
  return going.some(({ row, left }) => left === null && madeIn(row, raised) === null);
}

/** The versions go. Each leaves its number, by which whatever names it still says that there was one; and its name while
 *  a version that stands was derived from it. Where none does, the name goes too: it is a member's words, and holding it
 *  so as not to give it again would keep what was to be removed. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function emptyVersions(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  question: C.QuestionId,
  gone: readonly number[],
  asked: Asked,
): void {
  const rows = state.rows(sql`SELECT * FROM ${VERSION} WHERE question = ${question} ORDER BY v`);
  const stays = (row: Row) => row.gone === 0 && !gone.includes(Number(row.v));
  const origins = new Set(rows.filter(stays).map(({ from_v }) => from_v));
  for (const table of [LEG, LEG_NAMES])
    if (state.rows(sql`SELECT 1 FROM ${table} WHERE question = ${question} LIMIT 1`).length > 0)
      emptied(tx, ctx, asked, table, { question });
  emptied(tx, ctx, asked, VERSION, { question });
  for (const row of rows) {
    const { v = null, from_v = null } = row;
    if (stays(row))
      runIn(
        tx,
        sql`INSERT INTO ${VERSION} (question, v, name, digest, from_v, gone, proposal, run, over, uptake) VALUES (${question}, ${v}, ${row.name ?? null}, ${row.digest ?? null}, ${from_v}, 0, ${row.proposal ?? null}, ${row.run ?? null}, ${row.over ?? null}, ${row.uptake ?? null})`,
      );
    else
      runIn(
        tx,
        sql`INSERT INTO ${VERSION} (question, v, name, from_v, gone) VALUES (${question}, ${v}, ${origins.has(v) ? (row.name ?? null) : null}, ${from_v}, 1)`,
      );
  }
}

/** Every version of the document but the live one goes from the record's history. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function emptyHistory(state: State, tx: Transaction, ctx: CallContext, question: C.QuestionId, asked: Asked): void {
  const { record } = state.given;
  const live = viewOf(state, ctx, question)?.version;
  const versions: VersionKey[] = [];
  // The place after the last page is the last page's own.
  for (let after = 0, next = -1; next !== after; ) {
    const page = must(bundleHistory(record, ctx, question, after, 200), "a question's history");
    versions.push(...page.revisions.map(({ version }) => version).filter((version) => version !== live));
    next = after;
    after = page.next;
  }
  const { ground, hold } = asked;
  if (versions.length > 0)
    must(expungeHistory(record, tx, ctx, { bundle: question, versions, ground, hold }), "a question's past");
}

/** The question without what was named, and without any reason of a past act. */
function without(question: Standing, places: readonly C.ExpungedPlace[]): Standing {
  const named = <A extends C.ExpungedPlace["at"]>(at: A) =>
    places.filter((place): place is Extract<C.ExpungedPlace, { readonly at: A }> => place.at === at);
  const versions = new Set(named("version").map(({ version }) => version));
  const waits = new Set(named("wait").map(({ wait }) => wait));
  const notes = new Set(named("note").map(({ leg }) => leg));
  const grounds = new Set(named("ground").map(({ label }) => label));
  const [words] = named("words");
  const bare = <T extends C.HeldLeg>(leg: T): T => (notes.has(leg.leg) ? { ...leg, note: null, drafted: null } : leg);
  return {
    ...question,
    words: words?.instead ?? question.words,
    drafted: words === undefined ? question.drafted : null,
    live: {
      legs: question.live.legs.map(bare),
      grounds: question.live.grounds.map((ground) =>
        grounds.has(ground.label) ? { ...ground, statement: null, drafted: null } : ground,
      ),
    },
    withdrawn: question.withdrawn.map((one) => ({ ...one, leg: bare(one.leg) })),
    cleared: question.cleared.map((one) => ({ ...one, leg: bare(one.leg), reason: null })),
    versions: question.versions
      .filter(({ name }) => !versions.has(name))
      .map((version) => ({
        ...version,
        derivedFrom: version.derivedFrom !== null && versions.has(version.derivedFrom) ? null : version.derivedFrom,
        moved: version.moved === null ? null : { ...version.moved, reason: null },
      })),
    waits: question.waits.filter(({ wait }) => !waits.has(wait)),
  };
}

export const suggestionGone: typeof C.suggestionGone = (writing, open, question, proposal, limited) => {
  const tx = joined(Writing.of(writing), open);
  runIn(
    tx,
    sql`UPDATE ${ACT} SET stands = 0, limited = ${JSON.stringify(limited)} WHERE question = ${question} AND proposal = ${proposal} AND stands = 1`,
  );
};

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const expungeHeld: typeof C.expungeHeld = (writing, open, ctx, before, asked) => {
  const state = Writing.of(writing);
  const tx = joined(state, open);
  const { places, ground, reason, hold, suggestion } = asked;
  const view = viewOf(state, ctx, before.id);
  if (view === null) return refuse("question_moved");
  const was = shaped(state, ctx, view);
  if (was.seen !== before.seen) return refuse("question_moved");
  if (isEarlier(state, ctx, view)) return refuse("question_earlier");
  const { id } = was;
  never(suggestion !== null && places.length > 0, "the removal of a suggestion names nothing else");

  const found = places.map((place) => judged(state, ctx, was, place));
  const facts = (which: (one: Judged) => boolean) => found.filter(which).map(({ fact }) => fact);
  const missing = facts(({ holds }) => !holds);
  if (missing.length > 0) return refuse("nothing_there", { facts: missing });
  const first = facts(({ changedFirst }) => changedFirst);
  if (first.length > 0) return refuse("changed_first", { facts: first });
  const names = places.flatMap((place) => (place.at === "version" ? [place.version] : []));
  const on = was.conclusion?.version;
  if (on !== undefined && names.includes(on))
    return refuse("version_concluded_on", { facts: [{ name: "version", value: on }] });
  const refused = groundRefused(ground, hold);
  if (refused !== null) return refuse(refused);
  const isKeeping = isKeepingRuns(asked);
  if (isKeeping && places.some((place) => isRuns(state, id, place))) return refuse("hold_unknown");

  const now = state.instant();
  const by = { by: ctx.caller, at: now, ground };
  const isAnyPast = emptyActs(state, tx, ctx, id, asked);
  if (suggestion !== null) {
    line(state, tx, id, "expunged", { reason, suggestion }, by);
    return accept(shaped(state, ctx, view));
  }

  tellOwed(state, tx, id);
  const document = heldOf(state, ctx, view);
  const standing = without({ ...was, origin: document.origin, reopened: document.reopened }, places);
  if (standing.words !== was.words) must(textJudged(standing.words, "question"), "the words to stand there");
  const gone = names.map((name) => versionNumber(state, id, name));
  // Planned over the rows as they are, which say what each leg was compared with, and written once they are emptied.
  const plan = planned(state, standing, document);
  if (gone.length > 0) emptyVersions(state, tx, ctx, id, gone, asked);
  for (const { wait } of places.filter((place) => place.at === "wait")) emptied(tx, ctx, asked, WAIT, { wait });
  const raised = raisedOf(state, id);
  const [row] = state.rows(sql`SELECT * FROM ${SURFACED} WHERE question = ${id}`);
  const isWhy = places.some(({ at }) => at === "surfaced_why");
  if (row !== undefined) {
    const why = isWhy ? null : (row.why ?? null);
    // What stands of the words it was surfaced in goes with them, where they stand no longer.
    const isKept = isKeeping && raised?.isTheirs === false;
    const sameAs = isKept || row.same_as === surfacedAs(standing.words) ? (row.same_as ?? null) : null;
    if (why !== (row.why ?? null) || sameAs !== (row.same_as ?? null)) {
      emptied(tx, ctx, asked, SURFACED, { question: id });
      runIn(
        tx,
        sql`INSERT INTO ${SURFACED} (question, run, over_project, why, same_as, taken_by, taken_at, reworded, matter_of, words, theirs, worked, gone) VALUES (${id}, ${row.run ?? null}, ${row.over_project ?? 0}, ${why}, ${sameAs}, ${row.taken_by ?? null}, ${row.taken_at ?? null}, ${row.reworded ?? null}, ${row.matter_of ?? null}, ${row.words ?? null}, ${row.theirs ?? null}, ${row.worked ?? null}, ${row.gone ?? null})`,
      );
    }
  }
  for (const statement of plan.statements) runIn(tx, statement);
  // Words that are still the AI's stand in no document.
  const isRaised = raised?.isStanding === true;
  if (raised !== null)
    runIn(tx, sql`UPDATE ${SURFACED} SET words = ${isRaised ? standing.words : null} WHERE question = ${id}`);
  const titled = isRaised || raised?.isWordless ? { ...standing, words: RAISED_TITLE } : standing;
  land(
    state,
    tx,
    ctx,
    { bundle: id as Id<string>, base: view.version },
    filesOf(state, view, titled, plan, { did: "expunged", ctx, now }),
  );
  emptyHistory(state, tx, ctx, id, asked);

  const at = new Set(places.map((place) => place.at));
  const took = {
    version_expunged: at.has("version"),
    words: at.has("words"),
    basis: at.has("note") || at.has("ground"),
    waits: at.has("wait"),
  };
  for (const what of toldBy(EXPUNGING, took))
    if (what !== "version_expunged") tell(tx, id, what, null, now);
    else for (const v of gone) tell(tx, id, what, v, now);
  // That an AI's words went is told in a line of its own, to whoever is told them and to who did it. The line of the rest
  // then has no reason, which may quote them.
  // canon:m3nb22 — A count is a disclosure
  const made = isWhy && raised !== null && raised.why !== null && !raised.isTheirs ? raised.made : null;
  if (made !== null) line(state, tx, id, "expunged", { reason }, { ...by, made });
  if (made === null || places.length > 1 || isAnyPast)
    line(
      state,
      tx,
      id,
      "expunged",
      { reason: made === null ? reason : null },
      { ...by, v: gone.length === 1 ? (gone[0] ?? null) : null },
    );
  return accept(shaped(state, ctx, viewOf(state, ctx, id) ?? view));
};
