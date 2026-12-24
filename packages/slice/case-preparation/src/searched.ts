// What was searched, taken from the case downward: the addresses its documents came from, and their captures; and the
// searches its sentences name. What nobody looked at is said, and what can't be told is never said to be either.
import { captureAsked } from "@civicsmith/intake-acquisition";
import { heldDocuments } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { compareInstants } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CaseMoment, LevelSearched, Look, Searched, SearchLevel } from "@civicsmith/slice-case-document";
import {
  readLook,
  type SubjectAsked,
  type SubjectLooked,
  type SubjectNotLooked,
  subjectsLooked,
} from "@civicsmith/slice-looks";
import { inBatches, isObservation } from "./carried.ts";
import type { DocumentIn } from "./gather.ts";
import type { PreparingState } from "./state.ts";

type Answer = SubjectLooked | SubjectNotLooked;
const latest = (all: readonly (Instant | null)[]): Instant | null =>
  all.reduce<Instant | null>((a, b) => (b === null ? a : a === null || compareInstants(a, b) < 0 ? b : a), null);

/** One level's answer from what is recorded of each subject; `never` says whether a missing look may be read as one
 *  nobody took. */
// canon:aj2v3q — A leg whose referent cannot be resolved is counted as unidentified, and caps the level at partial
function levelOf(answers: readonly Answer[], unidentified: number, moment: (at: Instant) => CaseMoment): LevelSearched {
  const looked = answers.filter((one) => one.looked).length;
  const neverLooked = answers.filter((one) => !one.looked && one.missing.missing === "nobody_looked").length;
  const undetermined = answers.length - looked - neverLooked;
  const subjects = answers.length;
  const outcome =
    subjects === 0
      ? unidentified === 0
        ? "no_subjects"
        : "partial"
      : looked === subjects && unidentified === 0
        ? "searched"
        : looked > 0
          ? "partial"
          : neverLooked === subjects && unidentified === 0
            ? "never_looked"
            : "undetermined";
  const last = latest(answers.map((one) => (one.looked ? (one.latest.lastSeen ?? one.latest.at) : null)));
  return {
    outcome,
    subjects,
    looked,
    neverLooked,
    undetermined,
    unidentified,
    lastLooked: last === null ? null : moment(last),
  };
}

// canon:e54h9q — Its subjects are taken from the case downward, never from the log's own subjects
// canon:8wzbyj — A case's statement of what was searched is computed when it is written, before it is signed, and never moves
// canon:6y14ap — It publishes never looked, undetermined and no subjects as first-class answers
export function searchedFor(
  state: PreparingState,
  ctx: CallContext,
  documents: readonly DocumentIn[],
  unresolved: number,
  at: Instant,
  moment: (at: Instant) => CaseMoment,
  looks: readonly Look[],
): Searched {
  const { capturing, acquiring, looks: log } = state.given;
  const ids = documents.map(({ document }) => document).filter((id) => !isObservation(id));
  const held = inBatches(ids, (some) => heldDocuments(capturing, ctx, some)).filter((one) => one !== null);
  const asks = (level: SearchLevel, asked: readonly SubjectAsked[]): readonly Answer[] =>
    inBatches(asked, (some) => subjectsLooked(log, ctx, level, some));
  // canon:mfcbfe — At the document level, possession is the look
  const addresses = new Map(held.flatMap((one) => (one.address === null ? [] : [[one.address, one] as const])));
  const verified = asks(
    "documents",
    [...addresses].map(([address, { entered }]) => ({ subject: { kind: "address", address }, entered, trace: "held" })),
  );
  const lastVerified = latest([
    ...verified.map((one) => (one.looked ? (one.latest.lastSeen ?? one.latest.at) : null)),
    ...[...addresses.values()].map(({ entered }) => entered),
  ]);
  const unfetched = held.filter(({ address }) => address === null).length + unresolved;
  const possessed: LevelSearched = {
    outcome:
      addresses.size === 0 ? (unfetched === 0 ? "no_subjects" : "partial") : unfetched === 0 ? "searched" : "partial",
    subjects: addresses.size,
    looked: addresses.size,
    neverLooked: 0,
    undetermined: 0,
    unidentified: unfetched,
    lastLooked: lastVerified === null || addresses.size === 0 ? null : moment(lastVerified),
  };
  const captures = [...new Set(held.flatMap(({ capture }) => (capture === null ? [] : [capture])))];
  const asked = inBatches(captures, (some) => captureAsked(acquiring, ctx, some));
  // canon:ch27vq — At the meaning level, the statement covers only captures
  const meaning = asked.map((one): SubjectAsked => ({ ...one, trace: "positive_only" }));
  return {
    at: moment(at),
    levels: {
      meaning: levelOf(asks("meaning", meaning), unresolved, moment),
      content: levelOf(asks("content", asked), unresolved, moment),
      documents: possessed,
      // No look at the open internet says what it was for, so none can be tied to anything the case names.
      internet: levelOf([], 0, moment),
    },
    looks,
  };
}

/** A look a sentence names, as the case lists it; `null` for one the call may not see. */
export function lookNamed(
  state: PreparingState,
  ctx: CallContext,
  id: string,
  moment: (at: Instant) => CaseMoment,
): Look | null {
  const read = readLook(state.given.looks, ctx, id as Id<string> & never);
  if (!read.ok) return null;
  const { level, subject, state: came, at } = read.value;
  const asked =
    subject.kind === "address"
      ? subject.address
      : subject.kind === "described"
        ? (subject.words ?? "Something whose words were removed")
        : subject.kind === "web_search"
          ? "The open web"
          : subject.kind.replaceAll("_", " ");
  return { level, asked, outcome: came.replaceAll("_", " "), at: moment(at) };
}
