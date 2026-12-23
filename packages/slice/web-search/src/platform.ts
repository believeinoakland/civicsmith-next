// What this package uses of the platform beside what it is given at startup: timers, and reading a stream whole. Workers
// and Node both provide them on `globalThis`, read at each call.

interface Platform {
  readonly setTimeout: (callback: () => void, milliseconds: number) => unknown;
  readonly clearTimeout: (handle: unknown) => void;
  readonly Response: new (body: unknown) => { text(): Promise<string> };
}

const platform = (): Platform => globalThis as unknown as Platform;

/** The text of a stream, read whole; a stream that breaks throws. */
export const textOf = (body: unknown): Promise<string> => new (platform().Response)(body).text();

/** What the work came to, or `late` once so many milliseconds passed; the work may still end, and is then dropped. */
export async function within<T>(milliseconds: number, work: Promise<T>, late: T): Promise<T> {
  let timer: unknown;
  const over = new Promise<T>((resolve) => {
    timer = platform().setTimeout(() => resolve(late), milliseconds);
  });
  try {
    return await Promise.race([work, over]);
  } finally {
    platform().clearTimeout(timer);
  }
}
