// What members say of a held document and do with it, and what other packages state on one.
import type { CheckSpec } from "@civicsmith/kernel-record";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { latestAct, type Run, type Standing, type State } from "./state.ts";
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
// canon:rwrmga — Every submission carries its classification and its criticality
export function weighingOf(state: State, document: C.InformationId): C.WeighingHeld {
  const last = latestAct(state, document, "weighed");
  return last === null
    ? { classification: "fact", criticality: "supporting", by: null }
    : { ...last.detail, by: last.by_actor };
}
/** That a document is set aside now, or `null`. */
// canon:y9eaj0 — Set aside
export function asideOf(state: State, document: C.InformationId): C.SetAside | null {
  const last = latestAct(state, document, "set_aside", "restored");
  if (last === null || last.act === "restored") return null;
  return { by: last.by_actor as Actor, at: last.at, reason: last.reason ?? "" };
}
/** The checks this package adds to the record's own, which the start registers. */
export const checks = (_state: State): readonly CheckSpec<string>[] => [];
