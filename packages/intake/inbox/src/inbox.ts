// The inbox as members see it, and what they do with an item: pull it into the record, discard it, return it.
import {
  type AlreadyHeld,
  type ArrivalId,
  arrivalNamed,
  type Captured,
  type CapturePage,
  type PositionMalformed,
} from "@civicsmith/intake-capture";
import { admitPulled } from "@civicsmith/intake-gathering";
import type { NotASession } from "@civicsmith/kernel-authority";
import { type Instant, instantAt, type Outcome, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, ItemOutcome } from "@civicsmith/kernel-ops";
import { type Actor, fileGoes, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  FileItemCode,
  Gatekeeper,
  GatekeeperReason,
  Inbox,
  InboxHold,
  InboxId,
  InboxItem,
  InboxKindName,
  ItemFiled,
  ItemStanding,
  ItemUnknown,
  Pseudonym,
  PullStated,
  Removed,
  SourceAnswer,
  SourceId,
} from "../contract.ts";
import { dropLater, kindOf } from "./arriving.ts";
import { sayChanged } from "./feed.ts";
import { accept, refuse } from "./outcome.ts";
import { pageFrom } from "./pages.ts";
import { sourceRow } from "./senders.ts";
import { InboxState, idOf, runIn } from "./state.ts";
import { CONTENT, GATEKEEPER, ITEM } from "./tables.ts";
import { DAY, isSet, json, jsonOrNull, textOrNull } from "./values.ts";
import { answersSeen, contentOf, itemRow, ownSession, View } from "./view.ts";

/** How many days after it was discarded an item is kept. */
// canon:84qp3v — Discarded knocks go to an archive cleared on a short schedule, and while a litigation hold stands a locked copy of them stays
export const DISCARDS_KEPT_DAYS = 7;

type Status = InboxItem["status"];
const STATUSES: readonly Status[] = ["new", "handled", "discarded", "expunged"];

const statusOf = (row: Row): Status => {
  if (row.expunged !== null) return "expunged";
  return row.state === "new" || row.state === "discarded" ? row.state : "handled";
};

/** The file of an item's content. */
function fileOf(content: Row | null): InboxItem["file"] {
  if (content === null || content.capture === null) return null;
  return {
    capture: String(content.capture) as Sha256Hex,
    bytes: Number(content.bytes),
    name: textOrNull(content.name),
    mediaType: textOrNull(content.media_type),
  };
}

/** The project an item was pulled for, where the call sees it in full. */
const projectOf = (view: View, row: Row): string | null => {
  const project = textOrNull(row.project);
  return project !== null && view.project(project) ? project : null;
};

// canon:zs2kg2 — Inbox
// canon:tgj7tp — The doorbell's inbox, as members see it
export function itemTold(view: View, row: Row): InboxItem {
  const { state } = view;
  const content = contentOf(state, String(row.item));
  const source = textOrNull<SourceId>(row.source);
  const gatekeeper = textOrNull<GatekeeperReason>(row.act_gatekeeper);
  const project = projectOf(view, row);
  return {
    item: idOf<"INBX">(row.item),
    kind: String(row.kind) as InboxKindName,
    received: String(row.received) as Instant,
    status: statusOf(row),
    file: fileOf(content),
    fileStayed: isSet(content?.stayed) && row.document === null,
    words: textOrNull(content?.words),
    contact: textOrNull(content?.contact),
    source,
    pseudonym: source === null ? null : textOrNull<Pseudonym>(sourceRow(state, source)?.pseudonym),
    answer:
      row.answer === null
        ? null
        : {
            to: json<SourceAnswer["to"]>(row.answer_to),
            answer: String(row.answer) as SourceAnswer["answer"],
            at: String(row.answered_at) as Instant,
          },
    about: textOrNull(row.about),
    handled:
      row.act === null
        ? null
        : {
            act: String(row.act) as NonNullable<InboxItem["handled"]>["act"],
            by: gatekeeper === null ? { member: String(row.act_by) as Actor } : { gatekeeper },
            at: String(row.act_at) as Instant,
            reason: textOrNull(row.act_reason),
          },
    expunged: jsonOrNull<Removed>(row.expunged),
    document: row.document === null ? null : idOf<"INFO">(row.document),
    project: project === null ? null : idOf(project),
    holdsPublication: row.answer === "withdraw" && row.state === "new",
  };
}

// ---- the list ----

type Order = "received" | "status" | "secret" | "project";
/** Where an item stands in an order: what it is ordered by, `null` for a project the call is told of none, which comes
 *  last either way; then when it came; then its id. */
type Rank = readonly [string | number | null, number, string];

const rankOf = (view: View, order: Order, row: Row): Rank => {
  const by = {
    received: () => Number(row.received_ms),
    status: () => STATUSES.indexOf(statusOf(row)),
    secret: () => Number(row.secret),
    project: () => projectOf(view, row),
  }[order]();
  return [by, Number(row.received_ms), String(row.item)];
};

const compared = <T extends string | number>(a: T, b: T): number => (a < b ? -1 : a > b ? 1 : 0);

const inOrder =
  (descending: boolean) =>
  (a: Rank, b: Rank): number => {
    if (a[0] !== b[0]) {
      if (a[0] === null) return 1;
      if (b[0] === null) return -1;
      const which = typeof a[0] === "number" && typeof b[0] === "number" ? a[0] - b[0] : compared(`${a[0]}`, `${b[0]}`);
      return descending ? -which : which;
    }
    return b[1] - a[1] || compared(a[2], b[2]);
  };

/** A position: the order it was made for, and the rank of the last item shown, so that an item handled or cleared
 *  between two pages loses the reader nothing. */
const written = (order: Order, descending: boolean, rank: Rank): string => JSON.stringify([order, descending, ...rank]);

function readPosition(value: string, order: Order, descending: boolean): Rank | null {
  try {
    const parts = JSON.parse(value) as unknown;
    if (!Array.isArray(parts) || parts.length !== 5 || parts[0] !== order || parts[1] !== descending) return null;
    const [by, at, item] = parts.slice(2) as readonly unknown[];
    const isBy = by === null ? order === "project" : typeof by === (order === "project" ? "string" : "number");
    return isBy && typeof at === "number" && typeof item === "string" ? [by as string | number | null, at, item] : null;
  } catch {
    return null;
  }
}

type Listing = {
  readonly kind: string | null;
  readonly status: Status | null;
  readonly order: Order;
  readonly descending: boolean;
  readonly after: string | null;
  readonly limit: number;
};

// canon:tgj7tp — The doorbell's inbox, as members see it
// canon:m3nb22 — A count is a disclosure
export function inbox(
  state: InboxState,
  ctx: CallContext,
  { kind, status, order, descending, after, limit }: Listing,
): Outcome<CapturePage<InboxItem>, PositionMalformed> {
  answersSeen(state);
  const from = after === null ? null : readPosition(after, order, descending);
  if (after !== null && from === null) return refuse("position_malformed");
  const view = new View(state, ctx);
  const compare = inOrder(descending);
  const rows = state
    .rows(kind === null ? sql`SELECT * FROM ${ITEM}` : sql`SELECT * FROM ${ITEM} WHERE kind = ${kind}`)
    .filter((row) => status === null || statusOf(row) === status)
    .map((row) => ({ row, rank: rankOf(view, order, row) }))
    .filter(({ rank }) => from === null || compare(rank, from) > 0)
    .sort((a, b) => compare(a.rank, b.rank));
  // An item is judged and read only as the page comes to it: an inbox may hold many thousands.
  const seen = function* () {
    for (const { row, rank } of rows)
      if (view.item(row)) yield { key: written(order, descending, rank), item: itemTold(view, row) };
  };
  return accept(pageFrom(seen(), limit));
}

/** How many waiting items are read at a time, until a page of those the call may see is full. */
const WAITING_READ = 100;

/** A position among what waits: what the list is of, then when the last item shown came, and its id. */
function waitingAfter(begins: string, after: string): readonly [number, string] | null {
  try {
    const parts = JSON.parse(after) as unknown;
    if (!Array.isArray(parts) || parts.length !== 3 || parts[0] !== begins) return null;
    return typeof parts[1] === "number" && typeof parts[2] === "string" ? [parts[1], parts[2]] : null;
  } catch {
    return null;
  }
}

// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
// canon:m3nb22 — A count is a disclosure
export function itemsWaiting(
  hold: InboxHold,
  ctx: CallContext,
  begins: string,
  after: string | null,
  limit: number,
): Outcome<CapturePage<InboxItem>, NotASession | PositionMalformed> {
  const { state, spec } = kindOf(hold);
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  const from = after === null ? ([-1, ""] as const) : waitingAfter(begins, after);
  if (from === null) return refuse("position_malformed");
  const view = new View(state, ctx);
  // Nothing sorts after the last character there is, so these are the bounds of what begins so.
  const beyond = `${begins}\u{10ffff}`;
  const seen = function* () {
    let [at, item] = from;
    for (;;) {
      // The order is by when each came, which the index can't give across what several are about: their ids are sorted
      // from the index alone, and no row is read but those of this piece.
      const rows = state.rows(
        sql`SELECT * FROM ${ITEM} WHERE item IN (SELECT item FROM ${ITEM} WHERE kind = ${spec.name} AND state = 'new' AND expunged IS NULL AND about IS NOT NULL AND about >= ${begins} AND about < ${beyond} AND (received_ms, item) > (${at}, ${item}) ORDER BY received_ms, item LIMIT ${WAITING_READ}) ORDER BY received_ms, item`,
      );
      for (const row of rows) {
        [at, item] = [Number(row.received_ms), String(row.item)];
        if (view.item(row)) yield { key: JSON.stringify([begins, at, item]), item: itemTold(view, row) };
      }
      if (rows.length < WAITING_READ) return;
    }
  };
  return accept(pageFrom(seen(), limit));
}

export function inboxItem(state: InboxState, ctx: CallContext, item: string): Outcome<InboxItem, ItemUnknown> {
  answersSeen(state);
  const view = new View(state, ctx);
  const row = itemRow(state, item);
  return row === null || !view.item(row) ? refuse("item_unknown") : accept(itemTold(view, row));
}

/** The most items that one message is asked to name: one who sends a list of numbers makes no reading long. */
const NAMED_MOST = 200;
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:m3nb22 — A count is a disclosure
export function messagesNaming(
  state: InboxState,
  ctx: CallContext,
  of: string,
): { readonly messages: readonly InboxId[]; readonly names: readonly InboxId[] } {
  const view = new View(state, ctx);
  const brought = state.rows(sql`SELECT * FROM ${ITEM} WHERE document = ${of}`).filter((row) => view.item(row));
  const asked = new Set([of, ...brought.map((row) => String(row.item))]);
  const rows = state.rows(
    sql`SELECT i.*, c.names AS names FROM ${CONTENT} c JOIN ${ITEM} i ON i.item = c.item WHERE c.names IS NOT NULL AND i.expunged IS NULL ORDER BY i.received_ms DESC, i.seq DESC`,
  );
  const messages = rows.filter(
    (row) =>
      !asked.has(String(row.item)) &&
      String(row.names)
        .split(" ")
        .some((name) => asked.has(name)) &&
      view.item(row),
  );
  const own = itemRow(state, of);
  const gives = own === null || !view.item(own) ? null : contentOf(state, of)?.names;
  const named = typeof gives === "string" ? gives.split(" ").slice(0, NAMED_MOST) : [];
  return {
    messages: messages.slice(0, 200).map((row) => idOf<"INBX">(row.item)),
    names: named.flatMap((id) => {
      const row = id === of ? null : itemRow(state, id);
      return row === null || row.expunged !== null || !view.item(row) ? [] : [idOf<"INBX">(id)];
    }),
  };
}

/** Whether an item's file is still held for it outside the record. */
const waits = (content: Row | null): content is Row => content !== null && isSet(content.waits);

// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
export function waitingFile(
  inbox: Inbox,
  ctx: CallContext,
  item: string,
): Outcome<NonNullable<InboxItem["file"]>, ItemUnknown | ItemStanding> {
  const state = InboxState.of(inbox);
  const row = ownSession(state, ctx) ? itemRow(state, item) : null;
  if (row === null || !new View(state, ctx).item(row)) return refuse("item_unknown");
  const content = contentOf(state, item);
  const file = fileOf(content);
  return waits(content) && file !== null ? accept(file) : refuse("item_standing");
}

/** Ends an item's hold on its file: its safe view goes in the same commit, and the file itself once nothing holds it. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
export function stopWaiting(state: InboxState, tx: Transaction, content: Row | null): void {
  if (!waits(content)) return;
  // Where this is a removal while a hold stands, a locked copy of the item keeps its file too.
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  fileGoes(tx, { digest: String(content.capture) as Sha256Hex, of: String(content.item), isWhole: true });
  state.given.forgetWaiting(tx, idOf(content.item));
  runIn(tx, sql`UPDATE ${CONTENT} SET waits = 0 WHERE item = ${String(content.item)}`);
  dropLater(state, tx, content.capture);
}

// ---- into the record ----

type Items = { readonly items?: readonly InboxId[] };

/** Files the file that waits with an item as a document received from its unnamed sender, in the caller's commit, and
 *  has the item say so. */
// canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
// canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
function file(state: InboxState, tx: Transaction, ctx: CallContext, content: Row, stated: PullStated) {
  const item = String(content.item);
  const filed = admitPulled(state.given.gathering, tx, ctx, {
    ...stated,
    capture: String(content.capture) as Sha256Hex,
    bytes: Number(content.bytes),
    name: textOrNull(content.name),
    mediaType: textOrNull(content.media_type),
    receipt: item,
    note: textOrNull(content.words),
  });
  if (!filed.ok) return filed;
  const { document, outcome, arrival } = filed.value;
  const arrived = arrival === null ? null : (arrivalNamed(state.given.capturing, arrival)?.arrived ?? null);
  if (arrived === null) throw new TypeError("inbox: what was pulled has no arrival of its own");
  runIn(
    tx,
    sql`UPDATE ${ITEM} SET document = ${document}, arrived = ${arrived.at}, arrival = ${arrived.arrival}, filed_by = ${ctx.caller}, held_already = ${outcome === "already_held" ? 1 : 0}, project = ${stated.purpose.project} WHERE item = ${item}`,
  );
  stopWaiting(state, tx, content);
  sayChanged(tx, item);
  return accept({ filed: filed.value, arrival: arrived.arrival });
}

// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
export function pullItem(
  state: InboxState,
  ctx: CallContext,
  item: string,
  stated: PullStated,
  reason: string,
): Outcome<{ readonly item: InboxId; readonly filed: Captured | AlreadyHeld }, FileItemCode, Items> {
  const row = itemRow(state, item);
  if (row === null || !new View(state, ctx).item(row)) return refuse("item_unknown");
  const content = contentOf(state, item);
  if (row.kind !== "knock" || row.state !== "new" || !waits(content)) return refuse("item_standing");
  return state.commit(ctx.caller, (tx) => {
    const filed = file(state, tx, ctx, content, stated);
    if (!filed.ok) return filed;
    handle(state, tx, item, { act: "pulled", state: "pulled", by: ctx.caller, reason });
    return accept({ item: idOf<"INBX">(item), filed: filed.value.filed });
  });
}

/** Files the file of an item of another package's kind, for its owner, once: asked again, it answers what it did. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:rmtktn — The consequences of a change are written before the record of the change
export async function fileItem(
  hold: InboxHold,
  ctx: CallContext,
  item: string,
  stated: PullStated,
): Promise<Outcome<ItemFiled, FileItemCode>> {
  const { state, spec } = kindOf(hold);
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const row = itemRow(state, item);
  if (row === null || row.kind !== spec.name || !new View(state, ctx).item(row)) return refuse("item_unknown");
  if (row.document !== null)
    return accept({
      document: idOf<"INFO">(row.document),
      arrival: String(row.arrival) as ArrivalId,
      alreadyHeld: isSet(row.held_already),
    });
  const content = contentOf(state, item);
  if (row.state === "discarded" || !waits(content)) return refuse("item_standing");
  const filed = state.commit(ctx.caller, (tx) => file(state, tx, ctx, content, stated));
  await state.arm();
  if (!filed.ok) return filed;
  const { filed: kept, arrival } = filed.value;
  return accept({ document: kept.document, arrival, alreadyHeld: kept.outcome === "already_held" });
}

// ---- what is done with an item ----

type Handling = {
  readonly act: "pulled" | "recorded" | "discarded" | "returned";
  readonly state: "new" | "pulled" | "recorded" | "discarded";
  readonly by: string | { readonly gatekeeper: GatekeeperReason };
  readonly reason: string | null;
};

/** Writes the last thing done with an item, by whom, when and why. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
export function handle(state: InboxState, tx: Transaction, item: string, done: Handling): void {
  const [by, gatekeeper] = typeof done.by === "string" ? [done.by, null] : [null, done.by.gatekeeper];
  const clears = done.state === "discarded" ? state.now() + DISCARDS_KEPT_DAYS * DAY : null;
  runIn(
    tx,
    sql`UPDATE ${ITEM} SET state = ${done.state}, act = ${done.act}, act_by = ${by}, act_gatekeeper = ${gatekeeper}, act_at = ${state.instant()}, act_reason = ${done.reason}, clears_ms = ${clears} WHERE item = ${item}`,
  );
}

/** Whether a member may discard an item of its kind: not a source's withdrawal, nor what its kind's owner alone ends, nor
 *  what its owner has filed already. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
function isDiscardable(state: InboxState, row: Row): boolean {
  if (row.state !== "new" || row.expunged !== null || row.document !== null) return false;
  if (row.kind === "knock") return true;
  if (row.kind === "answer") return row.answer !== "withdraw";
  return state.kinds.get(String(row.kind))?.discardable === true;
}

export function discardItems(
  state: InboxState,
  ctx: CallContext,
  items: readonly string[],
  reason: string,
): readonly ItemOutcome<{ readonly clears: Instant }, ItemUnknown | ItemStanding>[] {
  const discard = (item: string): Outcome<{ readonly clears: Instant }, ItemUnknown | ItemStanding> => {
    const row = itemRow(state, item);
    if (row === null || !new View(state, ctx).item(row)) return refuse("item_unknown");
    if (!isDiscardable(state, row)) return refuse("item_standing");
    state.write(ctx.caller, (tx) => {
      handle(state, tx, item, { act: "discarded", state: "discarded", by: ctx.caller, reason });
      if (row.kind === "answer") sayChanged(tx, item);
    });
    return accept({ clears: instantAt(state.now() + DISCARDS_KEPT_DAYS * DAY, "millisecond") });
  };
  return items.map((item) => ({ item: idOf(item), outcome: discard(item) }));
}

// canon:tyc11w — Move a knock into the record, or discard it
export function returnItem(
  state: InboxState,
  ctx: CallContext,
  item: string,
  reason: string,
): Outcome<InboxItem, ItemUnknown | ItemStanding> {
  const row = itemRow(state, item);
  if (row === null || !new View(state, ctx).item(row)) return refuse("item_unknown");
  if (row.state !== "discarded" || row.expunged !== null) return refuse("item_standing");
  state.write(ctx.caller, (tx) => {
    handle(state, tx, item, { act: "returned", state: "new", by: ctx.caller, reason });
    if (row.kind === "answer") sayChanged(tx, item);
  });
  return accept(itemTold(new View(state, ctx), itemRow(state, item) as Row));
}

// canon:tdqc2j — A recipient's comment or acknowledgment waits in the inbox until a member records it
export function itemRecorded(
  hold: InboxHold,
  ctx: CallContext,
  item: string,
): Outcome<true, NotASession | ItemUnknown> {
  const { state, spec } = kindOf(hold);
  if (!ownSession(state, ctx)) return refuse("not_a_session");
  const row = itemRow(state, item);
  // Its owner's act is done, so whether the caller may see the item now is asked no more.
  if (row === null || row.kind !== spec.name) return refuse("item_unknown");
  if (row.act !== "recorded")
    state.write(ctx.caller, (tx) =>
      handle(state, tx, item, { act: "recorded", state: "recorded", by: ctx.caller, reason: null }),
    );
  return accept(true);
}

// ---- the gatekeeper ----

// canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
export function gatekeeper(state: InboxState): Gatekeeper {
  const row = state.row(sql`SELECT * FROM ${GATEKEEPER}`);
  return row === null
    ? { on: false, by: null, at: null }
    : { on: isSet(row.is_on), by: String(row.by_member) as Actor, at: String(row.at) as Instant };
}

export function setGatekeeper(state: InboxState, ctx: CallContext, on: boolean): Gatekeeper {
  const before = gatekeeper(state);
  if (before.on !== on)
    state.write(ctx.caller, (tx) => {
      runIn(
        tx,
        sql`INSERT INTO ${GATEKEEPER} (one, is_on, by_member, at) VALUES (1, ${on ? 1 : 0}, ${ctx.caller}, ${state.instant()}) ON CONFLICT (one) DO UPDATE SET is_on = excluded.is_on, by_member = excluded.by_member, at = excluded.at`,
      );
      // What waits is judged anew: another may have been discarded, or cleared, since it was judged last.
      if (on) runIn(tx, sql`UPDATE ${ITEM} SET judged = 0 WHERE kind = 'knock' AND state = 'new' AND act IS NULL`);
    });
  return gatekeeper(state);
}

/** How many knocks the gatekeeper judges in one run. */
const JUDGED = 100;

export const hasUnjudged = (state: InboxState): boolean =>
  gatekeeper(state).on &&
  state.row(sql`SELECT seq FROM ${ITEM} WHERE kind = 'knock' AND state = 'new' AND judged = 0 LIMIT 1`) !== null;

/** Why a new knock is obvious spam, or `null`; never one from a sender who gave a secret or a contact, nor one that was
 *  handled before, which is new again because a member returned it. */
// canon:m3nb22 — A count is a disclosure
function spamOf(tx: Transaction, row: Row): GatekeeperReason | null {
  const [content] = runIn(tx, sql`SELECT * FROM ${CONTENT} WHERE item = ${String(row.item)}`);
  if (content === undefined || row.act !== null || isSet(row.secret) || content.contact !== null) return null;
  if (isSet(row.links_only)) return "only_addresses";
  // One pulled may be hidden from some who see this one, so only those every member sees are compared; and of one whose
  // file stayed behind in a team's copy, this may bring the only file there is.
  const [again] = runIn(
    tx,
    sql`SELECT i.item FROM ${ITEM} i JOIN ${CONTENT} c ON c.item = i.item WHERE i.kind = 'knock' AND i.state IN ('new', 'discarded') AND (i.received_ms < ${Number(row.received_ms)} OR (i.received_ms = ${Number(row.received_ms)} AND i.seq < ${Number(row.seq)})) AND c.capture = ${String(content.capture)} AND c.waits = 1 AND (${content.words ?? null} IS NULL OR c.words IS ${content.words ?? null}) LIMIT 1`,
  );
  return again === undefined ? null : "same_again";
}

// canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function runGatekeeper(state: InboxState): boolean {
  if (!hasUnjudged(state)) return false;
  state.write(null, (tx) => {
    for (const row of runIn(
      tx,
      sql`SELECT * FROM ${ITEM} WHERE kind = 'knock' AND state = 'new' AND judged = 0 ORDER BY seq LIMIT ${JUDGED}`,
    )) {
      const item = String(row.item);
      const reason = spamOf(tx, row);
      if (reason !== null)
        handle(state, tx, item, { act: "discarded", state: "discarded", by: { gatekeeper: reason }, reason: null });
      runIn(tx, sql`UPDATE ${ITEM} SET judged = 1 WHERE item = ${item}`);
    }
  });
  return true;
}
