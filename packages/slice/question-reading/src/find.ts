// Questions as a search finds them, judged by `found/query` over what this caller may see.

import { instantHeld, keysHeld, numberHeld, validDuring } from "@civicsmith/found-query";
import {
  type FindDeclaration,
  type FindField,
  type FindRecord,
  type FindSource,
  findField,
  findParts,
  type RecordedAt,
  recordedWithin,
  searchOver,
} from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { parseActor } from "@civicsmith/kernel-store";
import { CONTENT_PAGE_MAX, type Content, contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import {
  type HeldLeg,
  type HeldQuestion,
  heldQuestion,
  legsNaming,
  type QuestionId,
  questionsFrom,
} from "@civicsmith/slice-question-keeping";
import { INQUIRY_PAGE_MAX } from "./declare.ts";
import { lettersKept } from "./letters.ts";
import { raisedByMachine } from "./listed.ts";
import { legsSeen } from "./show.ts";
import { placeAfter, positionAt, type State } from "./state.ts";
import { accept, must, orNull } from "./values.ts";

const YES_NO = { values: ["yes", "no"] } as const;
const yesNo = (is: boolean): string => (is ? "yes" : "no");

// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const INQUIRY_FIND_FIELDS: readonly FindField[] = Object.freeze([
  findField("state", "closed", {
    values: ["surfaced", "open", "deferred", "dismissed", "concluded", "divided"] satisfies HeldQuestion["state"][],
  }),
  findField("asked_by", "id"),
  findField("asked", "date"),
  findField("surfaced", "closed", YES_NO),
  findField("claim", "closed", YES_NO),
  findField("legs", "number"),
  // A letter is compared by its strength. An axis with nothing on it holds no letter, and is shown as `unrated`.
  findField("capture", "grade"),
  findField("connection", "grade"),
]);

/** The most questions one look goes through. */
const LOOK = 1000;
/** The place of the last question there is: nothing asked later stands after it. */
const END = "end";
const LIST = "search";

/** A thing read once, when it is first asked for. */
function once<T>(read: () => T): () => T {
  let held: { readonly value: T } | null = null;
  return () => {
    held ??= { value: read() };
    return held.value;
  };
}

/** The questions a search looks at. One whose evidence is withheld from the call in part is left out whole. */
function* questionsAfter(state: State, ctx: CallContext, from: number | null): Generator<FindRecord> {
  const any = { states: null, about: null, askedIn: null, norm: null, opened: null, awaitedBy: null };
  for (let after = from; ; ) {
    // One at a time, since each needs a place of its own to be read on after.
    const { questions, next } = questionsFrom(state.given.held, any, after, 1);
    for (const id of questions) {
      const held = orNull(heldQuestion(state.given.held, ctx, id));
      if (held !== null && !legsSeen(state, ctx, held.live.legs).includes(false))
        yield recordOf(state, ctx, held, next);
    }
    if (next === null) return;
    after = next;
  }
}

function recordOf(state: State, ctx: CallContext, question: HeldQuestion, place: number | null): FindRecord {
  const { id, words, live, versions, conclusion } = question;
  const letters = once(() => lettersKept(state, id));
  const cites = once(() => placesOf(state, ctx, live.legs));
  const concerns = question.about.flatMap((one) => (one.seen && "entity" in one.subject ? [one.subject.entity] : []));
  const type = once(() => {
    const held = orNull(heldAndVisible(state.given.record, ctx, id));
    if (held?.held !== "bundle") throw new TypeError("question-reading: a question seen is no bundle held");
    return held.type;
  });
  const letter = (axis: "capture" | "connection"): string | null => {
    const kept = letters()?.[axis] ?? "undetermined";
    return kept === "undetermined" ? null : kept;
  };
  return {
    // The place is a row's own number, which would tell how many questions there are, so it is sealed.
    place: {
      get at() {
        return positionAt(state, LIST, place ?? END);
      },
      id,
    },
    get type() {
      return type();
    },
    concerns: () => concerns,
    cites,
    texts: () => [words, ...versions.flatMap((one) => [one.claim, one.description].filter((text) => text !== null))],
    field(name) {
      switch (name) {
        case "state":
          return keysHeld(question.state);
        case "asked_by":
          return keysHeld(question.askedBy);
        case "asked":
          return instantHeld(question.at);
        case "surfaced":
          return keysHeld(yesNo(raisedByMachine(question)));
        case "claim":
          return keysHeld(yesNo(conclusion !== null));
        case "legs":
          return numberHeld(live.legs.length);
        case "capture":
        case "connection": {
          const held = letter(name);
          return held === "unrated" ? null : { holds: "grade", letter: held };
        }
        default:
          return null;
      }
    },
    // A question is asked at an instant and holds on no day.
    during: (on, zone) => validDuring(null, on, zone),
    item: () => ({
      record: id,
      type: type(),
      shown: findParts({
        words,
        state: question.state,
        asked_by: question.askedBy ?? undefined,
        asked: question.at,
        surfaced: yesNo(raisedByMachine(question)),
        claim: yesNo(conclusion !== null),
        legs: live.legs.length,
        capture: letter("capture"),
        connection: letter("connection"),
        stood: letters()?.stood,
      }),
      concerns,
      cites: cites(),
      grounds: { basis: { cites: [...new Set(cites().map((one) => one.document))] }, grade: null },
      valid: null,
    }),
  };
}

const passagesOf = (legs: readonly Pick<HeldLeg, "target">[]): readonly PieceNamed[] =>
  legs.flatMap(({ target }) => (target.kind === "content" ? [target] : []));
/** The passages that legs rest on, as `slice/content` answers this call of each. */
function piecesOf(state: State, ctx: CallContext, named: readonly PieceNamed[]): readonly (Content | null)[] {
  const all: (Content | null)[] = [];
  for (let at = 0; at < named.length; at += CONTENT_PAGE_MAX)
    all.push(...contentNamed(state.given.contents, ctx, named.slice(at, at + CONTENT_PAGE_MAX)));
  return all;
}
const placesOf = (state: State, ctx: CallContext, legs: readonly HeldLeg[]) =>
  piecesOf(state, ctx, passagesOf(legs)).flatMap((one) =>
    one === null ? [] : [{ document: one.document, extent: one.place as unknown as RecordedAt["extent"] }],
  );

/** The questions whose live basis rests on a passage of a document, each with the passage and who cited it. */
function* citedIn(state: State, ctx: CallContext, document: Id<string>): Generator<RecordedAt> {
  for (let after: number | null = null; ; ) {
    const page: ReturnType<typeof legsNaming> = legsNaming(state.given.held, document, after, INQUIRY_PAGE_MAX);
    for (const { question, version, live, leg, through } of page.legs) {
      if (version !== null || !live || through) continue;
      const held = orNull(heldQuestion(state.given.held, ctx, question));
      const one = held?.live.legs.find((each) => each.leg === leg);
      if (held === null || one === undefined || legsSeen(state, ctx, [one])[0] !== true) continue;
      const [piece = null] = piecesOf(state, ctx, passagesOf([one]));
      if (piece === null || piece.document !== document) continue;
      yield {
        record: question satisfies QuestionId,
        type: recordOf(state, ctx, held, null).type as RecordedAt["type"],
        extent: piece.place as unknown as RecordedAt["extent"],
        recordedBy: one.by.by === "member" ? must(parseActor(one.by.member), "who cited a leg") : null,
      };
    }
    if (page.next === null) return;
    after = page.next;
  }
}

/** What the dimension of questions answers a search. */
export const questionsFound = (state: State): FindDeclaration => ({
  ...searchOver(
    INQUIRY_FIND_FIELDS,
    () => {
      const zone = state.given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
      return {
        zone: typeof zone?.value === "string" ? zone.value : null,
        most: LOOK,
        places: /^[0-9a-f]{34,4096}$/,
      };
    },
    (ctx): FindSource =>
      (after) => {
        if (after === null) return questionsAfter(state, ctx, null);
        const place = orNull(placeAfter(state, LIST, after.at));
        return typeof place === "number" ? questionsAfter(state, ctx, place) : [];
      },
  ),
  recordedAt: (ctx, ask) => accept(recordedWithin(citedIn(state, ctx, ask.document), ask, LOOK)),
});
