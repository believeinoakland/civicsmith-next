// A passage of an expunged document taken out of another document, which stays under its own id: its file gives way to a
// text of its words with a note where each passage stood.
import { armCapture, cameAs, capturesOf, coverCame, type InformationId, replaceFile } from "@civicsmith/intake-capture";
import { type FilesUnavailable, keptFiles, namingOf } from "@civicsmith/intake-captured-files";
import { forgetGathered } from "@civicsmith/intake-gathering";
import { forgetReviewed } from "@civicsmith/intake-review";
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { tellFileGone } from "@civicsmith/kernel-provenance";
import { wholeExpunging, wholeRestriction } from "@civicsmith/kernel-record";
import {
  askHoldOf,
  type HoldAnswer,
  type HoldAsking,
  removedWhileHeld,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { sawRemoved } from "./items.ts";
import { filesOf, mayHold } from "./made-from.ts";
import { evidenceOf, notMismatched, seenOf } from "./redacting.ts";
import { copiesNoted, holderGone, keepBeside, noteCame, noteCopy, untoldOf } from "./remains.ts";
import { forgetAbove, forgetWaiting, holdRefused, keepRemoval } from "./removing.ts";
import { factsOf, isSeen, runIn, State } from "./state.ts";
import { PASSAGE, REMOVED } from "./tables.ts";
import { accept, refuse } from "./values.ts";

declare const TextEncoder: new () => { encode(text: string): Uint8Array };
declare const TextDecoder: new () => {
  decode(bytes: Uint8Array, options?: { readonly stream: boolean }): string;
};

// What a copy says of itself. These sentences are the text of a file that is kept under its digest and never changes, as
// the fixed words of a published case are, and are bound to no code; so they stand here, in English, and not with the
// words of the screens. None says which document the passage was of or what it said.
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const headOf = (document: string, came: Sha256Hex | null): string =>
  came === null
    ? `This is Civicsmith's own copy of document ${document}. A passage was removed from it for good, so this is not the file as it came: that file is no longer held, and these are its words without the passage. Where it says the same in other words, or a few of the same words once more, that may still stand here.`
    : `This is Civicsmith's own copy of document ${document}. A passage was removed from it for good, so this is not the file as it was sent or received: that file is no longer held, and these are its words without the passage. Where it says the same in other words, or a few of the same words once more, that may still stand here. The fingerprint (SHA-256) of the file as it was: ${came}`;
const goneOn = (day: string): string => `[A passage was removed here on ${day}.]`;
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const MACHINE_BEGINS: typeof C.MACHINE_BEGINS = "[A machine read what follows, to the next such note.]";
export const MACHINE_ENDS: typeof C.MACHINE_ENDS = "[What a machine read ends here.]";
/** Why, as the copy's receipt states it. */
const REMOVED_WHY = "A passage was removed for good";

const dayOf = (at: Instant): string => at.slice(0, 10);
/** What went from a document that stays, by the document it was of: the day of each of its places in the copy. */
type Gone = ReadonlyMap<string, readonly string[]>;
const goneFrom = (state: State, document: string): Gone =>
  new Map(
    state
      .rows(sql`SELECT source, days FROM ${PASSAGE} WHERE document = ${document} ORDER BY at`)
      .map((row) => [String(row.source), JSON.parse(String(row.days)) as readonly string[]]),
  );
type Words = C.PassageGoing["words"];
type Named = Extract<Words[number], { readonly of: unknown }>;
const namedIn = (words: Words): readonly Named[] =>
  words.flatMap((part) => (typeof part !== "string" && "of" in part ? [part] : []));
/** The day of each place, in order: `today` for one that goes now, and of the rest of a document the days they had, one
 *  after another. */
function daysOf(words: Words, gone: Gone, today: string | null): readonly string[] {
  const met = new Map<string, number>();
  return namedIn(words).map(({ of, again }) => {
    const had = gone.get(of);
    if (today !== null && (had === undefined || again === true)) return today;
    const n = met.get(of) ?? 0;
    met.set(of, n + 1);
    return had?.[n] ?? had?.at(-1) ?? "";
  });
}

/** Its own notes of what a machine read, which it writes itself, are never taken from the words given. */
const unnoted = (words: string): string => words.replaceAll(MACHINE_BEGINS, "").replaceAll(MACHINE_ENDS, "");
/** The words of a copy after its head, with a note and the day where each passage stood, and what a machine read between
 *  two notes that are paragraphs of their own, by which `intake/text` tells it. */
function bodyOf(words: Words, days: readonly string[]): string {
  let n = 0;
  return words
    .map((part) => {
      if (typeof part === "string") return unnoted(part);
      if ("of" in part) return goneOn(days[n++] ?? "");
      const read = unnoted(part.machineRead).trim();
      return read === "" ? "" : `\n\n${MACHINE_BEGINS}\n\n${read}\n\n${MACHINE_ENDS}\n\n`;
    })
    .join("");
}
/** The copy: what it is, with the digest of the file that came where that is told, then the words. It names the document
 *  that it is of, so that no two documents ever give way to the same bytes. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const copyText = (document: string, came: Sha256Hex | null, body: string): Uint8Array =>
  new TextEncoder().encode(`${headOf(document, came)}\n\n${body}`);
/** What of a file is read at once. */
const READ_AT_ONCE = 1_048_576;
/** The words of the copy that stands in a file's place, after its head. */
async function bodyHeld(state: State, capture: Sha256Hex): Promise<Outcome<string, FilesUnavailable>> {
  const files = keptFiles(state.given.fileHold);
  const decoder = new TextDecoder();
  let text = "";
  for (let at = 0; ; at += READ_AT_ONCE) {
    const read = await files.read(capture, at, READ_AT_ONCE);
    if (!read.ok) {
      if (read.code === "files_unavailable") return refuse(read.code);
      throw new TypeError(`withholding: a copy without a passage could not be read (${read.code})`);
    }
    text += decoder.decode(read.value, { stream: true });
    if (read.value.length < READ_AT_ONCE) break;
  }
  return accept(text.slice(text.indexOf("\n\n") + 2));
}
/** Two texts are the same words whatever white space parts them, since whoever gives them had them read. */
const isSame = (one: string, other: string): boolean => one.replace(/\s+/g, "") === other.replace(/\s+/g, "");
async function* once(bytes: Uint8Array): AsyncIterable<Uint8Array> {
  yield bytes;
}

/** Everything that tells what the document's file held goes from every package. A page and an archive are of parts that
 *  hold their words too, and what is worked out of a page shows them. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function forgetFile(state: State, tx: Transaction, document: InformationId, act: Act, hold: HoldAnswer): void {
  const { gathering, reviewing } = state.given;
  forgetAbove(state, tx, document, act, hold, "file");
  forgetGathered(gathering, tx, document, act.ground, act.by, hold, "file");
  forgetReviewed(reviewing, tx, document, act.ground, act.by, hold, "file");
  forgetWaiting(state, tx, document, act, hold);
  holderGone(tx, document);
}
type Act = Pick<NonNullable<ReturnType<typeof wholeExpunging>>, "ground" | "by">;
/** A passage that goes: the document it is of, whose expunging is the one act it goes by; and that act. */
type Going = Act & { readonly source: Id<string>; readonly since: Instant };

/** How many removals are read at a time. */
const READ = 500;
/** Of several acts by which something goes, in the order in which one is followed: the first that no litigation hold
 *  stops; else one whose document proved unlawful to hold since, or else one of which a locked copy may stay, since
 *  another may have gone for good as its owner's alone; and else the first. A row that goes has one tombstone, which
 *  states it, and every package that holds something of the file asks its own holds by it. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function inTurn(state: State, acts: readonly Going[]): readonly Going[] {
  if (acts.length < 2) return acts;
  const went = new Map<string, number>(acts.map(({ source, since }) => [source, Date.parse(since)]));
  const [unlawful, locked] = [new Set<string>(), new Set<string>()];
  for (let after = 0; ; ) {
    const { removed, next } = removedWhileHeld(state.given.store, after, READ);
    for (const { about, isLocked, ground, at } of removed)
      for (const one of about.filter((id) => went.has(id)))
        if (isLocked) locked.add(one);
        // What was unlawful to hold of a document that stayed then, as words redacted in it, says nothing of how it went.
        else if (ground === "unlawful_to_hold" && Date.parse(at) >= (went.get(one) ?? 0)) unlawful.add(one);
    if (removed.length === 0) break;
    after = next;
  }
  const rank = ({ ground, source }: Going): number =>
    ground.ground !== "confidential" ? 0 : unlawful.has(source) ? 1 : locked.has(source) ? 2 : 3;
  return [...acts].sort((one, other) => rank(one) - rank(other) || Date.parse(one.since) - Date.parse(other.since));
}

/** What a call asks, as things stand: the document as it is seen, and of each passage that is not gone yet, or of which
 *  more goes where `isMore`, the act by which it goes. Of nothing but a letter that was sent may a digest stay, so nothing else is taken. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
function judge(state: State, ctx: CallContext, { document, words }: C.PassageGoing, isMore: boolean) {
  const seen = seenOf(state, ctx, document);
  if (seen === null) return refuse("document_unknown");
  if (state.sentLetters?.(document) !== true) return refuse("not_a_sent_letter");
  if (seen.capture === null) throw new TypeError("withholding: a document that a passage stood in holds no file");
  const gone = goneFrom(state, document);
  const named = new Set(namedIn(words).map(({ of }) => of));
  const again = new Set<string>(namedIn(words).flatMap((part) => (part.again === true ? [part.of] : [])));
  if (named.size === 0) throw new TypeError("withholding: no passage is named that goes");
  if ([...gone.keys()].some((source) => !named.has(source as Id<string>)))
    throw new TypeError("withholding: the words given leave out a passage that is gone already");
  const going: Going[] = [];
  for (const source of named) {
    if (gone.has(source) && !(isMore && again.has(source))) continue;
    const act = wholeExpunging(state.given.record, source);
    if (act === null) return refuse("not_expunged");
    going.push({ source, ground: act.ground, by: act.by, since: act.at });
  }
  return accept({
    capture: seen.capture,
    gone,
    going: inTurn(state, going),
    again: [...again].some((source) => gone.has(source)),
  });
}
/** Whether a removed document was open to all as it went, `false` too where nothing says so any more: a purge takes the
 *  row of its removal with its limits, and a copy put back holds neither. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
const wasOpen = (state: State, source: Id<string>): boolean =>
  wholeRestriction(state.given.record, source) === null &&
  state.rows(sql`SELECT 1 FROM ${REMOVED} WHERE document = ${source} AND passage = 0 LIMIT 1`).length > 0;
/** A place said to go again, of a document of which nothing more does, is one that went. */
const unmarked =
  (gone: Gone) =>
  (part: Words[number]): Words[number] =>
    typeof part !== "string" && "of" in part && gone.has(part.of) ? { of: part.of } : part;
const heldBack = (going: readonly Act[], hold: HoldAnswer) =>
  going.map(({ ground }) => holdRefused(ground, hold)).find((code) => code !== null) ?? null;
/** What the hold is asked with as something goes from a letter by an act: it goes the way that the document went whose act
 *  that is, and waits for nothing that covers the letter. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const asking = (letter: Id<string>, act: Going | undefined): HoldAsking => ({
  over: { form: "bundle", bundle: letter },
  ...(act === undefined ? {} : { ground: act.ground.ground, follows: act.source }),
});

/** What else may hold a passage that went from a document: by the file it came as, and by each copy since that something
 *  else holds yet. */
function elsewhereOf(state: State, document: InformationId): readonly InformationId[] {
  const files = capturesOf(state.given.captureHold, document).slice(0, -1);
  const within = state
    .rows(sql`SELECT within FROM ${PASSAGE} WHERE document = ${document}`)
    .flatMap((row): readonly Id<string>[] => JSON.parse(String(row.within)));
  return mayHold(state, document, [...files, ...copiesNoted(state, document)], within);
}

// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const removePassage: typeof C.removePassage = async (withholding, ctx, given) => {
  const state = State.of(withholding);
  const { captureHold, fileHold, store, capturing, provenance } = state.given;
  const { document } = given;
  if (ctx.away || (ctx.class !== "scheduler" && ctx.class !== "interface"))
    throw new TypeError("withholding: a passage goes in a call of the scheduler's or a member's own");
  for (;;) {
    let first = judge(state, ctx, given, false);
    if (!first.ok) return first;
    let isMore = false;
    if (first.value.again) {
      const held = await bodyHeld(state, first.value.capture);
      if (!held.ok) return held;
      // As they would stand had all that is named gone before.
      const { gone } = first.value;
      const plain = given.words.map((part) => (typeof part !== "string" && "of" in part ? { of: part.of } : part));
      isMore = !isSame(held.value, bodyOf(plain, daysOf(plain, gone, null)));
      const { capture } = first.value;
      first = judge(state, ctx, given, isMore);
      if (!first.ok) return first;
      if (first.value.capture !== capture) continue;
    }
    const { capture, gone, going } = first.value;
    const gaveWay = cameAs(captureHold, document);
    const came = gaveWay === null ? capture : gaveWay.capture;
    if (going.length === 0) return accept({ removed: "before", came, elsewhere: elsewhereOf(state, document) });
    // Asked before a copy is kept, since one that a hold stops is asked for again every day.
    const following = asking(document, going[0]);
    const stopped = await askHoldOf(store, following, (hold) => heldBack(going, hold));
    if (stopped !== null) return refuse(stopped);
    const at = state.instant();
    const days = daysOf(isMore ? given.words : given.words.map(unmarked(gone)), gone, dayOf(at));
    const text = copyText(document, came, bodyOf(given.words, days));
    const kept = await keptFiles(fileHold).keep(once(text), null);
    if (!kept.ok) return refuse(notMismatched(kept.code));

    const done = await askHoldOf(store, following, (hold) =>
      state.transact(ctx, (tx) => {
        const now = judge(state, ctx, given, isMore);
        if (!now.ok) return now;
        if (now.value.capture !== capture || now.value.going.length !== going.length) return refuse("moved");
        if (now.value.going[0]?.source !== going[0]?.source) return refuse("moved");
        // The digest that a copy states may have been covered since.
        if (gaveWay !== null && cameAs(captureHold, document)?.capture !== came) return refuse("moved");
        const held = heldBack(going, hold);
        if (held !== null) return refuse(held);
        const [act] = going as [(typeof going)[number]];
        // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
        const captures = act.ground.ground === "confidential" ? [] : [capture, ...untoldOf(state, document)];
        const within = JSON.stringify(filesOf(state, document));
        // Read by the file that goes, whose receipt says it.
        const evidence = evidenceOf(state, ctx, document, capture);
        forgetFile(state, tx, document, act, hold);
        replaceFile(captureHold, tx, ctx, document, {
          ...{ follows: act.source, file: kept.value, evidence, answer: hold },
          removed: { class: "other", reason: REMOVED_WHY },
        });
        if (gaveWay !== null) noteCopy(state, tx, document, capture);
        const numbers = captures.flatMap((file) => tellFileGone(provenance, tx, document, file) ?? []);
        const isHeldYet = numbers.length > 0 || captures.some((file) => namingOf(fileHold, file).length > 0);
        const places = namedIn(given.words);
        const daysNow = (source: string) =>
          JSON.stringify(days.filter((_, n) => (places[n]?.of as string | undefined) === source));
        for (const source of gone.keys())
          runIn(
            tx,
            sql`UPDATE ${PASSAGE} SET days = ${daysNow(source)} WHERE document = ${document} AND source = ${source}`,
          );
        for (const one of going) {
          const { source, ground, by } = one;
          runIn(
            tx,
            sql`INSERT INTO ${PASSAGE} (document, source, at, ground, by_actor, within, limited, days) VALUES (${document}, ${source}, ${at}, ${JSON.stringify(ground)}, ${by}, ${within}, ${Number(!wasOpen(state, source))}, ${daysNow(source)})`,
          );
          const isTold = one === act && isHeldYet;
          if (hold.stands === false && !isTold) continue;
          const removal = keepRemoval(tx, document, { ground, by }, hold, at, true);
          const limitedTo = factsOf(state, [document])[0]?.limitedTo ?? null;
          if (isTold) keepBeside(state, tx, removal, { document, captures, limitedTo, ground, numbers });
        }
        return accept({ removed: "now" as const, came, elsewhere: elsewhereOf(state, document) });
      }),
    );
    if (!done.ok && done.code === "moved") continue;
    if (done.ok) await armCapture(capturing);
    return done as Exclude<typeof done, { readonly code: "moved" }>;
  }
};

// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const passageToldOf: typeof C.passageToldOf = (withholding, ctx, document, until) => {
  const state = State.of(withholding);
  const { record } = state.given;
  const rows = state.rows(sql`SELECT source, ground, at, limited FROM ${PASSAGE} WHERE document = ${document}`);
  // The file gave way in the act that the passages went by, at its instant or just after it.
  const last = Math.max(...rows.map(({ at }) => Date.parse(String(at))).filter((at) => at <= Date.parse(until)));
  const went = rows.filter(({ at }) => Date.parse(String(at)) === last);
  // One that was limited, and whose limits nothing tells any more, is taken to have been seen by nobody.
  const couldSee = (source: Id<string>): boolean => {
    const limits = wholeRestriction(record, source);
    return limits !== null && sawRemoved(ctx, limits);
  };
  return (
    went.length > 0 &&
    went.every(
      ({ ground, source, limited }) =>
        (JSON.parse(String(ground)) as Act["ground"]).ground !== "confidential" ||
        limited === 0 ||
        couldSee(String(source) as Id<string>),
    )
  );
};

// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const asItCame: typeof C.asItCame = (withholding, ctx, document) => {
  const state = State.of(withholding);
  if (!isSeen(state, ctx, document)) return refuse("document_unknown");
  const came = cameAs(state.given.captureHold, document);
  if (came === null) return accept(null);
  const days = state
    .rows(sql`SELECT at FROM ${PASSAGE} WHERE document = ${document}`)
    .map((row) => dayOf(String(row.at) as Instant));
  const head = headOf(document, came.capture);
  const file =
    came.capture === null ? { came: null, bytes: null } : ({ came: came.capture, bytes: came.bytes } as const);
  return accept({ ...file, removedOn: [...new Set(days)].sort(), head });
};

// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetAsItCame: typeof C.forgetAsItCame = async (withholding, ctx, document) => {
  const state = State.of(withholding);
  const { captureHold, fileHold, store, capturing } = state.given;
  if (ctx.away || (ctx.class !== "scheduler" && ctx.class !== "interface"))
    throw new TypeError("withholding: a digest goes in a call of the scheduler's or a member's own");
  /** The copy as it stands, the plain digest it states, `null` where there is none, and the act that is followed. */
  const standing = () => {
    const seen = seenOf(state, ctx, document);
    if (seen === null) return refuse("document_unknown");
    const came = cameAs(captureHold, document);
    if (came === null || seen.capture === null) return refuse("nothing_went");
    const acts = state
      .rows(sql`SELECT source, ground, by_actor, at FROM ${PASSAGE} WHERE document = ${document}`)
      .map(({ source, ground, by_actor: by, at }) => ({
        ...{ source: source as Id<string>, ground: JSON.parse(String(ground)) as Act["ground"], by: by as Act["by"] },
        since: at as Instant,
      }));
    const [act] = inTurn(state, acts);
    if (act === undefined) throw new TypeError("withholding: a letter's file gave way and nothing says by which act");
    return accept({ document: document as InformationId, capture: seen.capture, came: came.capture, act });
  };
  for (;;) {
    const first = standing();
    if (!first.ok) return first;
    const { document: letter, capture, came, act } = first.value;
    if (came === null) return accept({ forgotten: "before", elsewhere: elsewhereOf(state, letter) });
    const following = asking(letter, act);
    const stopped = await askHoldOf(store, following, (hold) => heldBack([act], hold));
    if (stopped !== null) return refuse(stopped);
    const body = await bodyHeld(state, capture);
    if (!body.ok) return body;
    const kept = await keptFiles(fileHold).keep(once(copyText(document, null, body.value)), null);
    if (!kept.ok) return refuse(notMismatched(kept.code));
    const done = await askHoldOf(store, following, (hold) =>
      state.transact(ctx, (tx) => {
        const now = standing();
        if (!now.ok) return now;
        if (now.value.capture !== capture || now.value.came !== came) return refuse("moved");
        if (now.value.act.source !== act.source) return refuse("moved");
        const held = heldBack([act], hold);
        if (held !== null) return refuse(held);
        const evidence = evidenceOf(state, ctx, letter, capture);
        forgetFile(state, tx, letter, act, hold);
        coverCame(captureHold, tx, letter, hold);
        noteCame(state, tx, letter, came);
        replaceFile(captureHold, tx, ctx, letter, {
          ...{ follows: act.source, file: kept.value, evidence, answer: hold },
          removed: { class: "other", reason: REMOVED_WHY },
        });
        noteCopy(state, tx, letter, capture);
        if (hold.stands !== false) keepRemoval(tx, letter, act, hold, state.instant(), true);
        return accept({ forgotten: "now" as const, elsewhere: elsewhereOf(state, letter) });
      }),
    );
    if (!done.ok && done.code === "moved") continue;
    if (done.ok) await armCapture(capturing);
    return done as Exclude<typeof done, { readonly code: "moved" }>;
  }
};
