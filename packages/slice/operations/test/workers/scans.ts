// A file part of whose text nobody reads.
/** A PDF whose first page is text and whose second is a picture, which nothing here reads; its bytes differ by the
 *  salt. */
export function halfScanned(words: string, salt: string): Uint8Array {
  const stream = (dict: string, data: string) => `<< ${dict} /Length ${data.length} >>\nstream\n${data}\nendstream`;
  const page = (marks: number, resources: string) =>
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Contents ${marks} 0 R /Resources << ${resources} >> >>`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>",
    page(5, "/Font << /F 7 0 R >>"),
    page(6, "/XObject << /P 8 0 R >>"),
    stream("", `BT /F 12 Tf 40 700 Td (${words}) Tj ET`),
    stream("", "q 600 0 0 800 0 0 cm /P Do Q"),
    `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /FirstChar 32 /LastChar 126 /Widths [${"600 ".repeat(95)}] /ToUnicode 9 0 R >>`,
    stream(
      "/Type /XObject /Subtype /Image /Width 6 /Height 8 /ColorSpace /DeviceGray /BitsPerComponent 8",
      "x".repeat(48),
    ),
    stream(
      "",
      "/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapType 2 def 1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange endcmap end end",
    ),
  ];
  let file = `%PDF-1.7\n%${salt}\n`;
  const rows = objects.map((object, n) => {
    const at = String(file.length).padStart(10, "0");
    file += `${n + 1} 0 obj\n${object}\nendobj\n`;
    return `${at} 00000 n \n`;
  });
  const size = objects.length + 1;
  const table = `xref\n0 ${size}\n0000000000 65535 f \n${rows.join("")}`;
  const end = `trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${file.length}\n%%EOF\n`;
  return new TextEncoder().encode(`${file}${table}${end}`);
}
