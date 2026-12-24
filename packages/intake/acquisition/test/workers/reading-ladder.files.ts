// Small real files, made by hand: an office file is a ZIP of stored members, and a PDF its objects one after another.
import { deflateSync } from "node:zlib";

const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
const joined = (parts: readonly Uint8Array[]): Uint8Array => {
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
};

// ---- ZIP ----

function crc32(bytes: Uint8Array): number {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}
const little = (...fields: readonly (readonly [value: number, bytes: 2 | 4])[]): Uint8Array =>
  Uint8Array.from(
    fields.flatMap(([value, bytes]) => Array.from({ length: bytes }, (_, i) => (value >>> (8 * i)) & 0xff)),
  );
function zip(members: readonly (readonly [name: string, content: string | Uint8Array])[]): Uint8Array {
  const files: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;
  for (const [name, content] of members) {
    const bytes = typeof content === "string" ? utf8(content) : content;
    const named = utf8(name);
    const common = little(
      [20, 2],
      [0, 2],
      [0, 2],
      [0, 2],
      [0x21, 2],
      [crc32(bytes), 4],
      [bytes.length, 4],
      [bytes.length, 4],
      [named.length, 2],
      [0, 2],
    );
    files.push(little([0x04034b50, 4]), common, named, bytes);
    directory.push(
      little([0x02014b50, 4], [20, 2]),
      common,
      little([0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]),
      named,
    );
    offset += 30 + named.length + bytes.length;
  }
  const listed = joined(directory);
  const end = little(
    [0x06054b50, 4],
    [0, 2],
    [0, 2],
    [members.length, 2],
    [members.length, 2],
    [listed.length, 4],
    [offset, 4],
    [0, 2],
  );
  return joined([...files, listed, end]);
}

// ---- office files ----

/** A picture of one white pixel. */
const PNG = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="),
  (letter) => letter.charCodeAt(0),
);
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const OFFICE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PACKAGE = "http://schemas.openxmlformats.org/package/2006";
const relations = (...links: readonly (readonly [id: string, type: string, target: string])[]): string =>
  `${XML}<Relationships xmlns="${PACKAGE}/relationships">${links.map(([id, type, target]) => `<Relationship Id="${id}" Type="${OFFICE}/${type}" Target="${target}"${target.startsWith("https:") ? ' TargetMode="External"' : ""}/>`).join("")}</Relationships>`;
const types = (part: string, type: string): string =>
  `${XML}<Types xmlns="${PACKAGE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/${part}" ContentType="application/vnd.openxmlformats-officedocument.${type}+xml"/></Types>`;
export const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
/** A word-processing document of these paragraphs, the pictures asked for in the last of them, one in each: `held` in the
 *  file, no two alike, or `linked`, which only leads to one. */
export function docx(paragraphs: readonly string[], pictures: readonly ("held" | "linked")[] = []): Uint8Array {
  const drawing = (i: number): string =>
    `<w:r><w:drawing><wp:inline><wp:extent cx="914400" cy="914400"/><wp:docPr id="1" name="Seal"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="Seal"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:${pictures[i] === "held" ? "embed" : "link"}="rId${i + 1}"/></pic:blipFill><pic:spPr/></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  const first = paragraphs.length - pictures.length;
  const body = paragraphs
    .map((text, i) => `<w:p><w:r><w:t>${text}</w:t></w:r>${i >= first ? drawing(i - first) : ""}</w:p>`)
    .join("");
  const names = `xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${OFFICE}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"`;
  return zip([
    ["[Content_Types].xml", types("word/document.xml", "wordprocessingml.document.main")],
    ["_rels/.rels", relations(["rId1", "officeDocument", "word/document.xml"])],
    ["word/document.xml", `${XML}<w:document ${names}><w:body>${body}</w:body></w:document>`],
    [
      "word/_rels/document.xml.rels",
      relations(
        ...pictures.map((is, i) => {
          const target = is === "held" ? `media/image${i + 1}.png` : `https://city.example.org/${i + 1}.png`;
          return [`rId${i + 1}`, "image", target] as const;
        }),
      ),
    ],
    ...pictures.flatMap((is, i) =>
      is === "held" ? [[`word/media/image${i + 1}.png`, joined([PNG, Uint8Array.of(i)])] as const] : [],
    ),
  ]);
}

export const PPTX = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
/** A slide of a deck: the words of its one text box, `null` for none; whether it shows the deck's picture; and whether the
 *  file hides it. */
export type Slide = { readonly text: string | null; readonly shows?: boolean; readonly hidden?: boolean };
/** A deck of these slides, and of one picture. */
export function pptx(slides: readonly Slide[]): Uint8Array {
  const names = `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${OFFICE}"`;
  const box = (text: string) =>
    `<p:sp><p:nvSpPr><p:cNvPr id="2" name="Words"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:p><a:r><a:t>${text}</a:t></a:r></a:p></p:txBody></p:sp>`;
  const drawn = `<p:pic><p:nvPicPr><p:cNvPr id="3" name="Seal"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId1"/></p:blipFill><p:spPr/></p:pic>`;
  const link = (i: number) => [`rId${i + 1}`, "slide", `slides/slide${i + 1}.xml`] as const;
  return zip([
    ["[Content_Types].xml", types("ppt/presentation.xml", "presentationml.presentation.main")],
    ["_rels/.rels", relations(["rId1", "officeDocument", "ppt/presentation.xml"])],
    [
      "ppt/presentation.xml",
      `${XML}<p:presentation ${names}><p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 1}"/>`).join("")}</p:sldIdLst></p:presentation>`,
    ],
    ["ppt/_rels/presentation.xml.rels", relations(...slides.map((_, i) => link(i)))],
    ...slides.flatMap(({ text, shows = false, hidden = false }, i) => [
      [
        `ppt/slides/slide${i + 1}.xml`,
        `${XML}<p:sld ${names}${hidden ? ' show="0"' : ""}><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${text === null ? "" : box(text)}${shows ? drawn : ""}</p:spTree></p:cSld></p:sld>`,
      ] as const,
      [
        `ppt/slides/_rels/slide${i + 1}.xml.rels`,
        relations(...(shows ? [["rId1", "image", "../media/image1.png"] as const] : [])),
      ] as const,
    ]),
    ["ppt/media/image1.png", PNG],
  ]);
}

export const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
/** A workbook of a sheet `Budget`, whose second row and whose columns from the second to the third are hidden, and of a
 *  hidden sheet `Notes`, whose one cell holds the figure given. */
export function workbook(figure: number): Uint8Array {
  const main = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const sheet = (body: string) => `${XML}<worksheet xmlns="${main}">${body}</worksheet>`;
  const row = (at: number, value: number, more = "") => `<row r="${at}"${more}><c r="A${at}"><v>${value}</v></c></row>`;
  return zip([
    ["[Content_Types].xml", types("xl/workbook.xml", "spreadsheetml.sheet.main")],
    ["_rels/.rels", relations(["rId1", "officeDocument", "xl/workbook.xml"])],
    [
      "xl/workbook.xml",
      `${XML}<workbook xmlns="${main}" xmlns:r="${OFFICE}"><sheets><sheet name="Budget" sheetId="1" r:id="rId1"/><sheet name="Notes" sheetId="2" state="hidden" r:id="rId2"/></sheets></workbook>`,
    ],
    [
      "xl/_rels/workbook.xml.rels",
      relations(["rId1", "worksheet", "worksheets/sheet1.xml"], ["rId2", "worksheet", "worksheets/sheet2.xml"]),
    ],
    [
      "xl/worksheets/sheet1.xml",
      sheet(
        `<cols><col min="2" max="3" hidden="1"/></cols><sheetData>${row(1, 10)}${row(2, 20, ' hidden="1"')}</sheetData>`,
      ),
    ],
    ["xl/worksheets/sheet2.xml", sheet(`<sheetData>${row(1, figure)}</sheetData>`)],
  ]);
}

// ---- PDF ----

/** A page as a test draws it: lines of text, which `coded` has in a font that doesn't say what its codes stand for;
 *  `scan`, a picture that fills it; `figure`, one beside the text; `packed`, that the file holds what it draws packed, so
 *  that a page of much text makes no large file. */
export type Page = {
  readonly lines?: readonly string[];
  readonly scan?: boolean;
  readonly figure?: boolean;
  readonly coded?: boolean;
  readonly packed?: boolean;
};
/** A PDF of these pages. `attached` names a file attached to it, and `padded` is how many bytes its one picture's data
 *  takes besides what it shows. `made` is what the file says it was made with; `locked`, that it is encrypted. */
export function pdf(
  pages: readonly Page[],
  {
    attached = null,
    padded = 0,
    made = null,
    locked = false,
  }: {
    readonly attached?: string | null;
    readonly padded?: number;
    readonly made?: string | null;
    readonly locked?: boolean;
  } = {},
): Uint8Array {
  const objects: string[] = [];
  const add = (body: string): number => objects.push(body);
  const stream = (dictionary: string, data: string): string =>
    `<< ${dictionary} /Length ${data.length} >>\nstream\n${data}\nendstream`;
  const catalog = add("");
  add("");
  const map = add(
    stream(
      "",
      "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CMapName /A def\n/CMapType 2 def\n1 begincodespacerange\n<00> <FF>\nendcodespacerange\n1 beginbfrange\n<20> <7E> <0020>\nendbfrange\nendcmap\nend\nend",
    ),
  );
  const widths = Array.from({ length: 95 }, () => 500).join(" ");
  const font = add(
    `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /FirstChar 32 /LastChar 126 /Widths [${widths}] /ToUnicode ${map} 0 R >>`,
  );
  const codes = add("<< /Type /Font /Subtype /Type1 /BaseFont /Coded >>");
  const image = add(
    stream(
      "/Type /XObject /Subtype /Image /Width 8 /Height 8 /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /ASCIIHexDecode",
      `${"7F".repeat(64)}>${" ".repeat(padded)}`,
    ),
  );
  const kids = pages.map(({ lines = [], scan = false, figure = false, coded = false, packed = false }) => {
    const text = lines.map((line, i) => `BT /${coded ? "F2" : "F1"} 12 Tf 72 ${720 - 20 * i} Td (${line}) Tj ET`);
    const painted = [
      ...(scan ? ["q 612 0 0 792 0 0 cm /Im1 Do Q"] : []),
      ...(figure ? ["q 300 0 0 300 100 200 cm /Im1 Do Q"] : []),
    ];
    const drawn = [...painted, ...text].join("\n");
    const hexadecimal = () => [...deflateSync(utf8(drawn))].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    const content = add(
      packed ? stream("/Filter [/ASCIIHexDecode /FlateDecode]", `${hexadecimal()}>`) : stream("", drawn),
    );
    return add(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${content} 0 R /Resources << /Font << /F1 ${font} 0 R /F2 ${codes} 0 R >> /XObject << /Im1 ${image} 0 R >> >> >>`,
    );
  });
  objects[1] = `<< /Type /Pages /Count ${kids.length} /Kids [${kids.map((kid) => `${kid} 0 R`).join(" ")}] >>`;
  const files = () => {
    const data = add(stream("/Type /EmbeddedFile", "Copies, 10 cents a page."));
    const named = add(`<< /Type /Filespec /F (${attached}) /EF << /F ${data} 0 R >> >>`);
    return ` /Names << /EmbeddedFiles << /Names [(${attached}) ${named} 0 R] >> >>`;
  };
  objects[catalog - 1] = `<< /Type /Catalog /Pages 2 0 R${attached === null ? "" : files()} >>`;
  const info = made === null ? "" : ` /Info ${add(`<< /Producer (${made}) >>`)} 0 R`;
  const lock = locked ? " /Encrypt << /Filter /Standard /V 1 /R 2 /O (x) /U (y) /P -4 >>" : "";
  let file = "%PDF-1.7\n";
  const offsets = objects.map((body, i) => {
    const at = file.length;
    file += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const index = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R${info}${lock} >>\nstartxref\n${index}\n%%EOF\n`;
  return utf8(file);
}
