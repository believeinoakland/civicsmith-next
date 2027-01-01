// What an AI is told: what its step is for, the rules that hold in it, and what to give back. The rules are quoted from
// `rules.ts`; what stands here besides describes and binds to nothing. `version.ts` makes the version of all of it.

import type { AiPart, Through } from "@civicsmith/found-ai-gate";
import { JOBS_OFFERED, type JobName, type RulesTold } from "@civicsmith/found-ai-jobs";
import type { StepName } from "../contract.ts";
import { type RuleName, wordsOf } from "./rules.ts";

type AskingStep = Exclude<StepName, "send">;

const PART: { readonly [P in AiPart]: string } = {
  ask: "A member has asked a question, and this work answers it.",
  draft: "A member has asked for a draft, and this work writes it.",
  transcribe: "A page's picture is to be read, and this work copies out what is printed on it.",
  check: "A member has asked for a check or for what might be done next, and this work reads the record for it.",
  interview:
    "A member is telling what brought them here. This work finds out what happened; which public body it was, and where; since when; what was promised or expected, and by whom; what they already have; and what they want to come of it.",
  case_account:
    "This work drafts a written account of a case from its evidence, in more than one framing, each putting different things first.",
  explain_rule: "A member has asked what a charge or a rule means, and this work explains it from its own text.",
  investigate: "A member has asked for a matter to be looked into, and this work goes through the record for it.",
  extract:
    "This work reads documents and proposes the passages worth citing, and the bodies, public roles, dates and amounts they state.",
  explore: "This work looks through the record around a question for what bears on it and has not been noticed.",
};

const STEP: { readonly [S in AskingStep]: { readonly does: string; readonly gives: string } } = {
  plan: {
    does: "This step plans: what to look for, and where, given what was asked and what was found so far.",
    gives: "The answer of this step is the plan. A plan that would add nothing to what was found is given empty.",
  },
  look: {
    does: "This step looks: it searches and reads with the tools offered, and notes what is there and what is not.",
    gives:
      "The answer of this step is what was found, each thing with where it stands, and what was looked for in vain.",
  },
  compose: {
    does: "This step writes, from what was found, the thing that was asked for.",
    gives:
      "The answer of this step is that writing. The system checks each part of it against what was read before anyone sees it.",
  },
  mend: {
    does: "The system checked what was written and sent part of it back, saying why. This step puts that part right.",
    gives: "The answer of this step is the whole writing again, with what was sent back put right or left out.",
  },
  transcribe: {
    does: "This step reads the page in the picture.",
    gives: "The answer of this step is the page's lines, from the top.",
  },
};

const ALWAYS: readonly RuleName[] = ["who_you_are", "only_what_is_shown", "as_written", "material"];
const LOOKING: readonly RuleName[] = [
  "their_question",
  "people",
  "no_scores",
  "addresses",
  "search_words",
  "both_sides",
  "nothing_found",
  "refusals",
];
const WRITING: readonly RuleName[] = [
  "quotes",
  "members_decide",
  "opinions",
  "causes",
  "no_weighing",
  "no_reasons",
  "their_question",
  "both_sides",
  "nothing_found",
  "people",
  "no_scores",
  "proposals",
];
const IN_STEP: { readonly [S in AskingStep]: readonly RuleName[] } = {
  plan: LOOKING,
  look: [...LOOKING, "quotes", "members_decide", "causes", "no_weighing"],
  compose: WRITING,
  mend: WRITING,
  transcribe: ["as_printed"],
};
const IN_PART: { readonly [P in AiPart]?: readonly RuleName[] } = {
  check: ["options_only"],
  interview: ["one_question"],
  extract: ["public_roles"],
};

/** The line that says that rules follow, and each of them once. */
const ruled = (...names: readonly RuleName[]): string =>
  [SAID.rules, ...[...new Set(names)].map((rule) => `- ${wordsOf(rule)}`)].join("\n");

// canon:mhtmea — The rules the AI follows are approved by Bob in plain language, and its instructions only quote them
export function instructionsFor(part: AiPart, step: AskingStep): string {
  const rules = ruled(...ALWAYS, ...IN_STEP[step], ...(IN_PART[part] ?? []));
  return [PART[part], STEP[step].does, rules, STEP[step].gives].join("\n\n");
}

/** A job that sorts what is laid before it, and writes nothing out of it. */
const SORT = {
  does: "This step sorts what is shown below. All that it needs is there, and there is nothing to look up.",
  gives: "The answer of this step is what was found, each thing with where it stands.",
};
const SORTING: readonly RuleName[] = [
  "their_question",
  "people",
  "no_scores",
  "both_sides",
  "quotes",
  "members_decide",
  "causes",
  "no_weighing",
];
/** What holds in a question on what came out of an answer. */
const SHORT: readonly RuleName[] = ["who_you_are", "only_what_is_shown", "material", "their_question"];
/** Whether a job sorts, or writes from what was found, as those do that a composing step was tried with. */
const SORTS: { readonly [J in JobName]: boolean } = {
  for_and_against: true,
  rule_beside_record: false,
  another_account: true,
  two_editions: false,
  table_recipe: false,
};

// canon:mhtmea — The rules the AI follows are approved by Bob in plain language, and its instructions only quote them
export function exchangeTold(part: AiPart, job: JobName): RulesTold {
  const sorting = [PART[part], SORT.does, ruled(...ALWAYS, ...SORTING, ...(IN_PART[part] ?? [])), SORT.gives];
  return { work: SORTS[job] ? sorting.join("\n\n") : instructionsFor(part, "compose"), short: ruled(...SHORT) };
}

// canon:tfved1 — Civicsmith's tests ask an AI through the same exchange as members' runs, and score what comes out at its end
export const THROUGH_OFFERED: Through = Object.freeze({
  jobs: JOBS_OFFERED,
  handed: (part: AiPart, job: JobName) => ({ rules: exchangeTold(part, job) }),
});

/** What an AI is told by the worker itself, and by an adapter whose form has no field for it. They are words an AI is
 *  told, and so of the version, and what binds in them is a rule, quoted. They are those of the worker's build. */
// canon:mhtmea — The rules the AI follows are approved by Bob in plain language, and its instructions only quote them
export const SAID = Object.freeze({
  rules: "The rules:",
  toolGroup: "The tools of this work.",
  notOffered: "No tool of that name is offered in this step.",
  asked: "What is asked:",
  soFar: "What was found and made so far, as material to read:",
  putRight: `That was not in the form asked for. ${wordsOf("answer_form")}`,
  statement: `The next message is a statement about the account this call is made with. It asks for no work. The form asked for is one JSON object: {"objects": true or false, "words": "..."}, where "objects" says whether you object to the use it describes, and "words" is what you have to say of it, or "". ${wordsOf("answer_form")}`,
  form: `${wordsOf("answer_form")} The form is one JSON object that fits this JSON Schema:`,
  tools: `These tools are offered, each with the JSON Schema of its arguments. The form that uses some of them is one JSON object: {"calls": [{"tool": "its name", "takes": {its arguments}}]}. ${wordsOf("answer_form")} The results come in the next message. Words in any other form are taken for the answer of this step.`,
  talk: 'The conversation so far, one JSON object to a line, the oldest first. Lines from "us" are what was said to you, lines from "tool" are what a tool answered, and lines from "you" are your own. The answer to the last of them is what is asked for now.',
});

/** What `instructionsFor` and `exchangeTold` put together, for the version. */
export const PUT_TOGETHER = { PART, STEP, ALWAYS, IN_STEP, IN_PART, SORT, SORTING, SHORT, SORTS };
