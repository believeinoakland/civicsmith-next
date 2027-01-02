// The target that a rule sets: as its page tells it, with what was found of its limit in the words cited and who read it
// there; and as a member enters it with the rule, beside that of the entry it replaces.

import type { WordKey } from "@civicsmith/edge-words";
import type { NormRead } from "@civicsmith/substrate-norm-binding";
import type { LimitRead, Target } from "@civicsmith/substrate-norms";
import {
  act,
  called,
  field,
  type Given,
  layout,
  moment,
  type Phrase,
  row,
  said,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { numberGiven } from "./calculation-forms.ts";
import type { Law } from "./choosing.ts";
import { OPS } from "./ops.ts";
import { gapless, inLine, menuAtOnce, type Named, note, passageNamed, placed } from "./parts.ts";
import { asWithdrawal, type StandardView } from "./standard-page.ts";
import { sourceIn } from "./standard-parts.ts";

/** The target in a rule's detail, or none that the member is told. */
export const targetIn = (detail: unknown): Target | null =>
  typeof detail === "object" && detail !== null && "target" in detail ? (detail.target as Target | null) : null;
/** The kinds of rule that may set one. */
export const setsTarget = (kind: string): boolean => ["policy", "commitment", "standard"].includes(kind);
/** The documents that a target's passages are in. */
export const citedByTarget = (detail: unknown): readonly string[] => {
  const target = targetIn(detail);
  if (target === null) return [];
  const { metric, threshold, period, definition } = target;
  return [metric, threshold, period, ...("cites" in definition ? [definition] : [])].map(({ cites }) => cites.document);
};
/** A member's reading of the limit that stands, or none. */
export const limitReadIn = ({ limitReads = [] }: Pick<NormRead, "limitReads">): LimitRead | undefined =>
  limitReads.find(({ withdrawn }) => withdrawn === null);

/** A target's limit in a few words, with what it is counted in. */
function limitSaid({ comparator, figure }: Target["threshold"]): View {
  const of = (digits: string): string => [digits, figure.currency, figure.unit].filter(Boolean).join(" ");
  if ("low" in figure)
    return said({ key: "screen.standard.target-within", values: { low: figure.low, high: of(figure.high) } });
  const limit = of(`${figure.sign === "-" ? "-" : ""}${figure.value}`);
  return said(
    comparator === "at_most"
      ? { key: "screen.standard.target-at-most", values: { limit } }
      : { key: "screen.standard.target-at-least", values: { limit } },
  );
}
/** What it measures and its limit, on one line. */
const inShort = (target: Target): View => inLine(written(target.metric.words), limitSaid(target.threshold));

/** The target on the rule's page: each part with its passage; and of its limit whether it was found there, who read it where
 *  that can't be told, and the act by which a member says that they did. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:re06jy — A target is a norm with a metric, a threshold, a period and the body's own definition of the metric
export function targetTold({ given, names }: Named<NormRead>): ViewPart {
  const { norm, limitReads = [] } = given;
  const target = targetIn(norm.detail);
  if (target === null) return null;
  const { metric, threshold, period, definition } = target;
  const from = (cites: Target["metric"]["cites"]): View => passageNamed(names, placed(cites, norm.placeUndetermined));
  const found = norm.targetInText;
  const stands = limitReadIn(given);
  return row({
    key: "target",
    mark: withIcon("standard"),
    words: together(said("screen.standard.target"), gapless, inShort(target)),
    beneath: [
      inLine(said("screen.standard.target-measures"), from(metric.cites)),
      inLine(said("screen.standard.target-gives"), from(threshold.cites)),
      found === false ? said("screen.standard.limit-entered") : null,
      found === null ? undetermined(said("screen.standard.limit-untold")) : null,
      ...limitReads.map(({ id, by, at, reason, withdrawn }) =>
        together(
          inLine(
            said({ key: "screen.standard.limit-read-by", values: { member: by } }),
            moment(at),
            written(reason),
            withdrawn === null
              ? act(OPS.withdrawNormFact, asWithdrawal(id))
              : said({ key: "screen.standard.limit-read-back", values: { member: withdrawn.by } }),
          ),
          withdrawn === null ? null : inLine(moment(withdrawn.at), written(withdrawn.reason)),
        ),
      ),
      found === null && stands === undefined
        ? together(
            note("screen.standard.limit-read-help"),
            act(OPS.confirmLimit, {
              label: "screen.standard.limit-read",
              tone: "quiet",
              args: ({ reason }) => ({ norm: norm.id, reason }),
            }),
          )
        : null,
      inLine(said("screen.standard.target-time"), written(period.words), from(period.cites)),
      "cites" in definition
        ? inLine(said("screen.standard.target-definition"), from(definition.cites))
        : said("screen.standard.target-undefined"),
    ].filter((one) => one !== null),
  });
}

// ---- entering one ----

const COMPARATORS = {
  at_least: "screen.standard.target-is-least",
  at_most: "screen.standard.target-is-most",
  within: "screen.standard.target-is-within",
} as const satisfies Readonly<Record<Target["threshold"]["comparator"], WordKey>>;

/** The target of the entry replaced, to be read beside what is entered; and where the new one can't have any, that too. */
// canon:mfmh17 — Declaring a norm, and entering one cited or not found
export const targetBefore = (before: Target, isTaken: boolean): View =>
  layout(
    "note",
    together(said("screen.standard.target-before"), gapless, inShort(before)),
    isTaken ? null : together(called(" "), said("screen.standard.target-by-text")),
  );

/** The fields of a rule's target, and what they come to: `null` for a rule that sets none. `document` is the one chosen as the
 *  rule's text, in which alone its passages are looked for. Nothing is filled in from the entry replaced, whose target stands
 *  beside them to be read (`targetBefore`); and where it has one, the member says whether this has. */
// canon:mfmh17 — Declaring a norm, and entering one cited or not found
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function enteringTarget(
  view: StandardView,
  document: string | null,
  replaced: Law | null,
): {
  readonly fields: View;
  readonly taken: (given: Given) => { readonly missing: Phrase } | { readonly target: Target | null };
} {
  const { memory, remember } = view;
  const { aims, limitIs, defined, source } = memory;
  const at = (name: string): string => `target-${name}-${memory.made.declare}`;
  const line = (name: string, label: Phrase, help?: Phrase): View =>
    field({ name: at(name), label, takes: "line", ...(help !== undefined && { help }) });
  const before = replaced?.target;
  const within = { documents: document === null ? [] : [document] };
  const isWithin = limitIs === "within";
  return {
    fields: together(
      menuAtOnce(
        at("aims"),
        "screen.standard.target-asked",
        [
          { value: "yes", words: said("screen.standard.target-yes") },
          { value: "no", words: said("screen.standard.target-no") },
        ],
        aims,
        (value) => remember({ aims: value }),
      ),
      aims !== "yes"
        ? null
        : document === null
          ? note("screen.standard.target-text-first")
          : together(
              note("screen.standard.target-help"),
              line("metric", "screen.standard.target-metric"),
              line("period", "screen.standard.target-period"),
              sourceIn(view, "metric", "screen.standard.target-metric-source", within),
              menuAtOnce(
                at("is"),
                "screen.standard.target-is",
                Object.entries(COMPARATORS).map(([value, words]) => ({ value, words: said(words) })),
                limitIs,
                (value) => remember({ limitIs: value }),
              ),
              line(
                "limit",
                isWithin ? "screen.standard.target-low" : "screen.standard.target-limit",
                "screen.standard.target-limit-help",
              ),
              isWithin ? line("high", "screen.standard.target-high") : null,
              line("unit", "screen.standard.target-unit", "screen.standard.target-unit-help"),
              sourceIn(view, "limit", "screen.standard.target-limit-source", within),
              menuAtOnce(
                at("defined"),
                "screen.standard.target-defined",
                [
                  { value: "yes", words: said("screen.standard.target-defined-yes") },
                  { value: "no", words: said("screen.standard.target-undefined") },
                ],
                defined,
                (value) => remember({ defined: value }),
              ),
              defined === "yes"
                ? sourceIn(view, "definition", "screen.standard.target-definition-source", within)
                : null,
            ),
    ),
    taken: ({ typed }) => {
      if (aims === "" && before !== undefined) return { missing: "screen.standard.target-needed" };
      if (aims !== "yes") return { target: null };
      const text = (name: string): string => typed(at(name)).trim();
      const number = (name: string): string | null => numberGiven(text(name), "decimal_point");
      const [metric, limit] = [source.metric.chosen?.passage, source.limit.chosen?.passage];
      const definition = source.definition.chosen?.passage;
      const [words, time, unit] = [text("metric"), text("period"), text("unit")];
      const [low, high] = [number("limit"), isWithin ? number("high") : null];
      if (low === null || (isWithin && high === null)) return { missing: "screen.standard.target-number-needed" };
      const isWhole = words !== "" && time !== "" && limitIs in COMPARATORS && defined !== "";
      if (!isWhole || metric === undefined || limit === undefined || (defined === "yes" && definition === undefined))
        return { missing: "screen.standard.target-part-needed" };
      if (high !== null && Number(low) > Number(high)) return { missing: "screen.standard.target-order" };
      // The text may have been chosen anew since a passage was.
      const cited = [metric, limit, ...(defined === "yes" && definition !== undefined ? [definition] : [])];
      if (cited.some((one) => one.document !== document)) return { missing: "screen.standard.target-elsewhere" };
      const counted = unit === "" ? {} : { unit };
      const sign = low.startsWith("-") ? "-" : "+";
      return {
        target: {
          metric: { words, cites: metric },
          threshold: {
            comparator: limitIs as Target["threshold"]["comparator"],
            figure:
              high === null
                ? { value: low.replace("-", ""), sign, precision: "exact", ...counted }
                : { low, high, sign, precision: "range", ...counted },
            cites: limit,
          },
          period: { words: time, cites: metric },
          definition: defined === "yes" && definition !== undefined ? { cites: definition } : { stated: false },
        },
      };
    },
  };
}
