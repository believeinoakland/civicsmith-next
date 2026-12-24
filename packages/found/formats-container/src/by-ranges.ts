// A container's directory read from a file that is not held.

import type { Container, ContainerLimitKey, OverLimit, StructureUnreadable } from "../contract.ts";
import { readContainerFrom, sourceOf, Unreadable } from "./zip.ts";

/** A file whose reader answers `null` where it could not read. */
interface ReadFile {
  readonly size: number;
  read(offset: number, length: number): Promise<Uint8Array | null>;
}

// The walk is `readContainer`'s own, so the two judge a file alike. It asks for the window the end record must lie in,
// the ZIP64 records and the directory; a `null` is no bytes to `sourceOf`, as a short answer and a rejection are.
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export async function containerByRanges(
  file: ReadFile,
): Promise<Container | StructureUnreadable | OverLimit<ContainerLimitKey> | null> {
  const source = sourceOf(file);
  if (source === null) return null;
  try {
    return await readContainerFrom(source);
  } catch (e) {
    if (e instanceof Unreadable) return null;
    throw e;
  }
}
