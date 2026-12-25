import re
exec(open('/tmp/claude-0/s/952222146101/scratchpad/captured/w4-captured-files/edit.py').read().split("sub('src/tables.ts'")[0])
p=B+'src/bytes.ts'; s=open(p).read()
i=s.index('/** Removes bytes held under a digest that is not theirs')
s=s[:i]+'''/** Removes bytes held under a digest that is not theirs, so that its own can be put from parts that are held. */
export const removeWrong = (state: State, capture: Sha256Hex): Promise<boolean> => removed(state, capture, () => true);

/** How many bytes held are read at a time. */
const WINDOW = 8 * 1024 * 1024;
/** Whether what the store holds under a digest is its bytes; `null` where the files could not be reached. */
async function isItsOwn(state: State, capture: Sha256Hex, size: number): Promise<boolean | null> {
  const hash = startSha256();
  for (let at = 0; at < size; at += WINDOW) {
    const read = await readFile(state.given.files, capture, { offset: at, length: Math.min(WINDOW, size - at) });
    if (!read.ok) return read.code === "files_unavailable" ? null : false;
    if (read.value.size !== size) return false;
    hash.update(read.value.bytes);
  }
  return hash.digest() === capture;
}

const isUnsure = (state: State, capture: Sha256Hex): boolean =>
  ["unread", "altered"].includes(fileOf(state, capture)?.state ?? "");
/** Says that a file not read back, or altered, is its digest's bytes, while the claim on them is had. */
const nowSure = (state: State, capture: Sha256Hex): void =>
  state.write((tx) => {
    const file = fileOf(state, capture);
    if (file !== null && isUnsure(state, capture)) settle(state, tx, file, "held");
  });
/** Does what is given under the claim on a digest's bytes; `false` too where another has it. */
async function whileClaimed(state: State, capture: Sha256Hex, work: () => Promise<boolean>): Promise<boolean> {
  const claimed = claim(state, capture);
  if (claimed === null) return false;
  try {
    return await work();
  } finally {
    releaseClaim(state.given.store, claimed);
  }
}
async function put(state: State, capture: Sha256Hex, bytes: Uint8Array): Promise<"stored" | "held" | null> {
  const done = await putFile(state.given.files, capture, bytes);
  if (done.ok) return done.value;
  if (done.code !== "files_unavailable") must(done, "putting a file");
  return null;
}

/** Puts bytes at hand under their digest, a row that wants them being written; answers whether they are there, and are
 *  its own: what the store holds already it doesn't write again, so that is read first. A file of that digest that was
 *  not read back, or is altered, is then held. */
export async function putWhole(state: State, capture: Sha256Hex, bytes: Uint8Array): Promise<boolean> {
  if (isUnsure(state, capture)) {
    let isOwn: boolean | null = null;
    const isDone = await whileClaimed(state, capture, async () => {
      isOwn = await isItsOwn(state, capture, bytes.length);
      if (isOwn) nowSure(state, capture);
      return isOwn !== null;
    });
    return isDone && (isOwn || replace(state, capture, bytes));
  }
  if (!isFree(state, capture)) return false;
  const done = await put(state, capture, bytes);
  if (done !== "held") return done === "stored";
  const isOwn = await isItsOwn(state, capture, bytes.length);
  return isOwn === null ? false : isOwn || replace(state, capture, bytes);
}

/** Puts bytes at hand in the place of what is held under their digest and is not theirs. */
async function replace(state: State, capture: Sha256Hex, bytes: Uint8Array): Promise<boolean> {
  if (isHeld(fileOf(state, capture)) && bytes.length > 1 && !(await setAside(state, capture, bytes))) return false;
  return whileClaimed(state, capture, async () => {
    const gone = await deleteFile(state.given.files, capture);
    if (!gone.ok || (await put(state, capture, bytes)) === null) return false;
    nowSure(state, capture);
    return true;
  });
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
/** Holds the bytes of a file that stands as the two parts of a file begun before what is held is removed, so that
 *  `capture-read-back` makes the file of them if this is stopped before they are put; answers whether that is done. */
async function setAside(state: State, capture: Sha256Hex, bytes: Uint8Array): Promise<boolean> {
  const middle = Math.ceil(bytes.length / 2);
  const halves = [bytes.subarray(0, middle), bytes.subarray(middle)].map((half) => ({ half, is: sha256(half) }));
  const begun = state.write((tx) => {
    const id = begin(state, tx, capture, bytes.length);
    for (const [place, { half, is }] of halves.entries())
      runIn(
        tx,
        sql`INSERT INTO ${PART} (begun, place, capture, bytes, held) VALUES (${id}, ${place}, ${is}, ${half.length}, 0)`,
      );
    return id;
  });
  let areHeld = true;
  for (const { half, is } of halves) areHeld &&= await putWhole(state, is, half);
  return state.write((tx) => {
    const file = fileOf(state, capture);
    if (areHeld) runIn(tx, sql`UPDATE ${PART} SET held = 1 WHERE begun = ${begun}`);
    if (!areHeld || !isHeld(file)) {
      giveUp(state, tx, begun);
      return false;
    }
    runIn(
      tx,
      sql`UPDATE ${BEGUN} SET state = 'made', whole = ${capture}, parts = 2, bytes = ${bytes.length}, clear_at = NULL WHERE begun = ${begun}`,
    );
    settle(state, tx, file, "unread");
    return true;
  });
}
'''
s=s.replace('import type { Sha256Hex } from "@civicsmith/kernel-grammar";','import { type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";')
s=s.replace('deleteFile, putFile, releaseClaim, sql } from "@civicsmith/kernel-store";\nimport { fileOf, ITSELF, type State, settle }','deleteFile, putFile, readFile, releaseClaim, sql } from "@civicsmith/kernel-store";\nimport { begin, giveUp } from "./begun.ts";\nimport { fileOf, ITSELF, isHeld, runIn, type State, settle }')
open(p,'w').write(s)

sub('src/begun.ts',[
('import { runIn, type State }','import { nextNumber, runIn, type State }'),
('must, type Row, refuse, TERM, textOrNull }','must, type Row, refuse, TERM, textOrNull, UNFINISHED }'),
('''/** Gives a file begun up.''','''/** Begins a file that comes in parts, its digest and size `null` where they are not known yet. */
export function begin(state: State, tx: Transaction, is: Sha256Hex | null, bytes: number | null): C.FileBegun {
  const begun = `begun-${nextNumber(tx)}`;
  runIn(
    tx,
    sql`INSERT INTO ${BEGUN} (begun, digest, stated, parts, bytes, hash, state, last_at, clear_at) VALUES (${begun}, ${is}, ${bytes}, 0, 0, ${startSha256().snapshot()}, 'coming', ${state.instant()}, ${state.instant(UNFINISHED)})`,
  );
  return begun as C.FileBegun;
}
/** Gives a file begun up.'''),
])

p=B+'src/keep.ts'; s=open(p).read()
s,n=re.subn(r'function begin\(state: State.*?\n}\n','const begin = (state: State, is: Sha256Hex | null, bytes: number | null): C.FileBegun =>\n  state.write((tx) => beginIn(state, tx, is, bytes));\n',s,flags=re.S); assert n==1
i=s.index('/** Keeps bytes at hand, their digest'); j=s.index('/** Keeps bytes as `keep` does')
s=s[:i]+'''/** How often within one call bytes are put again that were cleared as they were being put. */
const PUTS = 3;

/** Keeps bytes at hand, their digest and kind being known. `more` is written with it. */
async function keepWhole(
  state: State,
  facts: Facts,
  bytes: Uint8Array,
  more: (tx: Transaction) => void = () => {},
): Promise<Kept> {
  const { capture } = facts;
  for (let puts = 0; puts < PUTS; puts += 1) {
    let turn: number | undefined;
    if (fileOf(state, capture)?.state !== "held") {
      turn = state.write((tx) => {
        expect(state, tx, facts, "coming");
        return fileOf(state, capture)?.turn;
      });
      if (!(await putWhole(state, capture, bytes))) return refuse("files_unavailable");
    }
    const isKept = state.write((tx) => {
      const file = fileOf(state, capture);
      // Another call may have kept, let go and cleared the same bytes while these were being put, and theirs were these.
      if (file === null || file.state === "going" || (file.state !== "held" && file.turn !== turn)) return false;
      if (file.state === "coming" || file.state === "making") settle(state, tx, file, "held");
      keptAgain(state, tx, capture);
      more(tx);
      return true;
    });
    if (isKept) return accept(facts);
  }
  return refuse("files_unavailable");
}

'''+s[j:]
open(p,'w').write(s)
sub('src/keep.ts',[
('import { type Begun, begunOf, giveUp,','import { type Begun, begin as beginIn, begunOf, giveUp,'),
('import { isFree, putWhole, removeWrong }','import { isFree, putWhole }'),
('import { BEGUN, KEPT, PART }','import { BEGUN, PART }'),
('''  // Parts dropped make nothing: the code says that the file is gone, and ends its caller's asking.
  if (before === null || before.state === "dropped") return refuse("digest_mismatch");
  if (before.state !== "coming") return finished(state, before.whole);
''','''  if (before?.state !== "coming") return finished(state, before);
'''),
('''  const mismatched = () => {
    drop(state, begun);
''','''  const mismatched = () => {
    // One dropped, or finished by another call, while this one waited has no parts that were judged.
    const now = begunOf(state, begun);
    if (now?.state !== "coming") return finished(state, now);
    drop(state, begun);
'''),
('''  // One part, or none, is the whole itself, and was held to its digest as it was put.
  if (before.parts === 0) {
    const kept = await keepWhole(state, facts, new Uint8Array());
    if (!kept.ok) return refuse("files_unavailable");
  }
  if (before.parts > 1 && !isSound(state, capture)) {
''','''  /** Ends the file begun, its whole being held. */
  const end = (tx: Transaction) => {
    const isUnread = fileOf(state, capture)?.state === "unread";
    const clearAt = isUnread ? null : state.instant(before.parts === 0 ? UNFINISHED : 0);
    runIn(
      tx,
      sql`UPDATE ${BEGUN} SET state = ${isUnread ? "made" : "done"}, whole = ${capture}, clear_at = ${clearAt} WHERE begun = ${begun} AND state = 'coming'`,
    );
  };
  // One part, or none, is the whole itself, and was held to its digest as it was put.
  if (before.parts === 0) {
    const kept = await keepWhole(state, facts, new Uint8Array(), end);
    return kept.ok ? finished(state, begunOf(state, begun)) : refuse("files_unavailable");
  }
  // What is held and altered stays until `capture-read-back` has seen that these parts make its digest.
  if (before.parts > 1 && !isHeld(fileOf(state, capture))) {
'''),
('''    const isAltered = fileOf(state, capture)?.state === "altered";
    if (isAltered && begunOf(state, begun)?.upload === null && !(await removeWrong(state, capture)))
      return refuse("files_unavailable");
''',''),
('''    const isUnread = fileOf(state, capture)?.state === "unread";
    runIn(
      tx,
      sql`UPDATE ${BEGUN} SET state = ${isUnread ? "made" : "done"}, whole = ${capture}, clear_at = ${isUnread ? null : state.instant()} WHERE begun = ${begun}`,
    );
  });
  return finished(state, begunOf(state, begun)?.whole ?? null);
}
/** Whether a file of the digest is held as put whole, read back, or waiting for that: nothing need be made again. */
const isSound = (state: State, capture: Sha256Hex): boolean => {
  const file = fileOf(state, capture);
  return isHeld(file) && file.state !== "altered";
};
/** What a file finished is, or that it was dropped meanwhile, or cleared since. */
function finished(state: State, whole: Sha256Hex | null): Outcome<C.FileKept, C.DigestMismatch> {
  const kept = whole === null ? null : knownOf(state, whole);
  return kept === null ? refuse("digest_mismatch") : accept(kept);
}''','''    end(tx);
  });
  return finished(state, begunOf(state, begun));
}
/** What a file finished is, or that there is none: it was dropped, or its whole was cleared since. */
function finished(state: State, begun: Begun | null): Outcome<C.FileKept, C.FileAbsent> {
  const kept = begun === null || begun.whole === null ? null : knownOf(state, begun.whole);
  return kept === null ? refuse("file_absent") : accept(kept);
}'''),
('''    if (!whole.ok) return refuse(whole.code, { bytes: total });
''','''    if (!whole.ok) return refuse(whole.code === "file_absent" ? "files_unavailable" : whole.code, { bytes: total });
'''),
('''  const armed = async <T>(done: Promise<T>): Promise<T> => {
    const answer = await done;
    await arm(state.given.scheduler);
    return answer;
  };''','''  const armed = async <T>(done: Promise<T>): Promise<T> => {
    try {
      return await done;
    } finally {
      // Where it threw too, as a stream does whose sender went away: its parts are to be cleared.
      await arm(state.given.scheduler);
    }
  };'''),
('armed(Promise.resolve(accept(begin(state, is, bytes))))','armed(Promise.resolve(begin(state, is, bytes)))'),
('    drop: (begun) => drop(state, begun),','    drop: async (begun) => armed(Promise.resolve(drop(state, begun))),'),
])

sub('contract.ts',[
('''/** The team's files could not be reached. Nothing was kept, and the act may be made again. */''','''/** The team's files could not be reached, or the same bytes were just being cleared. Nothing was kept, and the act may
 *  be made again. */'''),
('''Promise<Outcome<FileBegun, FilesUnavailable>>;''','''Promise<FileBegun>;'''),
('''   *  Refused, the file is dropped, but where the files could not be reached. */
  readonly finish: (
    begun: FileBegun,
  ) => Promise<Outcome<FileKept | null, OverLimit | DigestMismatch | FilesUnavailable>>;
  /** Drops the parts of a file not finished. One that nobody drops goes eight days after its last part. */
  readonly drop: (begun: FileBegun) => void;''','''   *  Refused, the file is dropped, but where the files could not be reached. It is `file_absent` where the file begun was
   *  dropped before, or its whole was cleared since it was finished. */
  readonly finish: (
    begun: FileBegun,
  ) => Promise<Outcome<FileKept | null, FileAbsent | OverLimit | DigestMismatch | FilesUnavailable>>;
  /** Drops the parts of a file not finished, and wakes the alarm for them. One that nobody drops goes eight days after
   *  its last part. */
  readonly drop: (begun: FileBegun) => Promise<void>;'''),
])
sub('CLAUDE.md',[
('- A purge takes rows of `named` without a word to this package: whatever rests on a name asks for it, and never keeps a count.','- A purge takes rows of `named` and `work` without a word to this package: whatever rests on a name asks for it, and never keeps a count. A trigger of each table of names gives a file its `clear_at` as its last name goes, whoever removes it.\n- Bytes held for a file are removed only once their like is held in parts, and a removal is never the first step of an act that may be cut off.'),
('`bytes.ts` alone puts bytes whole and removes them;','`bytes.ts` alone puts bytes whole, holds what is there already to its digest, and removes them;'),
])
