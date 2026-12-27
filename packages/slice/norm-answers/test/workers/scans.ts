// A scan, and an OCR worker that reads of it what a test has it say.
import { bytesOf } from "@civicsmith/world";

/** A PDF of three pages, each of which shows a picture and no text; `salt` makes another file of it. */
export function scan(salt = ""): Uint8Array {
  const pixels = "0".repeat(2400);
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 3 /Kids [5 0 R 6 0 R 7 0 R] >>",
    `<< /Type /XObject /Subtype /Image /Width 60 /Height 40 /ColorSpace /DeviceGray /BitsPerComponent 8 /Length ${pixels.length} >>\nstream\n${pixels}\nendstream`,
    "<< /Length 30 >>\nstream\nq 600 0 0 800 0 0 cm /Im Do Q  \nendstream",
    ...[0, 1, 2].map(
      () =>
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Contents 4 0 R /Resources << /XObject << /Im 3 0 R >> >> >>",
    ),
  ];
  let text = `%PDF-1.7\n%${salt}\n`;
  const offsets = objects.map((body, n) => {
    const at = text.length;
    text += `${n + 1} 0 obj\n${body}\nendobj\n`;
    return `${String(at).padStart(10, "0")} 00000 n \n`;
  });
  const size = objects.length + 1;
  return bytesOf(
    `${text}xref\n0 ${size}\n0000000000 65535 f \n${offsets.join("")}trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${text.length}\n%%EOF\n`,
  );
}
/** An OCR worker that reads one of these lines on each page, until it is told others by `say`, as a later engine would
 *  read them. */
export function reader(first: readonly string[]) {
  let [lines, version] = [first, 1];
  const engine = () => ({
    ...{ name: "tesseract-wasm", version: `0.11.${version}`, model: "eng" },
    ...{ coreSha256: "a".repeat(64), modelSha256: "b".repeat(64) },
  });
  const readPage = async ({ page }: { readonly page: number }) => ({
    ...{ ok: true, build: "ocr-1", engine: engine(), page, kind: "page", digestChecked: true },
    lines: [
      {
        text: lines[page],
        confidence: { basis: "engine", value: 0.9 },
        source: { kind: "pdf-page", page, rect: [0, 0, 100, 9], space: "image-px" },
      },
    ],
    ...{ dropped: { blank: 0, unanchored: 0 }, image: {}, legibility: { words: 10, read: 10 }, notes: [] },
  });
  const say = (next: readonly string[]) => {
    lines = next;
    version++;
  };
  return { client: { readPage }, say };
}
