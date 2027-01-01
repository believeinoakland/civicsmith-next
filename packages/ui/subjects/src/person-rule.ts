// What a power and a duty are entered by alike: the rule, the part of it, its words, and what these come to in the
// member's own.

import type { Page } from "@civicsmith/substrate-entities";
import type { NormRead } from "@civicsmith/substrate-norm-binding";
import type { Norm } from "@civicsmith/substrate-norms";
import type { InForceRead, ObligationSource } from "@civicsmith/substrate-obligations";
import {
  field,
  type Missing,
  type Phrase,
  type Reading,
  said,
  state,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { chooseLaw, type Law, type Looking } from "./choosing.ts";
import { forceSaid } from "./due-working.ts";
import { gapless, menu } from "./parts.ts";
import { provision } from "./standard-page.ts";

/** What the member typed, and what they chose in a field. */
type Given = { readonly typed: (name: string) => string; readonly chosen: (name: string) => string | null };
/** What is sent of it. */
export type ByRule = {
  readonly clause: string;
  readonly act: string;
  readonly source: Extract<ObligationSource, { readonly kind: "norm" | "court" }>;
};

/** The places of the rule that the record holds by themselves, one of which may say it. */
const portionsOf = ({ portions }: NormRead): readonly string[] => [
  ...new Set(portions.map(({ path }) => String(path))),
];

/** In a row that names a duty or a power, whether what it rests on is in force: where that can't be told, it is said that
 *  this is what can't be, since it else reads as said of the duty or the power itself. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const inForceSaid = (read: InForceRead, named: Parameters<typeof forceSaid>[1]): View =>
  "answer" in read && read.answer.answer === "undetermined"
    ? together(said("screen.person.rule-in-force"), gapless, forceSaid(read, named))
    : forceSaid(read, named);

/** The fields, and what they come to. `key` begins the name of each, so that two forms of a page are told apart. */
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function byRule(given: {
  readonly key: string;
  readonly stands: Looking<Law>;
  readonly change: (stands: Looking<Law>) => void;
  readonly found: Reading<Page<Norm>> | undefined;
  /** The rule chosen, with the places in it that the record holds by themselves. */
  readonly whole: Reading<NormRead> | undefined;
  readonly words: Readonly<
    Record<"rule" | "part" | "partHelp" | "clause" | "clauseNeeded" | "what" | "whatHelp" | "whatNeeded", Phrase>
  >;
}): { readonly fields: readonly ViewPart[]; readonly taken: (typed: Given) => ByRule | Missing } {
  const { key, stands, change, found, whole, words } = given;
  const rule = stands.chosen;
  const [part, clause, what] = [`${key}-part-${rule?.id ?? ""}`, `${key}-clause`, `${key}-what`];
  return {
    fields: [
      chooseLaw({
        key: `${key}-law`,
        label: words.rule,
        help: "screen.standard.law-help",
        stands,
        change,
        found,
        kinds: null,
        but: null,
      }),
      rule === null
        ? null
        : state(whole ?? { is: "waiting" }, (read) =>
            portionsOf(read).length === 0
              ? null
              : menu(
                  part,
                  words.part,
                  portionsOf(read).map((path) => ({ value: path, words: together(provision(path)) })),
                  words.partHelp,
                ),
          ),
      field({ name: clause, label: words.clause, help: "screen.person.power-clause-help", takes: "lines" }),
      field({ name: what, label: words.what, help: words.whatHelp, takes: "lines", ownWords: true }),
    ],
    taken: ({ typed, chosen }) => {
      const [says, comesTo] = [typed(clause).trim(), typed(what).trim()];
      if (rule === null) return { missing: "screen.standard.law-needed" };
      if (says === "") return { missing: words.clauseNeeded };
      if (comesTo === "") return { missing: words.whatNeeded };
      // A place chosen of a rule whose places can't be read any more is asked for again, and never left out unseen.
      if (whole?.is !== "read") return { missing: "screen.person.power-rule-waiting" };
      const path = portionsOf(whole.value).find((one) => one === chosen(part)) ?? null;
      return {
        clause: says,
        act: comesTo,
        source: {
          kind: rule.kind === "court" || rule.kind === "agency" ? "court" : "norm",
          norm: rule.id,
          path: path as ByRule["source"]["path"],
        },
      };
    },
  };
}
