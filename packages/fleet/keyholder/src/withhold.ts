// Keeps a token out of an answer that repeats it, as a provider's error may, without holding up what is streamed.

const MASK = new TextEncoder().encode("***");
const BACKSLASH = 0x5c;
const U = 0x75;
/** The most backslashes one escape has: those of JSON quoted within JSON quoted within JSON. */
const BACKSLASHES_MAX = 7;

/** A place where the token may have begun: the index of its first byte, how many of the token's characters have come,
 *  how many backslashes stand before the next, and the digits of that one's `\u` escape so far, `null` outside one. */
type Beginning = {
  readonly from: number;
  readonly matched: number;
  readonly backslashes: number;
  readonly digits: string | null;
};

/** Takes a token and returns what keeps it out of bytes that come in parts. `give` takes the next part and returns what
 *  may be given on; `rest` returns what was still held at the end. In the token's place stands `***`, whether it is
 *  written plainly or with any of its characters escaped as JSON escapes them, and wherever the parts divide it. Only
 *  bytes that could be its beginning are held. The token is ASCII and has no backslash. */
export function withholding(token: string) {
  const sought = new TextEncoder().encode(token);
  const [first] = sought;
  let held = new Uint8Array(0);
  let beginnings: readonly Beginning[] = [];
  /** Whether the byte before the next is a backslash that escapes it. */
  let escaped = false;

  /** What a beginning may be once `byte` has come too. */
  function next(beginning: Beginning, byte: number): Beginning[] {
    const { from, matched, backslashes, digits } = beginning;
    const on = { from, matched: matched + 1, backslashes: 0, digits: null };
    if (digits !== null) {
      const more = digits + String.fromCharCode(byte);
      if (!/^[0-9a-f]+$/i.test(more)) return [];
      if (more.length < 4) return [{ ...beginning, digits: more }];
      return Number.parseInt(more, 16) === sought[matched] ? [on] : [];
    }
    if (byte === BACKSLASH) {
      // Before the token's first character only the one that escapes it is the token's.
      return backslashes < (matched === 0 ? 1 : BACKSLASHES_MAX)
        ? [{ ...beginning, backslashes: backslashes + 1 }]
        : [];
    }
    return [
      ...(byte === sought[matched] ? [on] : []),
      ...(byte === U && backslashes > 0 ? [{ ...beginning, digits: "" }] : []),
    ];
  }

  return {
    give(part: Uint8Array): Uint8Array {
      const bytes = new Uint8Array(held.length + part.length);
      bytes.set(held);
      bytes.set(part, held.length);
      const out: Uint8Array[] = [];
      let given = 0;
      for (let at = held.length; at < bytes.length; at++) {
        const byte = bytes[at] ?? 0;
        // A backslash that is itself escaped is one of the text's own, and no part of the token.
        const begins = byte === first || (byte === BACKSLASH && !escaped);
        escaped = byte === BACKSLASH && !escaped;
        if (!begins && beginnings.length === 0) continue;
        const from = { from: at, matched: 0, backslashes: 0, digits: null };
        beginnings = (begins ? [...beginnings, from] : beginnings).flatMap((each) => next(each, byte));
        // The earliest comes first.
        const whole = beginnings.find(({ matched }) => matched === sought.length);
        if (whole === undefined) continue;
        out.push(bytes.slice(given, whole.from), MASK);
        given = at + 1;
        beginnings = [];
      }
      const until = beginnings[0]?.from ?? bytes.length;
      out.push(bytes.slice(given, until));
      held = bytes.slice(until);
      beginnings = beginnings.map((each) => ({ ...each, from: each.from - until }));
      return joined(out);
    },
    rest: (): Uint8Array => held,
  };
}

function joined(parts: readonly Uint8Array[]): Uint8Array {
  const whole = new Uint8Array(parts.reduce((length, part) => length + part.length, 0));
  let at = 0;
  for (const part of parts) {
    whole.set(part, at);
    at += part.length;
  }
  return whole;
}

/** Takes a token and returns a stream that gives on every byte but the token's. */
export function withhold(token: string): TransformStream<Uint8Array, Uint8Array> {
  const kept = withholding(token);
  const send = (bytes: Uint8Array, controller: TransformStreamDefaultController<Uint8Array>) => {
    if (bytes.length > 0) controller.enqueue(bytes);
  };
  return new TransformStream({
    transform: (part, controller) => send(kept.give(part), controller),
    flush: (controller) => send(kept.rest(), controller),
  });
}

/** Takes a token and a text, and returns the text without the token. */
export function withheld(token: string, text: string): string {
  const kept = withholding(token);
  return new TextDecoder().decode(joined([kept.give(new TextEncoder().encode(text)), kept.rest()]));
}
