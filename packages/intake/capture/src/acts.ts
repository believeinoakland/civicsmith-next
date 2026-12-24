// What members say of a held document and do with it, and what other packages state on one.
import type { CheckSpec } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import type { Run, Standing, State } from "./state.ts";
import { notWritten } from "./unwritten.ts";

export { registerContested } from "./slots.ts";

export const weighRun: Run<typeof C.weighDocument> = () => notWritten("weighRun");
export const weighStanding: Standing<typeof C.weighDocument> = () => notWritten("weighStanding");
export const setAsideRun: Run<typeof C.setAsideDocuments> = () => notWritten("setAsideRun");
export const setAsideStanding: Standing<typeof C.setAsideDocuments> = () => notWritten("setAsideStanding");
export const restoreRun: Run<typeof C.restoreDocuments> = () => notWritten("restoreRun");
export const restoreStanding: Standing<typeof C.restoreDocuments> = () => notWritten("restoreStanding");
export const reviewRun: Run<typeof C.reviewForRelease> = () => notWritten("reviewRun");
export const reviewStanding: Standing<typeof C.reviewForRelease> = () => notWritten("reviewStanding");
export const releaseRun: Run<typeof C.releaseDocuments> = () => notWritten("releaseRun");
export const releaseStanding: Standing<typeof C.releaseDocuments> = () => notWritten("releaseStanding");
export const retireRun: Run<typeof C.retireDocument> = () => notWritten("retireRun");
export const retireStanding: Standing<typeof C.retireDocument> = () => notWritten("retireStanding");
export const declareOriginRun: Run<typeof C.declareOrigin> = () => notWritten("declareOriginRun");
export const declareOriginStanding: Standing<typeof C.declareOrigin> = () => notWritten("declareOriginStanding");
export const corroborateRun: Run<typeof C.corroborateCopy> = () => notWritten("corroborateRun");
/** The target is the document held in hand, not the posted copy. */
export const corroborateStanding: Standing<typeof C.corroborateCopy> = () => notWritten("corroborateStanding");
export const addAccountRun: Run<typeof C.addCaptureAccount> = () => notWritten("addAccountRun");
export const addAccountStanding: Standing<typeof C.addCaptureAccount> = () => notWritten("addAccountStanding");
export const accountsRun: Run<typeof C.captureAccounts> = () => notWritten("accountsRun");
export const accountsStanding: Standing<typeof C.captureAccounts> = () => notWritten("accountsStanding");

export const asideActsOf: typeof C.asideActsOf = () => notWritten("asideActsOf");
export const corroborationOf: typeof C.corroborationOf = () => notWritten("corroborationOf");
export const originReader: typeof C.originReader = () => () => notWritten("originReader");
export const recordSourceStatus: typeof C.recordSourceStatus = () => notWritten("recordSourceStatus");
export const stateContentHash: typeof C.stateContentHash = () => notWritten("stateContentHash");

/** The weighing a document carries now, and whose it is: a supporting fact, by nobody, where none was given. */
export const weighingOf = (_state: State, _document: C.InformationId): C.WeighingHeld => notWritten("weighingOf");
/** That a document is set aside now, or `null`. */
export const asideOf = (_state: State, _document: C.InformationId): C.SetAside | null => notWritten("asideOf");
/** The checks this package adds to the record's own, which the start registers. */
export const checks = (_state: State): readonly CheckSpec<string>[] => [];
