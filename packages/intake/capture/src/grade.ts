// What a copy is worth, computed at each reading and never kept but where what it rested on may go.
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { notWritten } from "./unwritten.ts";

/** The grade note of a document the call sees, from what it may see of the receipts; one it doesn't see is a defect. */
export const gradeNote = (_state: State, _ctx: CallContext, _document: C.InformationId): C.GradeNote =>
  notWritten("gradeNote");
/** A document's note with no sight applied, to stand on the arrival of what is made from it (`grade_kept`). */
export const keptGrade = (_state: State, _document: C.InformationId): C.GradeNote => notWritten("keptGrade");
export const gradeOf: typeof C.gradeOf = () => notWritten("gradeOf");
