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
//   the same, by way of a redacted copy of that page or       down to those that don't stand  none that can be told
//   archive, or of its original                               in both, one of which it may be
import {
  type Arrived,
  arrivalsOf,
  arrivalsUntold,
  cameAgainFrom,
  copiesOf,
  holdersOf,
  madeFrom,
} from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readBundle } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type { State, Writing } from "./state.ts";
import { GONE_LINE } from "./tables.ts";

/** How one document came of another: as capture says it, or by a way that no arrival tells; or that it had its bytes. */
type Way = Arrived["came"] | "untold" | "same";
/** What stands next to a document: those of its bytes; those that hold its text otherwise, or whose text it holds; the
 *  pages and archives it came out of; and what came out of it, as a page or an archive. `left`: it was expunged, and what
 *  its line was is written down here. */
export type Beside = Readonly<Record<"same" | "alike" | "around" | "within", readonly string[]>> & {
  readonly left: boolean;
};
export type Line = (document: string) => Beside;

function grouped<K, T>(items: readonly T[], keyOf: (item: T) => K): ReadonlyMap<K, readonly T[]> {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const group = groups.get(keyOf(item));
    if (group === undefined) groups.set(keyOf(item), [item]);
    else group.push(item);
  }
  return groups;
}

/** Where a document comes from, each time its bytes came of another. */
function sourcesOf({ given }: State, id: Id<string>): readonly { readonly other: string; readonly way: Way }[] {
  const came = arrivalsOf(given.capturing, id);
  return [
    ...came.flatMap(({ came: way, from }) => (from === null ? [] : [{ other: from as string, way: way as Way }])),
    ...arrivalsUntold(given.capturing, id).map((other) => ({ other, way: "untold" as const })),
  ];
}

/** Reads what stands next to a document, once for each while it is kept. A page that has a document's file as a part
 *  though no arrival says so is found where a call is given that sees the document. With `leaving` it is read as it will
 *  be in a team's copy put back once that document, held now, is expunged. */
export function lineOf(state: State, ctx: CallContext | null, leaving: string | null = null): Line {
  const { capturing, record } = state.given;
  const known = new Map<string, Beside>();
  const gone = state
    .rows(leaving === null ? sql`SELECT gone, other, way FROM ${GONE_LINE}` : sql`SELECT NULL WHERE 0`)
    .map((row) => ({ gone: String(row.gone), other: String(row.other), way: row.way as Way }));
  const byGone = grouped(gone, (row) => row.gone);
  const byOther = grouped(gone, (row) => row.other);
  const homes = (id: Id<string>): readonly string[] => {
    const view = ctx === null ? null : readBundle(record, ctx, id);
    const files = view?.ok ? view.value.files : [];
    return files.flatMap((file) =>
      file.held === "large" ? holdersOf(capturing, file.sha256).map((one) => one.document) : [],
    );
  };
  // By a way untold the source is a page or an archive, or an original that gave way and so is held no more. One that is
  // held no more is taken for an original, from which more is followed; and so is one that a register's part came of.
  const isAlike = (way: Way, source: string, made: string): boolean =>
    way === "redacted" ||
    way === "register_part" ||
    (way === "untold" && (!state.isHeld(source as Id<string>) || state.isRegisterFile(made as Id<string>)));
  const read = (document: string): Beside => {
    const id = document as Id<string>;
    const isLeaving = document === leaving;
    const stays = (other: string): boolean => other !== leaving;
    const [was, of] = [byGone.get(document) ?? [], byOther.get(document) ?? []];
    const same = [
      ...(isLeaving ? [] : copiesOf(capturing, id).filter(stays)),
      ...was.flatMap(({ way, other }) => (way === "same" ? [other] : [])),
      ...of.flatMap(({ way, gone }) => (way === "same" ? [gone] : [])),
    ];
    const from = [...(isLeaving ? [] : sourcesOf(state, id)), ...was.filter(({ way }) => way !== "same")];
    const made = [
      ...[...madeFrom(capturing, id), ...cameAgainFrom(capturing, id)].map((one) => ({
        other: one.document as string,
        way: one.as as Way,
      })),
      ...of.flatMap(({ way, gone }) => (way === "same" ? [] : [{ other: gone, way }])),
    ].filter(({ other }) => stays(other));
    const [up, down] = [
      grouped(from, ({ other, way }) => isAlike(way, other, document)),
      grouped(made, ({ other, way }) => isAlike(way, document, other)),
    ];
    const namesOf = (some: readonly { readonly other: string }[] | undefined) => (some ?? []).map(({ other }) => other);
    const alike = [...namesOf(up.get(true)), ...namesOf(down.get(true))];
    const pages = homes(id).filter((home) => home !== document && !same.includes(home) && !alike.includes(home));
    return {
      same,
      alike,
      around: [...new Set([...namesOf(up.get(false)), ...pages])],
      within: namesOf(down.get(false)),
      left: was.length > 0,
    };
  };
  return (document) => {
    const beside = known.get(document) ?? read(document);
    known.set(document, beside);
    return beside;
  };
}

/** A document and all that hold its bytes, one expunged that another was written down for among them. */
export function sameAs(line: Line, document: string): ReadonlySet<string> {
  const all = new Set([document]);
  for (const one of all) for (const copy of line(one).same) all.add(copy);
  return all;
}

/** The most documents one line is followed through. */
const LINE_MAX = 500;
/** Where the following stands: at a document reached by copies alone; within a page or an archive it went down into;
 *  or around the document, at one it went up to, with the file it went up from and whether this is another than that,
 *  by a redacted copy. */
type At = {
  readonly document: string;
  readonly by: "copies" | "within" | { readonly file: string; readonly up: string; readonly other: boolean };
};

/** The documents that may hold a document's text, or whose text it may hold, at places that can't be told, each once or
 *  more; and `null` at last where the line goes on past what is followed. */
export function* along(line: Line, document: string): Generator<string | null> {
  const isIn = (file: string, all: ReadonlySet<string>): boolean =>
    [...sameAs(line, file)].some((one) => line(one).around.some((around) => all.has(around)));
  function next({ document: here, by }: At): readonly At[] {
    const { same, alike, around, within } = line(here);
    const isAround = typeof by === "object";
    const copies = same.map((one) => ({ document: one, by }));
    const others = alike.map((one) => ({
      document: one,
      by: isAround ? { ...by, other: !sameAs(line, by.up).has(one) } : by,
    }));
    const up =
      by === "within" ? [] : around.map((one) => ({ document: one, by: { file: here, up: one, other: false } }));
    // A file that stands in a page or an archive and in its redacted copy too is no other file covered.
    const isTurned = isAround && by.other && !isIn(by.file, sameAs(line, here));
    const down = isAround ? within.filter((one) => isTurned && !isIn(one, sameAs(line, by.up))) : within;
    return [...copies, ...others, ...up, ...down.map((one) => ({ document: one, by: "within" as const }))];
  }
  const met = new Set<string>();
  const ahead: At[] = [{ document, by: "copies" }];
  for (const at of ahead) {
    const { by } = at;
    const mark = `${at.document} ${typeof by === "object" ? `${by.file} ${by.up} ${by.other}` : by}`;
    if (met.has(mark)) continue;
    if (met.size === LINE_MAX) return yield null;
    met.add(mark);
    yield at.document;
    ahead.push(...next(at));
  }
}

/** Writes down, before a document goes, what of its line only its own arrivals and bytes tell: what it was made from, and
 *  who has its bytes, `had` the documents since expunged among them, and itself always. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function leaveLine(w: Writing, same: readonly string[], had: readonly string[]): void {
  const all = [w.document, ...same, ...had].map((other) => ({ other, way: "same" as const }));
  for (const { other, way } of [...sourcesOf(w.state, w.document), ...all])
    w.run(sql`INSERT OR IGNORE INTO ${GONE_LINE} (gone, other, way) VALUES (${w.document}, ${other}, ${way})`);
}
