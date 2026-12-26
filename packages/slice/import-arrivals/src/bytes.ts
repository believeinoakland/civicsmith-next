// Bytes read by ranges, and put together.
export type ReadRange = (offset: number, length: number) => Promise<Uint8Array>;

export function joined(...all: readonly Uint8Array[]): Uint8Array {
  if (all.length === 1 && all[0] !== undefined) return all[0];
  const out = new Uint8Array(all.reduce((sum, { length }) => sum + length, 0));
  let at = 0;
  for (const part of all) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}
