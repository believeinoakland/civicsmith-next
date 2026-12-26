// What the profiles say of public registers: the shape of the entries of the section `public_registers`, and the
// reading of them from a view. The validator and the reader go by the same faults, so a view given by hand is read of
// its well-formed entries alone. One limit is told of every view: the federal one, which is no profile's. A view
// holds each profile's statement of a limit, and the reader tells those of one limit together.
import type { RegisterFileWord, RegisterUseLimit, View } from "../contract.ts";
import { isObj, isStr, kindRe, oneOf, type Raw } from "./checks.ts";
import { registerWordSays } from "./lists.ts";
import { federalBulkHeadings, federalCampaignFinance } from "./profiles/every-place.ts";

const hostRe = /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;

/** The malformed fields of a limit on use. One with neither a host nor a heading could be told of no register. */
export function limitFaults(e: Raw): readonly string[] {
  const { hosts, headings } = e;
  const areHosts = Array.isArray(hosts) && hosts.every((h: unknown) => typeof h === "string" && hostRe.test(h));
  const areHeadings = Array.isArray(headings) && headings.every((h: unknown) => isStr(h) && h === h.trim());
  const isNever = areHosts && areHeadings && hosts.length + headings.length === 0;
  return [
    ...(typeof e.limit === "string" && kindRe.test(e.limit) ? [] : ["limit"]),
    ...["law", "words"].filter((field) => !isStr(e[field]) || e[field] !== e[field].trim()),
    ...(areHosts && !isNever ? [] : ["hosts"]),
    ...(areHeadings ? [] : ["headings"]),
  ];
}

/** One limit as every profile that states it does: each different citation and wording, one after another, and every
 *  host. Headings tell a register only all together, so sets that differ are not joined, which would ask for more of
 *  them: the limit stands once for each, written as the first that gave it has it. */
function limitTogether(given: readonly Raw[]): readonly Raw[] {
  const each = (field: string): Raw[] => [...new Set(given.flatMap((e) => e[field]))];
  const sets = new Map<string, Raw>();
  for (const { headings } of given)
    if (headings.length > 0) {
      const key = [...new Set(headings.map((h: string) => h.toLowerCase()))].sort().join("\u0000");
      if (!sets.has(key)) sets.set(key, [...headings]);
    }
  const told = {
    limit: given[0]?.limit,
    law: each("law").join("; "),
    words: each("words").join(" "),
    hosts: each("hosts"),
  };
  return (sets.size === 0 ? [[]] : [...sets.values()]).map((headings) => ({ ...told, headings }));
}

/** The malformed fields of a word that registers' files are named with: letters alone, and small, so that two profiles
 *  that give one word write it alike. */
export function wordFaults(e: Raw): readonly string[] {
  const { word, is } = e;
  const isWord =
    typeof word === "string" && /^[\p{L}\p{M}]+$/u.test(word) && word === word.normalize("NFC").toLowerCase();
  return [...(isWord ? [] : ["word"]), ...(oneOf(registerWordSays, is) ? [] : ["is"])];
}

/** The lists of the section, each with the field its entries are told apart by, their other fields, and their faults. */
export const registerLists: readonly {
  readonly name: string;
  readonly key: string;
  readonly others: readonly string[];
  readonly faults: (e: Raw) => readonly string[];
}[] = [
  { name: "limits", key: "limit", others: ["law", "words", "hosts", "headings"], faults: limitFaults },
  { name: "words", key: "word", others: ["is"], faults: wordFaults },
];

/** The federal limit, together with what profiles state of it by its key. The law's own citations are not repeated.
 *  Its words are not told by themselves where a profile's wording holds them, since that wording is told whole, nor
 *  again at the head of a later one. Within or at the end of a later wording they stay, for what leads up to them needs
 *  them. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
function federalWith(given: readonly Raw[]): readonly Raw[] {
  const { law, words } = federalCampaignFinance;
  const cited = new Set(law.split("; "));
  const wordings = [...new Set<string>(given.map((e) => e.words))].filter((wording) => wording !== words);
  const holder = wordings.findIndex((wording) => ` ${wording} `.includes(` ${words} `));
  const told = wordings.map((wording, at) =>
    at > holder && wording.startsWith(`${words} `) ? wording.slice(words.length + 1) : wording,
  );
  const own = { ...federalCampaignFinance, words: holder < 0 ? [words, ...told] : told };
  return limitTogether([
    own,
    { ...own, headings: federalBulkHeadings },
    ...given.map((e) => ({
      ...e,
      law: e.law.split("; ").filter((citation: string) => !cited.has(citation)),
      words: [],
    })),
  ]);
}

/** What a view says of public registers, with the limit that holds in every place. */
export function publicRegisters(view: View): {
  readonly limits: readonly RegisterUseLimit[];
  readonly words: readonly RegisterFileWord[];
} {
  const section: Raw = isObj(view) && isObj(view.public_registers) ? view.public_registers : {};
  const held = (name: string, faults: (e: Raw) => readonly string[]): readonly Raw[] =>
    Array.isArray(section[name]) ? section[name].filter((e: Raw) => isObj(e) && faults(e).length === 0) : [];
  const limits = held("limits", limitFaults);
  const federal = federalCampaignFinance.limit;
  const others = [...new Set(limits.map((e): string => e.limit))].filter((limit) => limit !== federal);
  const statedOf = (limit: string) => limits.filter((e) => e.limit === limit);
  return {
    limits: [...federalWith(statedOf(federal)), ...others.flatMap((limit) => limitTogether(statedOf(limit)))].map(
      ({ limit, law, words, hosts, headings }) => ({
        limit,
        law,
        words,
        hosts: [...hosts],
        headings: [...headings],
      }),
    ),
    words: held("words", wordFaults).map(({ word, is }) => ({ word, is })),
  };
}
