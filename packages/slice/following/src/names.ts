// Whether an address asks by a person's name: its path and its query, unescaped and folded, read for the names the
// registry holds for people.
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { FollowSubject } from "@civicsmith/slice-follow-readings";
import { type Entity, type Page, subjectsNamed } from "@civicsmith/substrate-entities";
import { askedBy } from "./address.ts";
import type { State } from "./state.ts";
import { must } from "./values.ts";

const PAGE = 200;

const plain = (words: string): string => words.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
const split = (words: string): readonly string[] => words.match(/[\p{L}\p{N}]+/gu) ?? [];
/** The words of a text, read both ways a name's own points and hyphens may be: as parting two words, and as nothing
 *  ("O'Brien" is "o brien" and "obrien"). */
const readings = (words: string): readonly (readonly string[])[] => {
  const folded = plain(words);
  return [split(folded), split(folded.replace(/['’ʼ.-]/g, ""))];
};
const inOrder = (words: readonly string[]): string => [...words].sort().join(" ");

/** What of an address counts as asking by a name.
 *  - `words`: every word in it, the names of its query's fields among them, in which a name of several words may stand
 *    scattered;
 *  - `whole`: each value, and each part of the path, as its words in no order, which a name may be as it stands. */
type Asking = { readonly words: ReadonlySet<string>; readonly whole: ReadonlySet<string> };
const askingOf = (parts: readonly string[], fields: readonly string[]): Asking => {
  const read = parts.flatMap(readings).filter((words) => words.length > 0);
  return { words: new Set([...read, ...fields.flatMap(readings)].flat()), whole: new Set(read.map(inOrder)) };
};
const isAsked = (name: string, { words, whole }: Asking, scattered: boolean): boolean =>
  readings(name).some(
    (name) =>
      name.length > 0 &&
      (whole.has(inOrder(name)) || (scattered && name.length > 1 && name.every((word) => words.has(word)))),
  );

/** The addresses a subject is asked at that a member gave; a body's are made from its number. */
const addressesOf = (subject: FollowSubject): readonly string[] => {
  if (subject.of === "body") return [];
  return subject.of === "policy_portal" ? subject.listings : [subject.address];
};

/** Whether an address of a subject asks by the name of somebody the registry holds. The registry finds everybody whose
 *  name contains a word of the address, and their names are then read here whole. A register's answer for one
 *  identifier may carry a name beside that identifier, but for a name that is a whole value of its query. */
// canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
// canon:008bcy — There is never an unattended crawl of, or search for, a person
export async function asksByName(state: State, ctx: CallContext, subject: FollowSubject): Promise<boolean> {
  const beside = subject.of === "register_query";
  const asked = addressesOf(subject).map((address) => {
    const { path, query, fields } = askedBy(address);
    return beside ? askingOf(query, []) : askingOf([...path, ...query], fields);
  });
  // A single plain letter is in half of all names, and no name is found by it that another of its words doesn't find.
  const looked = new Set(asked.flatMap(({ words }) => [...words]).filter((word) => /\p{L}/u.test(word)));
  for (const words of [...looked].filter((word) => !/^[a-z]$/.test(word)))
    for (let after: string | null = null, going = true; going; going = after !== null) {
      const page: Page<Entity> = must(
        await call(state.given.ops, ctx, subjectsNamed, { words, kinds: ["person"], after, limit: PAGE }),
        "a search for the names in an address",
      );
      const names = page.items.flatMap(({ label, aliases }) => [label, ...aliases]);
      if (names.some((name) => asked.some((one) => isAsked(name, one, !beside)))) return true;
      after = page.next;
    }
  return false;
}
