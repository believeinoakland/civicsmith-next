// What a stopped run leaves behind: nothing. Node ends at once on a signal and skips every `finally`.

const CODES = { SIGINT: 130, SIGTERM: 143 } as const;

/** Does `act`, and `clean` after it, however it ends: by a signal too, on which the process then ends. A program that
 *  `act` waits for gets the signal of a terminal as well and fails, and what `act` makes of that counts for nothing. */
export async function tidied<T>(act: () => T | Promise<T>, clean: () => void): Promise<T> {
  const stops = (["SIGINT", "SIGTERM"] as const).map((signal) => {
    const stop = (): void => {
      clean();
      process.exit(CODES[signal]);
    };
    process.on(signal, stop);
    return () => process.off(signal, stop);
  });
  try {
    return await act();
  } finally {
    clean();
    // One that came while a program was waited for is told only now.
    for (let turn = 0; turn < 3; turn++) await new Promise((done) => setTimeout(done, 1));
    for (const each of stops) each();
  }
}
