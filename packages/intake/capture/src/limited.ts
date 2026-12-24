// What is limited to named projects: who holds it, opening it, handing it on, and limiting what was open.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ReleaseJudge, RestrictionJudge } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import type { Run, Standing, State } from "./state.ts";
import { notWritten } from "./unwritten.ts";

export { registerRestingReader } from "./slots.ts";

export const limitedDocumentsRun: Run<typeof C.limitedDocuments> = () => notWritten("limitedDocumentsRun");
export const openToTeamRun: Run<typeof C.openToTeam> = () => notWritten("openToTeamRun");
export const openToTeamStanding: Standing<typeof C.openToTeam> = () => notWritten("openToTeamStanding");
export const handOverRun: Run<typeof C.handOver> = () => notWritten("handOverRun");
export const handOverStanding: Standing<typeof C.handOver> = () => notWritten("handOverStanding");
export const limitToProjectsRun: Run<typeof C.limitToProjects> = () => notWritten("limitToProjectsRun");
export const limitToProjectsStanding: Standing<typeof C.limitToProjects> = () => notWritten("limitToProjectsStanding");

export const heldInConfidence: typeof C.heldInConfidence = () => async () => notWritten("heldInConfidence");
export const whoMayOpen: typeof C.whoMayOpen = () => notWritten("whoMayOpen");

/** Whether the caller could open a document they see to the team now, an archive with all its files; `true` for one that
 *  is open. */
export const mayOpen = (_state: State, _ctx: CallContext, _document: C.InformationId): boolean => notWritten("mayOpen");
/** The documents one was cut or made from, by every arrival and approval, at every remove, with no sight applied. */
export const madeFrom = (_state: State, _document: C.InformationId): readonly C.InformationId[] =>
  notWritten("madeFrom");
/** The documents cut or made from one, by every arrival and approval, at every remove, with no sight applied. */
export const madeInto = (_state: State, _document: C.InformationId): readonly C.InformationId[] =>
  notWritten("madeInto");
/** Who is told that a document still holds bytes removed elsewhere, with no sight applied. */
export const holderTold = (_state: State, _document: C.InformationId): C.HolderTold => notWritten("holderTold");

/** Who may open a limited document, and who may limit an open one, as the record asks before it does either: the member
 *  who holds it, in their own session. */
export const releaseJudge =
  (_state: State): ReleaseJudge =>
  () =>
    notWritten("releaseJudge");
export const restrictionJudge =
  (_state: State): RestrictionJudge =>
  () =>
    notWritten("restrictionJudge");
