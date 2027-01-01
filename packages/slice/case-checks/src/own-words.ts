// The texts of a copy's evidence that are the case's own words, each put as whoever shows the copy says.
import type { CopyEvidence } from "@civicsmith/slice-review-copies";
import { isCode } from "./person-facts.ts";
import { isSignedAccount, itsWords } from "./persons.ts";
import { isObject } from "./values.ts";

type Facts = CopyEvidence["facts"];
/** A value with each text in it put anew, by the fields by which it is reached, as `textsOf` has them. */
export function textsPut(
  value: unknown,
  put: (text: string, path: readonly string[]) => string,
  path: readonly string[] = [],
): unknown {
  if (typeof value === "string") return put(value, path);
  if (Array.isArray(value)) return value.map((one) => textsPut(one, put, path));
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([field, one]) => [field, textsPut(one, put, [...path, field])]));
}

/** The evidence with each text that holds a case back where somebody's address or telephone stands in it put by `as`: the
 *  case's own words (`itsWords`), a member's account, quoted or signed, and a side of a contradiction that repeats either.
 *  While the documents or the chain are unread nothing tells whose a quotation or a side is, and it is put so too. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:fef1ad — The outside reviewer
export function ownWordsPut(facts: Facts, as: (text: string) => string): Facts {
  const accounts = facts.materials?.flatMap((one) => (one.is === "observation" ? [String(one.sha256)] : []));
  const isAccount = (capture: unknown): boolean => accounts?.includes(String(capture)) !== false;
  const own = new Set<string>();
  const put = (text: string): string => {
    own.add(text);
    return as(text);
  };
  const made = textsPut(facts, (text, path) =>
    (itsWords(path) || isSignedAccount(path)) && !isCode(text, path) ? put(text) : text,
  ) as Facts;
  const chain = made.chain?.map((finding) => ({
    ...finding,
    legs: finding.legs.map((leg) =>
      "passages" in leg
        ? {
            ...leg,
            passages: leg.passages.map((one) => (isAccount(one.capture) ? { ...one, quoted: put(one.quoted) } : one)),
          }
        : leg,
    ),
  }));
  const isOwn = ({ at, says }: { readonly at: object; readonly says: string }): boolean =>
    own.has(says) || facts.chain === null || ("material" in at && isAccount(at.material));
  const contradictions = made.contradictions?.map((one) => ({
    ...one,
    sides: one.sides.map((side) => ("says" in side && isOwn(side) ? { ...side, says: as(side.says) } : side)),
  }));
  return { ...made, chain: chain ?? null, contradictions: contradictions ?? null } as Facts;
}
