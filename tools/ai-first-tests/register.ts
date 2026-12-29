// Writes for each form the file by which the tests' store takes it as a test, and prints the commands that would store them.
// It stores nothing itself:
//   node --no-warnings tools/ai-first-tests/register.ts --to=<folder outside the repository> [--forms=<name,name>]
//     [--papers=<folder> --material=<digest of that folder in the store>]
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { inventedForms, paperForms, testFile } from "./test-file.ts";

const given = process.argv.slice(2);
const unknown = given.find((one) => !/^--(to|forms|papers|material)=.+$/.test(one));
if (unknown !== undefined) throw new Error(`there is no option ${unknown}`);
const option = (name: string): string | undefined => given.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3);
const [to, papers, material, wanted] = [option("to"), option("papers"), option("material"), option("forms")?.split(",")];
if (to === undefined) throw new Error("give the folder to write to: --to=<folder>");
if ((papers === undefined) !== (material === undefined)) throw new Error("--papers and --material go together: the file names where the store holds the papers");
if (material !== undefined && !/^[0-9a-f]{64}$/.test(material)) throw new Error("--material is to be a digest, as canon ai-tests material shows it");

mkdirSync(to, { recursive: true });
const folder = realpathSync(to);
if (!relative(realpathSync(new URL("../..", import.meta.url).pathname), folder).startsWith("..")) throw new Error("the folder is to be outside the repository");

/** The jobs of forms that no model was asked yet, which the map has no row for. */
const NOT_ASKED = [
  ["ask_partly", "1"],
  ["again_new", "4"],
  ["cover_more", "14"],
  ["draft_request", "31"],
  ["request_prepared", "2"],
  ["interview_strays", "6"],
  ["web_official", "18"],
  ["real_pairs", "24"],
  ["opinion_claims", "35"],
] as const;
/** Each form's job, as the map has it. Neither of the two columns is ever quoted. */
const jobs = new Map<string, string>([
  ...NOT_ASKED,
  ...readFileSync(new URL("map/forms.csv", import.meta.url), "utf8")
    .split("\n")
    .slice(1)
    .map((line) => line.split(","))
    .map(([job = "", form = ""]) => [form, job] as const),
]);
const forms = papers === undefined ? inventedForms() : paperForms(papers);
for (const form of wanted ?? []) if (!forms.has(form)) throw new Error(`there is no form ${form}`);
const without: string[] = [];
for (const [form, asked] of forms) {
  if (wanted !== undefined && !wanted.includes(form)) continue;
  const job = jobs.get(form);
  if (job === undefined) {
    without.push(form);
    continue;
  }
  const file = join(folder, `${form}.md`);
  writeFileSync(file, `${testFile(asked, job, material ?? null)}\n`);
  console.log(`node tools/canon/cli/canon.mjs ai-tests test ${form} '${file}' --job ${job}`);
}
if (without.length > 0) console.error(`no job in map/forms.csv, so no file: ${without.join(", ")}`);
