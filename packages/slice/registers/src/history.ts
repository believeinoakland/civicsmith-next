// What files say of a row, in their order, and what that makes of it: the tables at `RowStanding`, held once as data,
// and the one function that reads them. Pure.
import type { RowStanding } from "../contract.ts";

/** What one file says of one row: that it has it, reading as one text (`null` where that text went with an expunged
 *  document); that it is gone; or that it was looked for and not found. `unkept` is a row that a reading found otherwise
 *  and hasn't kept yet, of which the file says nothing until then. */
export type Did = "reads" | "gone" | "not_found" | "unkept";
export type Say = { readonly file: number; readonly did: Did; readonly text: number | null };
/** The files by which something goes, of one data, in the order it came to: each one's place, `null` out of order. */
export type World = ReadonlyMap<number, number | null>;
type Stands = Exclude<RowStanding["standing"], "not_read">;

/** How a row stands after each thing the next file in order can say of it, by how it stood before. A row that is gone
 *  stays so where a file can't tell so much. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:wwwc20 — A "no" always says which kind it is
export const STANDS: Readonly<Record<Stands, Readonly<Record<Exclude<Did, "unkept">, Stands>>>> = Object.freeze({
  stands: { reads: "stands", gone: "gone", not_found: "not_found" },
  gone: { reads: "stands", gone: "gone", not_found: "gone" },
  not_found: { reads: "stands", gone: "gone", not_found: "not_found" },
});

/** What is told of a row as it moves, by how it stood and stands; `changed` comes before any of it, where what it reads
 *  is another. */
export const TOLD: Readonly<Record<Stands, Readonly<Record<Stands, "gone" | "not_found" | "came_back" | null>>>> =
  Object.freeze({
    stands: { stands: null, gone: "gone", not_found: "not_found" },
    gone: { stands: "came_back", gone: null, not_found: "not_found" },
    not_found: { stands: "came_back", gone: "gone", not_found: null },
  });

/** What the files up to a place say together: the text by which the last that had it did, `null` where that went with an
 *  expunged document, for it read otherwise than any before; what the last of them says; and how the row stands by all
 *  of them, `null` where none speaks. */
export type Until = { readonly did: Did | null; readonly text: number | null; readonly standing: Stands | null };
/** How a row stands after what one more file says of it. */
export const standsAfter = (standing: Stands | null, did: Exclude<Did, "unkept">): Stands =>
  STANDS[standing ?? "stands"][did];

const placed = (says: readonly Say[], world: World): readonly (Say & { readonly place: number })[] =>
  says
    .flatMap((say) => {
      const place = world.get(say.file);
      return place === undefined || place === null || say.did === "unkept" ? [] : [{ ...say, place }];
    })
    .sort((a, b) => a.place - b.place);

/** What was said of a row just before a place; of `null`, the end, by all files in order. */
export function until(says: readonly Say[], world: World, place: number | null): Until {
  const before = placed(says, world).filter((say) => place === null || say.place < place);
  const last = before.at(-1);
  const read = before.findLast(({ did }) => did === "reads");
  let standing: Stands | null = null;
  for (const { did } of before) standing = standsAfter(standing, did as Exclude<Did, "unkept">);
  return { did: last?.did ?? null, text: read?.text ?? null, standing };
}

/** One version of a row (`RowVersion`): its text, the first file in order that has it so, and where it stands. */
export type Run = { readonly text: number; readonly from: number; readonly order: "last" | "earlier" | "out_of_order" };
export type History = {
  /** The last in order first, then the earlier, then those out of order as their files were read. */
  readonly runs: readonly Run[];
  readonly standing: Stands;
  /** The last file in order that something is written of the row by. */
  readonly speaks: number | null;
};

/** A row's versions and how it stands, by what every file says of it. `alike` says whether two texts read the same. A
 *  file that has no such row ends no version, since the row comes back as it was. */
// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
export function historyOf(says: readonly Say[], world: World, alike: (a: number, b: number) => boolean): History {
  const inOrder = placed(says, world);
  let standing: Stands = "stands";
  const runs: { text: number; from: number }[] = [];
  for (const { did, text, file } of inOrder) {
    standing = standsAfter(standing, did as Exclude<Did, "unkept">);
    if (did !== "reads" || text === null) continue;
    const last = runs.at(-1);
    if (last === undefined || !alike(last.text, text)) runs.push({ text, from: file });
  }
  const last = runs.at(-1)?.text ?? null;
  const broughtIn = [...world.keys()];
  const beside = says
    .filter(({ file, did }) => did === "reads" && world.get(file) === null)
    .sort((a, b) => broughtIn.indexOf(a.file) - broughtIn.indexOf(b.file))
    .flatMap(({ text, file }) => (text === null || (last !== null && alike(last, text)) ? [] : [{ text, from: file }]))
    .filter((one, at, all) => all.findIndex(({ text }) => text === one.text) === at);
  return {
    runs: [
      ...runs.reverse().map((run, at) => ({ ...run, order: at === 0 ? ("last" as const) : ("earlier" as const) })),
      ...beside.map((run) => ({ ...run, order: "out_of_order" as const })),
    ],
    standing,
    speaks: inOrder.at(-1)?.file ?? null,
  };
}
