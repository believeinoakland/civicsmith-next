// Plain PDFs of drawn papers, as the trial of the search makes them, so that the product reads each page as a page.
const SIGNS: Readonly<Record<string, number>> = {
  "‘": 145,
  "’": 146,
  "“": 147,
  "”": 148,
  "•": 149,
  "–": 150,
  "—": 151,
  "…": 133,
};
/** A line as a PDF writes it in the plain Windows letters; a sign that they don't have is left out. */
const line = (text: string): string =>
  [...text.normalize("NFKC")]
    .map((sign) => SIGNS[sign] ?? sign.codePointAt(0) ?? 0)
    .filter((code) => (code >= 32 && code < 127) || (code > 127 && code < 256))
    .map((code) =>
      code === 40 || code === 41 || code === 92
        ? `\\${String.fromCharCode(code)}`
        : code > 126
          ? `\\${code.toString(8)}`
          : String.fromCharCode(code),
    )
    .join("");
/** What each letter's number stands for, which the product's reader doesn't guess. */
const MEANS = `begincmap 1 begincodespacerange <00> <FF> endcodespacerange 2 beginbfrange <20> <7E> <0020> <A0> <FF> <00A0> endbfrange ${Object.keys(SIGNS).length} beginbfchar ${Object.entries(
  SIGNS,
)
  .map(([sign, code]) => `<${code.toString(16)}> <${(sign.codePointAt(0) ?? 0).toString(16).padStart(4, "0")}>`)
  .join(" ")} endbfchar endcmap`;
/** A PDF with a page of text for each page given, one line under the other, as `pdftotext` or the drawing gave them. */
export function pdfOf(pages: readonly string[]): Buffer {
  const objects = [
    "<</Type/Catalog/Pages 2 0 R>>",
    "",
    `<</Type/Font/Subtype/Type1/BaseFont/Helvetica/FirstChar 32/LastChar 255/Widths[${"600 ".repeat(224)}]/ToUnicode 4 0 R>>`,
    `<</Length ${MEANS.length}>>stream\n${MEANS}\nendstream`,
  ];
  const kids = pages.map((text) => {
    const lines = text.split("\n");
    const height = 72 + 12 * lines.length;
    const shown = lines
      .map((one, n) => (one.trim() === "" ? "" : `BT /F1 10 Tf 36 ${height - 36 - 12 * n} Td (${line(one)}) Tj ET`))
      .filter((one) => one !== "")
      .join("\n");
    objects.push(`<</Length ${shown.length}>>stream\n${shown}\nendstream`);
    objects.push(
      `<</Type/Page/Parent 2 0 R/MediaBox[0 0 1800 ${height}]/Resources<</Font<</F1 3 0 R>>>>/Contents ${objects.length} 0 R>>`,
    );
    return `${objects.length} 0 R`;
  });
  objects[1] = `<</Type/Pages/Count ${kids.length}/Kids[${kids.join(" ")}]>>`;
  let file = "%PDF-1.4\n";
  const places = objects.map((object, n) => {
    const at = file.length;
    file += `${n + 1} 0 obj\n${object}\nendobj\n`;
    return `${String(at).padStart(10, "0")} 00000 n \n`;
  });
  const end = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${places.join("")}trailer\n<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${end}\n%%EOF\n`;
  return Buffer.from(file, "latin1");
}
