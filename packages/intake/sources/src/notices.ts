// What sources puts before members: that an item, or a document, still holds a file removed elsewhere. It is worked out
// at each read, and says nothing of who a source is.
import { expungeDocument, type HolderTold, heldDocument, holdersOf } from "@civicsmith/intake-capture";
import { type Instant, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import {
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemPage,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import { type ExpungeGround, type Row, sql } from "@civicsmith/kernel-store";
import type { FileHeldCode } from "../contract.ts";
import { expungeItem } from "./declare.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { pageAfter } from "./pages.ts";
import { itemsHolding } from "./removing.ts";
import type { SourcesState } from "./state.ts";
import { REMOVED } from "./tables.ts";
import { dayOf, json, textOrNull } from "./values.ts";
import { contentOf, itemRow, ownSession, seesHeld, View } from "./view.ts";

// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
const FILE_HELD: ItemKind<FileHeldCode> = must(
  declareItemKind<FileHeldCode>({
    owner: PACKAGE_NAME,
    name: "removed_file_held",
    id: "sources-1",
    class: "to_do",
    resolves: "general_resolve",
    aboutBody: false,
    machineWork: false,
    says: ["removed_elsewhere", "unlawful_to_hold", "confidential", "court_order", "lawful_demand"],
  }),
  "the kind of item about a file removed elsewhere",
);

export const SOURCES_ITEMS = Object.freeze([FILE_HELD] as const);

/** What still holds the bytes of something removed: an item, or a document and who may be told of it. */
type Holder =
  | { readonly is: "inbox_item"; readonly id: string }
  | { readonly is: "document"; readonly id: string; readonly tell: HolderTold };

/** One removal and one thing that still holds its bytes. Capture tells itself of what its own removals left in
 *  documents. */
function pairsOf(state: SourcesState): readonly { readonly removed: Row; readonly holder: Holder }[] {
  return state.rows(sql`SELECT * FROM ${REMOVED} WHERE capture IS NOT NULL ORDER BY position`).flatMap((removed) => {
    const capture = String(removed.capture) as Sha256Hex;
    const items = itemsHolding(state, capture).map((id): Holder => ({ is: "inbox_item", id }));
    const documents =
      removed.was === "document"
        ? []
        : holdersOf(state.given.capturing, capture).map(
            ({ document, tell }): Holder => ({ is: "document", id: document, tell }),
          );
    return [...items, ...documents].map((holder) => ({ removed, holder }));
  });
}

/** An item's key: the same whenever it is read, and telling neither what was removed nor how many removals there were. */
const keyOf = (removed: Row, holder: Holder): string => sha256(`${removed.removal} ${holder.id}`).slice(0, 40);

/** Whether the call could see what was removed, where it still says so. */
function couldSee(state: SourcesState, view: View, removed: Row): boolean {
  if (removed.was === "document") return view.document(String(removed.document));
  const item = itemRow(state, String(removed.item));
  return item !== null && view.item(item);
}

/** Whom a pair is addressed to where the call is among them, naming only the projects it sees. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function addressedTo(state: SourcesState, view: View, ctx: CallContext, holder: Holder): Item["addressed"] | null {
  const tell = holder.is === "inbox_item" ? "administrators" : holder.tell;
  if (tell === "administrators") return ctx.sight.administers ? [{ to: "administrators" }] : null;
  if ("member" in tell) return tell.member === ctx.caller ? [{ to: "member", member: tell.member }] : null;
  const owned = tell.ownersOf.filter(
    (project) => view.project(project) && state.given.owners(project)?.owners.includes(ctx.caller) === true,
  );
  const [first, ...rest] = owned.map((project) => ({ to: "owners", project }) as const);
  return first === undefined ? null : [first, ...rest];
}

const titled = (name: string | null): string | null => (name === null || name.trim() === "" ? null : name);

async function titleOf(state: SourcesState, ctx: CallContext, holder: Holder): Promise<string | null> {
  if (holder.is === "inbox_item") return titled(textOrNull(contentOf(state, holder.id)?.name));
  const held = await call(state.given.ops, ctx, heldDocument, { document: holder.id });
  return held.ok ? titled(held.value.name) : null;
}

/** The item a pair is to the call, or `null` where it is none of theirs. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
async function itemOf(state: SourcesState, ctx: CallContext, removed: Row, holder: Holder): Promise<Item | null> {
  const view = new View(state, ctx);
  const row = holder.is === "inbox_item" ? itemRow(state, holder.id) : null;
  if (holder.is === "inbox_item" ? row === null || !view.item(row) : !seesHeld(state, ctx, holder.id)) return null;
  const { ground } = json<ExpungeGround>(removed.ground);
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  if (ground === "confidential" && !couldSee(state, view, removed)) return null;
  const addressed = addressedTo(state, view, ctx, holder);
  if (addressed === null) return null;
  const on = dayOf(String(removed.at));
  const ref = { kind: holder.is, id: holder.id };
  return {
    kind: FILE_HELD,
    key: keyOf(removed, holder),
    subject: { ...ref, title: await titleOf(state, ctx, holder) },
    instances: [],
    case: null,
    summary: { code: "removed_elsewhere", values: { on } },
    detail: { code: ground, values: { on } },
    basis: { rests: [ref], derivation: null },
    door: null,
    options: [holder.is === "inbox_item" ? { op: expungeItem, on: ref } : { op: expungeDocument, on: ref }],
    raised: { at: `${on}T00:00:00Z` as Instant },
    deadline: null,
    addressed,
  };
}

export const producerOf = (state: SourcesState): ItemProducerSpec => ({
  name: "removed_files_held",
  raises: [FILE_HELD],
  read: async (ctx, after, limit): Promise<Outcome<ItemPage, ForeignCode>> => {
    if (!ownSession(state, ctx)) return accept({ items: [], next: null });
    const items: { readonly key: string; readonly item: Item }[] = [];
    for (const { removed, holder } of pairsOf(state)) {
      const item = await itemOf(state, ctx, removed, holder);
      if (item !== null) items.push({ key: item.key, item });
    }
    const page = pageAfter(items, after, limit);
    return page.ok ? page : refuse(page.code as string as ForeignCode);
  },
});
