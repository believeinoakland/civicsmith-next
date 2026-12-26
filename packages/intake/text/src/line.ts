// Which documents may hold the text of another: those of the same bytes, those it was made from and those made from it, up
// and down the line. Capture says it of the documents held; what goes with one that is expunged is written down here.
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
import { tiesOf } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { isAnyLost, type Seal, type Sealed, sealDrawn, sealHeld } from "./sealing.ts";
import type { State, Writing } from "./state.ts";
import { GONE_LINE } from "./tables.ts";

/** A document that has the bytes of another, or came out of it, and how. */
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
  private readonly known = new Map<string, Beside>();
  private readonly kin = new Map<string, ReadonlySet<string>>();
  private readonly inside = new Map<string, ReadonlySet<string>>();
  private readonly unlike = new Map<string, ReadonlySet<string>>();
  constructor(state: State) {
    this.state = state;
  }

  private read(documents: Iterable<string>): void {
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
    for (const tie of [...tiesOf(this.state.given.capturing, fresh as Id<string>[]), ...this.leftOf(fresh)]) {
      const [up, down] = sidesOf(tie.way);
      if (tie.document === tie.source) continue;
      this.known.get(tie.document)?.[up].add(tie.source);
      this.known.get(tie.source)?.[down].add(tie.document);
    }
  }
  /** What was written down of these as one of a tie was expunged. */
  private leftOf(documents: readonly string[]): readonly Tie[] {
    if (this.seal === undefined) this.seal = sealHeld(this.state);
    const { seal } = this;
    if (seal === null) return [];
    const ties: Tie[] = [];
    for (let from = 0; from < documents.length; from += AT_ONCE) {
      const marks = JSON.stringify(documents.slice(from, from + AT_ONCE).map(seal.markOf));
      const rows = this.state.rows(
        sql`SELECT gone, other, said FROM ${GONE_LINE} WHERE gone IN (SELECT value FROM json_each(${marks})) UNION SELECT gone, other, said FROM ${GONE_LINE} WHERE other IN (SELECT value FROM json_each(${marks}))`,
      );
      for (const row of rows) ties.push(...seal.open(row as Sealed));
    }
    return ties;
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
    for (const one of all) {
      if (isHeld(one)) return null;
      for (const others of Object.values(this.at(one))) for (const other of others) all.add(other);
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

/** Writes down, before a document goes, what of its line only its own arrivals and bytes tell: what it was made from,
 *  who has its bytes, and which files it named that no arrival says came out of it. Each is written with the one it is of
 *  and by its way, so that what goes on is judged as it was while the document stood. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function leaveLine(w: Writing): void {
  const { document, state } = w;
  const ties = tiesOf(state.given.capturing, [document]);
  const told = new Set(
    ties.flatMap((tie) =>
      tie.source === document && sidesOf(tie.way)[1] === "within" && tie.way !== "part" ? [tie.document] : [],
    ),
  );
  const lost = new Map<string, Tie[]>();
  for (const tie of ties) {
    const isUp = tie.document === document;
    if (!isUp && (tie.way !== "part" || told.has(tie.document))) continue;
    const other = isUp ? tie.source : tie.document;
    const of = lost.get(other) ?? [];
    lost.set(other, of);
    of.push(tie);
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
  dropLines(w);
}
/** Takes away what is written of a line of which no document is held any more, once this one is gone, and for one of
 *  which no text is declared as kept. Where one still is, that is marked, and looked at again as the next document goes. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function dropLines(w: Writing): void {
  const { state, document } = w;
  const seal = sealHeld(state);
  if (seal === null) return;
  const line = new Line(state);
  const read = state.kept === null ? null : state.kept();
  const isKept = (one: string): boolean => state.kept === null || (read?.(one) ?? null) !== null;
  const waiting = state
    .rows(sql`SELECT gone, other, said FROM ${GONE_LINE} WHERE waits = 1 AND under = ${seal.name}`)
    .flatMap((row) => seal.open(row as Sealed).map((tie) => tie.document));
  const looked = new Set<string>();
  for (const from of [document, ...waiting]) {
    if (looked.has(from)) continue;
    const all = line.wholeOf(from, (one) => one !== document && state.isHeld(one as Id<string>));
    if (all === null) continue;
    for (const one of all) looked.add(one);
    const stays = [...all].some(isKept);
    for (const mark of [...all].map(seal.markOf))
      for (const statement of stays
        ? [sql`UPDATE ${GONE_LINE} SET waits = 1 WHERE gone = ${mark}`]
        : [sql`DELETE FROM ${GONE_LINE} WHERE gone = ${mark}`, sql`DELETE FROM ${GONE_LINE} WHERE other = ${mark}`])
        w.run(statement);
  }
}
