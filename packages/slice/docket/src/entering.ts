// Section A: filing to the team's record, and the acts on a filing.
import type * as C from "../contract.ts";
import type { Run } from "./state.ts";

const notBuilt = (): never => {
  throw new Error("not built");
};

export const fileToDocketRun: Run<typeof C.fileToDocket> = notBuilt;
export const fileFor: typeof C.fileFor = notBuilt;
export const filingsRun: Run<typeof C.filings> = notBuilt;
export const readFilingRun: Run<typeof C.readFiling> = notBuilt;
export const restateFilingRun: Run<typeof C.restateFiling> = notBuilt;
export const takeBackFilingRun: Run<typeof C.takeBackFiling> = notBuilt;
export const declineFilingRun: Run<typeof C.declineFiling> = notBuilt;
export const markPressureRun: Run<typeof C.markPressure> = notBuilt;
