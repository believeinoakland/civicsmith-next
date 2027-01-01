// `understanding-orphans`: what an expunged document left here goes, and once a day whatever was purged since is looked
// for among what is named. It reads the feed of `intake/withholding` by a position of its own, does a piece before it
// marks it done, and may be stopped at any instant or run twice.
import { documentsGone } from "@civicsmith/intake-withholding";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { type QuestionId, servesNow } from "@civicsmith/slice-inquiry";
import { GONE_FEED, isPurged, WAITING } from "./named.ts";
import { moveProposal } from "./proposals.ts";
import { cutsNaming, removeAsking, removeLeft } from "./removal.ts";
import { keep, runIn, type State } from "./state.ts";
import {
  ACT,
  BEARING,
  CHANGED,
  HYPOTHESIS,
  KEPT,
  LEFT,
  LOOKED,
  NAMED,
  OFFERED,
  type ProposalTables,
  RUN,
  TAKEN,
  WORDS,
} from "./tables.ts";
import { accept, must, textOrNull } from "./values.ts";

/** How often everything held is looked at for what was purged, and what waits for a hold is tried again. */
const CADENCE = 24 * 60 * 60 * 1000;
const BATCH = 20;

type Position = Parameters<typeof documentsGone>[1];
type Gone = {
  readonly document: string;
  readonly at: Instant;
  readonly ground: ExpungeGround;
  readonly by: Actor;
};
/** A document whose words here wait for a hold to end, and when that was last tried. */
type Waiting = Gone & { readonly name: string; readonly tried: Instant };

const goneAfter = (state: State, limit: number) => {
  const read = state.kept(GONE_FEED);
  return documentsGone(state.given.withholding, (read === null ? null : Number(read)) as Position, limit).gone;
};
const waiting = (state: State): readonly Waiting[] =>
  state
    .rows(sql`SELECT name, value FROM ${KEPT} WHERE name LIKE ${`${WAITING}%`} ORDER BY name`)
    .map(({ name, value }) => ({ ...(JSON.parse(String(value)) as Omit<Waiting, "name">), name: String(name) }));

/** When there is next something to do: asked afresh from what is held, and never remembered. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
function next(state: State, now: Instant): Instant | null {
  if (goneAfter(state, 1).length > 0) return now;
  const [oldest] = state.rows(sql`SELECT MIN(at) AS at FROM ${LOOKED}`);
  const left = state.rows(sql`SELECT tried FROM ${LEFT}`).map(({ tried }) => textOrNull(tried));
  if (left.includes(null)) return now;
  const since = [
    ...left.map(String),
    ...(oldest?.at == null ? [] : [String(oldest.at)]),
    ...waiting(state).map(({ tried }) => tried as string),
  ].sort();
  return since[0] === undefined ? null : instantAt(Date.parse(since[0]) + CADENCE, "millisecond");
}

export const orphans = (state: State): ConsumerSpec => ({
  name: "understanding-orphans",
  // After the packages whose feed it reads: intake's consumers come before it.
  phase: must(parsePhase(6), "the phase"),
  wake: (now) => next(state, now),
  due: (now) => next(state, now),
  holdsItself: false,
  async run() {
    const removed = await removeGone(state);
    const tried = await tryAgain(state);
    const left = await removeLeft(state, (since) => since === null || isDue(state, since));
    const looked = lookAtSome(state);
    return { endedRows: removed || tried || left || looked };
  },
});

// ---- a document expunged ----

/** Removes what a document left, on its ground and in the name of the member who expunged it, with `mark` in the same
 *  transaction, as the last of it; answers whether a hold let it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:18rb1g — The marker that says a piece of work is complete is written last
async function remove(state: State, { at, by, document, ground }: Gone, mark: (tx: Transaction) => void) {
  const judge = () => accept(cutsNaming(state, document, at, false));
  const as = { ground, by, isWholeTeam: false, follows: document as Id<string> };
  return (await removeAsking(state, null, as, judge, mark)).ok;
}
async function removeGone(state: State): Promise<boolean> {
  const gone = goneAfter(state, BATCH);
  for (const { at, by, document, ground, position } of gone) {
    const read = (tx: Transaction) => keep(tx, GONE_FEED, position);
    if (await remove(state, { document, at, ground, by }, read)) continue;
    // A hold keeps it: it waits, withheld from everybody, and what comes after it is read on.
    // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
    state.transact(null, (tx) => {
      keep(tx, `${WAITING}${position}`, JSON.stringify({ document, at, ground, by, tried: state.instant() }));
      read(tx);
      return accept(true);
    });
  }
  return gone.length > 0;
}
const isDue = (state: State, since: string): boolean => Date.parse(since) + CADENCE <= state.given.clock.now();
async function tryAgain(state: State): Promise<boolean> {
  const due = waiting(state)
    .filter(({ tried }) => isDue(state, tried))
    .slice(0, BATCH);
  for (const { name, ...one } of due) {
    const done = await remove(state, one, (tx) => void runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${name}`));
    if (done) continue;
    state.transact(null, (tx) => accept(keep(tx, name, JSON.stringify({ ...one, tried: state.instant() }))));
  }
  return due.length > 0;
}

// ---- what was purged ----

const RANK = { objective_gap: 0, aspiration: 1, nothing: 2 } as const;
/** What is due to be looked at: what waited longer than a whole cadence first, then by what work on its question
 *  serves, then the longest waiting. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function dueNow(state: State) {
  const due = state
    .rows(sql`SELECT name, bundle, at FROM ${LOOKED} ORDER BY at, name`)
    .map(({ at, bundle, name }) => ({
      name: String(name),
      bundle: bundle === null ? null : String(bundle),
      at: String(at),
    }))
    .filter(({ at }) => isDue(state, at));
  if (due.length <= BATCH) return due;
  const late = (at: string) => Date.parse(at) + 2 * CADENCE <= state.given.clock.now();
  const ranked = due.map((one, place) => {
    if (late(one.at)) return { one, place, rank: -1 };
    // What a project decided concerns no question, and an id that is none serves nothing.
    const serves = one.bundle === null ? null : servesNow(state.given.inquiries, one.bundle as QuestionId);
    return { one, place, rank: RANK[serves ?? "nothing"] };
  });
  return ranked
    .sort((a, b) => a.rank - b.rank || a.place - b.place)
    .slice(0, BATCH)
    .map(({ one }) => one);
}
/** Writes the word `purged` beside what was, and removes what was held in a project since purged. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
function lookAtSome(state: State): boolean {
  const due = dueNow(state);
  for (const { bundle, name } of due)
    state.transact(null, (tx) => {
      for (const table of [NAMED, OFFERED.named]) {
        const named = state.rows(
          sql`SELECT DISTINCT record FROM ${table} WHERE bundle IS ${bundle} AND held IN ('bundle', 'piece') AND limited <> '"purged"'`,
        );
        for (const { record } of named)
          if (isPurged(state, String(record)))
            runIn(tx, sql`UPDATE ${table} SET limited = '"purged"' WHERE record = ${String(record)}`);
      }
      if (bundle !== null) for (const project of purgedAmong(state, bundle)) forgetProject(tx, bundle, project);
      // Where nothing is held under it any more there is nothing to look at again.
      runIn(
        tx,
        isHeld(state, bundle)
          ? sql`UPDATE ${LOOKED} SET at = ${state.instant()} WHERE name = ${name}`
          : sql`DELETE FROM ${LOOKED} WHERE name = ${name}`,
      );
      return accept(true);
    });
  return due.length > 0;
}
const isHeld = (state: State, bundle: string | null): boolean =>
  state.rows(
    sql`SELECT 1 AS one FROM ${NAMED} WHERE bundle IS ${bundle} UNION ALL SELECT 1 FROM ${OFFERED.named} WHERE bundle IS ${bundle} UNION ALL SELECT 1 FROM ${HYPOTHESIS} WHERE question IS ${bundle} UNION ALL SELECT 1 FROM ${OFFERED.proposal} WHERE question IS ${bundle} UNION ALL SELECT 1 FROM ${TAKEN.proposal} WHERE question IS ${bundle} LIMIT 1`,
  ).length > 0;
/** The projects for which something is held on a question and that are held no more. */
function purgedAmong(state: State, question: string): readonly string[] {
  const { everyProject, hidden } = state.given;
  const projects = state.rows(
    sql`SELECT project FROM ${HYPOTHESIS} WHERE question = ${question} UNION SELECT project FROM ${TAKEN.proposal} WHERE question = ${question} UNION SELECT project FROM ${OFFERED.proposal} WHERE question = ${question} UNION SELECT side FROM ${TAKEN.decided} WHERE question = ${question}`,
  );
  const held = new Set<string>(everyProject());
  return projects
    .flatMap(({ project }) => (project === null ? [] : [String(project)]))
    .filter((project) => !held.has(project) && hidden(project as Id<string>) === null);
}
/** Removes everything on a question that was held in a project, or for one. */
function forgetProject(tx: Transaction, question: string, project: string): void {
  const own = sql`SELECT hypothesis FROM ${HYPOTHESIS} WHERE question = ${question} AND project = ${project}`;
  for (const { hypothesis } of runIn(tx, own)) {
    const id = String(hypothesis);
    for (const { act } of runIn(tx, sql`SELECT act FROM ${ACT} WHERE hypothesis = ${id}`)) {
      runIn(tx, sql`DELETE FROM ${WORDS} WHERE owner = ${String(act)}`);
      runIn(tx, sql`DELETE FROM ${NAMED} WHERE owner = ${String(act)}`);
      runIn(tx, sql`DELETE FROM ${BEARING} WHERE act = ${String(act)}`);
    }
    runIn(tx, sql`DELETE FROM ${ACT} WHERE hypothesis = ${id}`);
    runIn(tx, sql`DELETE FROM ${CHANGED} WHERE hypothesis = ${id}`);
    runIn(tx, sql`DELETE FROM ${HYPOTHESIS} WHERE hypothesis = ${id}`);
  }
  for (const tables of [TAKEN, OFFERED]) forgetProposals(tx, tables, question, project);
}
/** Removes what a proposal said that was held in a project, and what was decided of any for it. Of one of its own that
 *  was taken up for no project, or for another, it stays that there was one and how it was taken up, since what was
 *  taken up is noted as having come from it. */
// canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
function forgetProposals(tx: Transaction, tables: ProposalTables, question: string, project: string): void {
  runIn(tx, sql`DELETE FROM ${tables.decided} WHERE question = ${question} AND side = ${project}`);
  const isTakenUp = sql`SELECT proposal FROM ${tables.decided} WHERE question = ${question} AND did = 'taken_up'`;
  const takenUp = new Set(runIn(tx, isTakenUp).map(({ proposal }) => String(proposal)));
  // One that was opened to the team, by an act that is for good, is the team's.
  const own = sql`SELECT p.proposal FROM ${tables.proposal} p WHERE p.question = ${question} AND p.project = ${project} AND NOT EXISTS (SELECT 1 FROM ${tables.decided} d WHERE d.proposal = p.proposal AND d.for_team = 1)`;
  for (const { proposal } of runIn(tx, own)) {
    const id = String(proposal);
    runIn(tx, sql`DELETE FROM ${tables.words} WHERE owner = ${id}`);
    runIn(tx, sql`DELETE FROM ${tables.named} WHERE owner = ${id}`);
    runIn(tx, sql`DELETE FROM ${RUN} WHERE proposal = ${id}`);
    if (takenUp.has(id)) runIn(tx, sql`UPDATE ${tables.proposal} SET project = NULL WHERE proposal = ${id}`);
    else {
      runIn(tx, sql`DELETE FROM ${tables.decided} WHERE proposal = ${id}`);
      runIn(tx, sql`DELETE FROM ${tables.proposal} WHERE proposal = ${id}`);
    }
  }
  if (tables !== TAKEN) return;
  for (const { proposal } of runIn(tx, sql`SELECT proposal FROM ${TAKEN.proposal} WHERE question = ${question}`))
    if (!takenUp.has(String(proposal))) moveProposal(tx, String(proposal), TAKEN, OFFERED);
}
