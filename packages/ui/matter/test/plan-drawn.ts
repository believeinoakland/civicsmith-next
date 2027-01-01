// The plan as a test draws it: with what it names still being read, for somebody who joined its project or who didn't.
import type { Given, Reading } from "@civicsmith/ui-shell";
import type { Answer } from "../src/ops.ts";
import { plan } from "../src/plan.ts";
import { type Memory, namedByPlan, namedBySuggested } from "../src/plan-seen.ts";
import { keysNamed, type Named } from "../src/things.ts";
import { drawn } from "./drawn.ts";
import { PLAN, type PlanGiven, read, SUGGESTED, type SuggestedGiven } from "./plan-given.ts";

const WAITS: Reading<never> = { is: "waiting" };
/** An answer whose every name is still being read. */
const unnamed = <T>(given: Reading<T>, named: (answer: T) => Named): Reading<never> =>
  given.is === "read"
    ? ({
        is: "read",
        value: { given: given.value, each: keysNamed(named(given.value)).map(() => WAITS) },
      } as Reading<never>)
    : WAITS;

export const planOn = (
  change: Partial<PlanGiven> = {},
  position: "joined" | "none" = "joined",
  memory: Partial<Memory> = {},
  remember: (change: Partial<Memory>) => void = () => {},
  suggested: SuggestedGiven = SUGGESTED,
  more: Readonly<Record<string, Reading<never>>> = {},
) =>
  drawn(plan, {
    subject: "PLAN-1",
    memory,
    remember,
    readings: {
      plan: unnamed(read<Answer<"readActionPlan">>({ plan: { ...PLAN, ...change } }), namedByPlan),
      suggested: unnamed(read<Answer<"optionProposals">>(suggested), namedBySuggested),
      own: read<Answer<"ownProjects">>(
        position === "joined"
          ? [{ project: "PROJ-1", name: "Repairs", position, administrator: false, sight: "hidden", active: true }]
          : [],
      ) as Reading<never>,
      court: read<Answer<"courtNotice">>({ tell: false, told: [] }) as Reading<never>,
      ...more,
    },
  });

/** What a member has given in a form that they left as it began, but for what `change` says. */
export const givenIn = (
  fields: ReturnType<typeof planOn>["fields"],
  change: {
    readonly typed?: Readonly<Record<string, string>>;
    readonly chosen?: Readonly<Record<string, string>>;
  } = {},
): Given => {
  const of = (name: string) =>
    fields.find((one) => one.name === name) as
      | { readonly starts?: string; readonly held?: readonly string[] }
      | undefined;
  return {
    typed: (name) => change.typed?.[name] ?? of(name)?.starts ?? "",
    chosen: (name) => change.chosen?.[name] ?? null,
    ticked: (name) => of(name)?.held ?? [],
    file: () => null,
    picked: () => [],
    reason: "",
    password: "",
  };
};
