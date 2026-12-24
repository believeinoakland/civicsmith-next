// The threat grade: how risky a file is to open, worked out each time from its receipts, what is noted of its
// structure and its addresses, its holds and, for an archive, its files.
import { archiveEntries } from "@civicsmith/intake-gathering";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { ActivePart, ThreatGrade, ThreatReason } from "../contract.ts";
import { sourceRisk } from "./addresses.ts";
import { type FileRow, rowOf } from "./files.ts";
import { type Judged, judged } from "./judge.ts";
import { latestNote, type StructureState } from "./notes.ts";
import type { SafetyState } from "./state.ts";
import { STRUCTURE } from "./structure.ts";
import { json, textOrNull } from "./values.ts";

/** Every reason, in the order they are given. */
const REASONS: readonly ThreatReason[] = [
  "scan_hold",
  "encrypted",
  "not_fetched",
  "address_listed",
  "address_waiting",
  "address_unchecked",
  "format_unchecked",
  "structure_waiting",
  "structure_unread",
  "active_content",
  "archive_not_open",
  "archive_link",
  "archive_file_high",
];

const BY_STRUCTURE: Readonly<Record<StructureState, readonly ThreatReason[]>> = {
  checked: [],
  page: [],
  picture: [],
  archive: [],
  unread: ["structure_unread"],
  unchecked: ["format_unchecked"],
  encrypted: ["encrypted"],
};

/** The grades worked out in one answer, so that a file met twice in an archive is judged once. */
type Seen = Map<string, Promise<ThreatGrade>>;

// canon:ecs5mn — The threat grade is computed at the time of asking, never stored as a fact of the capture
// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
export async function gradeOf(
  state: SafetyState,
  ctx: CallContext,
  row: FileRow,
  of: Judged = judged(state, row),
  seen: Seen = new Map(),
): Promise<ThreatGrade> {
  const found = new Set<ThreatReason>();
  if (of.standing.length > 0) found.add("scan_hold");
  if (of.encrypted !== null) found.add("encrypted");
  const source = sourceRisk(state, ctx, row);
  if (source !== null) found.add(source);
  const looked = latestNote(state, row, STRUCTURE, STRUCTURE);
  const structure = textOrNull<StructureState>(looked?.structure);
  if (structure === null) found.add("structure_waiting");
  else for (const reason of BY_STRUCTURE[structure]) found.add(reason);
  const active = looked === null ? [] : json<readonly ActivePart[]>(looked.active);
  // A page the team's Civicsmith fetched is judged by its source alone.
  const isBySource = structure === "page" && source !== "not_fetched";
  if (active.length > 0 && !isBySource) found.add("active_content");
  if (structure === "archive" && row.own) {
    seen.set(row.document, Promise.resolve({ threat: "low" }));
    for (const reason of await archiveRisks(state, ctx, row, seen)) found.add(reason);
  }
  // An archive held in a page, or a copy of one, has no files of its own in the record to rest on.
  if (structure === "archive" && !row.own) found.add("archive_not_open");
  const reasons = REASONS.filter((reason) => found.has(reason));
  return reasons.length === 0 ? { threat: "low" } : { threat: "high", reasons, active };
}

const entriesAfter = (state: SafetyState, ctx: CallContext, document: string, after: string | null) =>
  call(state.given.ops, ctx, archiveEntries, { document, state: null, after, limit: 200 });

/** Why an archive is high for its files: it did not open whole, it holds a link, or one of them is high. */
// canon:jvswnb — An archive is low only if it opened fully, holds no symbolic link, and every file in it is low
async function archiveRisks(
  state: SafetyState,
  ctx: CallContext,
  { document }: FileRow,
  seen: Seen,
): Promise<ReadonlySet<ThreatReason>> {
  const found = new Set<ThreatReason>();
  let after: string | null = null;
  for (;;) {
    const read: Awaited<ReturnType<typeof entriesAfter>> = await entriesAfter(state, ctx, document, after);
    if (!read.ok) return found.add(read.code === "not_an_archive" ? "format_unchecked" : "archive_not_open");
    const { refused, waits, entries } = read.value;
    if (refused !== null || waits !== null) found.add("archive_not_open");
    for (const { state: stands } of entries.items) {
      if (stands.entry === "waiting" || stands.entry === "not_filed") found.add("archive_not_open");
      else if (stands.entry === "no_file") {
        if (stands.what === "link") found.add("archive_link");
      } else if (stands.document === null) found.add("archive_not_open");
      else if (!found.has("archive_file_high") && (await isHigh(state, ctx, stands.document, seen)))
        found.add("archive_file_high");
    }
    if (entries.next === null) return found;
    after = entries.next;
  }
}

async function isHigh(state: SafetyState, ctx: CallContext, document: string, seen: Seen): Promise<boolean> {
  const row = rowOf(state, document, null);
  if (row === null) return true;
  let grade = seen.get(document);
  if (grade === undefined) {
    grade = gradeOf(state, ctx, row, judged(state, row), seen);
    seen.set(document, grade);
  }
  return (await grade).threat === "high";
}
