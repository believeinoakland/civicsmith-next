// The typed text cut into tokens: parentheses, operators, terms, selectors and proximities, each with where it stands.

/** A term as typed: its text, and whether it was one quoted run, in which a star is only a star. */
export type RawTerm = { readonly text: string; readonly quoted: boolean };

/** A selector's value as typed, with where in its text a quoted end begins, or `null` where its end is bare. */
export type RawValue = RawTerm & { readonly quotedFrom: number | null };

/** A term in a proximity, with where it stands. */
export type NearTerm = Span & { readonly term: RawTerm };

/** A proximity as typed: its terms, commas between them or not; what follows its last comma (or `null` with none), as
 *  text and as the terms it would be; and whether it was closed. */
export type RawNear = {
  readonly terms: readonly NearTerm[];
  readonly last: { readonly text: string; readonly terms: readonly NearTerm[] } | null;
  readonly closed: boolean;
};

/** Where a token stands in the text, its end not included. */
export type Span = { readonly start: number; readonly end: number };

export type Token = Span &
  (
    | { readonly k: "(" }
    | { readonly k: ")" }
    | { readonly k: "and" }
    | { readonly k: "or" }
    | { readonly k: "not" }
    | { readonly k: "term"; readonly term: RawTerm }
    /** `field:value`; a proximity's field is `null` when it was typed bare. */
    | { readonly k: "selector"; readonly field: string; readonly value: RawValue }
    | { readonly k: "near"; readonly field: string | null; readonly near: RawNear }
  );

const OPERATORS: ReadonlyMap<string, "and" | "or" | "not"> = new Map([
  ["AND", "and"],
  ["OR", "or"],
  ["NOT", "not"],
]);

const isSpace = (c: string | undefined): boolean => c !== undefined && /\s/.test(c);

/** Cuts the text into tokens. `takesWords` says of a field's name, in lower case, whether a proximity can be asked of
 *  it; elsewhere `NEAR` is only a value. */
export function tokens(typed: string, takesWords: (field: string) => boolean): readonly Token[] {
  const out: Token[] = [];
  let i = 0;

  /** Reads a quoted run, unclosed to the end of the text, or a bare run up to a space, a parenthesis or a quote. */
  const readRun = (): RawTerm => {
    const start = i;
    if (typed[i] === '"') {
      const close = typed.indexOf('"', i + 1);
      const end = close < 0 ? typed.length : close;
      i = close < 0 ? end : end + 1;
      return { text: typed.slice(start + 1, end), quoted: true };
    }
    while (i < typed.length && !isSpace(typed[i]) && !'()"'.includes(typed[i] as string)) i++;
    return { text: typed.slice(start, i), quoted: false };
  };

  /** Reads a proximity's group from its opening parenthesis; a quoted run in it may hold any character. */
  const readNear = (): RawNear => {
    i++;
    const terms: NearTerm[] = [];
    /** Where the last comma ends, and how many terms stand before it. */
    let comma: { readonly end: number; readonly before: number } | null = null;
    while (i < typed.length && typed[i] !== ")") {
      if (isSpace(typed[i])) i++;
      else if (typed[i] === ",") comma = { end: ++i, before: terms.length };
      else if (typed[i] === '"') {
        const start = i;
        const term = readRun();
        terms.push({ term, start, end: i });
      } else {
        const start = i;
        while (i < typed.length && !isSpace(typed[i]) && !',")'.includes(typed[i] as string)) i++;
        terms.push({ term: { text: typed.slice(start, i), quoted: false }, start, end: i });
      }
    }
    const last = comma && { text: typed.slice(comma.end, i).trim(), terms: terms.splice(comma.before) };
    const closed = i < typed.length;
    if (closed) i++;
    return { terms, last, closed };
  };

  while (i < typed.length) {
    const start = i;
    const c = typed[i];
    if (isSpace(c)) i++;
    else if (c === "(" || c === ")") out.push({ k: c, start, end: ++i });
    else if (c === "-" && i + 1 < typed.length && !isSpace(typed[i + 1])) out.push({ k: "not", start, end: ++i });
    else {
      const run = readRun();
      const colon = run.quoted ? -1 : run.text.indexOf(":");
      if (!run.quoted && run.text === "NEAR" && typed[i] === "(")
        out.push({ k: "near", field: null, near: readNear(), start, end: i });
      else if (colon >= 0) {
        const field = run.text.slice(0, colon);
        let text = run.text.slice(colon + 1);
        if (text === "NEAR" && typed[i] === "(" && takesWords(field.toLowerCase())) {
          out.push({ k: "near", field, near: readNear(), start, end: i });
          continue;
        }
        // A value is read to its end in as many pieces as it takes (`created:>"2026-01-01"`), so none of it falls out
        // as a separate term. It is quoted only when all of it is.
        let quotedFrom: number | null = null;
        while (i < typed.length && !isSpace(typed[i]) && !"()".includes(typed[i] as string)) {
          const piece = readRun();
          quotedFrom = piece.quoted ? (quotedFrom ?? text.length) : null;
          text += piece.text;
        }
        out.push({ k: "selector", field, value: { text, quoted: quotedFrom === 0, quotedFrom }, start, end: i });
      } else {
        const operator = run.quoted ? undefined : OPERATORS.get(run.text);
        if (operator !== undefined) out.push({ k: operator, start, end: i });
        else out.push({ k: "term", term: run, start, end: i });
      }
    }
  }
  return out;
}
