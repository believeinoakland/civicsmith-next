// A colour profile (ICC.1) that a copy is shown by, without what else it tells: who made it, for which device, when and
// in what words. Its header is written afresh, and of its tags those alone are copied that say how the numbers become
// colours. The two a profile must have besides, its name and its copyright, are written the same for every one.

import { concat, latin1 } from "../bytes.ts";

const COLOUR_TAGS = new Set(
  "rXYZ gXYZ bXYZ wtpt bkpt chad rTRC gTRC bTRC kTRC A2B0 A2B1 A2B2 B2A0 B2A1 B2A2 cicp".split(" "),
);
/** The kinds of data such a tag holds: numbers alone. */
const NUMBERS = new Set(["XYZ ", "curv", "para", "sf32", "mft1", "mft2", "mAB ", "mBA ", "cicp"]);
const TAGS_MAX = 100;
const NAME = "Color profile";
/** More than the name, the copyright, their places in the table and what fills up each tag's body come to. */
const OWN_WORDS_MAX = 512;

const u32 = (d: Uint8Array, p: number): number =>
  d[p]! * 0x1000000 + ((d[p + 1]! << 16) | (d[p + 2]! << 8) | d[p + 3]!);
const be32 = (v: number): number[] => [v >>> 24, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff];
const letters = (s: string): number[] => [...s].map((c) => c.charCodeAt(0));

/** A text tag in the form of the profile's version. */
function textTag(version: number, tag: "desc" | "cprt"): Uint8Array {
  const text = letters(NAME);
  const none = [0, 0, 0, 0];
  if (version >= 4) {
    const wide = text.flatMap((c) => [0, c]);
    const head = [...letters("mluc"), ...none, ...be32(1), ...be32(12), ...letters("enUS"), ...be32(wide.length)];
    return Uint8Array.from([...head, ...be32(28), ...wide]);
  }
  if (tag === "cprt") return Uint8Array.from([...letters("text"), ...none, ...text, 0]);
  const rest = new Array<number>(4 + 4 + 2 + 1 + 67).fill(0);
  return Uint8Array.from([...letters("desc"), ...none, ...be32(text.length + 1), ...text, 0, ...rest]);
}

/** The profile without what else it tells, or null where it can't be read, and then none is carried. */
export function bareProfile(d: Uint8Array): Uint8Array | null {
  if (d.length < 132 || latin1(d, 36, 4) !== "acsp") return null;
  const count = u32(d, 128);
  const tableEnd = 132 + 12 * count;
  if (count > TAGS_MAX || tableEnd > d.length) return null;
  const version = d[8]!;
  const tags: { name: string; from: number | null; body: Uint8Array }[] = [];
  for (let i = 0; i < count; i++) {
    const e = 132 + 12 * i;
    const name = latin1(d, e, 4);
    if (!COLOUR_TAGS.has(name)) continue;
    const [from, size] = [u32(d, e + 4), u32(d, e + 8)];
    if (size < 8 || from < tableEnd || from + size > d.length || !NUMBERS.has(latin1(d, from, 4))) return null;
    if (tags.some((tag) => tag.name === name)) return null;
    tags.push({ name, from, body: d.subarray(from, from + size) });
  }
  if (tags.length === 0) return null;
  const all = [
    ...(["desc", "cprt"] as const).map((name) => ({ name, from: null, body: textTag(version, name) })),
    ...tags,
  ];
  const head = new Uint8Array(128);
  // Its version, its class, the two colour spaces, the signature every profile has, the intent and the light it is for.
  for (const [from, to] of [[8, 24] as const, [36, 40] as const, [64, 80] as const])
    head.set(d.subarray(from, to), from);
  const table: number[] = [...be32(all.length)];
  const bodies: Uint8Array[] = [];
  const placed = new Map<string, number>();
  let at = 132 + 12 * all.length;
  for (const { name, from, body } of all) {
    // Tags may share one body, as three equal curves do.
    const key = `${from ?? name} ${body.length}`;
    const known = placed.get(key);
    table.push(...letters(name), ...be32(known ?? at), ...be32(body.length));
    if (known !== undefined) continue;
    placed.set(key, at);
    const padded = Math.ceil(body.length / 4) * 4;
    bodies.push(body, new Uint8Array(padded - body.length));
    at += padded;
    // Bodies that overlap without being one could make of a small profile a copy too large to hold.
    if (at > d.length + OWN_WORDS_MAX) return null;
  }
  head.set(be32(at), 0);
  // A date there must be: the first day of 2000, for every one.
  head.set([2000 >> 8, 2000 & 0xff, 0, 1, 0, 1], 24);
  return concat([head, Uint8Array.from(table), ...bodies]);
}
