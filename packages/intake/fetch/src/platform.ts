// What fetch uses of the platform beside what it is given at startup: the address parser, the text decoder and the
// timers. Workers and Node both provide them on `globalThis`, read at each call.

/** An address as the platform's parser reads it. */
export interface ParsedAddress {
  readonly protocol: string;
  readonly hostname: string;
  readonly port: string;
  readonly origin: string;
  readonly href: string;
  readonly pathname: string;
  username: string;
  password: string;
  search: string;
  hash: string;
  toString(): string;
}

interface Platform {
  readonly URL: new (text: string, base?: string) => ParsedAddress;
  readonly TextDecoder: new (label: "utf-8") => { decode(bytes: Uint8Array): string };
  readonly setTimeout: (callback: () => void, milliseconds: number) => unknown;
  readonly clearTimeout: (handle: unknown) => void;
}

export const platform = (): Platform => globalThis as unknown as Platform;

/** An address parsed, relative to a base where one is given; `null` for text that is none. */
export function parseAddress(text: string, base?: string): ParsedAddress | null {
  try {
    return base === undefined ? new (platform().URL)(text) : new (platform().URL)(text, base);
  } catch {
    return null;
  }
}

export const textOf = (bytes: Uint8Array): string => new (platform().TextDecoder)("utf-8").decode(bytes);

/** Waits so many milliseconds; none for zero. */
export const sleep = (milliseconds: number): Promise<void> =>
  milliseconds <= 0
    ? Promise.resolve()
    : new Promise((resolve) => void platform().setTimeout(() => resolve(), milliseconds));
