// Where each owner stands to a prepared case (rule: the owners' agreement), and whose agreement a signature or an
// edition going out still waits for.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { admitPackageCaller, type CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { maySeeCase } from "@civicsmith/slice-case-checks";
import { undecidedAgainst } from "@civicsmith/slice-citing";
import type * as C from "../contract.ts";
import { type FindingHeld, type Held, lastingOf, unended } from "./held.ts";
import { State } from "./state.ts";
import { AGREEMENT, AGREEMENT_WORDS, PREPARED } from "./tables.ts";
import { fromJson, unique } from "./values.ts";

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

/** The sight of each active owner, by which a turn that waits for nothing asks what they have still to decide on. */
type Looks = ReadonlyMap<Actor, CallContext>;
const looksIn = (looks: C.OwnersLooks): Looks => {
  const held: object = looks;
  if (!(held instanceof Map)) throw new TypeError("case-preparation: the owners' looks were not made by ownersLooked");
  return held;
};
// canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
export const looksOf = async (state: State, project: string): Promise<C.OwnersLooks> => {
  const { ops, away, owners } = state.given;
  const made = await Promise.all(
    (owners(project as Id<string>)?.active ?? []).map(async (owner) => {
      const admitted = await admitPackageCaller(ops, away(owner));
      return admitted.ok ? [[owner, admitted.value] as const] : [];
    }),
  );
  const looks: object = new Map(made.flat());
  return looks as C.OwnersLooks;
};
export const ownersLooked: typeof C.ownersLooked = (preparing, project) => looksOf(State.of(preparing), project);

type Claims = Pick<Held, "findings"> & { readonly project: Id<string> };
/** Whether something that an AI suggested against a claim of the case waits for a decision, as far as this call may see
 *  it: the one place that asks. The claims are those that the case itself makes. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export const isUndecidedFor = (state: State, ctx: CallContext, { project, findings }: Claims): boolean =>
  undecidedAgainst(
    state.given.citing,
    ctx,
    project,
    findings.map(({ finding, version }) => ({ question: finding, version })),
  );
/** The same of an owner, by the looks taken: one of whom none was taken, who became an owner since, has still to
 *  decide. Without looks nobody is asked it (`ownersAwaited`). */
function decides(state: State, claims: Claims, looks: C.OwnersLooks | null) {
  return (owner: Actor): boolean => {
    if (looks === null) return false;
    const theirs = looksIn(looks).get(owner);
    return theirs === undefined || isUndecidedFor(state, theirs, claims);
  };
}

export type Stands = Pick<C.OwnerStands, "owner" | "stands" | "at"> & {
  /** The act by which they stand so, `null` for one who is asked. */
  readonly act: number | null;
};
/** Where an owner stands by their last act on a case, and by whether they have something to decide on, which is asked
 *  only of one who agreed: the one place that says so. */
export function standsBy(owner: Actor, answers: readonly Answer[], isUndecided: (owner: Actor) => boolean): Stands {
  const last = answers.findLast((one) => one.by === owner);
  // What it waits for isn't told, nor that it was given before.
  if (last === undefined || (last.agrees && isUndecided(owner))) return { owner, stands: "asked", at: null, act: null };
  return { owner, stands: last.agrees ? "agreed" : "objects", at: last.at, act: last.act };
}
/** Where each owner stands to a case: those asked, while it may still be signed; else whoever had answered, asked or
 *  not by now, and nothing is left to decide on. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export function ownersOf(
  state: State,
  held: Held,
  isStillOpen: boolean,
  looks: C.OwnersLooks | null,
): readonly Stands[] {
  const { project } = held.draft;
  const answers = answersTo(state, project, held.preparation);
  const owners = isStillOpen
    ? (askedOf(state, project, held.by) ?? [])
    : unique(answers.map(({ by }) => by)).toSorted();
  const isUndecided = decides(state, { project, findings: held.findings }, isStillOpen ? looks : null);
  return owners.map((owner) => standsBy(owner, answers, isUndecided));
}
/** Whether an owner may see all that a case rests on, no call of theirs being asked. */
export const seesAllOf = (state: State, held: Held, owner: Actor): boolean | null =>
  maySeeCase(state.given.checking, owner, held.pins);
/** What each owner who objects to a case still to be signed says, `null` where it was expunged. */
export const objectionsTo = (state: State, held: Held) =>
  ownersOf(state, held, true, null).flatMap(({ owner, stands, at, act }) => {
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
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export const ownersAwaited: typeof C.ownersAwaited = (preparing, project, preparation, since, looks) => {
  const state = State.of(preparing);
  // Asked before each part of a file that is carried, so of the case no more is read than this.
  const [row] = state.rows(
    project,
    sql`SELECT by_actor, findings FROM ${PREPARED} WHERE project = ${project} AND preparation = ${preparation}`,
  );
  if (row === undefined) return null;
  const preparer = String(row.by_actor) as Actor;
  const asked = askedOf(state, project, preparer);
  const isActive = state.given.owners(project)?.active.includes(preparer) === true;
  if (asked === null) return null;
  const isUndecided = decides(state, { project, findings: fromJson<readonly FindingHeld[]>(row.findings) }, looks);
  const answers = answersTo(state, project, preparation);
  const awaited = asked.filter((owner) => standsBy(owner, answers, isUndecided).stands !== "agreed");
  // Whoever prepared it agrees by signing, and can't either while something waits for their decision.
  if (isActive && isUndecided(preparer)) awaited.push(preparer);
  // One taken back since stops the signing whoever it was of, given again or not, and whether or not they still own.
  const tookBack = answers.filter((one) => !one.agrees && since !== null && Date.parse(one.at) >= Date.parse(since));
  return unique([...awaited, ...tookBack.map(({ by }) => by)]);
};

/** The cases of a project that wait for an answer or have them all, each with where its owners stand; those alone that
 *  somebody is asked of. It asks nothing of a project with one owner. */
export async function askingIn(state: State, project: Id<string>) {
  if ((state.given.owners(project)?.active.length ?? 0) < 2 || unended(state, project).length === 0) return [];
  const looks = await looksOf(state, project);
  return unended(state, project).flatMap((held) => {
    const owners = ownersOf(state, held, true, looks);
    return owners.length > 0 ? [{ held, owners }] : [];
  });
}
// canon:cg6zej — Publication ceremony
export const agreedCasesOf: typeof C.agreedCasesOf = async (preparing, project, member) => {
  const state = State.of(preparing);
  return (await askingIn(state, project)).flatMap(({ held, owners }) => {
    const last = owners
      .flatMap(({ at }) => (at === null ? [] : [at]))
      .toSorted((a, b) => Date.parse(a) - Date.parse(b));
    const at = last.at(-1);
    if (held.by !== member || at === undefined || owners.some(({ stands }) => stands !== "agreed")) return [];
    if (lastingOf(state, held).is !== "held") return [];
    return [{ preparation: held.preparation, draft: held.draft.draft, as: held.as, at }];
  });
};
