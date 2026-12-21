// The literal text of a statement, judged before the statement is written out. A table is named only by its
// declaration or an exposure, never by text, and a statement is one statement of a kind its use allows; the engine
// takes several statements in one text and reads a string in quotes as a table's name where it expects one, so the
// text is read as the engine reads it and nothing in it is trusted.
//
// Every table the store makes is named with two underscores together (`head__kernel_record__bundles`), which no
// declared name holds, and the engine's own tables and table-valued functions begin `sqlite_` or `pragma_`, the
// platform's `_cf_`: a word, a quoted name or a string in the text that holds one of these could name a table, and is
// refused. A word written directly after an interpolated table (`${table}_by_state`) only extends that table's name.

/** What a use of a statement allows it to be: a read, a write through a transaction, or a step of a migration. */
export type StatementUse = "read" | "write" | "migrate";

// The first word of a statement of each kind each use allows. A schema statement runs only in a migration.
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const KINDS: { readonly [use in StatementUse]: ReadonlySet<string> } = {
  read: new Set(["select", "values", "with"]),
  write: new Set(["select", "values", "with", "insert", "replace", "update", "delete"]),
  migrate: new Set(["select", "values", "with", "insert", "replace", "update", "delete", "create", "alter", "drop"]),
};

type Token = { readonly kind: "word" | "name" | "string" | "end" | "other"; readonly text: string };

const WORD = /[\p{L}\p{N}_$\u0080-\uffff]/u;

// The text read into words, quoted names, strings, semicolons and other characters, with comments dropped. Each
// interpolated part stands as a parameter between the pieces of text.
function tokensOf(pieces: readonly string[]): readonly Token[] {
  const text = pieces.join(" ? ");
  const tokens: Token[] = [];
  let i = 0;
  const quoted = (close: string, doubled: boolean): string => {
    let found = "";
    i++;
    while (i < text.length) {
      if (text[i] === close) {
        if (doubled && text[i + 1] === close) {
          found += close;
          i += 2;
          continue;
        }
        i++;
        return found;
      }
      found += text[i];
      i++;
    }
    return found;
  };
  while (i < text.length) {
    const char = text[i] ?? "";
    if (/\s/.test(char)) {
      i++;
    } else if (text.startsWith("--", i)) {
      const end = text.indexOf("\n", i);
      i = end === -1 ? text.length : end + 1;
    } else if (text.startsWith("/*", i)) {
      const end = text.indexOf("*/", i + 2);
      i = end === -1 ? text.length : end + 2;
    } else if (char === "'") {
      tokens.push({ kind: "string", text: quoted("'", true) });
    } else if (char === '"' || char === "`") {
      tokens.push({ kind: "name", text: quoted(char, true) });
    } else if (char === "[") {
      tokens.push({ kind: "name", text: quoted("]", false) });
    } else if (char === ";") {
      tokens.push({ kind: "end", text: char });
      i++;
    } else if (WORD.test(char)) {
      let word = "";
      while (i < text.length && WORD.test(text[i] ?? "")) {
        word += text[i];
        i++;
      }
      tokens.push({ kind: "word", text: word.toLowerCase() });
    } else {
      tokens.push({ kind: "other", text: char });
      i++;
    }
  }
  return tokens;
}

// Whether a word, a quoted name or a string could name a table no declaration names.
const namesByText = (text: string): boolean => {
  const lower = text.toLowerCase();
  return lower.includes("__") || /^(?:sqlite_|pragma_|_cf_)/.test(lower);
};

// Whether the tokens are one statement: a semicolon ends it, and nothing but more semicolons follows. A trigger's
// body, between its `BEGIN` and `END`, holds statements of its own, each ended by a semicolon.
function oneStatement(tokens: readonly Token[]): boolean {
  const words = tokens.filter((token) => token.kind === "word").map((token) => token.text);
  const trigger = words[0] === "create" && words.indexOf("trigger") !== -1;
  let inBody = false;
  let cases = 0;
  let ended = false;
  for (const token of tokens) {
    if (ended) {
      if (token.kind !== "end") return false;
      continue;
    }
    if (token.kind === "word" && trigger) {
      if (!inBody && token.text === "begin") inBody = true;
      else if (inBody && token.text === "case") cases++;
      else if (inBody && token.text === "end") {
        if (cases > 0) cases--;
        else inBody = false;
      }
    }
    if (token.kind === "end" && !inBody) ended = true;
  }
  return true;
}

/** Judges a statement's literal text for a use: `table_unreachable` when it could name a table by text,
 *  `statement_refused` when it is not one statement of a kind the use allows, or `null` when it may be written out. */
// canon:mxqax7 — No package issues SQL directly; storage is reached only through the store's handle
// canon:5q5z28 — A package's tables are private by default; exposing one widens its interface and must be justified
export function judgeText(
  pieces: readonly string[],
  use: StatementUse,
): "table_unreachable" | "statement_refused" | null {
  const tokens = tokensOf(pieces);
  if (tokens.some((token) => token.kind !== "end" && token.kind !== "other" && namesByText(token.text))) {
    return "table_unreachable";
  }
  const words = tokens.filter((token) => token.kind === "word").map((token) => token.text);
  const first = tokens[0];
  if (first?.kind !== "word" || !KINDS[use].has(first.text)) return "statement_refused";
  if (first.text === "create" && (words[1] === "temp" || words[1] === "temporary")) return "statement_refused";
  return oneStatement(tokens) ? null : "statement_refused";
}
