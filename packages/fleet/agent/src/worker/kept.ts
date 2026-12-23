// What an object keeps in its own storage: values, and texts of any length in as many pieces as they take.

/** One value holds two million bytes at most, and a character may take two. */
const PIECE = 900_000;
/** The most values one writing takes. */
const AT_ONCE = 128;

export type Storage = Pick<DurableObjectStorage, "get" | "put" | "delete" | "list" | "setAlarm" | "deleteAlarm">;

/** One writing of several values: all of them are there afterward or, were the object stopped, none. */
export type Writing = { readonly put?: { readonly [key: string]: unknown }; readonly drop?: readonly string[] };

const piece = (key: string, n: number): string => `${key}#${n}`;

/** A text as the values it is kept in. */
export function inPieces(key: string, text: string): { readonly [key: string]: unknown } {
  const count = Math.ceil(text.length / PIECE);
  const pieces = Array.from({ length: count }, (_, n) => [piece(key, n), text.slice(n * PIECE, (n + 1) * PIECE)]);
  return { [key]: count, ...Object.fromEntries(pieces) };
}

export const piecesOf = (key: string, count: number | undefined): readonly string[] => [
  key,
  ...Array.from({ length: count ?? 0 }, (_, n) => piece(key, n)),
];

export async function textAt(storage: Storage, key: string): Promise<string | null> {
  const count = await storage.get<number>(key);
  if (count === undefined) return null;
  const pieces: string[] = [];
  for (let n = 0; n < count; n++) pieces.push((await storage.get<string>(piece(key, n))) ?? "");
  return pieces.join("");
}

/** Writes and drops at once. The platform makes one of all that is asked of storage with nothing awaited between. */
export async function write(storage: Storage, { put = {}, drop = [] }: Writing): Promise<void> {
  const asked: Promise<unknown>[] = [];
  for (let at = 0; at < drop.length; at += AT_ONCE) asked.push(storage.delete(drop.slice(at, at + AT_ONCE)));
  const entries = Object.entries(put);
  for (let at = 0; at < entries.length; at += AT_ONCE)
    asked.push(storage.put(Object.fromEntries(entries.slice(at, at + AT_ONCE))));
  await Promise.all(asked);
}
