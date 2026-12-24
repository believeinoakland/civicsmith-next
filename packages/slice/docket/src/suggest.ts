// Section B: responses the assistant is asked to look for and suggests, and who has standing.
import type * as C from "../contract.ts";
import type { Run } from "./state.ts";

const notBuilt = (): never => {
  throw new Error("not built");
};

export const askForResponsesRun: Run<typeof C.askForResponses> = notBuilt;
export const suggestResponseRun: Run<typeof C.suggestResponse> = notBuilt;
export const openSuggestedResponsesRun: Run<typeof C.openSuggestedResponses> = notBuilt;
export const takeUpResponseRun: Run<typeof C.takeUpResponse> = notBuilt;
export const setResponseAsideRun: Run<typeof C.setResponseAside> = notBuilt;
export const subjectsOfRun: Run<typeof C.subjectsOf> = notBuilt;
export const standingOfRun: Run<typeof C.standingOf> = notBuilt;
