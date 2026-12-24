// Capturing an address in the call that asks for it: a member's own, or another package's under its act.
import type * as C from "../contract.ts";
import type { Run } from "./state.ts";
import { notWritten } from "./unwritten.ts";

export const captureAddressRun: Run<typeof C.captureAddress> = () => notWritten("captureAddressRun");
export const captureUnder: typeof C.captureUnder = () => notWritten("captureUnder");
