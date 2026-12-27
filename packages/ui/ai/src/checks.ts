// The privacy checks: which are required of an AI here and by whom, those the team wrote, and how each AI answers them.

import { codeWord } from "@civicsmith/edge-words";
import type { CheckAnswer, CheckStanding, PrivacyCheck, TeamCheck } from "@civicsmith/slice-ai-catalog";
import {
  act,
  called,
  field,
  fold,
  form,
  type Given,
  layout,
  type Missing,
  moment,
  type Phrase,
  type Reading,
  row,
  said,
  state,
  strong,
  subsection,
  table,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { PageOf } from "./limits.ts";
import { answerShown, checkNamed } from "./listed.ts";
import { OPS } from "./ops.ts";
import { type Catalog, type Fields, type Known, memberNamed, sentences } from "./parts.ts";

/** Whose checks are set here: the team's, a project's, or the member's own. */
export type Sets = PageOf | { readonly kind: "own" };
/** At which level a check is set here. */
type Level = CheckStanding["by"][number];

// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
export const SUGGESTED = {
  no_training: true,
  no_human_reading: true,
  retention_stated: true,
  place_and_law_stated: true,
  no_onward_passing: true,
  limits_and_notice_hold: true,
  developer_origin: true,
} as const satisfies Record<PrivacyCheck, true>;

const NOBODY = { required: false, by: [], acceptsExceptions: null } as const satisfies Omit<CheckStanding, "check">;

const missing = (what: Phrase): Missing => ({ missing: what });
/** The most characters of a check, and of the basis of an answer. */
const WORDS = 2000;

/** What whoever sets the checks of a level can do with one, as it stands: what a level above requires can be made
 *  stricter here and never left off. */
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
// canon:ahzmz7 — For each suggested check, Civicsmith shows what the provider says, and the team judges whether that is enough
function setting(check: string, stands: Omit<CheckStanding, "check">, level: Level, owner: Sets): View {
  const { by, acceptsExceptions } = stands;
  const own = by.includes(level);
  const above = by.some((one) => one !== level);
  const set = (label: Phrase, required: boolean, accepts: boolean): View =>
    act(OPS.requireCheck, {
      key: check,
      label,
      reason: "none",
      args: () => ({ for: owner, check, required, acceptsExceptions: accepts }),
    });
  return layout(
    "acts",
    by.length === 0 || acceptsExceptions === true
      ? set(by.length === 0 ? "screen.ai.check-require" : "screen.ai.check-tighten", true, false)
      : null,
    by.length === 0
      ? set("screen.ai.check-require-excepted", true, true)
      : own && !above && acceptsExceptions === false
        ? set("screen.ai.check-loosen", true, true)
        : null,
    own ? set("screen.ai.check-leave-off", false, false) : null,
  );
}

/** How each AI answers a check the team wrote, and recording an answer. */
// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
function answersOf({ check, answers }: TeamCheck, administers: boolean, fields: Fields, known: Known): View {
  const all = known.catalog?.entries ?? [];
  const of = `answer-${check}`;
  // What was typed for an answer goes once its writer recorded it, and not where somebody else recorded one meanwhile.
  const at = (part: string): string => `${of}-${part}-${fields.mark(of)}`;
  const args = (given: Given) => {
    const [ai, met] = [given.chosen(at("ai")), given.chosen(at("met")) as CheckAnswer["met"] | null];
    const basis = given.typed(at("basis")).trim();
    const exceptions = given
      .typed(at("exceptions"))
      .split("\n")
      .map((one) => one.trim())
      .filter((one) => one !== "");
    if (ai === null) return missing("screen.ai.answer-ai-needed");
    if (met === null) return missing("screen.ai.answer-met-needed");
    if (met === "with_exceptions" && exceptions.length === 0) return missing("screen.ai.answer-exceptions-needed");
    if (met !== "with_exceptions" && exceptions.length > 0) return missing("screen.ai.answer-exceptions-not");
    if (basis === "") return missing("screen.ai.answer-basis-needed");
    return { check, ai, answer: { met, exceptions }, basis };
  };
  return fold(
    `answers-${check}`,
    "screen.ai.check-answers",
    layout(
      "stack",
      table({
        name: `answers-${check}`,
        rows: all.map(({ ai }) => ({ ai, answer: answers.find((one) => one.ai === ai.ai) ?? null })),
        key: ({ ai }) => ai.ai,
        columns: [
          { heading: "screen.ai.use-ai", cell: ({ ai }) => called(ai.name) },
          {
            heading: "screen.ai.answer",
            cell: ({ answer }) => (answer === null ? null : answerShown(answer.answer)),
            undetermined: ({ answer }) => (answer === null ? said("screen.ai.check-unanswered") : null),
          },
          {
            heading: "screen.ai.source",
            cell: ({ answer }) =>
              answer === null
                ? null
                : [memberNamed(answer.by), called(", "), moment(answer.at), called(": "), written(answer.basis)],
          },
        ],
      }),
      administers
        ? form(
            field({
              name: at("ai"),
              label: "screen.ai.answer-ai",
              takes: { one: all.map(({ ai }) => ({ value: ai.ai, words: called(ai.name) })) },
              choices: "menu",
            }),
            field({
              name: at("met"),
              label: "screen.ai.answer-met",
              takes: {
                one: (["yes", "with_exceptions", "no"] as const).map((value) => ({
                  value,
                  words: said(codeWord("ai-catalog.check-answer.met", value)),
                })),
              },
              choices: "plain",
            }),
            field({
              name: at("exceptions"),
              label: "screen.ai.answer-exceptions",
              help: "screen.ai.answer-exceptions-help",
              takes: "lines",
              ownWords: true,
            }),
            field({
              name: at("basis"),
              label: "screen.ai.answer-basis",
              help: "screen.ai.answer-basis-help",
              takes: "lines",
              most: WORDS,
              ownWords: true,
            }),
            layout("acts", act(OPS.answerCheck, { key: check, reason: "none", args, then: () => fields.saved(of) })),
          )
        : null,
    ),
  );
}

type ChecksShown = {
  readonly checks: readonly CheckStanding[];
  readonly owner: Sets;
  readonly level: Level;
  /** Whether whoever reads sets the checks of that level. */
  readonly sets: boolean;
  /** Whether they may write a check of the team's, answer one and remove one, which is done on the team's page alone. */
  readonly writes: boolean;
  readonly fields: Fields;
  /** The list as it was asked for, which holds the checks the team wrote. */
  readonly list: Reading<Catalog>;
};
const WRITTEN = "check-words";

/** Every check there is, the seven that are suggested and those the team wrote, each with who requires it here. While
 *  those the team wrote can't be read, that is said where they would stand. */
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
// canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
export function checksPart({ checks, owner, level, sets, writes, fields, list }: ChecksShown, known: Known): View {
  const { catalog } = known;
  const checkRow = (check: string, own: TeamCheck | null): View => {
    const stands = checks.find((one) => String(one.check) === check) ?? NOBODY;
    const by = stands.required ? stands.by : [];
    return row({
      key: check,
      mark: withIcon(by.length === 0 ? "accepted" : "withheld"),
      words: strong(checkNamed(check, catalog)),
      end:
        by.length === 0
          ? tag("screen.ai.check-not-required", { as: "plain" })
          : together(...by.map((one) => tag(codeWord("ai-catalog.check-standing.by", one), { as: "good" }))),
      beneath:
        own === null
          ? null
          : together(
              said("screen.ai.check-written-by"),
              called(" "),
              memberNamed(own.by),
              called(", "),
              moment(own.at),
            ),
      says: layout(
        "stack",
        by.length === 0
          ? null
          : layout(
              "small",
              sentences(
                said(stands.acceptsExceptions === true ? "screen.ai.check-excepted" : "screen.ai.check-in-full"),
                by.includes("team") && level !== "team" ? said("screen.ai.check-locked") : null,
              ),
            ),
        sets ? setting(check, { ...stands, by }, level, owner) : null,
        own === null ? null : answersOf(own, writes, fields, known),
        own === null || !writes
          ? null
          : layout("acts", act(OPS.removeCheck, { key: check, reason: "none", args: () => ({ check: own.check }) })),
      ),
    });
  };
  const name = `${WRITTEN}-${fields.mark(WRITTEN)}`;
  return layout(
    "stack",
    layout("sheet", ...Object.keys(SUGGESTED).map((check) => checkRow(check, null))),
    state(list, ({ teamChecks }) =>
      teamChecks.length === 0 ? null : layout("sheet", ...teamChecks.map((one) => checkRow(one.check, one))),
    ),
    writes
      ? subsection(
          "screen.ai.check-write",
          form(
            field({
              name,
              label: "screen.ai.check-words",
              help: "screen.ai.check-words-help",
              takes: "lines",
              most: WORDS,
              ownWords: true,
            }),
            layout(
              "acts",
              act(OPS.writeCheck, {
                reason: "none",
                args: (given) => {
                  const words = given.typed(name).trim();
                  return words === "" ? missing("screen.ai.check-words-needed") : { words };
                },
                then: () => fields.saved(WRITTEN),
              }),
            ),
          ),
        )
      : null,
  );
}
