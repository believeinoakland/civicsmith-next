// Runs one trial of the searching step (harvest map §6 item 1382): takes real papers' text from a folder outside the
// repository, puts the drawn papers among them, has both read and indexed inside workerd by the packages themselves, asks
// each question once, and writes what came of each, as JSON, to that folder. It asks no AI.
//
//   node tools/search-trial/run.ts <folder> <seed> <questions of a kind> <real pages> <name of the run> [few | <part>/<parts> | missed:<run>]
//
// With `few`, only the first questions are asked, and one over a few papers that one message takes whole, to try the harness.
// With `0/4` only each fourth question from the first is asked, so that four runs of the same record share them.
// With `missed:small` only the questions are asked of which the run `small` handed over not every needed page.
//
// The folder has `real.json`, a list of `{ i, u, pages }`, and `txt/<i>.txt`, the text that `pdftotext` took of each.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { drawn } from "./draw.ts";
import type { Trial } from "./trial.cases.ts";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const require = createRequire(join(root, "tools/workers-test/suite.ts"));
const { build } = require("esbuild") as typeof import("esbuild");
const { convertV4MiniflareOptions, Miniflare } = require("miniflare") as typeof import("miniflare");

const [folder = "", seed = "", each = "", realPages = "", name = "", few = ""] = process.argv.slice(2);
if (name === "") throw new Error("run.ts <folder> <seed> <questions of a kind> <real pages> <name of the run>");

// ---- papers as plain PDFs ----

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
function pdfOf(pages: readonly string[]): Buffer {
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

// ---- the record, in the order in which it comes in ----

type Whole = { readonly id: string; readonly title: string; readonly pages: readonly string[] };
const listed = JSON.parse(readFileSync(join(folder, "real.json"), "utf8")) as readonly {
  readonly i: string;
  readonly u: string;
}[];
const real: Whole[] = [];
let taken = 0;
for (const { i, u } of listed) {
  if (taken >= Number(realPages)) break;
  // A page without text, a scan or a blank one, is left out: there is nothing on it to find.
  const pages = readFileSync(join(folder, "txt", `${i}.txt`), "utf8")
    .split("\f")
    .filter((page) => page.replace(/\s/g, "").length >= 40);
  real.push({ id: `real-${i}`, title: decodeURIComponent(u.split("/").at(-1) ?? i).replace(/\.pdf$/, ""), pages });
  taken += pages.length;
}
const { papers, questions } = drawn(Number(seed), Number(each));
const aged = (age: string): readonly Whole[] => papers.filter((paper) => paper.age === age);
const half =
  real.findIndex((_, n) => real.slice(0, n + 1).reduce((all, { pages }) => all + pages.length, 0) >= taken / 2) + 1;
const record = [...aged("first"), ...real.slice(0, half), ...aged("middle"), ...real.slice(half), ...aged("last")];
console.log(
  `${real.length} real papers of ${taken} pages; ${papers.length} drawn of ${papers.reduce((all, { pages }) => all + pages.length, 0)}`,
);

const [part = 0, parts = 1] = few.includes("/") ? few.split("/").map(Number) : [];
const earlier = few.startsWith("missed:") ? few.slice("missed:".length) : null;
const missed =
  earlier === null
    ? null
    : (
        JSON.parse(readFileSync(join(folder, "runs", earlier, "judged.json"), "utf8")) as readonly {
          readonly id: string;
          readonly allHanded: boolean;
        }[]
      ).flatMap(({ id, allHanded }) => (allHanded ? [] : [id]));
const trial: Trial = {
  documents: record.map(({ id, title, pages }) => ({ id, title, pages: pages.length })),
  questions: [
    ...questions
      .filter(({ id }, n) => (missed !== null ? missed.includes(id) : few === "few" ? n < 4 : n % parts === part))
      .map(({ id, asks }) => ({ id, asks, within: "whole" as const })),
    ...(few !== "few"
      ? []
      : [{ id: "few", asks: "What is told here?", within: papers.slice(0, 5).map(({ id }) => id) }]),
  ],
};

// ---- the run ----

const { outputFiles } = await build({
  stdin: {
    contents: `export { Cases } from ${JSON.stringify(join(here, "trial.cases.ts"))};\nexport default { fetch: () => new Response(null, { status: 404 }) };`,
    resolveDir: here,
    loader: "ts",
  },
  ...{ bundle: true, write: false, format: "esm", platform: "neutral", target: "es2023" },
  conditions: ["workerd", "worker", "import"],
  external: ["cloudflare:*", "node:*"],
  nodePaths: [
    join(root, "packages/slice/find/node_modules"),
    join(root, "packages/slice/assistant/node_modules"),
    join(root, "packages/found/ai-jobs/node_modules"),
  ],
  alias: { "@civicsmith/slice-find": join(root, "packages/slice/find/contract.ts") },
});
const runtime = new Miniflare(
  convertV4MiniflareOptions({
    modules: [{ type: "ESModule", path: "script.js", contents: outputFiles[0]?.text ?? "" }],
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    cf: false,
    durableObjects: { CASES: { className: "Cases", useSQLite: true } },
    r2Buckets: ["FILES"],
  }),
);
try {
  const files = await runtime.getR2Bucket("FILES");
  for (const { id, pages } of record) await files.put(`trial/${id}`, pdfOf(pages));
  await files.put("trial/trial.json", JSON.stringify(trial));
  const objects = await runtime.getDurableObjectNamespace("CASES");
  const object = objects.get(objects.newUniqueId()) as unknown as { run(name: string): Promise<void> };
  await object.run("trial");
  const out = join(folder, "runs", name);
  mkdirSync(out, { recursive: true });
  const json = async (key: string): Promise<unknown> =>
    JSON.parse((await (await files.get(`trial/${key}`))?.text()) ?? "null");
  writeFileSync(
    join(out, `results-${part}.json`),
    JSON.stringify(
      { seed, each, real: taken, indexed: await json("indexed.json"), results: await json("results.json") },
      null,
      1,
    ),
  );
  writeFileSync(join(out, "record.json"), JSON.stringify({ record, questions }));
  console.log(`written to ${out}`);
} finally {
  await runtime.dispose();
}
