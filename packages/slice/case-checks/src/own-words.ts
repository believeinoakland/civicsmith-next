// The texts of a copy's evidence that are the case's own words, each put as whoever shows the copy says; and
// the evidence without the names that stay inside.
import { nameFinder } from "@civicsmith/slice-case-drafts";
import { COVER_MARK, type Composed, type CopyEvidence } from "@civicsmith/slice-review-copies";
import { isCode } from "./person-facts.ts";
import { isSignedAccount, itsWords, mayNotName } from "./persons.ts";
import type { Telling } from "./told-as.ts";
import { isObject } from "./values.ts";

type Facts = CopyEvidence["facts"];
type Row = Readonly<Record<string, unknown>>;
/** Whether a text is one to put anew, by the fields by which it is reached, as `textsOf` has them, and by what it stands
 *  in. */
type Which = (text: string, path: readonly string[], within: Row) => boolean;
function textsPut(
  value: unknown,
  put: (text: string, path: readonly string[], within: Row) => string,
  path: readonly string[] = [],
  within: Row = {},
): unknown {
  if (typeof value === "string") return put(value, path, within);
  if (Array.isArray(value)) return value.map((one) => textsPut(one, put, path, within));
  if (!isObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([field, one]) => [field, textsPut(one, put, [...path, field], value)]),
  );
}

/** The facts with each of these texts put by `as`, and each side of a contradiction that repeats one, or is of a material
 *  that `isOf` says. While the chain is unread nothing tells whether a side repeats a claim, and each is put. */
function wordsPut(
  facts: Facts,
  isOne: Which,
  isOf: (material: unknown) => boolean,
  as: (text: string) => string,
): Facts {
  const put = new Set<string>();
  const made = textsPut(facts, (text, path, within) => {
    if (!isOne(text, path, within)) return text;
    put.add(text);
    return as(text);
  }) as Facts;
  const isPut = ({ at, says }: { readonly at: object; readonly says: string }): boolean =>
    put.has(says) || facts.chain === null || ("material" in at && isOf(at.material));
  const contradictions = made.contradictions?.map((one) => ({
    ...one,
    sides: one.sides.map((side) => ("says" in side && isPut(side) ? { ...side, says: as(side.says) } : side)),
  }));
  return { ...made, contradictions: contradictions ?? null } as Facts;
}

/** The evidence of a copy without the names of those told of by title alone, wherever the case itself would give one: a
 *  copy may be read before its owners put that right; and in a side of a contradiction that repeats such words. In a
 *  member's signed account too, which the case prints as it stands: the owners are told of the name before they sign,
 *  and may yet do without the account. A code of the case, in small letters and one word, is no text. */
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
export function namesCut(
  telling: Pick<Telling, "names" | "given" | "inside">,
  evidence: Composed["evidence"],
): Composed["evidence"] {
  const finder = nameFinder(telling.names(), telling.given());
  const isOwn = (text: string, path: readonly string[]): boolean =>
    !/^[a-z_]+$/.test(text) && (mayNotName(path) || isSignedAccount(path));
  const cut = (whole: string): string =>
    finder(whole).reduceRight((text, { from, to }) => text.slice(0, from) + COVER_MARK + text.slice(to), whole);
  return telling.inside().length === 0
    ? evidence
    : { ...evidence, facts: wordsPut(evidence.facts, isOwn, () => false, cut) };
}

/** Which document or account words are quoted from, as a leg's passage names it, and what was read before a rule; and
 *  `undefined` where they are no quotation. */
const quotedFrom = (within: Row): unknown =>
  "quoted" in within ? within["capture"] : isObject(within["passage"]) ? within["passage"]["document"] : undefined;

/** The evidence with each text that holds a case back where somebody's address or telephone stands in it put by `as`: the
 *  case's own words (`itsWords`), a member's account, signed or wherever it is quoted, and a side of a contradiction that
 *  repeats either. While the documents are unread nothing tells whose a quotation is, and it is put so too. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:fef1ad — The outside reviewer
export function ownWordsPut(facts: Facts, as: (text: string) => string): Facts {
  const accounts = facts.materials?.flatMap((one) => (one.is === "observation" ? [String(one.sha256)] : []));
  const isAccount = (material: unknown): boolean => accounts?.includes(String(material)) !== false;
  const isOfAccount = (path: readonly string[], within: Row): boolean => {
    const from = ["quoted", "words"].includes(path.at(-1) ?? "") ? quotedFrom(within) : undefined;
    return from !== undefined && isAccount(from);
  };
  const isOwn: Which = (text, path, within) =>
    ((itsWords(path) || isSignedAccount(path)) && !isCode(text, path)) || isOfAccount(path, within);
  return wordsPut(facts, isOwn, isAccount, as);
}
