// The fields of a form in a Word file. What a drop-down list shows stands in no text: the file keeps the list's entries
// and which of them is chosen beside the field's mark.

import { decoder } from "../platform.ts";

/** The most bytes a field's own record may take; a list's entries are few and short. */
const MOST = 64 * 1024;
const DROP_DOWN = 2;
/** The choice that stands for none made, so that the list shows its own first. */
const UNCHOSEN = 25;

/** The entry a drop-down list shows, by where the field's record is in the data stream; empty for a list without one,
 * null where the record is not what its format allows. */
export async function chosenEntry(
  read: (offset: number, length: number) => Promise<Uint8Array | null>,
  at: number,
): Promise<string | null> {
  const head = await read(at, 6);
  if (head === null || head.length < 6) return null;
  const size = new DataView(head.buffer, head.byteOffset, 6);
  const [whole, before] = [size.getUint32(0, true), size.getUint16(4, true)];
  if (whole < before || whole - before > MOST) return null;
  const b = await read(at + before, whole - before);
  if (b === null || b.length < 12) return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const flags = v.getUint16(4, true);
  if (v.getUint32(0, true) !== 0xffffffff || (flags & 3) !== DROP_DOWN) return null;

  let from = 10;
  const number = (): number => {
    const n = from + 2 <= b.length ? v.getUint16(from, true) : 0;
    from += 2;
    return n;
  };
  // Each text stands behind its length, and a zero ends it.
  const pass = (): void => {
    const length = 2 * number();
    from += length + 2;
  };
  pass(); // the field's name
  const first = number();
  // The form of its text, two helps, and the macros run on entering and on leaving it.
  for (let n = 0; n < 5; n++) pass();
  const wide = number() === 0xffff;
  const count = number();
  const extra = number();
  const stated = (flags >>> 2) & 0x1f;
  const chosen = stated === UNCHOSEN ? first : stated;
  if (!wide || from > b.length) return null;
  if (count === 0) return "";
  if (chosen >= count) return null;
  for (let n = 0; n < chosen && from < b.length; n++) {
    const length = 2 * number();
    from += length + extra;
  }
  const length = 2 * number();
  if (from + length > b.length) return null;
  return decoder("utf-16le")?.decode(b.subarray(from, from + length)) ?? null;
}
