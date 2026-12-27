// Whether a document could carry an outcome into a case, by how the case may tell it. Whoever composes a case holds back
// what this says can't go, and members are asked for no credit of it. What may yet be done, or pass, is no reason.
import { useOf } from "@civicsmith/intake-file-safety";
import { filesInArchive } from "@civicsmith/intake-gathering";
import type { Id } from "@civicsmith/kernel-grammar";
import type { Carried } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";

/** What keeps a document from travelling at all, whoever gave it. The first row that fits is the answer. */
function keptBack(travels: Carried, archiveWaits: boolean): C.CannotCarry | null {
  if (travels.as === "held") return passes(travels.heldFrom) ? null : "not_in_use";
  if (travels.as !== "cannot") return null;
  // A member looks through the file in the archive, or it is scanned or cut, and the archive may travel.
  if (travels.is === "archive") return travels.why === "holds_unlooked_through" || archiveWaits ? null : "no_copy";
  if (travels.is !== "covered" || travels.why.by !== "redaction") return "no_copy";
  const { code, rests, shownAt } = travels.why;
  // A member marks the place anew, or the places where it still stands; and a file not given just now is read later.
  const isPassing =
    code === "place_unknown" || (code === "removal_unproven" && shownAt.length > 0) || rests === "source";
  return isPassing ? null : "no_copy";
}
/** Out of use only until something answers that is asked again by itself (`HeldWhy` of `intake/file-safety`), or until
 *  the uses can be read. */
const PASSES = [
  "awaiting_scan",
  "scanner_unreachable",
  "signatures_absent",
  "signatures_stale",
  "scan_undecided",
  "file_unreadable",
  "uses_unreadable",
] as const;
const passes = (from: string): boolean => PASSES.some((one) => one === from);

// ---- an archive cited as itself ----

/** How the files of an archive stand: nothing keeps it here; something does that passes; or something that doesn't. */
type Stands = "settled" | "passes" | "stays";
/** Why an archive that waits is read by itself: any other cause stays until somebody adds a worker, or the bytes again. */
const READ_AGAIN = ["not_opened", "needs_memory", "stopped_here"] as const;
const FILES_AT_ONCE = 200;

/** Each archive is read once (`done`), also one that holds another twice, or itself. */
function filesStand(state: State, archive: Id<string>, done = new Set<string>()): Stands {
  if (done.has(archive)) return "settled";
  done.add(archive);
  let stands: Stands = "settled";
  for (let after: string | null = null; ; ) {
    const read: ReturnType<typeof filesInArchive> = filesInArchive(
      state.given.gathering,
      archive,
      after,
      FILES_AT_ONCE,
    );
    // A file that is no archive that is opened.
    if (!read.ok) return "settled";
    const { refused, waits, entries } = read.value;
    if (refused !== null) return "stays";
    if (waits !== null && !READ_AGAIN.some((why) => why === waits.why)) return "stays";
    if (waits !== null) stands = "passes";
    for (const { state: entry } of entries.items) {
      if (entry.entry === "no_file") continue;
      const one =
        entry.entry === "waiting"
          ? "passes"
          : entry.entry === "not_filed" || entry.document === null
            ? "stays"
            : fileStands(state, entry.document, done);
      if (one === "stays") return one;
      if (one === "passes") stands = one;
    }
    if (entries.next === null) return stands;
    after = entries.next;
  }
}
/** The same of one file of it: whether it is in use, and what it holds itself. */
function fileStands(state: State, file: Id<string>, done: Set<string>): Stands {
  const use = useOf(state.given.safety, state.given.whole(), file, null);
  if (!use.ok) return "stays";
  if (use.value.use === "held") return passes(use.value.why) ? "passes" : "stays";
  return filesStand(state, file, done);
}

/** Whether an archive cited as itself, which may not travel, may once a file in it was scanned or cut, as is under way.
 *  `slice/renditions` says only that a file is out of use, or that not all it holds is known. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function archiveWaits(state: State, archive: Id<string>, travels: Carried): boolean {
  if (travels.as !== "cannot" || travels.is !== "archive") return false;
  if (travels.why !== "held" && travels.why !== "contents_unknown") return false;
  const stands = filesStand(state, archive);
  // Where every file has come into use since, that one was out of it has passed.
  return stands === "passes" || (stands === "settled" && travels.why === "held");
}

// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
export const cannotCarry: typeof C.cannotCarry = (one) => {
  if (!("limitedUncited" in one)) return "not_told";
  // First, since nothing that anybody does or waits for lets it cross, but a finding that cites it.
  if (one.limitedUncited) return "limited_to_projects";
  if (!("own" in one)) return null;
  const { withheld, genuine } = one.source;
  return keptBack(one.travels, one.archiveWaits) ?? (withheld && genuine === null ? "source_unconfirmed" : null);
};
