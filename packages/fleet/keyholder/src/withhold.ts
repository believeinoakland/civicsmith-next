// Keeps a token out of an answer that repeats it, as a provider's error may, without holding up what is streamed.

const MASK = new TextEncoder().encode("***");

/** Takes a secret, in ASCII, and returns a stream that gives on every byte but the secret, for which it puts `***`,
 *  wherever the chunks divide it. Only bytes that could be the secret's beginning wait for the next chunk. */
export function withhold(secret: string): TransformStream<Uint8Array, Uint8Array> {
  const sought = new TextEncoder().encode(secret);
  // For each length matched, the longest shorter beginning of the secret that the match also ends with.
  const shorter = new Array<number>(sought.length + 1).fill(0);
  for (let at = 1, length = 0; at < sought.length; at++) {
    while (length > 0 && sought[at] !== sought[length]) length = shorter[length] ?? 0;
    if (sought[at] === sought[length]) length++;
    shorter[at + 1] = length;
  }
  let matched = 0;
  return new TransformStream({
    transform(chunk, controller) {
      // A match begun in an earlier chunk may turn out to be nothing, and is then given on with this one.
      const out = new Uint8Array(chunk.length + matched + MASK.length);
      let used = 0;
      const give = (bytes: Uint8Array) => {
        out.set(bytes, used);
        used += bytes.length;
      };
      for (const byte of chunk) {
        while (matched > 0 && byte !== sought[matched]) {
          const kept = shorter[matched] ?? 0;
          give(sought.subarray(0, matched - kept));
          matched = kept;
        }
        if (byte !== sought[matched]) {
          out[used++] = byte;
        } else if (++matched === sought.length) {
          give(MASK);
          matched = 0;
        }
      }
      if (used > 0) controller.enqueue(out.subarray(0, used));
    },
    flush(controller) {
      if (matched > 0) controller.enqueue(sought.slice(0, matched));
    },
  });
}
