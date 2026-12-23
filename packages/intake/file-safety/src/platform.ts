// What file safety uses of the platform beside what it is given at startup: its timers, its text decoder and its reader of base64. Workers
// and Node both provide them on `globalThis`, read at each call.
interface Platform {
  readonly setTimeout: (callback: () => void, milliseconds: number) => unknown;
  readonly clearTimeout: (handle: unknown) => void;
  readonly atob: (text: string) => string;
  readonly TextDecoder: new (label: "latin1") => { decode(bytes: Uint8Array): string };
}

const platform = (): Platform => globalThis as unknown as Platform;

/** The bytes as characters of one byte each, for finding markup in a file whatever its encoding. */
export const latin1 = (bytes: Uint8Array): string => new (platform().TextDecoder)("latin1").decode(bytes);

/** The bytes that a text of base64 stands for, as characters of one byte each. */
export const fromBase64 = (text: string): string => platform().atob(text);

/** A wait of so many milliseconds that can be given up. */
export function timer(milliseconds: number): { readonly ended: Promise<void>; stop(): void } {
  let handle: unknown;
  const ended = new Promise<void>((resolve) => {
    handle = platform().setTimeout(() => resolve(), milliseconds);
  });
  return { ended, stop: () => platform().clearTimeout(handle) };
}
