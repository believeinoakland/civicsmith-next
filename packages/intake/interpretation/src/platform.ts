// What of the runtime this package uses, which is compiled without its types.
type Platform = {
  readonly setTimeout: (callback: () => void, milliseconds: number) => unknown;
  readonly TextDecoder: new (label?: string) => { decode(bytes: Uint8Array): string };
};
const platform = (): Platform => globalThis as unknown as Platform;

/** Lets whatever else waits run. */
export const giveWay = (): Promise<void> => new Promise((resolve) => void platform().setTimeout(() => resolve(), 0));
/** Bytes as text in the encoding a label names; `null` for a label that names none. */
export function decoded(bytes: Uint8Array, label: string): string | null {
  try {
    return new (platform().TextDecoder)(label).decode(bytes);
  } catch {
    return null;
  }
}
