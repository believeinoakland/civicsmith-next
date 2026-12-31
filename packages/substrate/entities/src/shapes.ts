// How text is folded for comparison, the limits on what a member writes, and the shapes read from outside: a passage,
// a reference and a document's id. Pure: nothing here reads storage, the clock or the profiles.
import { readExtent } from "@civicsmith/found-passages";
import { canonicalJson, type Instant, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { CitedPassage, DocumentId, Reference } from "../contract.ts";

/** The most characters a label or an alias holds. */
export const NAME_MAX = 200;
/** The most characters a reason, a justification or a stated basis holds. */
export const PROSE_MAX = 2000;
/** The most characters a reference's text, key or name holds. */
export const REFERENCE_MAX = 1000;
/** The most aliases one entity is created with. */
export const ALIASES_MAX = 100;
/** The most characters a document's id holds. */
const DOCUMENT_ID_MAX = 200;
/** How deep a value from outside may nest before it is refused as malformed. */
const DEPTH_MAX = 16;

/** Folds a name for comparison: letter case, spacing and punctuation fall away, and letters with their marks stay as
 *  written, so a false fold never puts one subject's name on another. */
// canon:phsvyt — Alias
export function fold(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

/** Letters whose stroke, hook, tail or bar is part of the letter, so that Unicode takes no mark off them, and joined
 *  letters, each with the plain letters it stands among. They are those that Unicode names as a plain letter with
 *  something ("zhe with descender") or as a barred or dotless one, and a few it names apart; those of phonetic or
 *  Koranic notation alone are left out. A letter with a sound and a name of its own, as Є or پ, is a plain letter. */
const PLAIN_LETTERS: ReadonlyMap<string, string> = new Map(
  Object.entries({
    a: "ⱥ",
    ae: "æ",
    b: "ƀƃɓꞗ",
    c: "ƈȼɕꞓꞔ",
    d: "ðđƌȡɖɗꟈ",
    e: "ɇⱸ",
    f: "ƒꞙ",
    g: "ǥɠꞡ",
    h: "ħɦⱨꞕ",
    i: "ıɨ",
    ij: "ĳ",
    j: "ȷɉɟʄʝ",
    k: "ƙⱪꝁꝃꝅꞣ",
    l: "łƚȴɫɬɭⱡꝉꞎ",
    m: "ɱ",
    n: "ŉŋƞȵɲɳꞑꞥ",
    o: "øɵⱺꝋꝍ",
    oe: "œ",
    p: "ƥꝑꝓꝕ",
    q: "ɋʠꝗꝙ",
    r: "ɍɼɽɾꞧ",
    s: "ſȿʂẜẝꞩꟊ",
    ss: "ß",
    t: "ŧƫƭȶʈⱦ",
    th: "þꝥꝧ",
    u: "ʉꞹ",
    v: "ʋⱱⱴꝟ",
    w: "ⱳ",
    y: "ƴɏỿ",
    z: "ƶȥɀʐʑⱬ",
    г: "ґғҕӷӻ",
    ж: "җ",
    з: "ҙ",
    и: "ҋ",
    к: "қҝҟҡӄԟ",
    л: "ӆԓԡԯ",
    м: "ӎ",
    н: "ңӈӊԣԩ",
    о: "ө",
    п: "ҧԥ",
    р: "ҏ",
    с: "ҫ",
    т: "ҭꚋ",
    х: "ҳӽӿ",
    ч: "ҷҹӌ",
    ы: "ꙑ",
    ѡ: "ѽ",
    ү: "ұ",
    һ: "ԧ",
    ҽ: "ҿ",
    յ: "ֈ",
    ا: "ٱٲٳݳݴ",
    ب: "ݐݑݒݓݔݕݖࢠࢡࢶ",
    ت: "ټٽࢸࢿ",
    ج: "ࢢࣅࣆ",
    ح: "ځڂڅݗݘݮݯݲݼࢊ",
    د: "ډڊڋڏڐۮݙݚࢮ",
    ر: "ڒړڔڕږڗڙۯݛݫݬݱࢪࢹ",
    ز: "ࢲ",
    س: "ښڛڜݜݭݰݽݾ",
    ش: "ۺ",
    ص: "ڝڞࢯ",
    ض: "ۻ",
    ط: "ڟࢋࢌࢣ",
    ع: "ڠݝݞݟࢳ",
    غ: "ۼࣃ",
    ف: "ڢڣڥݠݡࢤ",
    ق: "ڧڨࢥࢵ",
    ك: "ګڬڮݿࢴ",
    ل: "ڵڶڷڸݪࢦࣇ",
    م: "ݥݦࢧ",
    ن: "ڹڼڽݧݨݩࢉ",
    ه: "ۿ",
    و: "ۄۊۏݸݹࢫ",
    ي: "ۍێۑࢨࢩࢺ",
    ٹ: "ࣀ",
    پ: "ࢷࢾ",
    چ: "ڿࣁ",
    ک: "ػؼݢݣݤࢍࣂ",
    گ: "ڰڲڴࢰ",
    ی: "ؽؾؿݵݶݷ",
    ے: "ݺݻ",
    ࢼ: "ࣄ",
    র: "ৰৱ",
  }).flatMap(([plain, marked]) => [...marked].map((letter) => [letter, plain] as const)),
);

/** What is read past: marks that scripts share; the letters that stand for an apostrophe, as the ʻokina does; the
 *  points of the scripts that are commonly written without them; and any other script's accents, dots and tones. */
const PASSED_OVER =
  /\p{Script=Inherited}|[ʹ-ˁˆ-ˑˬˮ]|(?=\p{M})(?:[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}]|(?![\p{Script=Thaana}\p{Script=Myanmar}\p{Script=Miao}])\p{Diacritic})/gu;

/** Whether a character is a sign that a consonant has no vowel, as the virama is, which Unicode calls a diacritic
 *  though it is part of how a word is spelled. Such signs are of combining class 9, which JavaScript doesn't tell but
 *  by the order marks are normalized in: after a voicing mark, of class 8, and before a sheva, of class 10. */
const isVirama = (mark: string): boolean =>
  `${mark}\u3099`.normalize("NFD") === `\u3099${mark}` && `\u05b0${mark}`.normalize("NFD") === `${mark}\u05b0`;

/** One character of a folded name without its marks. A mark that spells a sound, as a vowel sign of Devanagari does, is
 *  part of the word and stays. */
const plainLetter = (letter: string): string =>
  [...letter.normalize("NFD").replace(PASSED_OVER, (mark) => (isVirama(mark) ? mark : ""))]
    .map((bare) => PLAIN_LETTERS.get(bare) ?? bare)
    .join("")
    .normalize("NFC");

/** The form a name is put in order by: folded, with its accented letters read as the plain ones. It is made letter by
 *  letter, so that `plainLettersJson` gives a statement the same form. Names are never matched by it. */
// canon:3j471j — People
export const plainForm = (name: string): string => Array.from(fold(name), plainLetter).join("");

/** Where the letters stand that `plainLetter` changes: a wider reading would cost each new storage object more, and
 *  find none. */
const MARKED: readonly (readonly [number, number])[] = [
  [0xdf, 0xb55],
  [0xc3c, 0xcbc],
  [0xe47, 0xfc6],
  [0x135d, 0x135f],
  [0x17c9, 0x17dd],
  [0x1939, 0x193b],
  [0x1a75, 0x1ff7],
  [0x20d0, 0x20f0],
  [0x2c61, 0x2cf1],
  [0x302a, 0x30dd],
  [0xa651, 0xa7ca],
  [0xa8e0, 0xa9b3],
  [0xaabf, 0xaac1],
  [0xabec, 0xabec],
  [0xfb1e, 0xfb1e],
  [0xfe00, 0xfe2f],
  [0x101fd, 0x101fd],
  [0x102e0, 0x102e0],
  [0x105c9, 0x105e4],
  [0x10a38, 0x10ae6],
  [0x10d24, 0x10d6d],
  [0x10efa, 0x10f85],
  [0x1109a, 0x114c3],
  [0x115c0, 0x115c0],
  [0x116b7, 0x116b7],
  [0x1183a, 0x1183a],
  [0x11943, 0x11943],
  [0x11d42, 0x11d42],
  [0x11f5a, 0x11f5a],
  [0x13447, 0x13455],
  [0x16af0, 0x16b36],
  [0x16ff0, 0x16ff1],
  [0x1cf00, 0x1cf46],
  [0x1d167, 0x1d1ad],
  [0x1e130, 0x1e136],
  [0x1e2ae, 0x1e2ef],
  [0x1e5ee, 0x1e5ef],
  [0x1e8d0, 0x1e94a],
  [0xe0100, 0xe01ef],
];

/** Every letter and mark a folded name can hold that its plain form changes, with what stands there instead, as one
 *  JSON object: for a migration, which is a statement and can't call `plainForm`. */
export function plainLettersJson(): string {
  const letters: { [letter: string]: string } = {};
  for (const [first, last] of MARKED)
    for (let point = first; point <= last; point += 1) {
      const letter = String.fromCodePoint(point);
      const plain = plainLetter(letter);
      if (plain !== letter && fold(letter) === letter) letters[letter] = plain;
    }
  return canonicalJson(letters);
}

/** A member's text, trimmed, or `null` where it is blank, longer than the limit, or a name that folds to nothing, which
 *  nothing could ever be matched by. */
export function memberText(value: string, max: number, isName: boolean): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > max) return null;
  if (isName && fold(trimmed).length === 0) return null;
  return trimmed;
}

/** What a member gives as an act's reason, as `memberText` reads it, or `null` too where it begins with a web address:
 *  whatever keeps a reason here keeps it where nothing can cut it later. Every such reason is read by this. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function memberReason(value: string): string | null {
  const reason = memberText(value, PROSE_MAX, false);
  return reason === null || beginsWithAddress(reason) ? null : reason;
}

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** A value from outside as plain JSON, or `null` where it holds anything JSON cannot (a function, a number that is not
 *  finite, a cycle) or nests too deep. */
export function asJson(value: unknown, depth = 0): JsonValue | undefined {
  if (depth > DEPTH_MAX) return undefined;
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (Array.isArray(value)) {
    const items: JsonValue[] = [];
    for (const item of value) {
      const json = asJson(item, depth + 1);
      if (json === undefined) return undefined;
      items.push(json);
    }
    return items;
  }
  if (isObject(value) && Object.getPrototypeOf(value) === Object.prototype) {
    const out: { [key: string]: JsonValue } = {};
    for (const [key, item] of Object.entries(value)) {
      const json = asJson(item, depth + 1);
      if (json === undefined) return undefined;
      out[key] = json;
    }
    return out;
  }
  return undefined;
}

/** A document's id from outside, or `null`: text with no space or control character. Whether the record holds it is
 *  the document sight's to say. */
export function documentId(value: unknown): DocumentId | null {
  if (typeof value !== "string" || value.length === 0 || value.length > DOCUMENT_ID_MAX) return null;
  return /^[^\s\p{C}]+$/u.test(value) ? (value as DocumentId) : null;
}

/** A passage from outside, or `null`: a document's id and an extent of the passage grammar, kept as it was read. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function passage(value: unknown): CitedPassage | null {
  if (!isObject(value)) return null;
  const document = documentId(value.document);
  const read = readExtent(value.extent);
  if (document === null || !read.ok) return null;
  if (Object.keys(value).some((key) => key !== "document" && key !== "extent")) return null;
  const json = asJson(read.extent);
  return json === undefined ? null : ({ document, extent: json } as unknown as CitedPassage);
}

/** A citation as a read answers it: the passage, or `null` where it is none or the call may not see its document. */
export function citedIfSeen(json: unknown, sees: (document: DocumentId) => boolean): CitedPassage | null {
  if (json === null || json === undefined) return null;
  const cited = JSON.parse(String(json)) as CitedPassage;
  return sees(cited.document as DocumentId) ? cited : null;
}

/** A passage from outside where `null` stands for none, or `undefined` where the value is neither. */
export function passageOrNone(value: unknown): CitedPassage | null | undefined {
  if (value === null || value === undefined) return null;
  return passage(value) ?? undefined;
}

const referenceText = (value: unknown): string | null | undefined => {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string" || value.length > REFERENCE_MAX) return undefined;
  return value.trim().length === 0 ? null : value;
};

/** A reference from outside read in a document, or `null`: its passage in that document, its text (not blank), and its
 *  key and name, each text or `null`. */
// canon:hmwef1 — Reference to an entity
export function reference(value: unknown, document: DocumentId): Reference | null {
  if (!isObject(value)) return null;
  if (Object.keys(value).some((key) => !["passage", "text", "key", "name"].includes(key))) return null;
  const at = passage(value.passage);
  const text = referenceText(value.text);
  const key = referenceText(value.key);
  const name = referenceText(value.name);
  if (at === null || at.document !== document || text === undefined || text === null) return null;
  if (key === undefined || name === undefined) return null;
  return { passage: at, text, key, name };
}

/** A reference's key: the digest of its canonical JSON, so the same reference pushed again, or named again by a member,
 *  is the same one; and of when the document's present file took the place of another, where one did, so that one read
 *  in that file is another than the same words read before, which may wait here for a hold. */
export const referenceKey = (ref: Reference, since: Instant | null): Sha256Hex =>
  sha256(canonicalJson((since === null ? ref : { ...ref, since }) as unknown as JsonValue));
