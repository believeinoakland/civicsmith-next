// How a prepared case comes to be void, written once and for good, and what becomes of its text, which no read gives from
// that instant.
import { type Id, instantAt } from "@civicsmith/kernel-grammar";
import { type Actor, askHoldOf, destroyLocked, isLocked, sql, type Transaction } from "@civicsmith/kernel-store";
import { type CaseMoved, whatWent } from "@civicsmith/slice-case-checks";
import { type Ended, type Held, rulesMoved, stateOf } from "./held.ts";
import { nextAct, runIn, type State } from "./state.ts";
import { CASE_TEXT, DEALT, ENDED } from "./tables.ts";
import { accept, json } from "./values.ts";

/** Writes that a case is void for good, by whose act where it was one, and clears its text by what `moved` tells of it,
 *  answering whether that is gone. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function writeVoid(
  state: State,
  tx: Transaction,
  held: Held,
  ended: Ended,
  by: Actor | null,
  moved: CaseMoved | null,
): boolean {
  insertVoid(state, tx, held, ended, by);
  return clearText(state, tx, held, moved);
}
function insertVoid(
  state: State,
  tx: Transaction,
  held: Held,
  { why, findings, rules }: Ended,
  by: Actor | null,
): void {
  const { project } = held.draft;
  runIn(
    tx,
    sql`INSERT INTO ${ENDED} (project, preparation, became, act, causes, findings, rules, by_actor, at) VALUES (${project}, ${held.preparation}, 'void', ${nextAct(state, tx, project)}, ${json(why)}, ${json(findings)}, ${json(rules)}, ${by}, ${state.instant()}) ON CONFLICT DO NOTHING`,
  );
}

/** Where a prepared case stands, for what is told to a member or to the package that signs: as `stateOf`, and a void it
 *  finds is written for good before anyone is told of it, whatever is changed back later. Its text is the consumer's to
 *  clear. It opens a commit where it finds one, so it is never asked within another. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function toldOf(state: State, held: Held): ReturnType<typeof stateOf> {
  const found = stateOf(state, held);
  const { stands, moved } = found;
  if (stands.is === "void" && held.ended === null) {
    const ended = { ...stands, rules: rulesMoved(held, moved) };
    state.transact(null, held.draft.project, (tx) => accept(insertVoid(state, tx, held, ended, null)));
  }
  return found;
}

/** Clears for good the text of a case that has its check no more, and answers whether it is gone. Under a litigation hold,
 *  which is asked in this very turn, it is kept; and where something the text quotes was itself removed it is left to the
 *  consumer, which has it go the way that this went (`goAsWent`). What moved is asked before the commit is opened
 *  (`stateOf`), `null` where nobody can tell; then, and where a part of it can't be told, it is the consumer's too. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export function clearText(state: State, tx: Transaction, held: Held, moved: CaseMoved | null): boolean {
  const { project } = held.draft;
  // One that is locked is the consumer's too, as long as its copy stands: a hold on something else may be why it does.
  // So is one of which something can't be told: what it quotes may stand in a locked copy.
  if (held.text === null || state.isHeldBack(project, held.as.case)) return false;
  if (moved === null || moved.untold || moved.expunged || !quotesNothingGone(state, held)) return false;
  dropText(tx, held);
  return true;
}

/** Whether nothing that a case quotes was removed for good since it was prepared, which `whatWent` alone says: what moved
 *  since the last look tells nothing of what went before that. What can't be asked is no. */
// canon:8ghvb1 — Undetermined is a first-class answer
function quotesNothingGone(state: State, held: Held): boolean {
  try {
    return whatWent(state.given.checking, held)?.is === "stands";
  } catch {
    return false;
  }
}

/** Has the text of a void case go as what it quotes went: for good where any of that was destroyed, and else, while a
 *  hold stands in the team, into a locked copy. Of one locked already the row by which the consumer goes over it stays as long
 *  as any copy does, so that one that gives the words of something destroyed since goes too. Where nothing it quotes was
 *  removed, it stays while a hold covers it. Where it can't be told whether anything was, or how, it stays too, or goes
 *  into a locked copy that is known by the case's own id. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function goAsWent(state: State, held: Held): Promise<void> {
  const { draft, preparation, text } = held;
  const { project } = draft;
  const store = state.store(project);
  const went = whatWent(state.given.checking, held);
  const drop = (also: (tx: Transaction) => void = () => undefined) =>
    void state.transact(null, project, (tx) => {
      also(tx);
      dropText(tx, held);
      return accept(true);
    });
  if (text === null) {
    if (went?.is === "destroyed") return drop((tx) => destroyLocked(tx, preparation, went.ground, went.by));
    return isLocked(store, null) ? undefined : drop();
  }
  if (went?.is === "destroyed") return drop();
  if (went?.is !== "removed" && state.isHeldBack(project, held.as.case)) return;
  if (went?.is === "stands") return drop();
  // canon:8ghvb1 — Undetermined is a first-class answer
  const ground = went?.ground ?? null;
  const follows = went?.follows ?? (preparation as Id<string>);
  const asking = { over: { form: "whole" }, follows, ...(ground && { ground }) } as const;
  await askHoldOf(store, asking, () =>
    state.transact(null, project, (tx) => {
      runIn(tx, sql`DELETE FROM ${CASE_TEXT} WHERE project = ${project} AND preparation = ${preparation}`);
      return accept(true);
    }),
  );
  if (!isLocked(store, null)) drop();
}

/** Once a hold on the project was released: clears the text of a void case that no hold covers any more; but has the
 *  consumer look at its next firing at one that quotes something removed, which goes as that went. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function clearReleased(state: State, held: Held): void {
  const { project } = held.draft;
  // What can't be asked just now is the consumer's to ask again.
  const isLeft = !quotesNothingGone(state, held);
  state.transact(null, project, (tx) => {
    if (!isLeft) {
      if (held.text !== null && !state.isHeldBack(project, held.as.case)) dropText(tx, held);
    } else
      runIn(
        tx,
        sql`UPDATE ${DEALT} SET looked = ${instantAt(0, "millisecond")} WHERE project = ${project} AND preparation = ${held.preparation}`,
      );
    return accept(true);
  });
}
export function dropText(tx: Transaction, { draft: { project }, preparation }: Held): void {
  runIn(tx, sql`DELETE FROM ${CASE_TEXT} WHERE project = ${project} AND preparation = ${preparation}`);
  runIn(tx, sql`DELETE FROM ${DEALT} WHERE project = ${project} AND preparation = ${preparation}`);
}
