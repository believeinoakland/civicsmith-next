// Bias' id kind, its closed lists and its limits.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import type { SetState, StatementKind } from "../contract.ts";
import { must } from "./outcome.ts";

// An id of the old record was sequential and is still read; a new one tells nobody that another was made.
// canon:a7ncz0 — The id grammar
// canon:67za9c — A project the viewer may not see answers as a project with no lens
export const BIAS_SET_ID: IdKind<"BIAS"> = must(declareIdKind("BIAS", "opaque", "sequential", false), "the id kind");

// canon:nkvnzq — There are three kinds of statement, a closed set
export const STATEMENT_KINDS: readonly StatementKind[] = Object.freeze(["scrutiny", "inference", "pattern"]);

// canon:8ja166 — A bias set moves only along its permitted states
export const SET_STATES: readonly SetState[] = Object.freeze(["draft", "proposed", "adopted", "retired"]);

// canon:m97ce0 — An adoption's reason is at most 2,000 characters
export const ADOPTION_REASON_MAX = 2000 as const;
// canon:tqsw90 — Three recorded acts settle a bias debt, and none clears it silently
export const RESOLUTION_REASON_MAX = 4000 as const;

export const STATEMENTS_MAX = 200 as const;
export const CITATIONS_MAX = 50 as const;
export const TITLE_MAX = 200 as const;
export const STATEMENT_TEXT_MAX = 1000 as const;
export const JUSTIFICATION_MAX = 2000 as const;
export const SECTION_MAX = 10_000 as const;
export const SOURCE_MAX = 2000 as const;

export const MEASURE_CADENCE_HOURS = 24 as const;
export const POLICY_TEXT_MAX = 500_000 as const;
