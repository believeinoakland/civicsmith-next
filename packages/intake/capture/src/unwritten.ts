// What stands in for a section until its writer has written it, and goes with the last of them.

/** The body of what isn't written yet. */
export function notWritten(name: string): never {
  throw new Error(`not written: ${name}`);
}
/** An answer that changes nothing, for what another section calls in every act: so that one can be tried before the
 *  other is written. */
export const untilWritten = <T>(_name: string, answer: T): T => answer;
