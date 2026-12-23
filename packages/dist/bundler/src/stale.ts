// A release held to what its source makes now.
import type { Assembled, ReadFile } from "../contract.ts";
import { LIST } from "./names.ts";
import { textOf } from "./open.ts";
import { listOf, placeOf } from "./statement.ts";

const same = (one: Uint8Array, other: Uint8Array): boolean =>
  one.length === other.length && one.every((byte, at) => byte === other[at]);

// canon:zfq92v — A committed built artifact must be exactly what its source builds; a stale artifact fails and does not ship
export async function staleFiles(read: ReadFile, { files }: Assembled): Promise<readonly string[]> {
  const stale = new Set<string>();
  for (const [place, now] of files) {
    const held = await read(place);
    if (held === null || !same(held, now)) stale.add(place);
  }
  // What the release names and the source no longer makes.
  const list = listOf(textOf((await read(LIST)) ?? new Uint8Array()));
  for (const { script, files: its } of list?.programs ?? [])
    for (const file of [script, ...its]) if (!files.has(placeOf(file))) stale.add(placeOf(file));
  return [...stale].sort();
}
