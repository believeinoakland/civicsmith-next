// The words of `fleet/agent`'s codes.

import type * as Agent from "@civicsmith/fleet-agent";
import { type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask: what bounds a run, and
 *  the step it is in. */
type Met = Codes<Agent.Bound | Agent.StepName>;

/** What nobody meets, each with why (`UnmetWhy`). A page's picture is read outside any run a member follows. */
const UNMET = {
  transcribe: "between_programs",
} as const satisfies Unworded<Met>;

export const agent = vocabulary<Met, typeof UNMET>()({
  minutes: "Minutes of work",
  passes: "Rounds of looking and writing",
  calls: "Questions put to its AI",
  tokens: "Tokens, as its AI counts what is sent and answered",
  sent: "Bytes sent to its AI",
  looks: "Searches and reads",
  pages: "Pages read in your team's documents",
  web: "Searches and pages of the open web",
  captures: "Captures asked for",
  people: "People it gathered something about",
  proposals: "Proposals made",
  plan: "Working out what to look for, and where",
  look: "Searching and reading",
  compose: "Writing",
  mend: "Putting right what Civicsmith's check sent back",
  send: "Proposing what passed the check",
});

export const agentUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
