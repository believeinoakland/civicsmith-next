// A release held to what its source makes now.
import type { Assembled, ReadFile } from "../contract.ts";
import { BESIDE } from "./names.ts";
import { sameBytes } from "./read.ts";

// canon:zfq92v — A committed built artifact must be exactly what its source builds; a stale artifact fails and does not ship
export async function staleFiles(
  read: ReadFile,
  places: readonly string[],
  { files }: Assembled,
): Promise<readonly string[]> {
  // What the release holds and the source does not make, whether its list names it or not.
  const stale = new Set(places.filter((place) => !files.has(place) && !BESIDE.includes(place)));
  for (const [place, now] of files) {
    const held = await read(place);
    if (held === null || !sameBytes(held, now)) stale.add(place);
  }
  return [...stale].sort();
}
