// Results other teams sent: what teams' tests found of each AI, for every member to read.

import type { SharedResult } from "@civicsmith/slice-ai-catalog";
import {
  called,
  day,
  empty,
  field,
  heading,
  identifier,
  layout,
  look,
  row,
  type Screen,
  said,
  state,
  strong,
  tag,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { partsFound } from "./listed.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, line, moneySpan, space } from "./parts.ts";

type Reads = { readonly results: Answer<"aiResults"> };
/** The AI whose results are shown, by its name; blank for every one. */
type Memory = { readonly of: string };

/** How long a standard job took, and what it cost. */
const jobShown = ({ job, seconds, typical }: SharedResult["jobs"][number], language: string): View =>
  layout(
    "small",
    called(job),
    called(": "),
    line(
      said(
        seconds.low === seconds.high
          ? { key: "screen.ai-results.seconds", values: { seconds: seconds.low } }
          : { key: "screen.ai-results.seconds-between", values: { low: seconds.low, high: seconds.high } },
      ),
      typical.money === null ? said("screen.ai.no-money") : called(moneySpan(typical.money, language)),
    ),
  );

/** Who made a test: a team by the name the service publishes, which it does only once it has checked it with the team. */
// canon:npzxaq — Results other teams sent
const testedBy = ({ by, nameUnchecked }: SharedResult["tests"][number]): View =>
  by !== null ? called(by) : said(nameUnchecked ? "screen.ai-results.name-unchecked" : "screen.ai-results.a-team");

const resultRow = (result: SharedResult, among: readonly SharedResult[], language: string): View =>
  row({
    key: `${result.ai ?? result.name} ${result.adapter}`,
    mark: withIcon("finding"),
    words: [
      strong(called(result.name)),
      result.ai === null ? [space, tag("screen.ai-results.unlisted")] : null,
      // Asked in another form an AI may do otherwise, so two results of one are told apart by it.
      among.some((one) => one !== result && one.name === result.name)
        ? [space, said("screen.ai-results.asked-in"), space, identifier(result.adapter)]
        : null,
    ],
    says: layout(
      "stack",
      partsFound(result.parts),
      ...result.jobs.map((one) => jobShown(one, language)),
      ...result.tests.map((test) =>
        layout(
          "small",
          said("screen.ai-results.tested-by"),
          space,
          line(
            testedBy(test),
            day(test.day),
            together(said("screen.ai-results.grade"), space, strong(called(test.grade))),
          ),
        ),
      ),
    ),
  });

// canon:npzxaq — Results other teams sent
export const results: Screen<Reads, Memory> = {
  id: "ai-results",
  at: AT.results,
  frame: "working",
  title: "screen.ai-results.title",
  place: "settings",
  memory: { of: "" },
  asks: () => ({ results: look(OPS.aiResults, {}) }),
  draw: ({ readings, memory, remember, liking }) =>
    together(
      heading("screen.ai-results.purpose", "screen.ai-results.title", said("screen.ai-results.says")),
      state(readings.results, (all) => {
        if (all.length === 0) return empty("screen.ai-results.none");
        const sorted = [...all].sort((one, other) => one.name.localeCompare(other.name, liking.language));
        const names = [...new Set(sorted.map(({ name }) => name))];
        const of = names.includes(memory.of) ? memory.of : "";
        return together(
          field({
            name: "of",
            label: "screen.ai-results.show",
            takes: {
              one: [
                { value: ALL, words: said("screen.ai-results.every") },
                ...names.map((name) => ({ value: `${NAMED}${name}`, words: called(name) })),
              ],
            },
            choices: "menu",
            atOnce: {
              stands: of === "" ? ALL : `${NAMED}${of}`,
              choose: (chosen) => remember({ of: chosen === ALL ? "" : chosen.slice(NAMED.length) }),
            },
          }),
          layout(
            "sheet",
            ...sorted.filter(({ name }) => of === "" || name === of).map((one) => resultRow(one, all, liking.language)),
          ),
          layout("note", said("screen.ai-results.names-says")),
          layout("note", said("screen.ai-results.half-year")),
        );
      }),
    ),
};
const ALL = "all";
/** What stands before a name among the values of the menu, so that none is taken for the one of every AI. */
const NAMED = "ai:";
