// What the log of looks asks of this package: the captures held and the names their readings carry, looked at or not; what
// could be read better; and what a capture nobody looked at has left here.
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
import { filesArrived, type HeldDocument, heldDocuments, holdersOf } from "@civicsmith/intake-capture";
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import {
  type CaptureSubject,
  type FrontierSource,
  type KnownHow,
  type KnownSubject,
  LOOKS_PAGE_MAX,
  type RepairReader,
  type SubjectAsked,
} from "@civicsmith/slice-looks";
import type * as C from "../../contract.ts";
import { documentRow, readingsBefore } from "../documents.ts";
import { contentStanding, isNamed, mentionsAfter, newestOf } from "../names.ts";
import { pageOf } from "../pages.ts";
import { isResolved } from "../parts/index.ts";
import type { Order } from "../positions.ts";
import { standing, textInUse } from "../standing.ts";
import { State } from "../state.ts";
import { accept, refuse } from "../values.ts";
import { betterOf } from "./shown.ts";

/** The most documents capture answers for at once. */
const ASKED_AT_ONCE = 200;
/** The documents a call sees that are of these very bytes, the first to enter first. Bytes held only as a file in an
 *  archive or a part of a page are of another document, and one the call may not see is as none. */
function homesOf(state: State, ctx: CallContext, capture: Sha256Hex): readonly HeldDocument[] {
  const { capturing } = state.given;
  const holders = [...new Set(holdersOf(capturing, capture).map(({ document }) => document))];
  const homes: HeldDocument[] = [];
  for (let from = 0; from < holders.length; from += ASKED_AT_ONCE)
    for (const one of heldDocuments(capturing, ctx, holders.slice(from, from + ASKED_AT_ONCE)))
      if (one !== null && one.capture === capture) homes.push(one);
  return homes.sort((a, b) => Date.parse(a.entered) - Date.parse(b.entered) || (a.document < b.document ? -1 : 1));
}

/** Whether an attempt at a document's text has ended here, each of which leaves a reading; or, at the level of meaning,
 *  whether its kind's reader ran or was found not to. */
function leftTrace(state: State, document: string, level: "content" | "meaning"): boolean {
  if (level === "content") return readingsBefore(state, document, Number.MAX_SAFE_INTEGER, 1).length > 0;
  const row = documentRow(state, document);
  return row !== null && contentStanding(state, row)?.content != null;
}
const askedOf = (
  state: State,
  capture: Sha256Hex,
  homes: readonly HeldDocument[],
  level: "content" | "meaning",
): SubjectAsked<CaptureSubject> => ({
  subject: { kind: "capture", capture },
  entered: homes[0]?.entered ?? null,
  trace: homes.some(({ document }) => leftTrace(state, document, level)) ? "held" : "none",
});

export const captureAsked: typeof C.captureAsked = (acquiring, ctx, captures) => {
  if (captures.length > LOOKS_PAGE_MAX) throw new RangeError("acquisition: too many captures at once");
  const state = State.of(acquiring);
  return captures.map((capture) => askedOf(state, capture, homesOf(state, ctx, capture), "content"));
};

// ---- the frontier ----

const refusedBy = <T>(page: Outcome<T, string>): Outcome<T, ForeignCode> =>
  page.ok ? page : refuse(page.code as ForeignCode);

type Files = ReturnType<typeof filesArrived>["files"];
/** Files as capture gives them in its own order, after a place in it; fewer than asked only where the feed ends. */
function arrivedAfter(state: State, from: Order | null, most: number): Files {
  const files: Files[number][] = [];
  let after = from === null ? null : (Number(from[0]) as Files[number]["position"]);
  while (files.length < most) {
    const { files: some } = filesArrived(state.given.capturing, after, most - files.length);
    const last = some.at(-1);
    if (last === undefined) break;
    files.push(...some);
    after = last.position;
  }
  return files;
}
/** The frontier's channel `held`, at the level of content and of meaning: every capture a call sees, whether or not it
 *  is in use or was taken up here. */
export const heldSource = (state: State, level: "content" | "meaning"): FrontierSource => ({
  page: (ctx, after, limit) => {
    const given = new Set<string>();
    return refusedBy(
      pageOf<Files[number], KnownSubject>(
        state,
        ctx,
        { list: ["held", level], after, limit },
        (from, most) => arrivedAfter(state, from, most),
        ({ position, is, document, capture }) => {
          const order = [position];
          if (is !== "document" || given.has(capture)) return { order, item: null };
          const homes = homesOf(state, ctx, capture);
          // Bytes held in several documents are one subject, given where the first of them stands.
          if (homes[0]?.document !== document) return { order, item: null };
          given.add(capture);
          const item = { ...askedOf(state, capture, homes, level), foundIn: document, throughHunch: false };
          return { order, item };
        },
      ),
    );
  },
  known: (ctx, subjects) =>
    accept(
      subjects.map((subject): KnownHow | null => {
        if (subject.kind !== "capture") return null;
        const [home] = homesOf(state, ctx, subject.capture);
        return home === undefined ? null : { foundIn: home.document, throughHunch: false };
      }),
    ),
});

/** The frontier's channel `mention`: the names that the readings of documents in use carry, each once a document, by the
 *  words it is looked up by. */
export const mentionSource = (state: State): FrontierSource => ({
  page: (ctx, after, limit) => {
    const isSeen = seenOnce((document) => textInUse(state, ctx, document).ok);
    return refusedBy(
      pageOf(
        state,
        ctx,
        { list: ["mention"], after, limit, says: ({ subject }) => ("reference" in subject ? subject.reference : "") },
        (from, most) => mentionsAfter(state, Number(from?.[0] ?? 0), most),
        ({ n, document, words, references }): { order: Order; item: KnownSubject | null } => {
          if (words === null || !isSeen(document)) return { order: [n], item: null };
          const item: KnownSubject = {
            subject: { kind: "reference", reference: words, document },
            entered: newestOf(state, document),
            // One that matched nothing leaves nothing that travels, so that its lack says nothing.
            trace: isResolved(state, document, references) ? "held" : "positive_only",
            foundIn: document,
            throughHunch: false,
          };
          return { order: [n], item };
        },
      ),
    );
  },
  known: (ctx, subjects) =>
    accept(
      subjects.map((subject): KnownHow | null => {
        if (subject.kind !== "reference") return null;
        const held = textInUse(state, ctx, subject.document);
        if (!held.ok || !isNamed(state, held.value, subject.reference)) return null;
        return { foundIn: held.value.document, throughHunch: false };
      }),
    ),
});
/** A judgment of documents asked once each, for the length of one synchronous answer. */
function seenOnce(judge: (document: Id<string>) => boolean): (document: Id<string>) => boolean {
  const judged = new Map<string, boolean>();
  return (document) => {
    const was = judged.get(document);
    if (was !== undefined) return was;
    const is = judge(document);
    judged.set(document, is);
    return is;
  };
}

const REPAIRS: readonly C.TextRepair[] = [
  "pages_now_readable",
  "pictures_now_readable",
  "readers_newer",
  "calibration_worse",
];
/** What could be read better of each capture, of the documents of it that the call sees: the log takes one reason, so
 *  the first in the order of `TextRepair`. */
// canon:wcnrqy — The frontier is the list of the next repairs
export const repairReader =
  (state: State): RepairReader =>
  (ctx, subjects) =>
    subjects.map((subject) => {
      if (subject.kind !== "capture") return null;
      const homes = homesOf(state, ctx, subject.capture);
      const better = new Set(homes.flatMap(({ document }) => betterOf(state, standing(state, ctx, document))));
      return (REPAIRS.find((one) => better.has(one)) ?? null) as ForeignCode | null;
    });
