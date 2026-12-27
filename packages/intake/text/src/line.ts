// Which documents may hold the text of another: those of the same bytes, those it was made from and those made from it, up
// and down the line. Capture says it of the documents held; what goes with one that is expunged is written down here.
//
// A file stands in the line as a document does, by its digest: every document of those bytes has the same; it came out of
// each page or archive that names it or that a register's reading took it from; and what was kept of it as a register's
// came out of it, wherever it was read. That is the one place where a kept file and the documents that are its file meet
// (`FilesRead`), and nobody works it out beside `Line`. Of a document that is expunged the file stays by a digest keyed by
// this copy's own secret, so that the same file is known for what it was, held in the meantime or not.
//
// Whether what was declared from the one is looked for in the other, by the way that leads there:
//
//   way                                                       followed                        at what place
//   the same bytes                                            always                          the same
//   a redacted copy                                           up and down                     none that can be told
//   a page's part, an archive's file, the kept part of a      up, and then on up; down, and   none that can be told
//   register's file                                           then on down
//   up to one of these, and down to what else came out of it  never: each has its own text
//   the same, by way of a redacted copy of that page or       down to those that stand in     none that can be told
//   archive, or of its original, where the file itself        the one and not in the other,
//   doesn't stand                                             one of which it may be
//
// A document asked `above` is judged by itself and what it came out of, and nothing is looked for down from it.
//
// No line is cut short, however long: what stands next to a document is read once, and for as many at once as are met;
// and what two forms of an archive don't have in common is worked out once, for all the files that stand in the same ones.
import { digestsOf, filesIn, holdersOf, tiesOf } from "@civicsmith/intake-capture";
import { type Id, instantAt, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { joinTransaction, run as runAs, type Statement, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { isAnyLost, isDocument, type Seal, type Sealed, sealDrawn, sealHeld } from "./sealing.ts";
import { State, type Writing } from "./state.ts";
import { GONE_LINE, LINE_KEY } from "./tables.ts";
import { must } from "./values.ts";

/** What stands in the line for a file: its digest; or, where only a document that went tells of it, its mark. */
export const fileOf = (sha: Sha256Hex): string => `file ${sha}`;
const markedOf = (mark: string): string => `mark ${mark}`;
/** The digest, or the mark, that one stands for, `null` where it stands for a document. */
const digestIn = (one: string): Sha256Hex | null => (one.startsWith("file ") ? (one.slice(5) as Sha256Hex) : null);
const markIn = (one: string): string | null => (one.startsWith("mark ") ? one.slice(5) : null);
/** A document or a file that has the bytes of another, or came out of it, and how. */
export type Tie = {
  readonly document: string;
  readonly source: string;
  readonly way: ReturnType<typeof tiesOf>[number]["way"];
};
/** What stands next to a document: those of its bytes; those that hold its text otherwise, or whose text it holds; the
 *  pages and archives it came out of; what came out of it, as a page or an archive; and, for a register's file, the file
 *  it was kept `of` and what was `kept` of it. */
type Side = "same" | "alike" | "around" | "within" | "of" | "kept";
const UP = ["around", "of", "same", "alike"] as const;
const DOWN = ["within", "kept", "same", "alike"] as const;
type Beside = Readonly<Record<Side, Set<string>>>;
/** The forms of a page or an archive, being its redacted copies and itself, and those of them that have some file. */
type Standing = { readonly forms: ReadonlySet<string>; readonly having: readonly string[] };
const NONE: ReadonlySet<string> = new Set();
/** For how many documents at once the marks are looked up: a statement takes no value of any length. */
const AT_ONCE = 5000;

/** The documents tied to one another, read as they are met, once for each while this is kept. */
export class Line {
  private readonly state: State;
  private seal: Seal | null | undefined;
  /** The files of the documents held and those that a register's rows were read from, each by its mark. */
  private files: ReadonlyMap<string, Sha256Hex> | null = null;
  private readonly known = new Map<string, Beside>();
  private readonly kin = new Map<string, ReadonlySet<string>>();
  private readonly inside = new Map<string, ReadonlySet<string>>();
  private readonly unlike = new Map<string, ReadonlySet<string>>();
  constructor(state: State) {
    this.state = state;
  }

  read(documents: Iterable<string>): void {
    const fresh = [...documents].filter((one) => !this.known.has(one));
    if (fresh.length === 0) return;
    for (const one of fresh)
      this.known.set(one, {
        same: new Set(),
        alike: new Set(),
        around: new Set(),
        within: new Set(),
        of: new Set(),
        kept: new Set(),
      });
    // Its own arrivals and its bytes go with a document; what was made of it still names it.
    for (const tie of [...tiesHeld(this.state, fresh), ...this.leftOf(fresh)]) {
      const [up, down] = sidesOf(tie.way);
      if (tie.document === tie.source) continue;
      this.known.get(tie.document)?.[up].add(tie.source);
      this.known.get(tie.source)?.[down].add(tie.document);
    }
  }
  /** What was written down of these as one of a tie was expunged. */
  leftOf(asked: readonly string[]): readonly Tie[] {
    if (this.seal === undefined) this.seal = sealHeld(this.state);
    const { seal } = this;
    if (seal === null) return [];
    // A document goes by the mark of its file too: by it one that came in after another went is known for the same.
    const digests = digestsOf(this.state.given.capturing, asked.filter(isDocument));
    const byMark = new Map<string, string[]>();
    const note = (mark: string, one: string): void => void byMark.set(mark, [...(byMark.get(mark) ?? []), one]);
    for (const one of asked) {
      note(markIn(one) ?? seal.markOf(one), one);
      const sha = digests.get(one);
      if (sha !== undefined) note(seal.markOf(fileOf(sha)), one);
    }
    const ties: Tie[] = [];
    const marks = [...byMark.keys()];
    for (let from = 0; from < marks.length; from += AT_ONCE) {
      const some = JSON.stringify(marks.slice(from, from + AT_ONCE));
      const rows = this.state.rows(
        sql`SELECT gone, other, said FROM ${GONE_LINE} WHERE gone IN (SELECT value FROM json_each(${some})) UNION SELECT gone, other, said FROM ${GONE_LINE} WHERE other IN (SELECT value FROM json_each(${some}))`,
      );
      for (const row of rows as readonly Sealed[])
        for (const tie of seal.open(row)) {
          const file = markedOf(row.other);
          if (tie.document !== file && tie.source !== file) ties.push(tie);
          else
            for (const one of [file, ...(byMark.get(row.other) ?? [])])
              ties.push(tie.document === file ? { ...tie, document: one } : { ...tie, source: one });
        }
    }
    // A mark leads to the file that came in again: only by the mark of each file held is it known which.
    for (const one of asked) {
      const mark = markIn(one);
      const sha = mark === null ? undefined : this.filesHeld(seal).get(mark);
      if (sha !== undefined) ties.push({ document: one, source: fileOf(sha), way: "same_bytes" });
    }
    return ties;
  }
  private filesHeld(seal: Seal): ReadonlyMap<string, Sha256Hex> {
    if (this.files !== null) return this.files;
    const held = digestsOf(this.state.given.capturing, null).values();
    const files = new Set([...held, ...(this.state.read?.files() ?? [])]);
    this.files = new Map([...files].map((sha) => [seal.markOf(fileOf(sha)), sha]));
    return this.files;
  }
  /** Whether something is written here that can't be read, so that no document can be told not to stand in it. */
  isLost(): boolean {
    if (this.seal === undefined) this.seal = sealHeld(this.state);
    return isAnyLost(this.state, this.seal);
  }
  private at(document: string): Beside {
    this.read([document]);
    return this.known.get(document) as Beside;
  }
  /** All that is reached from some documents by these sides alone, themselves first and then the nearest. */
  private reach(from: Iterable<string>, sides: readonly Side[]): ReadonlySet<string> {
    const all = new Set(from);
    let ahead = [...all];
    while (ahead.length > 0) {
      this.read(ahead);
      const next: string[] = [];
      for (const one of ahead)
        for (const side of sides)
          for (const other of this.at(one)[side])
            if (!all.has(other)) {
              all.add(other);
              next.push(other);
            }
      ahead = next;
    }
    return all;
  }

  /** A document and all that hold its bytes, those expunged since among them. */
  sameAs(document: string): ReadonlySet<string> {
    return this.reach([document], ["same"]);
  }
  /** A document and all that hold its text in another form, or its bytes. */
  private kinOf(document: string): ReadonlySet<string> {
    const known = this.kin.get(document);
    if (known !== undefined) return known;
    const kin = this.reach([document], ["same", "alike"]);
    for (const one of kin) this.kin.set(one, kin);
    return kin;
  }
  /** All that is tied to a document in any way, itself among them, or `null` as soon as one of them is held. */
  wholeOf(document: string, isHeld: (one: string) => boolean): ReadonlySet<string> | null {
    const all = new Set([document]);
    for (let ahead = [document]; ahead.length > 0; ) {
      if (ahead.some((one) => isDocument(one) && isHeld(one))) return null;
      this.read(ahead);
      const next = ahead.flatMap((one) => Object.values(this.at(one)).flatMap((others) => [...others]));
      ahead = [...new Set(next)].filter((one) => !all.has(one));
      for (const one of ahead) all.add(one);
    }
    return all;
  }
  /** What a page or an archive has in it, at any depth, by every document of those bytes. */
  private insideOf(document: string): ReadonlySet<string> {
    const inside = this.inside.get(document) ?? this.reach([document], ["within", "same"]);
    this.inside.set(document, inside);
    return inside;
  }

  /** The documents that may hold a document's text, or whose text it may hold, at places that can't be told; one may be
   *  given more than once, and so may one of its own bytes. What it may be covered in is given by `coveredIn`. */
  *along(document: string, isAbove: boolean): Generator<string> {
    const kin = this.kinOf(document);
    yield* this.reach(kin, UP);
    if (!isAbove) yield* this.reach(kin, DOWN);
  }
  /** Of a page or an archive that has a file in it and stands in a redacted copy too, or is one: what the other has in
   *  the place of that file, where it hasn't the file itself, and so on from there. Nothing says which, so each that
   *  differs may be it. All files that stand in the same forms are given the one set, in which some may be the file's own.
   *  The kept part of a register's file goes by where that file stands, and by no place of its own. */
  coveredIn(document: string, isAbove: boolean): ReadonlySet<string> {
    // The forms of a page or an archive are compared once, by the file nearest to the document.
    const compared = new Set<ReadonlySet<string>>();
    let ahead = this.standingsOf(this.reach(this.kinOf(document), ["of", "same", "alike"]), compared);
    if (!ahead.some(isLacking)) return NONE;
    const key = JSON.stringify([isAbove, ahead.map(({ having }) => having)]);
    const known = this.unlike.get(key);
    if (known !== undefined) return known;
    const found = new Set<string>();
    while (ahead.length > 0) {
      const next = new Set<string>();
      for (const standing of ahead)
        for (const one of this.differing(standing))
          if (!found.has(one)) {
            found.add(one);
            next.add(one);
          }
      ahead = this.standingsOf(next, compared);
    }
    const all = isAbove ? found : this.reach(found, ["kept"]);
    this.unlike.set(key, all);
    return all;
  }
  /** In which forms of each page or archive that has more than one some files stand, one of them for each. */
  private standingsOf(files: ReadonlySet<string>, compared: Set<ReadonlySet<string>>): readonly Standing[] {
    this.reach(files, ["around", "same"]);
    const found: Standing[] = [];
    for (const file of files) {
      const around = this.reach([file], ["around", "same"]);
      for (const one of around) {
        const forms = this.kinOf(one);
        if (forms.size === 1 || forms.has(file) || compared.has(forms)) continue;
        compared.add(forms);
        found.push({ forms, having: [...forms].filter((form) => around.has(form)).sort() });
      }
    }
    return found;
  }
  /** What stands in the forms that haven't a file, and in none of those that have it. */
  private *differing({ forms, having }: Standing): Generator<string> {
    const own = new Set(having.flatMap((form) => [...this.insideOf(form)]));
    const others = new Set(
      [...forms].filter((form) => !having.includes(form)).flatMap((form) => [...this.insideOf(form)]),
    );
    this.reach(others, ["same", "alike"]);
    for (const other of others)
      if (!forms.has(other) && !own.has(other)) for (const like of this.kinOf(other)) if (!own.has(like)) yield like;
  }
}
const isLacking = ({ forms, having }: Standing): boolean => having.length < forms.size;
const sidesOf = (way: Tie["way"]): readonly [up: Side, down: Side] => {
  if (way === "same_bytes") return ["same", "same"];
  if (way === "register_part") return ["of", "kept"];
  return way === "redacted" ? ["alike", "alike"] : ["around", "within"];
};

/** How what is held stands to these documents and files. */
function tiesHeld(state: State, asked: readonly string[]): readonly Tie[] {
  const { capturing } = state.given;
  const documents = asked.filter(isDocument) as Id<string>[];
  const ties: Tie[] = documents.length === 0 ? [] : [...tiesOf(capturing, documents)];
  const files = asked.flatMap((one) => digestIn(one) ?? []);
  if (files.length === 0 && state.read === null) return ties;
  const own = digestsOf(capturing, documents);
  const read = state.read?.of(documents, [...new Set([...own.values(), ...files])]) ?? [];
  const having = [
    ...files.flatMap((file) =>
      holdersOf(capturing, file).map(({ document }) => ({ file, document: String(document) })),
    ),
    ...read.flatMap(({ as, file, document }) => (as === "source" ? [{ file, document }] : [])),
  ];
  const digests = digestsOf(
    capturing,
    having.map(({ document }) => document),
  );
  for (const { file, document } of having)
    ties.push(
      digests.get(document) === file
        ? { document, source: fileOf(file), way: "same_bytes" }
        : { document: fileOf(file), source: document, way: "part" },
    );
  const known = new Set(read.map(({ file }) => file));
  for (const [document, file] of own)
    if (known.has(file)) ties.push({ document, source: fileOf(file), way: "same_bytes" });
  for (const { as, document, file } of read)
    if (as === "kept") ties.push({ document, source: fileOf(file), way: "register_part" });
  return ties;
}

/** Writes down, before a document goes, what of its line only its own arrivals and bytes tell: what it was made from,
 *  who has its bytes, and, by their marks, its own file and those it named, a document or not, where no arrival held
 *  says that they came out of it. Each is written with the one it is of and by its way, so that what goes on is judged
 *  as it was while the document stood. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function leaveLine(w: Writing): void {
  const { document, state } = w;
  const { capturing } = state.given;
  const own = digestsOf(capturing, [document]).get(document);
  const held = tiesHeld(state, [document]);
  const came = held.filter((tie) => tie.source === document && sidesOf(tie.way)[1] === "within" && tie.way !== "part");
  const told = new Set(
    digestsOf(
      capturing,
      came.map((tie) => tie.document),
    ).values(),
  );
  const ties: Tie[] = held.filter((tie) => tie.document === document || !isDocument(tie.document));
  if (own !== undefined && isFileNeeded(state, document, held))
    ties.push({ document, source: fileOf(own), way: "same_bytes" });
  for (const sha of filesIn(capturing, document))
    if (!told.has(sha)) ties.push({ document: fileOf(sha), source: document, way: "part" });
  const lost = new Map<string, readonly Tie[]>();
  for (const tie of ties) {
    const other = tie.document === document ? tie.source : tie.document;
    lost.set(other, [...(lost.get(other) ?? []), tie]);
  }
  if (lost.size > 0) {
    const seal = sealDrawn(w);
    for (const [other, of] of lost) {
      const { gone, other: to, said } = seal.close(document, other, of);
      w.run(
        sql`INSERT OR IGNORE INTO ${GONE_LINE} (gone, other, said, under) VALUES (${gone}, ${to}, ${said}, ${seal.name})`,
      );
    }
  }
  const seal = sealHeld(state);
  if (seal !== null) for (const mark of marksDone(state, seal, [document], document)) dropMark(w.run.bind(w), mark);
}

/** Whether the same file, come in again, has to be known for that of a document that goes. It hasn't where nothing is
 *  declared from the document and it stood only in pages and archives that are held and name the file themselves, which
 *  then tell of it as they did, and write its mark down as they go. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
function isFileNeeded(state: State, document: string, held: readonly Tie[]): boolean {
  const naming = new Set(held.flatMap((tie) => (tie.document === document && tie.way === "part" ? [tie.source] : [])));
  return (
    held.some((tie) => tie.document !== document || !naming.has(tie.source)) ||
    keptIn(state)(document) ||
    new Line(state).leftOf([document]).length > 0
  );
}
/** Tells whether a text is declared from a document as kept; of any, until something tells which are. */
const keptIn = (state: State): ((document: string) => boolean) => {
  if (state.kept === null) return () => true;
  const read = state.kept();
  return (document) => (read?.(document) ?? null) !== null;
};

// ---- when it goes ----

const dropMark = (run: (statement: Statement) => unknown, mark: string): void => {
  run(sql`DELETE FROM ${GONE_LINE} WHERE gone = ${mark}`);
  run(sql`DELETE FROM ${GONE_LINE} WHERE other = ${mark}`);
};
/** The marks of what is written of the lines of some documents, where no document of the line is held any more, but for
 *  one that is going, and no text is declared from one as kept. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function marksDone(state: State, seal: Seal, from: Iterable<string>, going: string | null): readonly string[] {
  const line = new Line(state);
  const isKept = keptIn(state);
  line.read(from);
  const [looked, done] = [new Set<string>(), new Set<string>()];
  for (const document of from) {
    if (looked.has(document)) continue;
    const all = line.wholeOf(document, (one) => one !== going && state.isHeld(one as Id<string>));
    if (all === null) continue;
    for (const one of all) looked.add(one);
    const documents = [...all].filter(isDocument);
    if (!documents.some(isKept)) for (const one of documents) done.add(seal.markOf(one));
  }
  return [...done];
}

/** How long after one look the next one is. */
const DAY = 24 * 60 * 60_000;
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const tiesKept: typeof C.tiesKept = (text) => {
  const state = State.of(text);
  const [last] = state.rows(sql`SELECT looked FROM ${LINE_KEY} WHERE EXISTS (SELECT 1 FROM ${GONE_LINE})`);
  if (last === undefined) return null;
  return {
    next: instantAt(last.looked === null ? 0 : Date.parse(String(last.looked)) + DAY, "millisecond"),
    look: (open) => {
      const tx = joinTransaction(open, state.given.store);
      const run = (statement: Statement): unknown => must(runAs(tx, statement), "a statement");
      const seal = sealHeld(state);
      if (seal === null) return;
      const gone = state
        .rows(sql`SELECT gone, other, said FROM ${GONE_LINE} WHERE under = ${seal.name}`)
        .flatMap((row) => seal.goneIn(row as Sealed));
      for (const mark of marksDone(state, seal, gone, null)) dropMark(run, mark);
      run(sql`UPDATE ${LINE_KEY} SET looked = ${state.instant()}`);
    },
  };
};
