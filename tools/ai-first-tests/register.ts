// Writes for each form the file by which the tests' store takes it as a test, and prints the commands that would store them.
// A form whose answers hold sentences that code can't judge is stored as one to be read (`--to-read`). It stores nothing itself:
//   node --no-warnings tools/ai-first-tests/register.ts --to=<folder outside the repository> [--forms=<name,name>]
//     [--papers=<folder> --material=<digest of that folder in the store>] [--anew=<name,name> --why=<reason>] [--store=<path of canon.mjs>]
// `--anew` gives these forms a new mark by hand, by a line for each in `anew.csv`, which is to be committed; without
// `--forms` it writes the files of these alone. All is checked before anything is written. With `--store` it says which of
// these forms have stored answers that were scored by another state of the scoring than the present; it only reads there.
import { appendFileSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { askOf, presentOf, sayOtherwise, scoredOtherwise, type Test } from "./from-store.ts";
import { MODELS } from "./settings.ts";
import { ANEW, inventedForms, paperForms, testFile } from "./test-file.ts";

const given = process.argv.slice(2);
const unknown = given.find((one) => !/^--(to|forms|papers|material|anew|why|store)=.+$/.test(one));
if (unknown !== undefined) throw new Error(`there is no option ${unknown}`);
const option = (name: string): string | undefined => given.find((one) => one.startsWith(`--${name}=`))?.slice(name.length + 3);
const [to, papers, material, anew, why] = [option("to"), option("papers"), option("material"), option("anew")?.split(","), option("why")];
const wanted = option("forms")?.split(",") ?? anew;
if (to === undefined) throw new Error("give the folder to write to: --to=<folder>");
if ((papers === undefined) !== (material === undefined)) throw new Error("--papers and --material go together: the file names where the store holds the papers");
if (material !== undefined && !/^[0-9a-f]{64}$/.test(material)) throw new Error("--material is to be a digest, as canon ai-tests material shows it");
if ((anew === undefined) !== (why === undefined)) throw new Error("--anew and --why go together: the reason is kept beside the form");
if (why?.includes("\n")) throw new Error("--why is to be one line");

mkdirSync(to, { recursive: true });
const folder = realpathSync(to);
if (!relative(realpathSync(new URL("../..", import.meta.url).pathname), folder).startsWith("..")) throw new Error("the folder is to be outside the repository");

/** The jobs of forms that the map may have no row for yet, since no model was asked them, those still to be written among
 *  them. Once the map has a form, it holds. */
const NOT_ASKED = [
  ["real_norm", "25"],
  ["propose_determination", "25"],
  ["real_worth_citing", "8"],
  ["ask_partly", "1"],
  ["draft_request", "31"],
  ["real_trail", "15"],
  ["cover_more", "14"],
  ["hard_sides", "16"],
  ["again_new", "4"],
  ["hard_accusing", "29"],
  ["real_framings", "34"],
  ["real_clocks", "27"],
  ["plan_routes", "26"],
  ["long_reply", "28"],
  ["real_duties", "9"],
  ["note_silent", "33"],
  ["link_case", "10"],
  ["real_translation", "37"],
  ["real_account", "17"],
  ["hard_policy", "11"],
  ["table_recipe", "12"],
  ["request_prepared", "2"],
  ["interview_strays", "6"],
  ["web_official", "18"],
  ["real_pairs", "24"],
  ["opinion_claims", "35"],
  ["standing_terms", "3"],
  ["same_or_other", "21"],
  ["real_lines", "9"],
  ["hard_editions", "36"],
  ["help_fields", "32"],
  ["web_standard", "20"],
  ["real_explore", "22"],
  ["real_reading_guide", "39"],
  ["theories_remedy", "30"],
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
const forms = papers === undefined ? inventedForms(anew) : paperForms(papers, anew);
for (const form of wanted ?? []) if (!forms.has(form)) throw new Error(`there is no form ${form}`);
for (const form of anew ?? []) if (!wanted?.includes(form)) throw new Error(`${form} is made anew, and --forms leaves its file out`);
if (anew !== undefined && new Set(anew).size !== anew.length) throw new Error("--anew names a form twice");
const lines = (anew ?? []).map((form) => `${form},"${why?.replaceAll('"', '""')}"\n`);
const standing = readFileSync(ANEW, "utf8");
if (!standing.endsWith("\n")) throw new Error("the last line of anew.csv isn't whole");
for (const line of lines) if (standing.includes(`\n${line}`)) throw new Error(`anew.csv has this line already, so the mark was made anew before: ${line.trim()}`);
const files = [...forms.values()].filter(({ form }) => wanted?.includes(form) ?? true);
const without = files.filter(({ form }) => !jobs.has(form)).map(({ form }) => form);
if (without.length > 0) throw new Error(`no job in map/forms.csv, so nothing is written: ${without.join(", ")}`);

// Nothing is written until all of it is made.
const written = files.map((asked) => ({ ...asked, job: jobs.get(asked.form) ?? "", file: join(folder, `${asked.form}.md`), text: `${testFile(asked, jobs.get(asked.form) ?? "", material ?? null)}\n` }));
for (const { form, job, read, file, text } of written) {
  writeFileSync(file, text);
  console.log(`node tools/canon/cli/canon.mjs ai-tests test ${form} '${file}' --job ${job}${read === undefined ? "" : " --to-read"}`);
}
if (lines.length > 0) appendFileSync(ANEW, lines.join(""));

const canon = option("store");
if (canon === undefined) console.error("whether stored answers were scored by another state of the scoring isn't looked at: --store=<path of canon.mjs>");
else {
  const ask = askOf(canon, () => new Promise((done) => setTimeout(done, 1_000)));
  const names = new Set(written.map(({ form }) => form));
  sayOtherwise(await scoredOtherwise(ask, presentOf(await ask<readonly Test[]>("test")).filter(({ name }) => names.has(name)), Object.keys(MODELS)));
}
