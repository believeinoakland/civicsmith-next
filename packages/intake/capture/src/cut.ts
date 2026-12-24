// Cutting a paid result's address back, in every place that kept it.
import type * as C from "../contract.ts";
import { notWritten } from "./unwritten.ts";

export { registerPaidReader } from "./slots.ts";

export const cutPaidAddress: typeof C.cutPaidAddress = () => notWritten("cutPaidAddress");
