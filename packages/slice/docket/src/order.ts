// Section C: a withdrawal and a court order.
import type * as C from "../contract.ts";
import type { Run } from "./state.ts";

const notBuilt = (): never => {
  throw new Error("not built");
};

export const withdrawEditionsRun: Run<typeof C.withdrawEditions> = notBuilt;
export const enterCourtOrderRun: Run<typeof C.enterCourtOrder> = notBuilt;
