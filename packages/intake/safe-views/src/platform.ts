// What this package uses of the platform beside what it is given at startup: its timers, which Workers and Node both
// provide on `globalThis`, read at each call.
interface Platform {
  readonly setTimeout: (callback: () => void, milliseconds: number) => unknown;
  readonly clearTimeout: (handle: unknown) => void;
}

const platform = (): Platform => globalThis as unknown as Platform;

/** A wait of so many milliseconds that can be given up. */
export function timer(milliseconds: number): { readonly ended: Promise<void>; stop(): void } {
  let handle: unknown;
  const ended = new Promise<void>((resolve) => {
    handle = platform().setTimeout(() => resolve(), milliseconds);
  });
  return { ended, stop: () => platform().clearTimeout(handle) };
}
