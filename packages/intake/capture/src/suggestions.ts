// The assistant's suggestions that a held capture bears on a question.
import type * as C from "../contract.ts";
import type { Run, Standing } from "./state.ts";
import { notWritten } from "./unwritten.ts";

export const suggestRun: Run<typeof C.suggestHeldCapture> = () => notWritten("suggestRun");
export const heldSuggestionsRun: Run<typeof C.heldSuggestions> = () => notWritten("heldSuggestionsRun");
export const heldSuggestionsStanding: Standing<typeof C.heldSuggestions> = () => notWritten("heldSuggestionsStanding");
export const answerSuggestionRun: Run<typeof C.answerSuggestion> = () => notWritten("answerSuggestionRun");
export const wantSuggestionsRun: Run<typeof C.wantSuggestions> = () => notWritten("wantSuggestionsRun");
export const suggestionsAnswered: typeof C.suggestionsAnswered = () => notWritten("suggestionsAnswered");
