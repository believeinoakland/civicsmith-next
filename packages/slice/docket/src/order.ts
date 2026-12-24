// Section C: a withdrawal and a court order.
import type * as C from "../contract.ts";
import { placeAtOnce } from "./placing.ts";
import type { Run } from "./state.ts";

export const withdrawEditionsRun: Run<typeof C.withdrawEditions> = (state, ctx, signed) =>
  placeAtOnce(state, ctx, signed);
export const enterCourtOrderRun: Run<typeof C.enterCourtOrder> = (state, ctx, signed) =>
  placeAtOnce(state, ctx, signed);
