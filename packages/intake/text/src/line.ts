// Which documents may hold the text of another: those of the same bytes, those it was made from and those made from it, up
// and down the line. Capture says it of the documents held; what goes with one that is expunged is written down here.
//
// Whether what was declared from the one is looked for in the other, by the way that leads there:
//
//   way                                                       followed                        at what place
//   the same bytes                                            always                          the same
//   a redacted copy, the kept part of a register's file       up and down                     none that can be told
//   a page's part, an archive's file                          up, and then on up; down, and   none that can be told
//                                                             then on down
//   up to a page or an archive, and down to its other files   never: each has its own text
//   the same, by way of a redacted copy of that page or       down to those that stand in     none that can be told
//   archive, or of its original, where the file itself        the one and not in the other,
//   doesn't stand                                             one of which it may be
//
// No line is cut short, however long: what stands next to a document is read once, and for as many at once as are met.
import { tiesOf } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { State, Writing } from "./state.ts";
import { GONE_LINE } from "./tables.ts";

/** What stands next to a document: those of its bytes; those that hold its text otherwise, or whose text it holds; the
 *  pages and archives it came out of; and what came out of it, as a page or an archive. */
type Side = "same" | "alike" | "around" | "within";
type Beside = Readonly<Record<Side, Set<string>>> & {
  /** Whether it was expunged, and what its line was is written down here. */
  left: boolean;
};

/** The documents tied to one another, read as they are met, once for each while this is kept. */
export class Line {
  private readonly state: State;
  private readonly leaving: string | null;
  private readonly known = new Map<string, Beside>();
  private readonly kin = new Map<string, ReadonlySet<string>>();
  private readonly inside = new Map<string, ReadonlySet<string>>();
  /** With `leaving` it is read as it will be in a team's copy put back once that document, held now, is expunged. */
  constructor(state: State, leaving: string | null = null) {
    this.state = state;
    this.leaving = leaving;
  }

  private read(documents: Iterable<string>): void {
    const fresh = [...documents].filter((one) => !this.known.has(one));
    if (fresh.length === 0) return;
    for (const one of fresh)
      this.known.set(one, { same: new Set(), alike: new Set(), around: new Set(), within: new Set(), left: false });
    const put = (document: string, source: string, way: string): void => {
      const [up, down]: readonly [Side, Side] =
        way === "same_bytes"
          ? ["same", "same"]
          : way === "redacted" || way === "register_part"
            ? ["alike", "alike"]
            : ["around", "within"];
      this.known.get(document)?.[up].add(source);
      this.known.get(source)?.[down].add(document);
    };
    const { leaving } = this;
    // Its own arrivals and its bytes go with a document; what was made of it still names it.
    for (const { document, source, way } of tiesOf(this.state.given.capturing, fresh as Id<string>[]))
      if (
        leaving === null ||
        (document !== leaving && (source !== leaving || (way !== "same_bytes" && way !== "part")))
      )
        put(document, source, way);
    if (leaving !== null) return;
    const asked = JSON.stringify(fresh);
    for (const row of this.state.rows(
      sql`SELECT gone, other, way FROM ${GONE_LINE} WHERE gone IN (SELECT value FROM json_each(${asked})) UNION SELECT gone, other, way FROM ${GONE_LINE} WHERE other IN (SELECT value FROM json_each(${asked}))`,
    )) {
      const [gone, other] = [String(row.gone), String(row.other)];
      const beside = this.known.get(gone);
      if (beside !== undefined) beside.left = true;
      if (row.way === "holds") put(other, gone, "part");
      else if (gone !== other) put(gone, other, String(row.way));
    }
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
      const before = all.size;
      for (const one of ahead) for (const side of sides) for (const other of this.at(one)[side]) all.add(other);
      ahead = [...all].slice(before);
    }
    return all;
  }

  /** Whether a document was expunged, and what its line was is written down here. */
  isLeft(document: string): boolean {
    return this.at(document).left;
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
  /** What a page or an archive has in it, at any depth, by every document of those bytes. */
  private insideOf(document: string): ReadonlySet<string> {
    const inside = this.inside.get(document) ?? this.reach([document], ["within", "same"]);
    this.inside.set(document, inside);
    return inside;
  }

  /** The documents that may hold a document's text, or whose text it may hold, at places that can't be told; one may be
   *  given more than once, and so may one of its own bytes. */
  *along(document: string): Generator<string> {
    const kin = this.kinOf(document);
    yield* this.reach(kin, ["around", "same", "alike"]);
    yield* this.reach(kin, ["within", "same", "alike"]);
    yield* this.covered(document, kin);
  }
  /** Of a page or an archive that has a file in it and stands in a redacted copy too, or is one: what the other has in
   *  the place of that file, where it hasn't the file itself. Nothing says which, so each that differs may be it. */
  private *covered(document: string, kin: ReadonlySet<string>): Generator<string> {
    const files = new Set([document, ...kin]);
    // The forms of a page or an archive are compared once, by the file nearest to the document.
    const compared = new Set<string>();
    for (const file of files) {
      const around = this.reach([file], ["around", "same"]);
      for (const one of around) {
        const forms = this.kinOf(one);
        if (forms.has(file) || compared.has(one)) continue;
        for (const form of forms) compared.add(form);
        const lacking = [...forms].filter((form) => !around.has(form));
        if (lacking.length === 0) continue;
        const having = [...forms].filter((form) => around.has(form)).map((form) => this.insideOf(form));
        for (const form of lacking)
          for (const other of this.insideOf(form)) {
            if (forms.has(other) || having.some((files) => files.has(other))) continue;
            for (const like of this.kinOf(other)) {
              if (files.has(like) || having.some((files) => files.has(like))) continue;
              files.add(like);
              yield like;
            }
          }
      }
    }
  }
}

/** Writes down, before a document goes, what of its line only its own arrivals and bytes tell: what it was made from;
 *  which documents were its parts, as `holds`; who has its bytes, `had` those of them that were expunged before their
 *  line was written; and itself always. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function leaveLine(w: Writing, had: readonly string[]): void {
  const { document, state } = w;
  // Of what was made of it, only the parts that no arrival tells of are lost with it.
  const own = tiesOf(state.given.capturing, [document]).flatMap((tie) =>
    tie.document === document ? [tie] : tie.way === "part" ? [{ source: tie.document, way: "holds" }] : [],
  );
  const same = [document, ...had].map((source) => ({ source, way: "same_bytes" }));
  for (const { source, way } of [...own, ...same])
    w.run(sql`INSERT OR IGNORE INTO ${GONE_LINE} (gone, other, way) VALUES (${document}, ${source}, ${way})`);
}
