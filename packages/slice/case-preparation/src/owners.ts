// Where each owner stands to a prepared case (rule: the owners' agreement), and whose agreement a signature or an
// edition going out still waits for.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { maySeeCase } from "@civicsmith/slice-case-checks";
import type * as C from "../contract.ts";
import { type Held, lastingOf, unended } from "./held.ts";
import { State } from "./state.ts";
import { AGREEMENT, AGREEMENT_WORDS, PREPARED } from "./tables.ts";
import { unique } from "./values.ts";

/** One act of an owner on a prepared case: that they agree, or that they don't. */
type Answer = { readonly act: number; readonly by: Actor; readonly agrees: boolean; readonly at: Instant };
/** Every such act on one case, the first first. */
export const answersTo = (state: State, project: string, preparation: string): readonly Answer[] =>
  state
    .rows(
      project,
      sql`SELECT act, by_actor, agrees, at FROM ${AGREEMENT} WHERE project = ${project} AND preparation = ${preparation} ORDER BY act`,
    )
    .map((row) => ({
      act: Number(row.act),
      by: String(row.by_actor) as Actor,
      agrees: Number(row.agrees) > 0,
      at: String(row.at) as Instant,
    }));
/** The owners asked to agree to a case, in order of handle; `null` where the project's owners can't be told. */
const askedOf = (state: State, project: Id<string>, preparer: Actor): readonly Actor[] | null =>
  state.given.owners(project)?.active.filter((owner) => owner !== preparer) ?? null;

export type Stands = Pick<C.OwnerStands, "owner" | "stands" | "at"> & {
  /** The act by which they stand so, `null` for one who is asked. */
  readonly act: number | null;
};
/** Where an owner stands by their last act on a case: the one place that says so. */
export function standsBy(owner: Actor, answers: readonly Answer[]): Stands {
  const last = answers.findLast((one) => one.by === owner);
  if (last === undefined) return { owner, stands: "asked", at: null, act: null };
  return { owner, stands: last.agrees ? "agreed" : "objects", at: last.at, act: last.act };
}
/** Where each owner stands to a case: those asked, while it may still be signed; else whoever had answered, asked or
 *  not by now. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export function ownersOf(state: State, held: Held, isStillOpen: boolean): readonly Stands[] {
  const { project } = held.draft;
  const answers = answersTo(state, project, held.preparation);
  const owners = isStillOpen
    ? (askedOf(state, project, held.by) ?? [])
    : unique(answers.map(({ by }) => by)).toSorted();
  return owners.map((owner) => standsBy(owner, answers));
}
/** Whether an owner may see all that a case rests on, no call of theirs being asked. */
export const seesAllOf = (state: State, held: Held, owner: Actor): boolean | null =>
  maySeeCase(state.given.checking, owner, held.pins);
/** What each owner who objects to a case still to be signed says, `null` where it was expunged. */
export const objectionsTo = (state: State, held: Held) =>
  ownersOf(state, held, true).flatMap(({ owner, stands, at, act }) => {
    if (stands !== "objects" || at === null) return [];
    const { project } = held.draft;
    const [row] = state.rows(
      project,
      sql`SELECT objection FROM ${AGREEMENT_WORDS} WHERE project = ${project} AND preparation = ${held.preparation} AND act = ${act}`,
    );
    return [{ by: owner, at, words: row === undefined ? null : String(row.objection) }];
  });

// ---- for the package that signs ----

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export const ownersAwaited: typeof C.ownersAwaited = (preparing, project, preparation, since) => {
  const state = State.of(preparing);
  // Asked before each part of a file that is carried, so of the case only who prepared it is read.
  const [row] = state.rows(
    project,
    sql`SELECT by_actor FROM ${PREPARED} WHERE project = ${project} AND preparation = ${preparation}`,
  );
  const asked = row === undefined ? null : askedOf(state, project, String(row.by_actor) as Actor);
  if (asked === null) return null;
  const answers = answersTo(state, project, preparation);
  const awaited = asked.filter((owner) => standsBy(owner, answers).stands !== "agreed");
  // One taken back since stops the signing whoever it was of, given again or not, and whether or not they still own.
  const tookBack = answers.filter((one) => !one.agrees && since !== null && Date.parse(one.at) >= Date.parse(since));
  return unique([...awaited, ...tookBack.map(({ by }) => by)]);
};

/** The cases of a project that wait for an answer or have them all, each with where its owners stand; those alone that
 *  somebody is asked of. It asks nothing of a project with one owner. */
export function* askingIn(state: State, project: Id<string>) {
  if ((state.given.owners(project)?.active.length ?? 0) < 2) return;
  for (const held of unended(state, project)) {
    const owners = ownersOf(state, held, true);
    if (owners.length > 0) yield { held, owners };
  }
}
// canon:cg6zej — Publication ceremony
export const agreedCasesOf: typeof C.agreedCasesOf = (preparing, project, member) => {
  const state = State.of(preparing);
  return [...askingIn(state, project)].flatMap(({ held, owners }) => {
    const last = owners
      .flatMap(({ at }) => (at === null ? [] : [at]))
      .toSorted((a, b) => Date.parse(a) - Date.parse(b));
    const at = last.at(-1);
    if (held.by !== member || at === undefined || owners.some(({ stands }) => stands !== "agreed")) return [];
    if (lastingOf(state, held).is !== "held") return [];
    return [{ preparation: held.preparation, draft: held.draft.draft, as: held.as, at }];
  });
};
