// The contract of `slice/import-lens`: an imported case under this team's own view. Each finding weighed against this
// team's bar and under a lens of its own; this team's statements applied to it and taken off; and a project's own
// redoing of the work, with the findings paired with its own questions.
//
// The edition itself, its check and its acceptances are `slice/import`'s, and how a case is brought in and its
// publisher's docket watched is `slice/import-arrivals`'. For now this contract only passes items on from
// `slice/import`: each is declared, explained, bound and started in that package, and this one keeps and starts
// nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Importing as ImportLens } from "@civicsmith/slice-import";

// ---- a rerun's id, and who names a subject ----

export type { RerunId, SubjectNamer } from "@civicsmith/slice-import";
export { RERUN_ID } from "@civicsmith/slice-import";

// ---- against this team's own bar, and under another lens ----

export type {
  ApplicationId,
  ApplicationUnknown,
  AppliedHere,
  LegNotThere,
  OwnBar,
  OwnLensUnreadable,
  StatementNotHeld,
  Under,
  Weighed,
} from "@civicsmith/slice-import";
export { applyOwnStatement, takeOffStatement, weighImported } from "@civicsmith/slice-import";

// ---- redoing the work under one's own lens ----

export type {
  LensesCompared,
  Paired,
  QuestionNotDrawn,
  Rerun,
  RerunDeclared,
  RerunEnded,
  RerunFinding,
  RerunUnknown,
} from "@civicsmith/slice-import";
export { endRerun, pairFinding, readRerun, reruns, startRerun } from "@civicsmith/slice-import";

// ---- the slot a higher package fills ----

export type { OwnReading, ProjectsReader, ProjectsRegistered } from "@civicsmith/slice-import";
export { registerProjects } from "@civicsmith/slice-import";
