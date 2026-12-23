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

/** So long as an engine and all that is asked with it are waited for together. */
export type Term = {
  readonly isOver: () => boolean;
  /** What the work came to, or `late` once the term is over. The work may still end, and is then dropped. */
  readonly within: <T>(work: Promise<T>, late: T) => Promise<T>;
};

/** Does the work given a term of so many milliseconds. */
export async function inTerm<T>(milliseconds: number, work: (term: Term) => Promise<T>): Promise<T> {
  let isOver = false;
  let timer: unknown;
  const over = new Promise<void>((resolve) => {
    timer = platform().setTimeout(() => {
      isOver = true;
      resolve();
    }, milliseconds);
  });
  try {
    return await work({
      isOver: () => isOver,
      within: (asked, late) => Promise.race([asked, over.then(() => late)]),
    });
  } finally {
    platform().clearTimeout(timer);
  }
}
