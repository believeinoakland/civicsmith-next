// Small real files, made by hand: an office file is a ZIP of stored members, and a PDF its objects one after another.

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
  `${XML}<Relationships xmlns="${PACKAGE}/relationships">${links.map(([id, type, target]) => `<Relationship Id="${id}" Type="${OFFICE}/${type}" Target="${target}"/>`).join("")}</Relationships>`;
const types = (part: string, type: string): string =>
  `${XML}<Types xmlns="${PACKAGE}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/${part}" ContentType="application/vnd.openxmlformats-officedocument.${type}+xml"/></Types>`;
export const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
/** A word-processing document of these paragraphs, a picture in the last where one is asked for. */
export function docx(paragraphs: readonly string[], withPicture = false): Uint8Array {
  const drawing =
    '<w:r><w:drawing><wp:inline><wp:extent cx="914400" cy="914400"/><wp:docPr id="1" name="Seal"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="Seal"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId1"/></pic:blipFill><pic:spPr/></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
  const body = paragraphs
    .map(
      (text, i) =>
        `<w:p><w:r><w:t>${text}</w:t></w:r>${withPicture && i === paragraphs.length - 1 ? drawing : ""}</w:p>`,
    )
    .join("");
  const names = `xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${OFFICE}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"`;
  return zip([
    ["[Content_Types].xml", types("word/document.xml", "wordprocessingml.document.main")],
    ["_rels/.rels", relations(["rId1", "officeDocument", "word/document.xml"])],
    ["word/document.xml", `${XML}<w:document ${names}><w:body>${body}</w:body></w:document>`],
    ...(withPicture
      ? ([
          ["word/_rels/document.xml.rels", relations(["rId1", "image", "media/image1.png"])],
          ["word/media/image1.png", PNG],
        ] as const)
      : []),
  ]);
}

// ---- PDF ----

/** A page as a test draws it: lines of text, which `coded` has in a font that doesn't say what its codes stand for;
 *  `scan`, a picture that fills it; `figure`, one beside the text. */
export type Page = {
  readonly lines?: readonly string[];
  readonly scan?: boolean;
  readonly figure?: boolean;
  readonly coded?: boolean;
};
/** A PDF of these pages. */
export function pdf(pages: readonly Page[]): Uint8Array {
  const objects: string[] = [];
  const add = (body: string): number => objects.push(body);
  const stream = (dictionary: string, data: string): string =>
    `<< ${dictionary} /Length ${data.length} >>\nstream\n${data}\nendstream`;
  const catalog = add("<< /Type /Catalog /Pages 2 0 R >>");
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
      `${"7F".repeat(64)}>`,
    ),
  );
  const kids = pages.map(({ lines = [], scan = false, figure = false, coded = false }) => {
    const text = lines.map((line, i) => `BT /${coded ? "F2" : "F1"} 12 Tf 72 ${720 - 20 * i} Td (${line}) Tj ET`);
    const painted = [
      ...(scan ? ["q 612 0 0 792 0 0 cm /Im1 Do Q"] : []),
      ...(figure ? ["q 300 0 0 300 100 200 cm /Im1 Do Q"] : []),
    ];
    const content = add(stream("", [...painted, ...text].join("\n")));
    return add(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${content} 0 R /Resources << /Font << /F1 ${font} 0 R /F2 ${codes} 0 R >> /XObject << /Im1 ${image} 0 R >> >> >>`,
    );
  });
  objects[1] = `<< /Type /Pages /Count ${kids.length} /Kids [${kids.map((kid) => `${kid} 0 R`).join(" ")}] >>`;
  let file = "%PDF-1.7\n";
  const offsets = objects.map((body, i) => {
    const at = file.length;
    file += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const index = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${index}\n%%EOF\n`;
  return utf8(file);
}
