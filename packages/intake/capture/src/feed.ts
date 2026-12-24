// The feed of files taken in, for the package that judges them.
import type * as C from "../contract.ts";
import { notWritten } from "./unwritten.ts";

export const filesArrived: typeof C.filesArrived = () => notWritten("filesArrived");
