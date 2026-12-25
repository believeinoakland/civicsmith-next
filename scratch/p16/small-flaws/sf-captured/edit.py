import re
def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:70])
        s=s.replace(a,b)
    open(f,'w').write(s)

sub('src/tables.ts',[
(""" *  | `unread`  | made of parts and not read back         | `held` as read back, or put whole; `altered`             | held; not given to be judged |
 *  | `held`    | its bytes are its digest's              | `going`; `unread` where they are found not to be so       | held, and given |
""",""" *  | `unread`  | made of parts and not read back, or `held` before and in doubt | `held` as read back, or put whole; `altered` | held; given only where it was already |
 *  | `held`    | its bytes were its digest's when put or read back | `going`; `unread` where they are found not to be so, or may not be as the same bytes come in parts | held, and given |
"""),
(""" *  Whether it is named is what""",""" *  Bytes held may be altered in the bucket, and whether they are is for whoever judges files to say: no state here does.
 *  It is asked as the same bytes come again to a file that is `held`:
 *
 *  | The judge says of it                       | The same bytes come whole                   | They come in parts                          |
 *  |--------------------------------------------|---------------------------------------------|---------------------------------------------|
 *  | altered, of any document that names it so  | read; put again where wrong; given again    | `unread`, the parts kept; given again once it is `held` or `altered` |
 *  | nothing that can be told                   | read; put again, and given again, where wrong | `unread`, the parts kept; given again only where found wrong |
 *  | anything else                              | kept once                                   | kept once                                   |
 *
 *  Bytes found wrong are removed only once their like stands in parts, the file being `unread` by then: so what is cut
 *  off leaves them as they were, or a file that `capture-read-back` makes of those parts. A file of one byte or none
 *  has no parts: cut off, it is without its bytes until they come again.
 *
 *  Whether it is named is what"""),
])

sub('src/state.ts',[
("""/** Gives a file to be judged as what one document names it, once. */""",
"""/** Lets a file be given anew once it is settled, its bytes being found or said to be altered. */
export const giveAnew = (tx: Transaction, capture: string): void =>
  void runIn(tx, sql`DELETE FROM ${GIVEN} WHERE capture = ${capture}`);
/** The last position at which a file was given, 0 for none. */
export const givenAt = (state: State, capture: string): number =>
  Number(state.rows(sql`SELECT max(position) AS last FROM ${GIVEN} WHERE capture = ${capture}`)[0]?.last ?? 0);

/** Gives a file to be judged as what one document names it, once. */"""),
("""  if (file.state === "altered") runIn(tx, sql`DELETE FROM ${GIVEN} WHERE capture = ${capture}`);""",
 """  if (file.state === "altered") giveAnew(tx, capture);"""),
])

sub('src/naming.ts',[
("""export const whyOutOfUse: typeof C.whyOutOfUse = (hold, document, capture) => {
  const { use } = Hold.of(hold);
""","""function heldFrom({ use }: State, document: Id<string>, capture: Sha256Hex): C.HeldFrom | null {
"""),
("""    return UNREADABLE;
  }
};
""","""    return UNREADABLE;
  }
}
export const whyOutOfUse: typeof C.whyOutOfUse = (hold, document, capture) =>
  heldFrom(Hold.of(hold), document, capture);

/** The most documents asked about for one file: to read the file costs less than to ask of more. */
const ASKED = 20;
/** What the judge's word leaves of a file's bytes: `altered`; `in_doubt`, where they must be read to tell, since it
 *  could not read them or can't be asked, or since no document names the file or too many do; or `sound`, as far as it
 *  knows. */
export type Word = "altered" | "in_doubt" | "sound";
/** Asks whoever judges files whether one is altered, of each document that names it as something judged: each is judged
 *  apart, so one may know before another. Altered bytes are the first cause the judge gives, so none hides them. */
export function wordOn(state: State, capture: Sha256Hex): Word {
  const naming = state.rows(
    sql`SELECT DISTINCT document FROM ${NAMED} WHERE capture = ${capture} AND named_as <> 'entry' ORDER BY document LIMIT ${ASKED + 1}`,
  );
  let isInDoubt = naming.length === 0 || naming.length > ASKED;
  for (const { document } of naming.slice(0, ASKED)) {
    const why: string | null = heldFrom(state, String(document) as Id<string>, capture);
    if (why === "file_altered") return "altered";
    isInDoubt ||= why === UNREADABLE || why === "file_unreadable";
  }
  return isInDoubt ? "in_doubt" : "sound";
}
"""),
('import type { Id } from','import type { Id, Sha256Hex } from'),
])

sub('src/bytes.ts',[
("""import { fileOf, ITSELF, isHeld, runIn,""","""import { fileOf, giveAnew, ITSELF, isHeld, runIn,"""),
(""" *  its own: what the store holds already it doesn't write again, so that is read first. A file of that digest that was
 *  not read back, or is altered, is then held. */""",""" *  its own: what the store holds already it doesn't write again, so that is read first, and replaced where it is wrong.
 *  A file of that digest that was not read back, or is altered, is then held. */"""),
("""  const hash = startSha256();
  for (let at = 0; at < size; at += WINDOW) {""","""  if (size === 0) {
    const held = await fileSize(state.given.files, capture);
    return held.ok ? held.value === 0 : held.code === "files_unavailable" ? null : false;
  }
  const hash = startSha256();
  for (let at = 0; at < size; at += WINDOW) {"""),
("import { acquireClaim, type Claim, deleteFile, putFile, readFile, releaseClaim, sql } from","import { acquireClaim, type Claim, deleteFile, fileSize, putFile, readFile, releaseClaim, sql } from"),
("""  return whileClaimed(state, capture, async () => {
    const gone""","""  return whileClaimed(state, capture, async () => {
    // Another call may have put them meanwhile, the same bytes having come twice at once.
    const isOwn = await isItsOwn(state, capture, bytes.length);
    if (isOwn === null) return false;
    if (isOwn) {
      nowSure(state, capture);
      return true;
    }
    const gone"""),
("""    settle(state, tx, file, "unread");
    return true;""","""    giveAnew(tx, capture);
    settle(state, tx, file, "unread");
    return true;"""),
])

sub('src/read-back.ts',[
("""  state.write((tx) => settle(state, tx, file, "altered"));""","""  state.write((tx) => {
    giveAnew(tx, file.capture);
    settle(state, tx, file, "altered");
  });"""),
("""    setRead(state, file, MADE_AGAIN, null);
    return""","""    state.write((tx) => giveAnew(tx, file.capture));
    setRead(state, file, MADE_AGAIN, null);
    return"""),
("import { type FileRow, fileOf, fileRow, keep,","import { type FileRow, fileOf, fileRow, giveAnew, keep,"),
])

sub('src/keep.ts',[
("""const raw = (state: State): C.RawFiles => ({
  size: async (capture) =>
    isHeld(fileOf(state, capture)) ? await fileSize(state.given.files, capture) : refuse("file_absent"),
  read: async (capture, offset, length) => {
    if (!isHeld(fileOf(state, capture))) return refuse("file_absent");
    const read = await readFile(state.given.files, capture, { offset, length });
    return read.ok ? accept(read.value.bytes) : read;
  },
});
""","""/** Asks the store of a file held. One whose bytes are being put again is without them for a moment, and is not absent. */
async function ofHeld<T, R extends string>(
  state: State,
  capture: Sha256Hex,
  ask: () => Promise<Outcome<T, R | C.FileAbsent | C.FilesUnavailable>>,
): Promise<Outcome<T, R | C.FileAbsent | C.FilesUnavailable>> {
  if (!isHeld(fileOf(state, capture))) return refuse("file_absent");
  const answer = await ask();
  if (answer.ok || answer.code !== "file_absent") return answer;
  const now = fileOf(state, capture);
  if (now?.state === "unread") return refuse("files_unavailable");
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
"""),
("""    let turn: number | undefined;
    if (fileOf(state, capture)?.state !== "held") {""","""    let turn: number | undefined;
    const word = fileOf(state, capture)?.state === "held" ? wordOn(state, capture) : null;
    const given = givenAt(state, capture);
    if (word !== "sound") {"""),
("""      if (file.state === "coming" || file.state === "making") settle(state, tx, file, "held");
      keptAgain""","""      if (file.state === "coming" || file.state === "making") settle(state, tx, file, "held");
      // Its bytes are right now, whatever they were; whoever finds it given since then leaves it so.
      if (word === "altered" && file.state === "held" && givenAt(state, capture) === given) {
        giveAnew(tx, capture);
        settle(state, tx, file, "held");
      }
      keptAgain"""),
("""    if (before.parts > 1 ? !isHeld(file) || file.state === "altered" : file.state !== "held")
      settle(state, tx, file, before.parts > 1 ? "unread" : "held");
""","""    const word = file.state === "held" ? wordOn(state, capture) : null;
    if (word === "altered") giveAnew(tx, capture);
    if (before.parts === 1) {
      if (word === null || word === "altered") settle(state, tx, file, "held");
    } else if (file.state !== "unread" && word !== "sound") settle(state, tx, file, "unread");
"""),
('import { nameAs } from','import { nameAs, wordOn } from'),
("import { expect, type Facts, fileOf, Hold,","import { expect, type Facts, fileOf, giveAnew, givenAt, Hold,"),
])
