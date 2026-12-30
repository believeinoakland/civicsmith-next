// What is judged of a question before it is written, at its making and at every act after.
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { compositionDigest } from "@civicsmith/slice-basis";
import type * as C from "../contract.ts";
import { plainBasis } from "./document.ts";
import { personsHeld } from "./persons.ts";
import { isTold } from "./raised.ts";
import { limitedTo, type State } from "./state.ts";
import { VERSIONS, versionGoes, versionRole, WRITTEN_AT } from "./states.ts";
import { hunchesOf, legKeyOf, seenByAll } from "./targets.ts";

/** What no act comes to: it is a defect of whoever calls. */
export function never(broken: boolean, what: string): void {
  if (broken) throw new Error(`question-keeping: ${what}`);
}
export const same = (a: unknown, b: unknown): boolean =>
  canonicalJson(a as JsonValue) === canonicalJson(b as JsonValue);

/** A claim is concluded under the team's statements alone, whomever the question is limited to. */
// canon:ys7v6q — A question's own conclusion outside any project is made under the team's adopted statements alone
export function conclusionSound({ applied, lens }: Pick<C.ConclusionMade, "applied" | "lens">): void {
  never(
    lens.project !== null || applied.some(({ project }) => project !== null),
    "a claim is made under a project's statements",
  );
}

/** The persons in no public role that a member names and hasn't said that they mean to. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export function unacknowledged(
  state: State,
  ctx: CallContext,
  words: string,
  about: readonly C.SubjectAsked[],
  acknowledged: readonly string[],
): readonly Id<string>[] {
  if (words === "" && about.length === 0) return [];
  const { persons } = personsHeld(state as object as C.HeldQuestions, ctx, words, about);
  return persons.map(({ person }) => person).filter((person) => !acknowledged.includes(person));
}

/** The questions that these legs rest on and that somebody who reads what is limited to `readers` could not read. */
export function limitedBeneath(
  state: State,
  readers: C.HeldQuestion["limitedTo"],
  { live, versions }: Pick<C.HeldQuestion, "live" | "versions">,
): readonly C.QuestionId[] {
  const counting = versions.filter((version) => VERSIONS[version.state].counts);
  const beneath = new Set(
    [live, ...counting].flatMap(({ legs }) =>
      legs.flatMap(({ target }) => (target.kind === "inquiry" ? [target.inquiry] : [])),
    ),
  );
  return [...beneath].filter((one) => !seenByAll(readers, limitedTo(state, one)));
}
/** Of what a refusal would name, what the caller may see: of the rest its code alone tells. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const shown = (state: State, ctx: CallContext, ids: readonly Id<string>[]): readonly Id<string>[] =>
  ids.filter((id) => heldAndVisible(state.given.record, ctx, id).ok && isTold(state, ctx, id));

/** Judges the legs of a basis that an act writes: each under its own key and once; a project's statement only where the
 *  question is limited to that project; and with its mark on what the question then holds as a hunch. */
export function basisSound(
  basis: C.HeldBasis,
  question: Pick<C.HeldQuestion, "live" | "withdrawn">,
  limited: C.HeldQuestion["limitedTo"],
): void {
  const keys = basis.legs.map(({ leg }) => leg);
  never(new Set(keys).size !== keys.length, "a basis holds two legs of one key");
  const isHunch = hunchesOf(question);
  for (const { leg, target, role, hunch, applied } of basis.legs) {
    never(leg !== legKeyOf(target, role), "a leg is held under another's key");
    never(!hunch && isHunch(target), "a leg on what is held as a hunch is written without its mark");
    never(
      applied.some(({ project }) => project !== null && !limited?.includes(project)),
      "a leg names a project that not every reader of the question sees",
    );
  }
}
/** Judges a version that an act adds: a name none has or had, its own digest, and the state it begins at. */
// canon:bce683 — A machine may only add a suggested version
export function versionSound(version: C.HeldVersion, taken: ReadonlySet<string>, takenUp: boolean): void {
  const { name, description, claim, derivedFrom, by, at, regrouped, digest, suggested } = version;
  never(taken.has(name), "a version is given a name that is held");
  never((suggested !== null) !== takenUp, "a version is a suggestion taken up exactly where that is the act");
  never(by.by === "machine" && suggested === null, "a machine's version was taken up by no member");
  // A suggestion taken up goes on from where it stood; what a member writes begins at the state nobody has moved.
  const begins = takenUp
    ? versionGoes("suggested", version.state) && versionRole(version).stands
    : version.state === WRITTEN_AT;
  never(!begins, "a version begins at another state");
  const plain = { name, description, claim, derivedFrom, by, at, regrouped, ...plainBasis(version) };
  never(digest !== compositionDigest(plain), "a version has another's digest");
}
