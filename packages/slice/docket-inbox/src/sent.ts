// What somebody sent to a docket: its two kinds in the inbox; what an item is about, by which case, edition and claim
// are read back from it; and how one stands, which is asked of `intake/inbox` and `slice/docket` at each reading.
import {
  bindInboxKind,
  INBOX_ID,
  type InboxHold,
  type InboxId,
  type InboxItem,
  type InboxKindSpec,
  inboxItem,
} from "@civicsmith/intake-inbox";
import { canonicalJson, type Id, parseId } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { filingOfItem } from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import { SUBMISSION_BOUNDS, SUBMISSION_BYTES_MAX } from "./declare.ts";
import type { State } from "./state.ts";
import { CLAIM } from "./tables.ts";

// ---- the two kinds ----

/** The kind that whoever claims standing sends, and the kind anyone else does. */
export type SentKind = "docket_response" | "docket_submission";
export const KIND_OF: Readonly<Record<C.SenderClaims, SentKind>> = {
  subject: "docket_response",
  holder: "docket_response",
  other: "docket_submission",
};
const spec = (name: SentKind): InboxKindSpec => ({
  name,
  bounds: SUBMISSION_BOUNDS,
  bytesMax: SUBMISSION_BYTES_MAX,
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  discardable: name === "docket_submission",
  seen: (ctx) => ctx.class === "interface",
});
export type SentHolds = Readonly<Record<SentKind, InboxHold>>;
/** Binds one of the two kinds; the start asks each in turn. */
export const bindKind = (inbox: C.DocketInboxStart["inbox"], name: SentKind) => bindInboxKind(inbox, spec(name));

// ---- what an item is about ----

type About = { readonly case: Id<"CASE">; readonly edition: number; readonly as: C.SenderClaims };
export const aboutOf = (about: About): string => canonicalJson(about);
export const readAbout = (about: string | null): About => {
  if (about === null) throw new TypeError("docket-inbox: an item of its own kind is about nothing");
  return JSON.parse(about) as About;
};

// ---- how it stands ----

/** How what was sent stands, but that it is locked or not held: such an item is unknown here. */
export type Stands =
  | "waits"
  /** It waits, and its file is a document already. */
  | "waits_as_document"
  | "filed"
  /** Found filed already from the same sender, and recorded with no filing of its own. */
  | "found_filed"
  | "set_aside"
  | "discarded"
  | "expunged";

/** Rule: what becomes of what somebody sent, as data: each act of this package's, and the states it takes an item from.
 *  The acts of `intake/inbox`, by which one is discarded, returned and expunged, are held to their own rules there. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
export const MOVED_FROM = {
  file_submission: ["waits", "waits_as_document"],
  set_claim_aside: ["waits", "waits_as_document"],
} as const satisfies Readonly<Record<string, readonly Stands[]>>;
export const mayMove = (stands: Stands, act: keyof typeof MOVED_FROM): boolean =>
  (MOVED_FROM[act] as readonly Stands[]).includes(stands);

/** One thing sent, as the call may see it. `claimed` says whether its sender claims standing. */
export type Sent = {
  readonly item: InboxId;
  readonly about: About;
  readonly claimed: boolean;
  readonly stands: Stands;
  /** Whether the inbox still has it waiting, as after an act that was stopped before it had the item marked. */
  readonly waiting: boolean;
  readonly fileStayed: boolean;
};

/** Whether a claim was set aside. */
export const isAside = (state: State, item: InboxId): boolean =>
  state.rows(sql`SELECT item FROM ${CLAIM} WHERE item = ${item}`).length > 0;
/** Whether an item was filed, as a filing the call may not see too. */
export const isFiled = (state: State, ctx: CallContext, item: InboxId): boolean => {
  const found = filingOfItem(state.given.docket, ctx, item);
  return !found.ok || found.value !== null;
};

const OF_STATUS = { new: "waits", handled: "found_filed", discarded: "discarded", expunged: "expunged" } as const;
/** How an item stands. Whether it was filed, or its claim set aside, is asked before what the inbox says, which has it as
 *  handled only after either. */
export const standsAs = (state: State, ctx: CallContext, item: InboxItem): Stands => {
  if (isFiled(state, ctx, item.item)) return "filed";
  if (item.status === "expunged") return "expunged";
  if (isAside(state, item.item)) return "set_aside";
  return item.status === "new" && item.document !== null ? "waits_as_document" : OF_STATUS[item.status];
};

export const itemId = (asked: string): InboxId | null => {
  const id = parseId(INBOX_ID, asked);
  return id.ok ? id.value : null;
};

/** The one way to what was sent, for a call: an item of another kind, or one the call may not see, is not there for it. */
export async function sentItem(state: State, ctx: CallContext, item: InboxId): Promise<Sent | null> {
  const found = await call(state.given.ops, ctx, inboxItem, { item });
  if (!found.ok) {
    if (found.code === "item_unknown") return null;
    throw new TypeError(`docket-inbox: the inbox refused a member's look (${found.code})`);
  }
  const { kind, about, status, fileStayed } = found.value;
  if (!Object.hasOwn(state.sent, kind)) return null;
  const stands = standsAs(state, ctx, found.value);
  const claimed = (kind as string) === "docket_response";
  return { item, about: readAbout(about), claimed, stands, waiting: status === "new", fileStayed };
}
