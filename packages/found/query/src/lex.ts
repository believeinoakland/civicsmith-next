// The typed text cut into tokens: parentheses, operators, terms, selectors and proximities, each with where it stands.

/** A term as typed: its text, and whether it was one quoted run, in which a star is only a star. */
export type RawTerm = { readonly text: string; readonly quoted: boolean };

/** A proximity as typed: its terms, the distance after its last comma (or `null`), and whether it was closed. */
export type RawNear = {
  readonly terms: readonly RawTerm[];
  readonly distance: string | null;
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
    | { readonly k: "selector"; readonly field: string; readonly value: RawTerm }
    | { readonly k: "near"; readonly field: string | null; readonly near: RawNear }
  );

const OPERATORS: Readonly<Record<string, "and" | "or" | "not">> = { AND: "and", OR: "or", NOT: "not" };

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
    const terms: RawTerm[] = [];
    let distance: string | null = null;
    while (i < typed.length && typed[i] !== ")") {
      if (isSpace(typed[i])) i++;
      else if (typed[i] === ",") {
        const start = ++i;
        while (i < typed.length && typed[i] !== ")") i++;
        distance = typed.slice(start, i).trim();
      } else if (typed[i] === '"') terms.push(readRun());
      else {
        const start = i;
        while (i < typed.length && !isSpace(typed[i]) && !',")'.includes(typed[i] as string)) i++;
        terms.push({ text: typed.slice(start, i), quoted: false });
      }
    }
    const closed = i < typed.length;
    if (closed) i++;
    return { terms, distance, closed };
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
        // as a separate term. It is one quoted run only when that is all it is.
        let quoted = text === "" && typed[i] === '"';
        for (let pieces = 1; i < typed.length && !isSpace(typed[i]) && !"()".includes(typed[i] as string); pieces++) {
          const piece = readRun();
          text += piece.text;
          quoted = quoted && pieces === 1;
        }
        out.push({ k: "selector", field, value: { text, quoted }, start, end: i });
      } else {
        const operator = run.quoted ? undefined : OPERATORS[run.text];
        if (operator !== undefined) out.push({ k: operator, start, end: i });
        else out.push({ k: "term", term: run, start, end: i });
      }
    }
  }
  return out;
}
