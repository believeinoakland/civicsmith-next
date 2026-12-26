// A passage of an expunged document taken out of another document, which stays under its own id: its file gives way to a
// text of its words with a note where each passage stood.
import { armCapture, cameAs, capturesOf, type InformationId, replaceFile } from "@civicsmith/intake-capture";
import { keptFiles } from "@civicsmith/intake-captured-files";
import { filesInArchive, forgetGathered } from "@civicsmith/intake-gathering";
import { forgetReviewed } from "@civicsmith/intake-review";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { wholeExpunging } from "@civicsmith/kernel-record";
import { askHold, type HoldAnswer, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { filesOf, mayHold } from "./made-from.ts";
import { evidenceOf, notMismatched, seenOf } from "./redacting.ts";
import { fileLetGo } from "./remains.ts";
import { forgetAbove, forgetWaiting, holdRefused, keepRemoval } from "./removing.ts";
import { isSeen, runIn, State } from "./state.ts";
import { PASSAGE } from "./tables.ts";
import { accept, refuse } from "./values.ts";

declare const TextEncoder: new () => { encode(text: string): Uint8Array };

// What a copy says of itself. These sentences are the text of a file that is kept under its digest and never changes, as
// the fixed words of a published case are, and are bound to no code; so they stand here, in English, and not with the
// words of the screens. None says which document the passage was of or what it said.
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const headOf = (document: string, came: Sha256Hex): string =>
  `This is Civicsmith's own copy of document ${document}. A passage was removed from it for good, so this is not the file as it was sent or received: that file is no longer held, and these are its words without the passage. The fingerprint (SHA-256) of the file as it was: ${came}`;
const goneOn = (day: string): string => `[A passage was removed here on ${day}.]`;
/** Why, as the copy's receipt states it. */
const REMOVED_WHY = "A passage was removed for good";

const dayOf = (at: Instant): string => at.slice(0, 10);
/** When each passage was taken out of a document, by the document it was of. */
const goneFrom = (state: State, document: string): ReadonlyMap<string, Instant> =>
  new Map(
    state
      .rows(sql`SELECT source, at FROM ${PASSAGE} WHERE document = ${document} ORDER BY at, source`)
      .map((row) => [String(row.source), String(row.at) as Instant]),
  );

/** The copy: what it is and the digest of the file that came, then the words, with a note and the day where each passage
 *  stood. It names the document that it is of, so that no two documents ever give way to the same bytes. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function copyText({ document, words }: C.PassageGoing, came: Sha256Hex, days: ReadonlyMap<string, string>): Uint8Array {
  const body = words.map((part) => (typeof part === "string" ? part : goneOn(days.get(part.of) ?? ""))).join("");
  return new TextEncoder().encode(`${headOf(document, came)}\n\n${body}`);
}
async function* once(bytes: Uint8Array): AsyncIterable<Uint8Array> {
  yield bytes;
}

/** Everything that tells what the document's file held goes from every package. A page and an archive are of parts that
 *  hold their words too, and what is worked out of a page shows them. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function forgetFile(
  state: State,
  tx: Transaction,
  document: InformationId,
  capture: Sha256Hex,
  act: Act,
  hold: HoldAnswer,
): void {
  const { fileHold, gathering, reviewing } = state.given;
  forgetAbove(state, tx, document, act, hold, "file");
  // An archive is known by its files, since most kinds of one have no format of their own.
  const isArchive = filesInArchive(gathering, document, null, 1).ok;
  if (isArchive || keptFiles(fileHold).known(capture)?.format === "html") {
    forgetGathered(gathering, tx, document, act.ground, act.by, hold);
    forgetReviewed(reviewing, tx, document, act.ground, act.by, hold);
  }
  forgetWaiting(state, tx, document, act, hold);
  fileLetGo(state, tx, document);
}
type Act = Pick<NonNullable<ReturnType<typeof wholeExpunging>>, "ground" | "by">;

/** What a call asks, as things stand: the document as it is seen, and of each passage that is not gone yet the act that
 *  expunged the document it was of. */
function judge(state: State, ctx: CallContext, { document, words }: C.PassageGoing) {
  const seen = seenOf(state, ctx, document);
  if (seen === null) return refuse("document_unknown");
  if (seen.capture === null) throw new TypeError("withholding: a document that a passage stood in holds no file");
  const gone = goneFrom(state, document);
  const named = new Set(words.flatMap((part) => (typeof part === "string" ? [] : [part.of])));
  if (named.size === 0) throw new TypeError("withholding: no passage is named that goes");
  if ([...gone.keys()].some((source) => !named.has(source as Id<string>)))
    throw new TypeError("withholding: the words given leave out a passage that is gone already");
  const going: (Act & { readonly source: Id<string>; readonly since: Instant })[] = [];
  for (const source of named) {
    if (gone.has(source)) continue;
    const act = wholeExpunging(state.given.record, source);
    if (act === null) return refuse("not_expunged");
    going.push({ source, ground: act.ground, by: act.by, since: act.at });
  }
  // A row that goes has one tombstone, and the act that came first is the one that it states.
  going.sort((one, other) => (one.since < other.since ? -1 : one.since > other.since ? 1 : 0));
  return accept({ capture: seen.capture, gone, going });
}
const heldBack = (going: readonly Act[], hold: HoldAnswer) =>
  going.map(({ ground }) => holdRefused(ground, hold)).find((code) => code !== null) ?? null;

/** What else may hold a passage that went from a document, by every file it held but a copy that stands there now. */
function elsewhereOf(state: State, document: InformationId): readonly InformationId[] {
  const files = capturesOf(state.given.captureHold, document).slice(0, -1);
  const within = state
    .rows(sql`SELECT within FROM ${PASSAGE} WHERE document = ${document}`)
    .flatMap((row): readonly Id<string>[] => JSON.parse(String(row.within)));
  return mayHold(state, document, files, within);
}

// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const removePassage: typeof C.removePassage = async (withholding, ctx, given) => {
  const state = State.of(withholding);
  const { captureHold, fileHold, store, capturing } = state.given;
  const { document } = given;
  if (ctx.away || (ctx.class !== "scheduler" && ctx.class !== "interface"))
    throw new TypeError("withholding: a passage goes in a call of the scheduler's or a member's own");
  const over = { form: "bundle", bundle: document } as const;
  for (;;) {
    const first = judge(state, ctx, given);
    if (!first.ok) return first;
    const { capture, gone, going } = first.value;
    const came = cameAs(captureHold, document)?.capture ?? capture;
    if (going.length === 0) return accept({ removed: "before", came, elsewhere: elsewhereOf(state, document) });
    // Asked before a copy is kept, since one that a hold stops is asked for again every day.
    const stopped = await askHold(store, over, (hold) => heldBack(going, hold));
    if (stopped !== null) return refuse(stopped);
    const at = state.instant();
    const days = new Map([...gone, ...going.map(({ source }) => [source, at] as const)]);
    const text = copyText(given, came, new Map([...days].map(([source, when]) => [source, dayOf(when)])));
    const kept = await keptFiles(fileHold).keep(once(text), null);
    if (!kept.ok) return refuse(notMismatched(kept.code));

    const done = await askHold(store, over, (hold) =>
      state.transact(ctx, (tx) => {
        const now = judge(state, ctx, given);
        if (!now.ok) return now;
        const isSame = now.value.capture === capture && now.value.going.length === going.length;
        if (!isSame) return refuse("moved");
        const held = heldBack(going, hold);
        if (held !== null) return refuse(held);
        const [act] = going as [(typeof going)[number]];
        const within = JSON.stringify(filesOf(state, document));
        // Read by the file that goes, whose receipt says it.
        const evidence = evidenceOf(state, ctx, document, capture);
        forgetFile(state, tx, document, capture, act, hold);
        replaceFile(captureHold, tx, ctx, document, {
          ...{ follows: act.source, file: kept.value, evidence, answer: hold },
          removed: { class: "other", reason: REMOVED_WHY },
        });
        for (const { source, ground, by } of going) {
          runIn(
            tx,
            sql`INSERT INTO ${PASSAGE} (document, source, at, ground, by_actor, within) VALUES (${document}, ${source}, ${at}, ${JSON.stringify(ground)}, ${by}, ${within})`,
          );
          if (hold.stands !== false) keepRemoval(tx, document, { ground, by }, hold, at, true);
        }
        return accept({ removed: "now" as const, came, elsewhere: elsewhereOf(state, document) });
      }),
    );
    if (!done.ok && done.code === "moved") continue;
    if (done.ok) await armCapture(capturing);
    return done as Exclude<typeof done, { readonly code: "moved" }>;
  }
};

// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const asItCame: typeof C.asItCame = (withholding, ctx, document) => {
  const state = State.of(withholding);
  if (!isSeen(state, ctx, document)) return refuse("document_unknown");
  const came = cameAs(state.given.captureHold, document);
  if (came === null) return accept(null);
  const days = [...goneFrom(state, document).values()].map(dayOf);
  return accept({ came: came.capture, bytes: came.bytes, removedOn: [...new Set(days)].sort() });
};
