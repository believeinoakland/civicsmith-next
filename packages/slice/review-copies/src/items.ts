// What members are told: something a reader sent that waits in the inbox; and a shared copy whose evidence is no longer
// shown, or that states a finding which has changed.
import { discardItems, type InboxItem, inbox } from "@civicsmith/intake-inbox";
import type { Instant } from "@civicsmith/kernel-grammar";
import {
  type Addressee,
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type DraftHeld, draftHeld } from "@civicsmith/slice-case-drafts";
import type { CopyEvidenceCode, ReadingWaitsCode } from "../contract.ts";
import { type About, aboutOf, READING_KIND } from "./about.ts";
import { DRAFT_TARGET, drawCopy, recordReading } from "./declare.ts";
import { standingEvidence } from "./drawing.ts";
import { liveLinks, saidBy } from "./links.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { draftOf, entered, isSession } from "./reach.ts";
import type { CopiesState, Shelf } from "./state.ts";
import { DRAWN_FINDING, GRANT } from "./tables.ts";

// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
export const READING_ITEM: ItemKind<ReadingWaitsCode> = must(
  declareItemKind<ReadingWaitsCode>({
    owner: PACKAGE_NAME,
    name: "review_reading_waits",
    id: "case-drafts-1",
    aboutBody: false,
    machineWork: false,
    says: ["comment_waits", "acknowledgment_waits"],
    class: "to_do",
    resolves: [recordReading, discardItems],
  }),
  "the kind of item for what a reader sent",
);
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export const EVIDENCE_ITEM: ItemKind<CopyEvidenceCode> = must(
  declareItemKind<CopyEvidenceCode>({
    owner: PACKAGE_NAME,
    name: "review_copy_evidence",
    id: "case-drafts-2",
    aboutBody: false,
    machineWork: false,
    says: ["evidence_no_longer_shown", "findings_changed"],
    class: "to_do",
    resolves: [drawCopy],
  }),
  "the kind of item for a shared copy's evidence",
);
export const CASE_DRAFTS_ITEMS = Object.freeze([READING_ITEM, EVIDENCE_ITEM] as const);

const subjectOf = (draft: string, held: DraftHeld | null) => ({
  kind: DRAFT_TARGET,
  id: draft,
  title: held?.parts.title.words ?? null,
});

function waitingItem(
  state: CopiesState,
  ctx: CallContext,
  item: InboxItem,
  about: About,
): Item<ReadingWaitsCode> | null {
  const place = entered(state, ctx, about.project);
  if (place === null) return null;
  const code: ReadingWaitsCode = about.is === "comment" ? "comment_waits" : "acknowledgment_waits";
  const values = { recipient: saidBy(place.shelf, about.grant), on: about.is === "comment" ? about.on : null };
  return {
    kind: READING_ITEM,
    key: `waits:${item.item}`,
    subject: subjectOf(about.draft, draftHeld(state.given.drafts, place.shelf.project, about.draft)),
    instances: [],
    case: { kind: "project", id: about.project },
    summary: { code, values },
    detail: { code, values },
    basis: { rests: [{ kind: "inbox_item", id: item.item }], derivation: null },
    door: [
      { op: recordReading, on: { kind: "inbox_item", id: item.item } },
      { op: discardItems, on: { kind: "inbox_item", id: item.item } },
    ],
    options: [],
    raised: { at: item.received },
    deadline: null,
    addressed: [{ to: "owners", project: about.project }],
  };
}

function evidenceItem(shelf: Shelf, held: DraftHeld): Item<CopyEvidenceCode> | null {
  const { draft } = held;
  if (liveLinks(shelf, held) === 0) return null;
  const standing = standingEvidence(shelf, held);
  const { drawn, sight, epoch } = standing;
  const isGone = !drawn.drawn && drawn.why === "no_longer_shown";
  if (!isGone && (!drawn.drawn || drawn.moved.length === 0)) return null;
  const code: CopyEvidenceCode = isGone ? "evidence_no_longer_shown" : "findings_changed";
  const at = "clearedAt" in standing ? standing.clearedAt : movedAt(shelf, draft);
  const values = { findings: drawn.drawn ? drawn.moved.length : null };
  const owners: Addressee = { to: "owners", project: shelf.project };
  return {
    kind: EVIDENCE_ITEM,
    // Evidence drawn again is another thing, whatever becomes of it.
    key: `evidence:${draft}:${epoch}:${code}`,
    subject: subjectOf(draft, held),
    instances: [],
    case: { kind: "project", id: shelf.project },
    summary: { code, values },
    detail: { code, values },
    basis: { rests: [{ kind: DRAFT_TARGET, id: draft }], derivation: null },
    door: [{ op: drawCopy, on: { kind: DRAFT_TARGET, id: draft } }],
    options: [],
    raised: at === null ? { at: null, why: code } : { at },
    deadline: null,
    addressed: sight === null ? [owners] : [{ to: "member", member: sight }, owners],
  };
}
/** When the first of the findings told of changed. */
const movedAt = (shelf: Shelf, draft: string): Instant | null => {
  const row = shelf.row(
    sql`SELECT min(moved_at) AS at FROM ${DRAWN_FINDING} WHERE project = ${shelf.project} AND draft = ${draft}`,
  );
  return row === null || row.at === null ? null : (String(row.at) as Instant);
};

/** The drafts after the one named that have a link no act has ended, of the projects the caller has joined, in the order
 *  of project and draft. */
function* sharedAfter(state: CopiesState, ctx: CallContext, project: string, draft: string) {
  for (const id of [...state.given.projects()].sort()) {
    const place = id < project ? null : entered(state, ctx, id);
    if (place === null) continue;
    const from = id === project ? draft : "";
    const { shelf } = place;
    for (const row of shelf.rows(
      sql`SELECT DISTINCT draft FROM ${GRANT} WHERE project = ${id} AND ended IS NULL AND draft > ${from} ORDER BY draft`,
    ))
      yield { shelf, held: draftOf(shelf, row.draft) };
  }
}

/** What waits comes first, by the inbox's own order and positions, then the drafts by project. */
export const producer = (state: CopiesState): ItemProducerSpec => ({
  name: "review_copies",
  raises: CASE_DRAFTS_ITEMS as unknown as ItemProducerSpec["raises"],
  read: async (ctx, after, limit) => {
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const [list = "waits", ...rest] = (after ?? "waits").split(" ");
    const items: Item[] = [];
    if (list === "waits") {
      const page = await call(state.given.ops, ctx, inbox, {
        kind: READING_KIND,
        status: "new",
        order: "received",
        descending: false,
        after: rest.length === 0 ? null : rest.join(" "),
        limit,
      });
      if (!page.ok) return refuse(page.code as string as ForeignCode);
      for (const item of page.value.items) {
        const about = aboutOf(item);
        const made = about === null ? null : waitingItem(state, ctx, item, about);
        if (made !== null) items.push(made as Item);
      }
      if (page.value.next !== null) return accept({ items, next: `waits ${page.value.next}` });
      if (items.length >= limit) return accept({ items, next: "copies" });
    } else if (list !== "copies") return refuse("position_malformed" as ForeignCode);
    const [project = "", from = ""] = list === "copies" ? rest : [];
    for (const { shelf, held } of sharedAfter(state, ctx, project, from)) {
      const made = evidenceItem(shelf, held);
      if (made === null) continue;
      items.push(made as Item);
      if (items.length === limit) return accept({ items, next: `copies ${shelf.project} ${held.draft}` });
    }
    return accept({ items, next: null });
  },
});
