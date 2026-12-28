// The files as the packages that bring them in and work on them reach them: reading, and keeping one whole, as its bytes
// arrive, or part by part.
import { type Outcome, type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import { arm } from "@civicsmith/kernel-scheduler";
import { FILE_PART_MIN, fileSize, readFile, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Begun, begin as beginIn, begunOf, giveUp, make, NO_HASH, readParts } from "./begun.ts";
import { isFree, putWhole } from "./bytes.ts";
import { overLimit, type What, whatIs } from "./kinds.ts";
import { nameAs, wordOn } from "./naming.ts";
import {
  expect,
  type Facts,
  fileOf,
  giveAnew,
  givenAt,
  Hold,
  isHeld,
  keptAgain,
  knownOf,
  notKept,
  runIn,
  State,
  settle,
} from "./state.ts";
import { BEGUN, PART } from "./tables.ts";
import { accept, refuse, UNFINISHED } from "./values.ts";

/** How many bytes of a whole are made in one call that may be asked again, and beside a part as it comes. */
const MADE_AT_ONCE = 64 * 1024 * 1024;

type Kept = Outcome<C.FileKept, C.OverLimit | C.DigestMismatch | C.FilesUnavailable, { readonly bytes?: number }>;

// ---- reading ----

/** Asks the store of a file held. One whose bytes are being put again is without them for a moment, or until they come
 *  again where that was cut off, and is not absent. */
async function ofHeld<T, R extends string>(
  state: State,
  capture: Sha256Hex,
  ask: () => Promise<Outcome<T, R | C.FileAbsent | C.FilesUnavailable>>,
): Promise<Outcome<T, R | C.FileAbsent | C.FilesUnavailable>> {
  if (!isHeld(fileOf(state, capture))) return refuse("file_absent");
  const answer = await ask();
  if (answer.ok || answer.code !== "file_absent") return answer;
  const now = fileOf(state, capture);
  if (isHeld(now) && (now.state !== "held" || !isFree(state, capture))) return refuse("files_unavailable");
  // They may have been put again since it was asked.
  return isHeld(now) ? ask() : answer;
}
const raw = (state: State): C.RawFiles => ({
  size: (capture) => ofHeld<number, never>(state, capture, () => fileSize(state.given.files, capture)),
  read: async (capture, offset, length) => {
    const read = await ofHeld(state, capture, () => readFile(state.given.files, capture, { offset, length }));
    return read.ok ? accept(read.value.bytes) : read;
  },
});
export const rawFiles: typeof C.rawFiles = (keeping) => raw(State.of(keeping));

// ---- a file whose bytes are at hand ----

/** How often within one call bytes are put again that were cleared as they were being put. */
const PUTS = 3;

/** Keeps bytes at hand, their digest and kind being known. `more` is written with it. */
async function keepWhole(
  state: State,
  facts: Facts,
  bytes: Uint8Array,
  more: (tx: Transaction) => void = () => {},
): Promise<Kept> {
  const { capture } = facts;
  const refused = () => {
    state.write((tx) => notKept(state, tx, capture));
    return refuse("files_unavailable");
  };
  for (let puts = 0; puts < PUTS; puts += 1) {
    let turn: number | undefined;
    const word = wordOn(state, capture);
    const given = givenAt(state, capture);
    if (word !== "sound") {
      turn = state.write((tx) => {
        expect(state, tx, facts, "coming");
        return fileOf(state, capture)?.turn;
      });
      if (!(await putWhole(state, capture, bytes))) return refused();
    }
    const isKept = state.write((tx) => {
      const file = fileOf(state, capture);
      // Another call may have kept, let go and cleared the same bytes while these were being put, and theirs were these.
      if (file === null || file.state === "going" || (file.state !== "held" && file.turn !== turn)) return false;
      if (file.state === "coming" || file.state === "making") settle(state, tx, file, "held");
      // Its bytes are right now, whatever they were; whoever finds it given since then leaves it so.
      if (word === "altered" && file.state === "held" && givenAt(state, capture) === given) {
        giveAnew(tx, capture);
        settle(state, tx, file, "held");
      }
      keptAgain(state, tx, capture);
      more(tx);
      return true;
    });
    if (isKept) return accept(facts);
  }
  return refused();
}

/** Keeps bytes as `keep` does where they are few enough to be held in memory. */
async function keepFew(state: State, bytes: Uint8Array, is: Sha256Hex | null): Promise<Kept> {
  const capture = sha256(bytes);
  if (is !== null && is !== capture) return refuse("digest_mismatch");
  const what = await whatIs(bytes);
  if (what === null) return refuse("files_unavailable");
  const over = overLimit(what.kind, bytes.length);
  return over === null
    ? keepWhole(state, { capture, bytes: bytes.length, ...what }, bytes)
    : refuse(over, { bytes: bytes.length });
}

async function keepOutside(
  state: State,
  bytes: Uint8Array,
  is: Sha256Hex,
): Promise<Outcome<C.FileKept, C.DigestMismatch | C.FilesUnavailable>> {
  const capture = sha256(bytes);
  if (is !== capture) return refuse("digest_mismatch");
  const what = await whatIs(bytes);
  if (what === null) return refuse("files_unavailable");
  const facts = { capture, bytes: bytes.length, ...what };
  const kept = await keepWhole(state, facts, bytes, (tx) => nameAs(state, tx, capture, { as: "outside" }));
  return kept as Outcome<C.FileKept, C.FilesUnavailable>;
}

// ---- a file that comes in parts ----

const begin = (state: State, is: Sha256Hex | null, bytes: number | null): C.FileBegun =>
  state.write((tx) => beginIn(state, tx, is, bytes));

const soFar = ({ parts, bytes }: Begun) => ({ parts, bytes });
const drop = (state: State, begun: string): void => state.write((tx) => giveUp(state, tx, begun));

/** Holds the next part, or answers why not, as `KeptFiles.part` says. */
async function addPart(
  state: State,
  begun: C.FileBegun,
  index: number,
  bytes: Uint8Array,
): ReturnType<C.KeptFiles["part"]> {
  const before = begunOf(state, begun);
  if (before?.state !== "coming") return accept(null);
  if (before.parts > 0 && index === before.parts - 1) return accept(soFar(before));
  if (index !== before.parts) return accept(null);
  const kind = before.kind ?? (await whatIs(bytes))?.kind ?? "other";
  const over = overLimit(kind, Math.max(before.bytes + bytes.length, before.stated ?? 0));
  if (over !== null) {
    drop(state, begun);
    return refuse(over);
  }
  const capture = sha256(bytes);
  const hash = startSha256(before.hash).update(bytes).snapshot();
  const isExpected = state.write((tx) => {
    const touched = runIn(
      tx,
      sql`UPDATE ${BEGUN} SET last_at = ${state.instant()}, clear_at = ${state.instant(UNFINISHED)} WHERE begun = ${begun} AND state = 'coming' AND parts = ${index} RETURNING begun`,
    );
    if (touched.length > 0)
      runIn(
        tx,
        sql`INSERT INTO ${PART} (begun, place, capture, bytes, held) VALUES (${begun}, ${index}, ${capture}, ${bytes.length}, 0) ON CONFLICT DO NOTHING`,
      );
    return touched.length > 0;
  });
  if (isExpected && !(await putWhole(state, capture, bytes))) return refuse("files_unavailable");
  // Another call may have held this place, or given the file up, while this one waited.
  if (isExpected)
    state.write((tx) => {
      const added = runIn(
        tx,
        sql`UPDATE ${BEGUN} SET kind = ${kind}, parts = parts + 1, bytes = bytes + ${bytes.length}, hash = ${hash}, last_at = ${state.instant()}, clear_at = ${state.instant(UNFINISHED)} WHERE begun = ${begun} AND state = 'coming' AND parts = ${index} RETURNING begun`,
      );
      if (added.length > 0)
        runIn(
          tx,
          sql`UPDATE ${PART} SET held = 1 WHERE begun = ${begun} AND place = ${index} AND capture = ${capture}`,
        );
    });
  const after = begunOf(state, begun);
  if (after?.state !== "coming" || after.parts !== index + 1) return accept(null);
  // The whole of a digest known is put as its parts come, so that little is left to do at the end. Whatever stops that
  // here is met there.
  if (after.digest !== null && !isHeld(fileOf(state, after.digest)))
    await make(state, begun, after.digest, bytes.length + MADE_AT_ONCE, {
      isWhole: false,
      atHand: { place: index, bytes },
    });
  return accept(soFar(after));
}

/** What a file is, read from its parts; or why that can't be told. */
async function whatPartsAre(state: State, begun: Begun): Promise<What | "files_unavailable" | "digest_mismatch"> {
  let isGone = false;
  const what = await whatIs({
    size: begun.bytes,
    read: async (offset, length) => {
      const read = await readParts(state, begun, offset, Math.max(0, Math.min(length, begun.bytes - offset)));
      if (read.ok) return read.value;
      isGone ||= read.code === "part_absent";
      return new Uint8Array();
    },
  });
  if (isGone) return "digest_mismatch";
  return what ?? "files_unavailable";
}

/** Makes the whole of a file's parts, as `KeptFiles.finish` says, going no further in one call than `most` bytes. */
async function finish(state: State, begun: C.FileBegun, most: number): ReturnType<C.KeptFiles["finish"]> {
  const before = begunOf(state, begun);
  if (before?.state !== "coming") return finished(state, before);
  const capture = startSha256(before.hash).digest();
  const mismatched = () => {
    // One dropped, or finished by another call, while this one waited has no parts that were judged.
    const now = begunOf(state, begun);
    if (now?.state !== "coming") return finished(state, now);
    drop(state, begun);
    return refuse("digest_mismatch");
  };
  if (before.digest !== null && before.digest !== capture) return mismatched();
  const what = await whatPartsAre(state, before);
  if (what === "digest_mismatch") return mismatched();
  if (what === "files_unavailable") return refuse(what);
  const over = overLimit(what.kind, before.bytes);
  if (over !== null) {
    drop(state, begun);
    return refuse(over);
  }
  const facts: Facts = { capture, bytes: before.bytes, ...what };
  /** Ends the file begun, its whole being held. */
  const end = (tx: Transaction) => {
    const isUnread = fileOf(state, capture)?.state === "unread";
    const clearAt = isUnread ? null : state.instant(before.parts === 0 ? UNFINISHED : 0);
    runIn(
      tx,
      sql`UPDATE ${BEGUN} SET state = ${isUnread ? "made" : "done"}, whole = ${capture}, hash = ${NO_HASH}, clear_at = ${clearAt} WHERE begun = ${begun} AND state = 'coming'`,
    );
  };
  // One part, or none, is the whole itself, and was held to its digest as it was put.
  if (before.parts === 0) {
    const kept = await keepWhole(state, facts, new Uint8Array(), end);
    return kept.ok ? finished(state, begunOf(state, begun)) : refuse("files_unavailable");
  }
  // What is held and altered stays until `capture-read-back` has seen that these parts make its digest.
  if (before.parts > 1 && !isHeld(fileOf(state, capture))) {
    state.write((tx) => expect(state, tx, facts, "making"));
    if (!isFree(state, capture)) return refuse("files_unavailable");
    const made = await make(state, begun, capture, before.digest === null ? most : Number.POSITIVE_INFINITY);
    if (made === "more") return accept(null);
    if (made === "mismatch") return mismatched();
    if (made === "files_unavailable") return refuse(made);
  }
  const word = wordOn(state, capture);
  state.write((tx) => {
    if (begunOf(state, begun)?.state !== "coming") return;
    expect(state, tx, facts, "coming");
    const file = fileOf(state, capture);
    if (file === null) return;
    keptAgain(state, tx, capture);
    if (word === "altered") giveAnew(tx, capture);
    // One part was held to the digest as it was put, which may be long ago: what is known since against a file that is
    // held already is looked into.
    const isPut = before.parts === 1 && !isHeld(file);
    const isDoubted = file.state !== "held" || word === "altered" || (word === "in_doubt" && before.parts > 1);
    if (isPut) settle(state, tx, file, "held");
    else if (file.state !== "unread" && isDoubted) settle(state, tx, file, "unread");
    end(tx);
  });
  return finished(state, begunOf(state, begun));
}
/** What a file finished is, or that there is none: it was dropped, or its whole was cleared since. */
function finished(state: State, begun: Begun | null): Outcome<C.FileKept, C.FileAbsent> {
  const kept = begun === null || begun.whole === null ? null : knownOf(state, begun.whole);
  return kept === null ? refuse("file_absent") : accept(kept);
}

// ---- a file as its bytes arrive ----

function joined(chunks: readonly Uint8Array[], size: number): Uint8Array {
  const all = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    all.set(chunk, at);
    at += chunk.length;
  }
  return all;
}

/** Keeps a stream: in one piece where it is short, and else as a file that comes in parts, in this one call. */
async function keepStream(state: State, file: AsyncIterable<Uint8Array>, is: Sha256Hex | null): Promise<Kept> {
  let begun: C.FileBegun | null = null;
  let parts = 0;
  let total = 0;
  let waiting: Uint8Array[] = [];
  let size = 0;
  const flush = async () => {
    begun ??= begin(state, is, null);
    const bytes = joined(waiting, size);
    waiting = [];
    size = 0;
    const added = await addPart(state, begun, parts, bytes);
    parts += 1;
    return added;
  };
  try {
    for await (const chunk of file) {
      // A copy, since whoever gives a stream may use its buffer again.
      waiting.push(chunk.slice());
      size += chunk.length;
      total += chunk.length;
      if (size < FILE_PART_MIN) continue;
      const added = await flush();
      if (!added.ok) return refuse(added.code, { bytes: total });
    }
    if (begun === null) return await keepFew(state, joined(waiting, size), is);
    const last = size === 0 ? null : await flush();
    if (last?.ok === false) return refuse(last.code, { bytes: total });
    const whole = await finish(state, begun, Number.POSITIVE_INFINITY);
    if (!whole.ok) return refuse(whole.code === "file_absent" ? "files_unavailable" : whole.code, { bytes: total });
    return whole.value === null ? refuse("files_unavailable") : accept(whole.value);
  } finally {
    // Nobody knows of a file begun here: whatever ended this without its whole leaves parts to nobody.
    if (begun !== null) drop(state, begun);
  }
}

// ---- the files ----

export const keptFiles: typeof C.keptFiles = (hold) => {
  const state = Hold.of(hold);
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  const armed = async <T>(done: Promise<T>): Promise<T> => {
    try {
      return await done;
    } finally {
      // Where it threw too, as a stream does whose sender went away: its parts are to be cleared.
      await arm(state.given.scheduler);
    }
  };
  return {
    ...raw(state),
    keep: (file, is) => armed(keepStream(state, file, is)),
    keepOutside: (bytes, is) => armed(keepOutside(state, bytes, is)),
    begin: async (is, bytes) => armed(Promise.resolve(begin(state, is, bytes))),
    part: (begun, index, bytes) => armed(addPart(state, begun, index, bytes)),
    held: (begun) => {
      const now = begunOf(state, begun);
      return now === null || now.state === "dropped" ? null : soFar(now);
    },
    finish: (begun) => armed(finish(state, begun, MADE_AT_ONCE)),
    drop: async (begun) => armed(Promise.resolve(drop(state, begun))),
    known: (capture) => knownOf(state, capture),
  };
};
