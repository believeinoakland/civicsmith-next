// Civicsmith's own text recognition, the engine of fleet/ocr-worker as it ships, over pictures of pages. It costs nothing.
//   node --no-warnings tools/ai-first-tests/own-ocr.ts <answers.json> <percent to scale by> <page.png>...
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tesseract } from "../../packages/fleet/ocr-worker/src/engine.ts";
const [, , out, scale, ...files] = process.argv;
const core = await WebAssembly.compile(readFileSync(new URL("../../packages/fleet/ocr-worker/src/assets/tesseract-core.wasm", import.meta.url)));
const m = readFileSync(new URL("../../packages/fleet/ocr-worker/src/assets/eng.traineddata", import.meta.url));
const engine = tesseract(core, m.buffer.slice(m.byteOffset, m.byteOffset + m.byteLength) as ArrayBuffer);
console.log("fault", await engine.fault());
const s = engine.open(); const res: Record<string, unknown> = {};
for (const f of files) {
  const [w, h] = execFileSync("convert", [f, "-resize", `${scale}%`, "-format", "%w %h", "info:"]).toString().trim().split(" ").map(Number) as [number, number];
  const rgba = execFileSync("convert", [f, "-resize", `${scale}%`, "-colorspace", "sRGB", "-alpha", "on", "-depth", "8", "rgba:-"], { maxBuffer: 1 << 30 });
  const t = Date.now(); const r = await s.read({ rgba: new Uint8Array(rgba), width: w, height: h });
  res[(f.split("/").pop() ?? "").replace(".png", "")] = { lines: r.lines.map((l) => l.text.trim()), words: r.words.length, sure: r.words.filter((c) => c >= 0.6).length, turned: r.turned, ms: Date.now() - t };
}
writeFileSync(out as string, JSON.stringify(res)); s.close();
