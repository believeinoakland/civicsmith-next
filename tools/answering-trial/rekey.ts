// Makes the keys of a drawn set anew by the forms as they now stand, where only how far its lines answer was changed in them. Papers
// and questions stay as they were drawn, to the letter: it says so by a digest over them.   node rekey.ts <set.json> <new set.json>
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import type { Drawn, Question } from "./draw.ts";
import { EIGHT, SEVEN } from "./forms.ts";

const [from = "", to = ""] = process.argv.slice(2);
const sha = (text: string): string => createHash("sha256").update(text).digest("hex");
const set = JSON.parse(readFileSync(from, "utf8")) as Drawn;
const anew = (one: Question): Question => {
  const [, kind = "", n = ""] = /^(\w+) (\d+)$/.exec(one.form) ?? [];
  const form = { ...EIGHT, ...SEVEN }[kind]?.[Number(n) - 1];
  // One of loose words has no part marked; one whose answer was taken out has "none"; and one with its parts marked keeps them.
  if (form === undefined || one.kind === "taken_out" || /<\d /.test(form.asks)) return one;
  return { ...one, key: { ...one.key, howFar: ["all"], missing: [], present: [] } };
};
const made: Drawn = { ...set, questions: set.questions.map(anew) };
const withoutKeys = (of: Drawn): string => sha(JSON.stringify({ ...of, questions: of.questions.map((one) => ({ ...one, key: null })) }));
const text = JSON.stringify(made, null, 1);
writeFileSync(to, text, { flag: "wx" });
const changed = made.questions.filter((one, n) => JSON.stringify(one) !== JSON.stringify(set.questions[n]));
console.log(`all but the keys: ${withoutKeys(set)} before, ${withoutKeys(made)} after`);
console.log(`keys changed: ${changed.map(({ id, form }) => `${id} (${form})`).join(", ")}`);
console.log(`${to} ${sha(text)}`);
