// The document that holds a letter as it was sent: which documents are such, what passages of other documents stand in
// one, and that a passage goes from it too once its own document is expunged. It is the one place that calls
// `intake/withholding`, whose act waits, so what is still to go is kept (`leaving`) and tried until it has gone.
//
// How a passage stands in the document of a letter sent:
//   stands        its document is expunged                      -> leaving (`leave`)
//   stands        the sending is recorded after that            -> leaving, in the same commit
//   leaving       the act went through                          -> taken, for good, and named again with each later one
//   leaving       a hold stops it, or no file can be reached    -> leaving, a day later
//   leaving       the text of the letter is still to be read    -> leaving, a day later, once
//   leaving       the document is held no more, or the sending
//                 was taken back, so that nothing was sent      -> dropped; a sending recorded anew begins it again
import { INFORMATION_ID, type InformationId } from "@civicsmith/intake-capture";
import { passageText } from "@civicsmith/intake-text";
import { asItCame, type PassageGoing, removePassage } from "@civicsmith/intake-withholding";
import { type Id, instantAt, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeExpunging } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { entryOf } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { type Bared, type Blank, bared, bareWords, cutOut, located, type Place, passageMark } from "./cutting.ts";
import { derive } from "./derive.ts";
import {
  documentsIn,
  fillsKept,
  type PassageHeld,
  passagesHeld,
  passageWords,
  said,
  secretOf,
  sentBy,
  type VersionHeld,
  versionsHeld,
} from "./held.ts";
import type { Eyes } from "./sight.ts";
import { add, keep, runIn, State } from "./state.ts";
import { EMPTIED, LEAVING, PASSAGE, SENDING, TAKEN } from "./tables.ts";
import { accept, jsonOf, must, partsFilled } from "./values.ts";
import { keepPassages, type PassageKept } from "./write.ts";

// ---- which documents ----

/** What was taken out of a document, by the documents whose words went, in the order they did. */
const takenFrom = (state: State, document: Id<string>) =>
  state
    .rows(sql`SELECT source, elsewhere FROM ${TAKEN} WHERE document = ${document} ORDER BY write_order`)
    .map((row) => ({ source: row.source as unknown as Id<string>, elsewhere: jsonOf<InformationId[]>(row.elsewhere) }));
/** A document is a letter sent while the entry of a sending recorded here stands by it, and for good once a passage was
 *  taken out of it, since it holds no longer what came. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
export const sentLetters: typeof C.sentLetters = (handle) => (document) => {
  const state = State.of(handle);
  return takenFrom(state, document).length > 0 || sendingsStanding(state, document).length > 0;
};
const sendingsStanding = (state: State, document: Id<string>) =>
  sentBy(state, document).filter(({ entry }) => {
    const held = entryOf(state.given.actions, state.given.whole(), entry);
    return held.ok && held.value.stands;
  });
/** The versions that a document holds as they were sent, each once: by the sendings that stand, or, where none does any
 *  more, by those that were recorded. */
function lettersIn(state: State, document: Id<string>): readonly VersionHeld[] {
  const standing = sendingsStanding(state, document);
  const sent = standing.length > 0 ? standing : sentBy(state, document);
  return [...new Map(sent.map(({ version }) => [version.act, version] as const)).values()];
}
/** The other documents that might hold a passage still that went from a letter sent, those a call sees alone: that
 *  there is another is told of none of the rest, which is nothing the letter draws on. */
export const passageElsewhere = (eyes: Eyes, text: string): readonly InformationId[] => [
  ...new Set(
    eyes.state
      .rows(
        sql`SELECT DISTINCT k.elsewhere FROM ${TAKEN} k JOIN ${SENDING} s ON s.document = k.document WHERE s.outgoing = ${text}`,
      )
      .flatMap((row) => jsonOf<InformationId[]>(row.elsewhere))
      .filter((one) => heldAndVisible(eyes.state.given.record, eyes.ctx, one).ok && !eyes.tells(one)),
  ),
];

// ---- the text of one ----

const WHOLE = { kind: "document", ref: "document" } as const;
/** The words of a document as they are its own, and the days its notes give; without the head that a copy has in the
 *  place of the file that was sent, which ends with that file's digest. `null` where they can't be told, and `waiting`
 *  where they are still to be read. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function textOfDocument(
  state: State,
  document: Id<string>,
): { readonly text: Bared; readonly days: readonly string[] } | "waiting" | null {
  const { texts, whole, withholding } = state.given;
  const read = passageText(texts, whole(), document, WHOLE);
  if (!read.ok) return read.code === "text_waiting" || read.code === "document_not_in_use" ? "waiting" : null;
  const words = read.value.parts.flatMap((one) => (one.machineRead ? [] : [one.text])).join("\n\n");
  const came = asItCame(withholding, whole(), document);
  if (!came.ok) return null;
  if (came.value === null) return { text: bared(words), days: [] };
  const [head, ...body] = words.split(came.value.came);
  if (head === undefined || body.length === 0) return null;
  return { text: bared(body.join(came.value.came).trimStart()), days: came.value.removedOn };
}

/** The words of a version in their order, with a place for each blank that holds passages or whose value is gone; the
 *  places alone once the words are expunged. */
function partsOf(state: State, version: VersionHeld): readonly (string | { readonly blank: string })[] {
  const passages = passagesHeld(state, version);
  const words = said(state, version.act, "words")?.words ?? null;
  if (words === null) return [...passages.keys()].map((blank) => ({ blank }));
  const fills = fillsKept(state, version).map(
    ({ blank, value }) => [blank, passages.has(blank) ? null : value] as const,
  );
  return partsFilled(words, new Map(fills));
}
/** By which document a passage is gone from a letter, or goes now: `null` for one that stays. */
type Went = (passage: PassageHeld) => { readonly is: "goes" | "gone"; readonly of: Id<string> } | null;
function wentFrom(state: State, document: Id<string>, going: readonly Id<string>[]): Went {
  const gone = takenFrom(state, document);
  return ({ of }) => {
    const before = gone.find(({ source }) => of.includes(source))?.source;
    if (before !== undefined) return { is: "gone", of: before };
    const now = going.find((source) => of.includes(source));
    return now === undefined ? null : { is: "goes", of: now };
  };
}
/** The blanks of a version that hold passages, by which each is found in a text of it. */
function blanksOf(state: State, version: VersionHeld, went: Went) {
  const passages = passagesHeld(state, version);
  const parts = partsOf(state, version);
  const beside = (at: number): string => {
    const part = parts[at];
    return typeof part === "string" ? part : "";
  };
  const placed = (held: PassageHeld): Place & { readonly held: PassageHeld } => {
    const secret = secretOf(state, held);
    const isMine = (bare: string) => secret !== null && passageMark(bare, secret) === held.digest;
    return { ...(went(held) ?? { is: "stays" }), length: held.length, isMine, held };
  };
  return parts.flatMap((part, at) => {
    const mine = typeof part === "string" ? undefined : passages.get(part.blank);
    return mine === undefined
      ? []
      : [{ before: beside(at - 1), places: mine.map(placed), after: beside(at + 1) } satisfies Blank];
  });
}

/** Whose the words of a passage of a document are. Of a letter of the team's own that holds passages, those are of the
 *  documents that the letter had them from, and only the rest is the letter's: where it can't be told which is which,
 *  or where a passage was that is gone, that is said. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function whoseWords(
  state: State,
  document: Id<string>,
  words: string,
): readonly PassageKept[] | "undetermined" | "expunged" {
  const mine = bareWords(words);
  const went = wentFrom(state, document, []);
  const blanks = lettersIn(state, document).flatMap((version) => blanksOf(state, version, went));
  const own = [{ of: [document], bare: mine }];
  if (blanks.length === 0) return own;
  const read = textOfDocument(state, document);
  if (read === null || read === "waiting" || mine === "") return "undetermined";
  const found = located(read.text, blanks, read.days);
  // One recorded as sent and taken back may have been recorded by the wrong document.
  if (found === null) return sendingsStanding(state, document).length > 0 ? "undetermined" : own;
  const partedAt = (from: number) => {
    const to = from + mine.length;
    const parts: { readonly of: readonly Id<string>[] | null; readonly bare: string }[] = [];
    let at = from;
    for (const one of found.filter((other) => other.from < to && other.to > from)) {
      const [start, end] = [Math.max(from, one.from), Math.min(to, one.to)];
      const { held } = one.place as Place & { readonly held: PassageHeld };
      if (start > at) parts.push({ of: [document], bare: read.text.bare.slice(at, start) });
      parts.push({ of: one.place.is === "stays" ? held.of : null, bare: read.text.bare.slice(start, end) });
      at = end;
    }
    return at < to ? [...parts, { of: [document], bare: read.text.bare.slice(at, to) }] : parts;
  };
  const ways = new Map<string, ReturnType<typeof partedAt>>();
  for (let at = read.text.bare.indexOf(mine); at !== -1; at = read.text.bare.indexOf(mine, at + 1)) {
    const way = partedAt(at);
    ways.set(JSON.stringify(way), way);
  }
  const [way] = ways.values();
  if (way === undefined || ways.size > 1) return "undetermined";
  const known = way.flatMap(({ of, bare }) => (of === null ? [] : [{ of, bare }]));
  return known.length === way.length ? known : "expunged";
}

// ---- what is still to go ----

const DAY = 86_400_000;
const inADay = (state: State) => instantAt(state.given.clock.now() + DAY, "millisecond");
/** Notes what is to go from the documents of letters sent: of one text, of the passages of one document, or of all. Only
 *  an expunging takes a passage there. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function leave(
  state: State,
  tx: Transaction,
  { text = null, source = null }: { readonly text?: string | null; readonly source?: Id<string> | null },
): void {
  for (const [document, of] of leavable(state, { text, source }))
    runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${LEAVING} (document, source, again_at, waited) VALUES (${document}, ${of}, ${state.instant()}, 0)`,
    );
}
/** The documents of letters sent out of which passages of an expunged document weren't taken yet, with that document. */
export const leavable = (
  state: State,
  { text = null, source = null }: { readonly text?: string | null; readonly source?: Id<string> | null },
): readonly (readonly [document: Id<string>, source: Id<string>])[] =>
  state
    .rows(
      sql`SELECT DISTINCT s.document, p.source FROM ${PASSAGE} p JOIN ${SENDING} s ON s.outgoing = p.outgoing AND s.version = p.version WHERE (${text} IS NULL OR p.outgoing = ${text}) AND (${source} IS NULL OR p.source = ${source}) AND NOT EXISTS (SELECT 1 FROM ${TAKEN} k WHERE k.document = s.document AND k.source = p.source)`,
    )
    .map((row) => [String(row.document) as Id<string>, String(row.source) as Id<string>] as const)
    .filter(([, of]) => wholeExpunging(state.given.record, of) !== null);

/** What follows a sending's being recorded: a text that was filled from its document has the words that this letter had
 *  from others by those from now on; and what of the letter's own passages went before goes from the document too. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function followSending(state: State, tx: Transaction, text: string, document: Id<string>): void {
  const filled = state.rows(sql`SELECT DISTINCT outgoing, version, blank FROM ${PASSAGE} WHERE source = ${document}`);
  for (const row of filled) {
    const [of, blank] = [String(row.outgoing), String(row.blank)];
    const version = versionsHeld(state, of).find((one) => one.version === Number(row.version));
    const fill = version && fillsKept(state, version).find((one) => one.blank === blank);
    // What isn't held here any more goes by what it was kept with.
    if (version === undefined || fill === undefined || fill.value === null) continue;
    const words = passageWords(state, version, fill);
    const anew = fill.passages.flatMap((one, at): readonly PassageKept[] => {
      const mine = words[at] ?? "";
      const bare = bareWords(mine);
      const whose = one.of.includes(document) ? whoseWords(state, document, mine) : [];
      if (typeof whose === "string" || whose.length === 0) return [{ of: one.of, bare }];
      // What a member changed goes whole, with whatever it was changed from.
      const others = one.of.filter((other) => other !== document);
      return others.length === 0 ? whose : [{ of: [...others, ...whose.flatMap((part) => part.of)], bare }];
    });
    keepPassages(state, tx, { text: of, version: version.version, blank }, anew);
    derive(state, tx, of);
    leave(state, tx, { text: of });
  }
  leave(state, tx, { text });
}

const FOLLOWED = "emptied_followed";
/** Once in a database: the letters that were emptied before their passages were kept, of which only the document is
 *  known; and, in a copy put back, all that was still to go. */
function followEmptied(state: State): void {
  if (state.kept(FOLLOWED) !== null) return;
  state.transact(null, (tx) => {
    for (const { outgoing } of state.rows(sql`SELECT DISTINCT outgoing FROM ${EMPTIED}`))
      for (const version of versionsHeld(state, String(outgoing)))
        for (const one of fillsKept(state, version)) {
          const of = documentsIn(one);
          if (one.passages.length > 0 || of.length === 0) continue;
          keepPassages(state, tx, { text: version.text, version: version.version, blank: one.blank }, [
            { of, bare: "" },
          ]);
        }
    leave(state, tx, {});
    keep(tx, FOLLOWED, 1);
    return accept(true);
  });
}

// ---- taking a passage out ----

/** The words of a letter sent, whole, with the document in the place of each passage that goes or is gone: its document's
 *  own text; or, where that isn't read or doesn't hold the words approved, the letter's own words, as left. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function wordsWithout(
  state: State,
  document: Id<string>,
  read: ReturnType<typeof textOfDocument>,
  going: readonly Id<string>[],
): PassageGoing["words"] {
  const went = wentFrom(state, document, going);
  const versions = lettersIn(state, document);
  if (read !== null && read !== "waiting") {
    const blanks = versions
      .flatMap((version) => blanksOf(state, version, went))
      .filter(({ places }) => places.some((one) => one.is !== "stays"));
    const found = located(read.text, blanks, read.days);
    if (found !== null) return cutOut(read.text, found);
  }
  const left = versions.flatMap((version, one) => [...(one === 0 ? [] : ["\n\n"]), ...wordsLeft(state, version, went)]);
  // What went by a letter whose sending was taken back since is named all the same.
  const named = new Set(left.flatMap((part) => (typeof part === "string" ? [] : [part.of])));
  const others = takenFrom(state, document).filter(({ source }) => !named.has(source));
  return [...left, ...others.map(({ source }) => ({ of: source }))];
}
function wordsLeft(state: State, version: VersionHeld, went: Went): PassageGoing["words"] {
  const fills = new Map<string, ReturnType<typeof fillsKept>[number]>(
    fillsKept(state, version).map((one) => [one.blank, one] as const),
  );
  return partsOf(state, version).flatMap((part) => {
    if (typeof part === "string") return [part];
    const fill = fills.get(part.blank);
    if (fill === undefined) return [];
    const words = passageWords(state, version, fill);
    const passages = fill.passages.flatMap((one, at): PassageGoing["words"] => {
      const gone = went(one);
      const mine = words[at] ?? null;
      return gone !== null ? [{ of: gone.of }] : mine === null ? [] : [mine];
    });
    return passages.flatMap((one, at) => (at === 0 ? [one] : [" ", one]));
  });
}

const put = (state: State, document: Id<string>, sources: readonly Id<string>[], waited: boolean): void => {
  state.transact(null, (tx) => {
    for (const source of sources)
      runIn(
        tx,
        sql`UPDATE ${LEAVING} SET again_at = ${inADay(state)}, waited = MAX(waited, ${waited ? 1 : 0}) WHERE document = ${document} AND source = ${source}`,
      );
    return accept(true);
  });
};
/** Ends the waiting for what went, and keeps that it did for each that is named. */
const end = (
  state: State,
  document: Id<string>,
  sources: readonly Id<string>[],
  taken: { readonly named: ReadonlySet<Id<string>>; readonly elsewhere: readonly InformationId[] } | null,
): void => {
  state.transact(null, (tx) => {
    const text = sentBy(state, document)[0]?.version.text;
    for (const source of sources) {
      runIn(tx, sql`DELETE FROM ${LEAVING} WHERE document = ${document} AND source = ${source}`);
      if (text !== undefined && taken?.named.has(source) === true)
        add(tx, TAKEN, { document, source, outgoing: text, elsewhere: JSON.stringify(taken.elsewhere) });
    }
    return accept(true);
  });
};
type Leaving = { readonly source: Id<string>; readonly waited: boolean };
/** Takes the passages of some documents out of a letter's own, all at once, and answers whether a hold stopped them. */
async function takeOut(
  state: State,
  ctx: CallContext,
  document: InformationId,
  leaving: readonly Leaving[],
): Promise<boolean> {
  const sources = leaving.map((one) => one.source);
  const read = textOfDocument(state, document);
  if (read === "waiting" && leaving.some((one) => !one.waited)) {
    put(state, document, sources, true);
    return false;
  }
  const went = wentFrom(state, document, sources);
  const passages = lettersIn(state, document).flatMap((version) => [...passagesHeld(state, version).values()].flat());
  // One whose words all went with another's, as in a value a member changed, has nothing there any more.
  const named = new Set(
    passages.flatMap((one) => went(one) ?? []).flatMap(({ is, of }) => (is === "goes" ? [of] : [])),
  );
  if (named.size === 0) {
    end(state, document, sources, null);
    return false;
  }
  const { withholding } = state.given;
  const done = await removePassage(withholding, ctx, { document, words: wordsWithout(state, document, read, sources) });
  if (done.ok) {
    end(state, document, sources, { named, elsewhere: done.value.elsewhere });
    return false;
  }
  if (done.code === "document_unknown" || done.code === "not_a_sent_letter") end(state, document, sources, null);
  else put(state, document, sources, false);
  return done.code === "hold_in_place" || done.code === "hold_unknown";
}

/** After what empties the letters here. */
const PHASE = 21;
/** The consumer `filings-sent`: takes the passages of documents expunged out of the document that holds each letter as it
 *  was sent, and asks again a day later where a hold stops that or no file can be reached; of several documents' at
 *  once where it can, since the letter is then made anew once. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function filingsSent(state: State, besides: (ctx: CallContext) => Promise<void>): ConsumerSpec {
  const due = () => state.rows(sql`SELECT * FROM ${LEAVING} ORDER BY again_at, document, source`);
  return {
    name: "filings-sent",
    phase: must(parsePhase(PHASE), "the phase of what follows a letter's being emptied"),
    wake: () => (due()[0]?.again_at ?? null) as ReturnType<ConsumerSpec["wake"]>,
    due: () => "every_firing",
    run: async (ctx) => {
      state.moved();
      followEmptied(state);
      const now = state.instant();
      const letters = new Map<InformationId, Leaving[]>();
      for (const row of due()) {
        if (String(row.again_at) > now) continue;
        const document = must(parseId(INFORMATION_ID, row.document), "the document of a letter");
        const leaving = { source: String(row.source) as Id<string>, waited: row.waited === 1 };
        letters.set(document, [...(letters.get(document) ?? []), leaving]);
      }
      for (const [document, leaving] of letters) {
        const isStopped = await takeOut(state, ctx, document, leaving);
        if (isStopped && leaving.length > 1) for (const one of leaving) await takeOut(state, ctx, document, [one]);
      }
      await besides(ctx);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}
