// What the record judges of a question's document at every write, whoever makes it.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { type CheckId, type CheckSpec, type CheckSubject, readOwnFile, registerCheck } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { type BasisVersion, compositionDigest, type QuestionBasis, readQuestionBasis } from "@civicsmith/slice-basis";
import type * as C from "../contract.ts";
import { STAMP } from "./declare.ts";
import { HELD_PATH, type Held, readHeld } from "./document.ts";
import type { State } from "./state.ts";
import { VERSIONS } from "./states.ts";
import { LEG, VERSION } from "./tables.ts";

type Code = "basis_refused" | "version_changed" | "circle_found";
const found = (code: Code) => [{ code, severity: "error", path: null }] as const;
const basisIn = (question: Id<string>, fields: CheckSubject["fields"]): QuestionBasis | null => {
  const read = readQuestionBasis(question as C.QuestionId, fields, "held");
  return read.ok ? read.value : null;
};

/** `held.json` as it stands before the write: the version that is replaced is live until the write lands. */
function heldBefore(state: State, { id }: CheckSubject): Held | null {
  const file = readOwnFile(state.given.record, state.given.whole(), id, HELD_PATH);
  return file.ok ? readHeld(file.value.text) : null;
}
/** Each version is what it was, but for the one it was derived from once that was expunged, and for the statements of a
 *  project's lens, which come off as the question is limited no longer. The team's stay, whatever it is. */
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
function unchanged(state: State, subject: CheckSubject, was: QuestionBasis, is: QuestionBasis): boolean {
  const gone = new Set(
    state.rows(sql`SELECT v FROM ${VERSION} WHERE question = ${subject.id} AND gone = 1`).map(({ v }) => String(v)),
  );
  const now = new Map(is.versions.map((version) => [version.name, version]));
  const marks = subject.limited ? null : heldBefore(state, subject);
  // The statements on a leg are in the same order in both files.
  const stays = (version: number, leg: number, applied: number): boolean =>
    marks === null || (marks.versions[version]?.legs[leg]?.applied[applied]?.project ?? null) === null;
  const same = (before: BasisVersion, place: number, after: BasisVersion): boolean => {
    const derivedFrom = after.derivedFrom === null && gone.has(before.derivedFrom ?? "") ? null : before.derivedFrom;
    const legs = before.legs.map((leg, at) => ({
      ...leg,
      applied: leg.applied.filter((_, one) => stays(place, at, one)),
    }));
    return compositionDigest({ ...before, derivedFrom, legs }) === compositionDigest(after);
  };
  return was.versions.every((before, place) => {
    const after = now.get(before.name);
    return after === undefined ? gone.has(before.name) : same(before, place, after);
  });
}

/** The questions a question rests on through legs that count, by the rows the last write of each left. */
const restsOn = (state: State, question: string): readonly C.QuestionId[] =>
  state
    .rows(
      sql`SELECT DISTINCT json_extract(target, '$.inquiry') AS inquiry FROM ${LEG} WHERE question = ${question} AND counts = 1 AND json_extract(target, '$.kind') = 'inquiry'`,
    )
    .map(({ inquiry }) => String(inquiry) as C.QuestionId);
/** The circle that closes where a question comes to rest on these others, beginning and ending with it, or `null`. The
 *  one walk of it, for the record's check and for whoever asks before a write. */
// canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
export function circleFrom(
  state: State,
  question: C.QuestionId,
  rests: readonly C.QuestionId[],
): readonly C.QuestionId[] | null {
  const cameFrom = new Map<C.QuestionId, C.QuestionId>();
  const queue: C.QuestionId[] = [];
  const reach = (one: C.QuestionId, from: C.QuestionId) => {
    if (cameFrom.has(one)) return;
    cameFrom.set(one, from);
    queue.push(one);
  };
  for (const one of rests) reach(one, question);
  for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
    if (next === question) {
      const circle = [question];
      let at = cameFrom.get(question) as C.QuestionId;
      while (at !== question) {
        circle.unshift(at);
        at = cameFrom.get(at) as C.QuestionId;
      }
      return [question, ...circle];
    }
    for (const one of restsOn(state, next)) reach(one, next);
  }
  return null;
}
/** The questions a document's own legs count as resting on, whatever the rows say. */
function countedIn(subject: CheckSubject, basis: QuestionBasis): readonly C.QuestionId[] {
  const text = subject.text(HELD_PATH);
  const held = text === null ? [] : readHeld(text).versions;
  const counting = basis.versions.filter((_, at) => VERSIONS[held[at]?.state ?? "considering"].counts);
  return [basis.live, ...counting].flatMap(({ legs }) =>
    legs.flatMap(({ target }) => (target.kind === "inquiry" ? [target.inquiry] : [])),
  );
}

export function registerChecks(state: State): Outcome<CheckId, string> {
  const check = (
    name: string,
    invariant: CheckSpec<Code>["invariant"],
    code: Code,
    holds: (s: CheckSubject) => boolean,
  ) =>
    registerCheck<Code>(state.given.record, {
      name,
      invariant,
      appliesTo: [STAMP],
      scopes: ["meaning"],
      readsAcross: [],
      codes: [code],
      judge: (subject) => (holds(subject) ? [] : found(code)),
    });
  // The later two say nothing of a document whose support can't be read, of which the first tells.
  const first = check("question_basis", 2, "basis_refused", (one) => basisIn(one.id, one.fields) !== null);
  if (!first.ok) return first;
  const second = check("versions_frozen", 5, "version_changed", (one) => {
    const was = one.replaces === null ? null : basisIn(one.id, one.replaces.fields);
    const is = basisIn(one.id, one.fields);
    return was === null || is === null || unchanged(state, one, was, is);
  });
  if (!second.ok) return second;
  return check("no_circle", 6, "circle_found", (one) => {
    const is = basisIn(one.id, one.fields);
    return is === null || circleFrom(state, one.id as C.QuestionId, countedIn(one, is)) === null;
  });
}
