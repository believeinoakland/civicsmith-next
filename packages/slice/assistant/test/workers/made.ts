// A file made by hand as the program that saves one would.
const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);

function crcOf(bytes: Uint8Array): number {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}
const little = (value: number, size: number): number[] =>
  Array.from({ length: size }, (_, n) => Math.floor(value / 256 ** n) % 256);
/** A ZIP of parts that are stored as they are. */
function zipOf(parts: Readonly<Record<string, string>>): Uint8Array {
  const out: number[] = [];
  const directory: number[] = [];
  for (const [part, text] of Object.entries(parts)) {
    const [bytes, name] = [bytesOf(text), bytesOf(part)];
    const sizes = [...little(bytes.length, 4), ...little(bytes.length, 4), ...little(name.length, 2), ...little(0, 2)];
    const same = [...little(20, 2), ...little(0, 8), ...little(crcOf(bytes), 4), ...sizes];
    directory.push(...little(0x02014b50, 4), ...little(20, 2), ...same, ...little(0, 10), ...little(out.length, 4));
    directory.push(...name);
    out.push(...little(0x04034b50, 4), ...same, ...name, ...bytes);
  }
  const count = little(Object.keys(parts).length, 2);
  const ends = [...little(directory.length, 4), ...little(out.length, 4), ...little(0, 2)];
  return Uint8Array.from([
    ...out,
    ...directory,
    ...little(0x06054b50, 4),
    ...little(0, 4),
    ...count,
    ...count,
    ...ends,
  ]);
}

/** A word-processing document of these paragraphs, with a comment by its author beside the first. */
export function letterOf(paragraphs: readonly string[], comment: string, author: string): Uint8Array {
  const open = "http://schemas.openxmlformats.org";
  const saved = "application/vnd.openxmlformats-officedocument.wordprocessingml";
  const rel = (type: string, target: string) =>
    `<Relationships xmlns="${open}/package/2006/relationships"><Relationship Id="rId1" Type="${open}/officeDocument/2006/relationships/${type}" Target="${target}"/></Relationships>`;
  const words = (text: string) => `<w:r><w:t>${text}</w:t></w:r>`;
  const mark = '<w:r><w:commentReference w:id="0"/></w:r>';
  const main = `xmlns:w="${open}/wordprocessingml/2006/main"`;
  return zipOf({
    "[Content_Types].xml": `<Types xmlns="${open}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="${saved}.document.main+xml"/><Override PartName="/word/comments.xml" ContentType="${saved}.comments+xml"/></Types>`,
    "_rels/.rels": rel("officeDocument", "word/document.xml"),
    "word/_rels/document.xml.rels": rel("comments", "comments.xml"),
    "word/document.xml": `<w:document ${main}><w:body>${paragraphs.map((text, at) => `<w:p>${words(text)}${at === 0 ? mark : ""}</w:p>`).join("")}</w:body></w:document>`,
    "word/comments.xml": `<w:comments ${main}><w:comment w:id="0" w:author="${author}"><w:p>${words(comment)}</w:p></w:comment></w:comments>`,
  });
}
