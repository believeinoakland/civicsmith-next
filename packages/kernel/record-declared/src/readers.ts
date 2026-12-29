// Registering what the record asks of a package at each use: whether a document is released for use, and, for a bundle
// type its owner says it of, what its files name, which projects its bundles belong to, and who may restrict or release
// them.
import type { ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type {
  FileReferencesReader,
  FileReferencesRegistered,
  FocusMisplaced,
  FocusReader,
  FocusReaderRegistered,
  RecordHold,
  RecordKernel,
  ReleaseJudge,
  ReleaseJudgeMisplaced,
  ReleaseJudgeRegistered,
  RestrictionJudge,
  RestrictionJudgeMisplaced,
  RestrictionJudgeRegistered,
  TypeNotOwned,
  UseReader,
  UseReaderRegistered,
} from "../contract.ts";
import { heldBy, Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";

// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function registerUseReader(record: RecordKernel, reader: UseReader): Outcome<true, UseReaderRegistered> {
  const kernel = Kernel.of(record);
  kernel.starting();
  if (kernel.useReader !== null) return refuse("use_reader_registered");
  if (typeof reader !== "function") throw new TypeError("record: a use reader is a function");
  kernel.useReader = reader;
  return accept(true);
}

// canon:p80hn5 — A fact from a public document follows that document's visibility
export function registerFileReferences(
  given: RecordHold,
  type: ObjectTypeName,
  reader: FileReferencesReader,
): Outcome<true, TypeNotOwned | FileReferencesRegistered> {
  const { kernel, pkg } = heldBy(given);
  kernel.starting();
  if (typeof reader !== "function") throw new TypeError("record: a reader of files' references is a function");
  if (!pkg.types.has(type)) return refuse("type_not_owned");
  if (kernel.fileReferences.has(type)) return refuse("file_references_registered");
  kernel.fileReferences.set(type, reader);
  return accept(true);
}

// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export function registerFocusReader(
  given: RecordHold,
  type: ObjectTypeName,
  reader: FocusReader,
): Outcome<true, TypeNotOwned | FocusReaderRegistered | FocusMisplaced> {
  const { kernel, pkg } = heldBy(given);
  kernel.starting();
  if (typeof reader !== "function") throw new TypeError("record: a focus reader is a function");
  if (!pkg.types.has(type)) return refuse("type_not_owned");
  if (pkg.scope === "project") return refuse("focus_misplaced");
  if (kernel.focusReaders.has(type)) return refuse("focus_reader_registered");
  kernel.focusReaders.set(type, reader);
  return accept(true);
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function registerRestrictionJudge(
  given: RecordHold,
  type: ObjectTypeName,
  judge: RestrictionJudge,
): Outcome<true, TypeNotOwned | RestrictionJudgeRegistered | RestrictionJudgeMisplaced> {
  const { kernel, pkg } = heldBy(given);
  kernel.starting();
  if (typeof judge !== "function") throw new TypeError("record: a judge of restrictions is a function");
  if (!pkg.types.has(type)) return refuse("type_not_owned");
  if (pkg.scope === "project") return refuse("restriction_judge_misplaced");
  if (kernel.restrictionJudges.has(type)) return refuse("restriction_judge_registered");
  kernel.restrictionJudges.set(type, judge);
  return accept(true);
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function registerReleaseJudge(
  given: RecordHold,
  type: ObjectTypeName,
  judge: ReleaseJudge,
): Outcome<true, TypeNotOwned | ReleaseJudgeRegistered | ReleaseJudgeMisplaced> {
  const { kernel, pkg } = heldBy(given);
  kernel.starting();
  if (typeof judge !== "function") throw new TypeError("record: a judge of releases is a function");
  if (!pkg.types.has(type)) return refuse("type_not_owned");
  if (pkg.scope === "project") return refuse("release_judge_misplaced");
  if (kernel.releaseJudges.has(type)) return refuse("release_judge_registered");
  kernel.releaseJudges.set(type, judge);
  return accept(true);
}
