// Builds the PDFs the cases read, from text: every page's lines are known by construction, so each case compares what
// the worker read with what was written.

import { createCipheriv, createHash } from "node:crypto";
import { deflateSync } from "node:zlib";

const latin1 = (text: string): Uint8Array => Uint8Array.from(text, (character) => character.charCodeAt(0));

const concat = (parts: readonly Uint8Array[]): Uint8Array => {
  const whole = new Uint8Array(parts.reduce((length, part) => length + part.length, 0));
  let at = 0;
  for (const part of parts) {
    whole.set(part, at);
    at += part.length;
  }
  return whole;
};

const hex = (bytes: Uint8Array): string => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

/** The digest a file is stored under. */
export const digestOf = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex");

/** An object's body: its text, or a stream's bytes, compressed when `deflated`, or with the entries of `dict`. */
export type Body =
  string | Uint8Array | { readonly deflated: Uint8Array } | { readonly dict: string; readonly data: Uint8Array };

/** A document's encryption: its method, and the password a reader must give, empty for none. */
export interface Encryption {
  readonly method: "rc4" | "aes" | "aes256";
  readonly user: string;
}

const md5 = (...parts: readonly Uint8Array[]): Uint8Array =>
  new Uint8Array(createHash("md5").update(concat(parts)).digest());

function rc4(key: Uint8Array, data: Uint8Array): Uint8Array {
  const state = Uint8Array.from({ length: 256 }, (_, i) => i);
  const at = (i: number): number => state[i & 255] ?? 0;
  const swap = (i: number, j: number): void => {
    const held = at(i);
    state[i & 255] = at(j);
    state[j & 255] = held;
  };
  for (let i = 0, j = 0; i < 256; i++) {
    j = (j + at(i) + (key[i % key.length] ?? 0)) & 255;
    swap(i, j);
  }
  let i = 0;
  let j = 0;
  return data.map((byte) => {
    i = (i + 1) & 255;
    j = (j + at(i)) & 255;
    swap(i, j);
    return byte ^ at(at(i) + at(j));
  });
}

const passwordPad = Uint8Array.from(
  ("28 BF 4E 5E 4E 75 8A 41 64 00 4E 56 FF FA 01 08 " + "2E 2E 00 B6 D0 68 3E 80 2F 0C A9 FE 64 53 69 7A").split(" "),
  (byte) => Number.parseInt(byte, 16),
);

const sha256 = (...parts: readonly Uint8Array[]): Uint8Array =>
  new Uint8Array(createHash("sha256").update(concat(parts)).digest());

/** The standard security handler's revision 5, whose key owes nothing to the document's identifier. */
function security256(user: string) {
  const key = sha256(latin1("the document's key"));
  const wrapped = (by: Uint8Array): Uint8Array => {
    const aes = createCipheriv("aes-256-cbc", by, new Uint8Array(16)).setAutoPadding(false);
    return concat([new Uint8Array(aes.update(key)), new Uint8Array(aes.final())]);
  };
  const salts = [latin1("validate"), latin1("key salt")] as const;
  const entry = (password: string, after: Uint8Array) => ({
    check: concat([sha256(latin1(password), salts[0], after), ...salts]),
    key: wrapped(sha256(latin1(password), salts[1], after)),
  });
  const forUser = entry(user, new Uint8Array(0));
  const forOwner = entry("the owner's password", forUser.check);
  return {
    id: hex(md5(latin1("the document's id"))),
    dictionary:
      "<< /Filter /Standard /V 5 /R 5 /Length 256 /StmF /StdCF /StrF /StdCF /P -4 " +
      "/CF << /StdCF << /CFM /AESV3 /AuthEvent /DocOpen /Length 32 >> >> " +
      `/O <${hex(forOwner.check)}> /OE <${hex(forOwner.key)}> /U <${hex(forUser.check)}> /UE <${hex(forUser.key)}> ` +
      `/Perms <${"00".repeat(16)}> >>`,
    encrypt(object: number, data: Uint8Array): Uint8Array {
      const start = md5(Uint8Array.of(object));
      const aes = createCipheriv("aes-256-cbc", key, start);
      return concat([start, new Uint8Array(aes.update(data)), new Uint8Array(aes.final())]);
    },
  };
}

/** The standard security handler: revision 3 for RC4 and revision 4 for AES, both with 128-bit keys made from the
 *  document's identifier too, and revision 5 for AES with a 256-bit key. */
function securityOf({ method, user }: Encryption) {
  if (method === "aes256") return security256(user);
  const padded = (password: string): Uint8Array => concat([latin1(password), passwordPad]).subarray(0, 32);
  const id = md5(latin1("the document's id"));
  const permissions = Uint8Array.of(0xfc, 0xff, 0xff, 0xff);
  const rounds = (key: Uint8Array, start: Uint8Array): Uint8Array => {
    let value = start;
    for (let i = 0; i <= 19; i++)
      value = rc4(
        key.map((byte) => byte ^ i),
        value,
      );
    return value;
  };
  let ownerKey = md5(padded("the owner's password"));
  for (let i = 0; i < 50; i++) ownerKey = md5(ownerKey);
  const owner = rounds(ownerKey, padded(user));
  let key = md5(padded(user), owner, permissions, id);
  for (let i = 0; i < 50; i++) key = md5(key);
  const check = concat([rounds(key, md5(passwordPad, id)), new Uint8Array(16)]);
  const cipher =
    method === "aes"
      ? "/V 4 /R 4 /CF << /StdCF << /CFM /AESV2 /AuthEvent /DocOpen /Length 16 >> >> /StmF /StdCF /StrF /StdCF"
      : "/V 2 /R 3";
  return {
    id: hex(id),
    dictionary: `<< /Filter /Standard ${cipher} /Length 128 /O <${hex(owner)}> /U <${hex(check)}> /P -4 >>`,
    encrypt(object: number, data: Uint8Array): Uint8Array {
      const number = Uint8Array.of(object & 255, (object >> 8) & 255, (object >> 16) & 255, 0, 0);
      if (method === "rc4") return rc4(md5(key, number), data);
      const start = md5(number);
      const aes = createCipheriv("aes-128-cbc", md5(key, number, latin1("sAlT")), start);
      return concat([start, new Uint8Array(aes.update(data)), new Uint8Array(aes.final())]);
    },
  };
}

/** A PDF of the objects given, numbered from 1, the first its catalog, with a cross-reference table and a trailer. */
export function pdfOf(bodies: readonly Body[], encryption?: Encryption): Uint8Array {
  const security = encryption === undefined ? null : securityOf(encryption);
  const parts = [latin1("%PDF-1.7\n%\xe2\xe3\xcf\xd3\n")];
  const offsets: number[] = [];
  let length = parts[0]?.length ?? 0;
  const add = (part: Uint8Array): void => {
    parts.push(part);
    length += part.length;
  };
  bodies.forEach((body, i) => {
    offsets.push(length);
    if (typeof body === "string") return add(latin1(`${i + 1} 0 obj\n${body}\nendobj\n`));
    const plain =
      body instanceof Uint8Array ? body : "data" in body ? body.data : new Uint8Array(deflateSync(body.deflated));
    const data = security?.encrypt(i + 1, plain) ?? plain;
    const more = body instanceof Uint8Array ? "" : "data" in body ? ` ${body.dict}` : " /Filter /FlateDecode";
    add(latin1(`${i + 1} 0 obj\n<< /Length ${data.length}${more} >>\nstream\n`));
    add(data);
    add(latin1("\nendstream\nendobj\n"));
  });
  let extra = "";
  if (security !== null) {
    offsets.push(length);
    add(latin1(`${offsets.length} 0 obj\n${security.dictionary}\nendobj\n`));
    extra = ` /Encrypt ${offsets.length} 0 R /ID [<${security.id}> <${security.id}>]`;
  }
  const size = offsets.length + 1;
  const table = offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  const index = length;
  add(latin1(`xref\n0 ${size}\n0000000000 65535 f \n${table}`));
  add(latin1(`trailer\n<< /Size ${size} /Root 1 0 R${extra} >>\nstartxref\n${index}\n%%EOF\n`));
  return concat(parts);
}

/** A font of the document: none states a `/ToUnicode` map, so the main program's own reader decodes none of them. */
export type Font = "WinAnsiEncoding" | "MacRomanEncoding";

// The codes of the accented letter the cases write, in each encoding.
const accented: Readonly<Record<Font, string>> = { WinAnsiEncoding: "\xe9", MacRomanEncoding: "\x8e" };

/** A document of text pages, each given as its lines, in the fonts given in turn. `count` is the page count its tree
 *  declares, the true one when absent, and `others` are objects no page names. */
export function textPdf(
  pages: readonly (readonly string[])[],
  options: {
    readonly fonts?: readonly Font[];
    readonly encryption?: Encryption;
    readonly count?: number;
    readonly others?: readonly Body[];
  } = {},
): Uint8Array {
  const fonts = options.fonts ?? ["WinAnsiEncoding"];
  const fontOf = (page: number): number => page % fonts.length;
  const firstPage = 3 + fonts.length;
  const objects: Body[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${pages.map((_, i) => `${firstPage + 2 * i} 0 R`).join(" ")}] /Count ${options.count ?? pages.length} >>`,
    ...fonts.map((font) => `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /${font} >>`),
  ];
  pages.forEach((lines, i) => {
    const code = accented[fonts[fontOf(i)] ?? "WinAnsiEncoding"];
    const shown = lines.map((line) => `(${line.replaceAll("\xe9", code)}) Tj 0 -14 Td`).join("\n");
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${3 + fontOf(i)} 0 R >> >> /Contents ${firstPage + 2 * i + 1} 0 R >>`,
      latin1(lines.length === 0 ? "0 0 1 rg 10 10 50 50 re f" : `BT /F1 10 Tf 72 700 Td\n${shown}\nET`),
    );
  });
  return pdfOf([...objects, ...(options.others ?? [])], options.encryption);
}

/** `file`, one of `pdfOf`, with a revision after it: `shown` in place of what page object `page` shows. The page's own
 *  dictionary moves into an object stream, so that a reader going by the objects it comes upon, and not by the index,
 *  takes the first version for the last. The revision's index names every object, and an earlier index at `previous`,
 *  or, when null, none. */
export function revisedPdf(file: Uint8Array, page: number, shown: string, previous: number | null): Uint8Array {
  const text = Buffer.from(file).toString("latin1");
  const places = new Map<number, readonly [kind: number, place: number, index: number]>();
  for (const { 1: number, index } of text.matchAll(/^(\d+) 0 obj$/gm)) places.set(Number(number), [1, index, 0]);
  const added = places.size + 1;
  const [content, stream, index] = [added, added + 1, added + 2];
  const parts = [file];
  let length = file.length;
  const add = (number: number, entries: string, data: Uint8Array): void => {
    places.set(number, [1, length, 0]);
    const object = concat([
      latin1(`${number} 0 obj\n<< /Length ${data.length} ${entries} >>\nstream\n`),
      data,
      latin1("\nendstream\nendobj\n"),
    ]);
    parts.push(object);
    length += object.length;
  };
  add(content, "", latin1(`BT /F1 10 Tf 72 700 Td ${shown} ET`));
  const dictionary = new RegExp(`^${page} 0 obj\\n(.*)\\nendobj$`, "m").exec(text)?.[1] ?? "";
  const head = `${page} 0 `;
  const packed = head + dictionary.replace(/\/Contents \d+/, `/Contents ${content}`);
  add(stream, `/Type /ObjStm /N 1 /First ${head.length}`, latin1(packed));
  places.set(page, [2, stream, 0]);
  const at = length;
  const rows = new DataView(new ArrayBuffer((index + 1) * 6));
  for (const [number, [kind, place, i]] of [...places, [index, [1, at, 0]] as const]) {
    rows.setUint8(number * 6, kind);
    rows.setUint32(number * 6 + 1, place);
    rows.setUint8(number * 6 + 5, i);
  }
  const earlier = previous === null ? "" : ` /Prev ${previous}`;
  add(index, `/Type /XRef /Size ${index + 1} /W [1 4 1] /Root 1 0 R${earlier}`, new Uint8Array(rows.buffer));
  parts.push(latin1(`startxref\n${at}\n%%EOF\n`));
  return concat(parts);
}

/** The part of a file before its closing index: every object whole, and neither index nor trailer. */
export const beforeIndex = (bytes: Uint8Array): Uint8Array =>
  bytes.slice(0, Buffer.from(bytes.buffer).lastIndexOf("xref\n0 "));

/** A document of one page 612 by 792 points, showing `content` with Helvetica as `/F1`, and the `fonts` named with their
 *  entries. Its catalog is object 1, its page object 3; `others` are numbered from 6. */
export const pageOf = (
  content: string,
  fonts = "",
  others: readonly Body[] = [],
  catalog = "/Type /Catalog",
): Uint8Array =>
  pdfOf([
    `<< ${catalog} /Pages 2 0 R >>`,
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R ${fonts} >> >> /Contents 4 0 R >>`,
    latin1(content),
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    ...others,
  ]);

/** A font of two-byte glyph numbers, on the character map and the collection named, of which the file states nothing
 *  that says what character a number stands for, save what `extra` adds. */
export const compositeFont = (name: string, encoding: string, ordering: string, extra = ""): string =>
  `<< /Type /Font /Subtype /Type0 /BaseFont /${name} /Encoding /${encoding} ${extra} /DescendantFonts [<< /Type /Font ` +
  `/Subtype /CIDFontType2 /BaseFont /${name} /DW 1000 /CIDSystemInfo << /Registry (Adobe) /Ordering (${ordering}) ` +
  `/Supplement 0 >> /FontDescriptor << /Type /FontDescriptor /FontName /${name} /Flags 4 /FontBBox [0 0 1000 1000] ` +
  "/ItalicAngle 0 /Ascent 800 /Descent -200 /CapHeight 700 /StemV 80 >> >>] >>";

/** The lines of page `page`, from zero, that no other page has. */
export const linesOf = (page: number, count = 4): readonly string[] =>
  Array.from({ length: count }, (_, line) => `page ${page} line ${line} caf\xe9 budget`);
