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
/** The controls that only say how the letters of a field's name look. Beside any other, such as one whose words are not
 *  shown where they stand, the letters may not be the name. */
const LOOKS =
  /^(?:plain|pard?|line|a?(?:[bfi]|fs|cf|lang|ul(?:d|db|w|none)?|up|dn|caps|scaps|strike|shad|outl|expnd)|v|rtlch|ltrch|loch|hich|dbch|fcs|cs|cb|cbpat|uc|(?:ins|del|char|sect|par|tbl)?rsid|noproof|(?:nosuper)?sub|super|striked|embo|impr|webhidden|kerning|expndtw|charscalex|highlight|ch(?:shdng|cfpat|cbpat)|ul[a-z]+|lang(?:fe|np|fenp)|fld(?:alt|dirty|edit|lock|priv))$/;

/** The controls that say where a merge of letters takes its names from. */
const MERGES_FROM = /^mm(?:datasource|headersource|connect[a-z]*|odso[a-z]*)$/;

/** The properties of a drawn shape that name a picture, and those that say how it is held: 4 and above is one that is
 *  not in the file, or is linked. */
const PICTURE_NAMED = /^(?:pib|(?:line)?fillblip)name$/;
const PICTURE_HELD = /^(?:pib|(?:line)?fillblip)flags$/;
const HELD_WITHIN = /^[0-3]?$/;
/** An address on another machine, and not a path on a drive, which is what a picture that was put in is named by. */
const ELSEWHERE = /^(?:[a-z][a-z0-9+.-]+:|[\\/]{2})/i;
/** The most characters kept of a shape's property. */
const PROPERTY_MOST = 64;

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
  /** The name or the value of a shape's property that is being read, and the group that holds it; and the last name. */
  let said: { readonly depth: number; readonly is: "name" | "value"; text: string } | null = null;
  let property = "";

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

  const isOfPicture = (): boolean => PICTURE_NAMED.test(property) || PICTURE_HELD.test(property);
  /** The name or the value of a shape's property has ended. */
  const settle = (): void => {
    if (said === null) return;
    const text = said.text.trim();
    if (said.is === "name") property = text.toLowerCase();
    else if (
      PICTURE_NAMED.test(property) ? ELSEWHERE.test(text) : PICTURE_HELD.test(property) && !HELD_WITHIN.test(text)
    )
      active.add("outside_reference");
    said = null;
  };
  /** The property being read is spelled by something other than plain characters. */
  const hiddenProperty = (): void => {
    if (said !== null && (said.is === "name" || isOfPicture())) active.add("outside_reference");
    said = null;
  };
  const say = (text: string): void => {
    if (said !== null) said.text = (said.text + text.replace(/[\r\n]/g, "")).slice(0, PROPERTY_MOST);
  };

  const characters = (text: string): void => {
    if (depth === 0) {
      if (/[^\s\0]/.test(hasBegun ? text : text.replace("\xef\xbb\xbf", ""))) unread ??= "outside-its-group";
      return;
    }
    if (text.includes("\0")) unread ??= "nul-in-text";
    say(text);
    if (field === null) return;
    // A line end is no character of the text.
    const plain = text.replace(/[\r\n]/g, "");
    const rest = field.name === "" ? plain.trimStart() : plain;
    const [letters = ""] = /^[a-z]*/i.exec(rest) ?? [];
    // A formula is the one field whose name is no word.
    if (field.name === "" && letters === "" && /^[^=]/.test(rest)) return hidden();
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
    if (said?.depth === depth) settle();
    if (depth === 0) unread ??= "outside-its-group";
    else depth -= 1;
  };

  const word = (is: string, number: number): void => {
    if (depth === 0) unread ??= "outside-its-group";
    if (!LOOKS.test(is)) {
      hidden();
      hiddenProperty();
    }
    if (is === "bin") raw = Math.max(0, number);
    else if (is === "fldinst") field = { depth, name: "" };
    else if (is === "sn" || is === "sv") said = { depth, is: is === "sn" ? "name" : "value", text: "" };
    else if (MERGES_FROM.test(is)) active.add("outside_reference");
    else if (is.startsWith("obj")) active.add(is === "objocx" ? "control" : "embedded_object");
    else if (NAMES_A_FILE.has(is)) active.add("outside_reference");
  };

  const symbol = (is: string): void => {
    if (depth === 0) unread ??= "outside-its-group";
    // A line end is no character of a field's name, and a mark that a backslash may stand before ends one.
    if (/[\r\n]/.test(is)) return;
    if (/[\\{}~_]/.test(is) && field !== null && field.name !== "") named();
    else hidden();
    if (/[\\{}]/.test(is)) say(is);
    else hiddenProperty();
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
      const [, plain, mark, control, number, other] = found;
      if (plain !== undefined) characters(plain);
      else if (mark !== undefined) group(mark);
      else if (control !== undefined) word(control.toLowerCase(), Number(number ?? 0));
      else if (other !== undefined) symbol(other);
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
