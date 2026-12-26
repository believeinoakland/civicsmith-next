// A passage of an expunged document taken out of another document, which stays under its own id: its file gives way to a
// text of its words with a note where each passage stood.
import { armCapture, cameAs, type InformationId, replaceFile } from "@civicsmith/intake-capture";
import { keptFiles, namingOf } from "@civicsmith/intake-captured-files";
import { forgetGathered } from "@civicsmith/intake-gathering";
import { forgetReviewed } from "@civicsmith/intake-review";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { wholeExpunging } from "@civicsmith/kernel-record";
import { askHold, type HoldAnswer, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { copiesOf, filesOf } from "./made-from.ts";
import { evidenceOf, notMismatched, seenOf } from "./redacting.ts";
import { holderGone } from "./remains.ts";
import { forgetAbove, forgetRedacting, holdRefused, keepRemoval } from "./removing.ts";
import { factsOf, isSeen, runIn, State } from "./state.ts";
import { PASSAGE } from "./tables.ts";
import { accept, refuse } from "./values.ts";

declare const TextEncoder: new () => { encode(text: string): Uint8Array };

/** What a copy says of itself. */
function wordsOf(state: State): C.PassageWords {
  if (state.passageWords === null) throw new TypeError("withholding: a copy without a passage has no words yet");
  return state.passageWords;
}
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
function copyText(
  state: State,
  { document, words }: C.PassageGoing,
  came: Sha256Hex,
  days: ReadonlyMap<string, string>,
): Uint8Array {
  const { head, gone } = wordsOf(state);
  const body = words.map((part) => (typeof part === "string" ? part : gone({ on: days.get(part.of) ?? "" }))).join("");
  return new TextEncoder().encode(`${head({ document, came })}\n\n${body}`);
}
async function* once(bytes: Uint8Array): AsyncIterable<Uint8Array> {
  yield bytes;
}

/** Everything that tells what the document's file held goes from every package, but how it came and who did what with
 *  it. A page and an archive are of parts that hold their words too, and what is worked out of a page shows them. */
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
  forgetAbove(state, tx, document, act, hold);
  const format = keptFiles(fileHold).known(capture)?.format ?? null;
  if (format === "html" || format === "zip") {
    forgetGathered(gathering, tx, document, act.ground, act.by, hold);
    forgetReviewed(reviewing, tx, document, act.ground, act.by, hold);
  }
  forgetRedacting(state, tx, document, act, hold);
  holderGone(tx, document);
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
  const going: (Act & { readonly source: Id<string> })[] = [];
  for (const source of named) {
    if (gone.has(source)) continue;
    const act = wholeExpunging(state.given.record, source);
    if (act === null) return refuse("not_expunged");
    going.push({ source, ground: act.ground, by: act.by });
  }
  return accept({ capture: seen.capture, gone, going });
}
const heldBack = (going: readonly Act[], hold: HoldAnswer) =>
  going.map(({ ground }) => holdRefused(ground, hold)).find((code) => code !== null) ?? null;

/** What else may hold the passage still: a document of the same bytes or one that holds them, and what was cut or made
 *  from the document. */
function elsewhereOf(state: State, document: InformationId, capture: Sha256Hex): readonly InformationId[] {
  const same = namingOf(state.given.fileHold, capture).map((one) => one.document);
  const all = [...new Set([...same, ...filesOf(state, document), ...copiesOf(state, document)])];
  const held = factsOf(state, all);
  return all.filter((one, at) => one !== document && held[at] !== null) as InformationId[];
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
    if (going.length === 0) return accept({ removed: "before", came, elsewhere: elsewhereOf(state, document, came) });
    // Asked before a copy is kept, since one that a hold stops is asked for again every day.
    const stopped = await askHold(store, over, (hold) => heldBack(going, hold));
    if (stopped !== null) return refuse(stopped);
    const at = state.instant();
    const days = new Map([...gone, ...going.map(({ source }) => [source, at] as const)]);
    const text = copyText(state, given, came, new Map([...days].map(([source, when]) => [source, dayOf(when)])));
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
        const elsewhere = elsewhereOf(state, document, capture);
        // Read by the file that goes, whose receipt says it.
        const evidence = evidenceOf(state, ctx, document, capture);
        forgetFile(state, tx, document, capture, act, hold);
        replaceFile(captureHold, tx, ctx, document, {
          ...{ follows: act.source, file: kept.value, evidence, answer: hold },
          removed: { class: "other", reason: wordsOf(state).removed },
        });
        for (const { source, ground, by } of going) {
          runIn(
            tx,
            sql`INSERT INTO ${PASSAGE} (document, source, at, ground, by_actor) VALUES (${document}, ${source}, ${at}, ${JSON.stringify(ground)}, ${by})`,
          );
          if (hold.stands !== false) keepRemoval(tx, document, { ground, by }, hold, at, true);
        }
        return accept({ removed: "now" as const, came, elsewhere });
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
