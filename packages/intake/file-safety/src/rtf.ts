// What in a rich text file could act, told from its control words, with nothing opened or run. A field is known by its
// name alone, and one that hides its name counts as reaching outside: it finds too much rather than too little.
import type { ActivePart } from "../contract.ts";

/** What a file read piece by piece came to: what in it could act, and why not all of it could be read, `null` where it
 *  was. */
export type Acts = { readonly active: ReadonlySet<ActivePart>; readonly unread: string | null };
/** A reader given a file's characters, one for each byte, in pieces cut anywhere. */
export type ActsReader = { take(text: string): void; end(): Acts };

/** Characters, a group's start or end, or a control: a word with its number and the space that ends it, or a symbol. */
const TOKEN = /([^\\{}]+)|([{}])|\\(?:([a-z]{1,255})(-?\d{1,20})? ?|('[0-9a-f]{0,2}|[^a-z]))/giy;

/** The control words that name another file, which a reader opens with this one. */
const NAMES_A_FILE = new Set(["template", "nextfile", "subdocument"]);

/** The fields that bring in what another file or program holds. */
const FIELDS: ReadonlyMap<string, ActivePart> = new Map([
  ...["dde", "ddeauto", "include", "includetext", "includepicture", "link", "import", "database", "rd"].map(
    (name) => [name, "outside_reference"] as const,
  ),
  ["embed", "embedded_object"],
]);
/** Longer than any field's name. */
const NAME_MOST = 32;

/** Reads a rich text file. */
// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
export function rtfReader(): ActsReader {
  const active = new Set<ActivePart>();
  let unread: string | null = null;
  let [depth, hasBegun, carried] = [0, false, ""];
  /** How many of the raw bytes that `\bin` announces are still to come. */
  let raw = 0;
  /** The name of the field whose instruction is being read, and the group that holds it. */
  let field: { readonly depth: number; name: string } | null = null;

  const named = (): void => {
    const part = field === null ? undefined : FIELDS.get(field.name.toLowerCase());
    if (part !== undefined) active.add(part);
    field = null;
  };
  /** The name being read is spelled by something other than plain letters, so what the field does is not known. */
  const hidden = (): void => {
    if (field !== null) active.add("outside_reference");
    field = null;
  };

  const characters = (text: string): void => {
    if (depth === 0) {
      if (/[^\s\0]/.test(text)) unread ??= "outside-its-group";
      return;
    }
    if (text.includes("\0")) unread ??= "nul-in-text";
    if (field === null) return;
    // A line end is no character of the text.
    const plain = text.replace(/[\r\n]/g, "");
    const rest = field.name === "" ? plain.trimStart() : plain;
    const [letters = ""] = /^[a-z]*/i.exec(rest) ?? [];
    field.name += letters.slice(0, NAME_MOST);
    if (letters.length < rest.length || field.name.length >= NAME_MOST) named();
  };

  const group = (mark: string): void => {
    if (mark === "{") {
      if (depth === 0 && hasBegun) unread ??= "outside-its-group";
      hasBegun = true;
      depth += 1;
      return;
    }
    if (field?.depth === depth) named();
    if (depth === 0) unread ??= "outside-its-group";
    else depth -= 1;
  };

  const word = (is: string, number: number): void => {
    if (is === "bin") raw = Math.max(0, number);
    else if (is === "fldinst") {
      // A field within the name of another works that name out.
      hidden();
      field = { depth, name: "" };
    } else if (is === "u") hidden();
    else if (is.startsWith("obj")) active.add(is === "objocx" ? "control" : "embedded_object");
    else if (NAMES_A_FILE.has(is)) active.add("outside_reference");
  };

  const read = (text: string, isLast: boolean): void => {
    let at = 0;
    while (at < text.length) {
      if (raw > 0) {
        const passed = Math.min(raw, text.length - at);
        raw -= passed;
        at += passed;
        continue;
      }
      TOKEN.lastIndex = at;
      const found = TOKEN.exec(text);
      // A control at the end of a piece may go on in the next.
      if (
        found === null ||
        (!isLast && found[1] === undefined && found[2] === undefined && TOKEN.lastIndex === text.length)
      ) {
        carried = isLast ? "" : text.slice(at);
        return;
      }
      at = TOKEN.lastIndex;
      const [, plain, mark, control, number, symbol] = found;
      if (plain !== undefined) characters(plain);
      else if (mark !== undefined) group(mark);
      else if (control !== undefined) word(control.toLowerCase(), Number(number ?? 0));
      else if (symbol === "*" || symbol?.startsWith("'")) hidden();
    }
  };

  return {
    take(text) {
      const given = carried + text;
      carried = "";
      read(given, false);
    },
    end() {
      read(carried, true);
      if (depth > 0 || raw > 0 || !hasBegun) unread ??= "cut-short";
      return { active, unread };
    },
  };
}
