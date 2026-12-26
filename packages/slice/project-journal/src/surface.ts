// What the surface of a bundle says: the words a search may find it by, and nothing else, one to a line as JSON, since a
// search is given the bundle and no file of it (`TeamText` of `slice/find`). It is made anew from the acts at each
// write, so words withdrawn or expunged are gone from it in the commit that takes them.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { type Act, type Holds, isDid } from "./acts.ts";
import { milestonesFrom } from "./folds.ts";
import type { Text } from "./values.ts";

/** One text a search may find. */
export type Findable = { readonly part: string; readonly text: string; readonly machine: boolean };
const line = (part: string, { words, drafted }: Text): readonly Findable[] =>
  words === null ? [] : [{ part, text: words, machine: drafted !== null }];

/** The words a search may know of what these acts made. A milestone taken off is found no more. A report on one question
 *  is found by nobody, since a colleague may not see the question, and a search asks only whether they see the project. */
// canon:m3nb22 — A count is a disclosure
export function findableIn(holds: Holds, acts: readonly Act[]): readonly Findable[] {
  if (holds === "project_selection" || acts.some(isDid("withdrawn"))) return [];
  if (holds === "project_milestones")
    return [...milestonesFrom(acts).values()].flatMap(({ off, name }) => (off ? [] : line("milestone", name)));
  return acts.flatMap((act) => {
    if (act.did === "reported") return act.question === null ? line("report", act.text) : [];
    if (act.did === "interviewed") return act.answers.flatMap(({ answer }) => line("interview", answer));
    if (act.did === "shared") return line("shared_note", act.text);
    return act.did === "claimed" ? line("claim", act.text) : [];
  });
}
export const surfaceOf = (holds: Holds, acts: readonly Act[]): string =>
  findableIn(holds, acts)
    .map((one) => `${canonicalJson(one as unknown as JsonValue)}\n`)
    .join("");
export const surfaceRead = (body: string): readonly Findable[] =>
  body
    .split("\n")
    .filter((one) => one.trim() !== "")
    .map((one) => JSON.parse(one) as Findable);
