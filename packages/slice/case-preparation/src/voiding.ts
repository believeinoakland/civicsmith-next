// How a prepared case comes to be void, written once and for good, and what becomes of its text, which no read gives from
// that instant.
import { instantAt } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  askHoldOf,
  destroyLocked,
  isLocked,
  removedWhileHeld,
  sql,
  type Transaction,
  tombstones,
} from "@civicsmith/kernel-store";
import { type CaseMoved, type WentOfCase, whatWent } from "@civicsmith/slice-case-checks";
import { type Ended, type Held, stateOf } from "./held.ts";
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
  { why, findings }: Ended,
  by: Actor | null,
  moved: CaseMoved | null,
): boolean {
  insertVoid(state, tx, held, { why, findings }, by);
  return clearText(state, tx, held, moved);
}
function insertVoid(state: State, tx: Transaction, held: Held, { why, findings }: Ended, by: Actor | null): void {
  const { project } = held.draft;
  runIn(
    tx,
    sql`INSERT INTO ${ENDED} (project, preparation, became, act, causes, findings, by_actor, at) VALUES (${project}, ${held.preparation}, 'void', ${nextAct(state, tx, project)}, ${json(why)}, ${json(findings)}, ${by}, ${state.instant()}) ON CONFLICT DO NOTHING`,
  );
}

/** Where a prepared case stands, for what is told to a member or to the package that signs: as `stateOf`, and a void it
 *  finds is written for good before anyone is told of it, whatever is changed back later. Its text is the consumer's to
 *  clear. It opens a commit where it finds one, so it is never asked within another. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function toldOf(state: State, held: Held): ReturnType<typeof stateOf> {
  const found = stateOf(state, held);
  const { stands } = found;
  if (stands.is === "void" && held.ended === null)
    state.transact(null, held.draft.project, (tx) => accept(insertVoid(state, tx, held, stands, null)));
  return found;
}

/** Clears for good the text of a case that has its check no more, and answers whether it is gone. Under a litigation hold,
 *  which is asked in this very turn, it is kept; and where something the text quotes was itself removed it is left to the
 *  consumer, which has it go the way that this went (`goAsWent`). What moved is asked before the commit is opened
 *  (`stateOf`), `null` where nobody can tell. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
export function clearText(state: State, tx: Transaction, held: Held, moved: CaseMoved | null): boolean {
  const { project } = held.draft;
  // One that is locked is the consumer's too, as long as its copy stands: a hold on something else may be why it does.
  if (held.text === null || state.isHeldBack(project, held.as.case) || moved?.expunged === true) return false;
  dropText(tx, held);
  return true;
}

type Gone = NonNullable<WentOfCase["things"][number]["by"]>;
/** How many removals are read at a time. */
const READ = 500;
/** By whose act, and on what ground, something that the text quotes was destroyed: as its own feed tells; or as
 *  `kernel/store` tells of what went out of sight first, and then, its locked copy too, as unlawful to hold; or, of the
 *  words that the project alone holds, as a tombstone of its own tells. `null` where nothing tells so. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function destroyedOf(state: State, { draft: { project }, at }: Held, { things, words }: WentOfCase): Gone | null {
  const own = things.find(({ by }) => by !== null && by.ground.ground !== "confidential")?.by;
  if (own != null) return own;
  const store = state.store(project);
  const ids = new Set<string>([...things.map(({ of }) => of), ...(words ? [project] : [])]);
  const isSince = (one: { readonly at: string }): boolean => Date.parse(one.at) >= Date.parse(at);
  for (let after = 0; ids.size > 0; ) {
    const { removed, next } = removedWhileHeld(store, after, READ);
    const one = removed.find(
      (each) => each.ground === "unlawful_to_hold" && isSince(each) && each.about.some((id) => ids.has(id)),
    );
    if (one !== undefined) return { ground: { ground: "unlawful_to_hold" }, member: one.by };
    if (removed.length === 0) break;
    after = next;
  }
  for (let after = 0; words; ) {
    const page = tombstones(store, after, READ);
    const one = page.tombstones.find((each) => each.ground.ground !== "confidential" && isSince(each));
    if (one !== undefined) return { ground: one.ground, member: one.by };
    if (page.tombstones.length === 0) break;
    after = page.next;
  }
  return null;
}
/** Has the text of a void case go as what it quotes went: for good where any of that was destroyed, and else, while a
 *  hold stands in the team, into a locked copy. Of one locked already the row by which the consumer goes over it stays as long
 *  as any copy does, so that one that gives the words of something destroyed since goes too. Where nothing it quotes was
 *  removed, it stays while a hold covers it. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function goAsWent(state: State, held: Held): Promise<void> {
  const { draft, preparation, text } = held;
  const { project } = draft;
  const store = state.store(project);
  const went = whatWent(state.given.checking, held);
  const destroyed = went === null ? null : destroyedOf(state, held, went);
  const drop = (also: (tx: Transaction) => void = () => undefined) =>
    void state.transact(null, project, (tx) => {
      also(tx);
      dropText(tx, held);
      return accept(true);
    });
  if (text === null) {
    if (destroyed !== null) return drop((tx) => destroyLocked(tx, preparation, destroyed.ground, destroyed.member));
    return isLocked(store, null) ? undefined : drop();
  }
  if (destroyed !== null) return drop();
  if (went === null || !hasGone(went)) return state.isHeldBack(project, held.as.case) ? undefined : drop();
  // Of words that the project alone holds the store knows by the project's id how they went.
  const first = went.things.find(({ by }) => by !== null) ?? went.things[0];
  const ground = first?.by?.ground.ground;
  const asking = { over: { form: "whole" }, follows: first?.of ?? project, ...(ground && { ground }) } as const;
  await askHoldOf(store, asking, () =>
    state.transact(null, project, (tx) => {
      runIn(tx, sql`DELETE FROM ${CASE_TEXT} WHERE project = ${project} AND preparation = ${preparation}`);
      return accept(true);
    }),
  );
  if (!isLocked(store, null)) drop();
}
const hasGone = ({ things, words }: WentOfCase): boolean => things.length > 0 || words;

/** Once a hold on the project was released: clears the text of a void case that no hold covers any more; but has the
 *  consumer look at its next firing at one that quotes something removed, which goes as that went. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function clearReleased(state: State, held: Held): void {
  const { project } = held.draft;
  // What can't be asked just now is the consumer's to ask again.
  let isLeft = true;
  try {
    const went = whatWent(state.given.checking, held);
    isLeft = went !== null && hasGone(went);
  } catch {}
  state.transact(null, project, (tx) => {
    if (!isLeft) clearText(state, tx, held, null);
    else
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
