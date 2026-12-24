// The material other packages bring: what waits in the inbox and is pulled, imported cases, parts of public registers,
// and a document that gives way to a redacted copy.
import type * as C from "../contract.ts";
import { notWritten } from "./unwritten.ts";

export const waitingFiles: typeof C.waitingFiles = () => ({
  put: () => notWritten("waitingFiles.put"),
  drop: () => notWritten("waitingFiles.drop"),
});
export const admitPulled: typeof C.admitPulled = () => notWritten("admitPulled");
export const admitImported: typeof C.admitImported = () => notWritten("admitImported");
export const admitRegisterPart: typeof C.admitRegisterPart = () => notWritten("admitRegisterPart");
export const giveWayToCopy: typeof C.giveWayToCopy = () => notWritten("giveWayToCopy");
