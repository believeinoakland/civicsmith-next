// What an opened part of a team's copy puts back into the inbox, beside what is held here. Its rows are read as anything
// from outside is, and one that can't be read is left out and counted. What is held afterwards is the same however
// often, and in whatever order, parts are opened, but for which of a secret's digests stands for the others.
import { arrivalNamed, type CaptureFeedPosition, holdersOf } from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import {
  type Id,
  type IdKind,
  type Instant,
  parseId,
  parseInstant,
  parseSha256,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import {
  type LockedRow,
  parseActor,
  type Row,
  recordId,
  type SqlValue,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { ConsentTo, Removed } from "../contract.ts";
import { spelled } from "./answers.ts";
import { type Cleared, clearItem, keepCleared } from "./cleared.ts";
import { sayChanged, sayGone, sayOfSender } from "./feed.ts";
import { DISCARDS_KEPT_DAYS, stopWaiting } from "./inbox.ts";
import { putKey } from "./keys.ts";
import { cutAsHere, reasonOf } from "./known.ts";
import { INBOX_ID, SOURCE_ID } from "./names.ts";
import { must } from "./outcome.ts";
import { markRemoved, removedOf } from "./removing.ts";
import { type Digest, gaveOpenly, ofOneSecret, standing } from "./senders.ts";
import { type InboxState, runIn } from "./state.ts";
import { CLEARED, CONTENT, EARLIER_KEY, GONE, ITEM, OTHER_DIGEST, REMOVED, SOURCE } from "./tables.ts";
import { DAY, isSet, json, msOf } from "./values.ts";

// ---- a part's rows, read ----

type Check = (value: SqlValue | undefined) => boolean;

const text: Check = (value) => typeof value === "string";
const count: Check = (value) => typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
const flag: Check = (value) => value === 0 || value === 1;
const digest: Check = (value) => parseSha256(value).ok;
const instant: Check = (value) => parseInstant(value).ok;
const actor: Check = (value) => typeof value === "string" && parseActor(value).ok;
const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
const none =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const idIn =
  (kind: IdKind<string>): Check =>
  (value) =>
    parseId(kind, value).ok;
/** Whether text is JSON that holds to a check. */
const jsonOf =
  (holds: (read: never) => boolean): Check =>
  (value) => {
    if (typeof value !== "string") return false;
    try {
      return holds(JSON.parse(value) as never);
    } catch {
      return false;
    }
  };
const ground: Check = jsonOf(({ ground: one }: { readonly ground?: string }) =>
  ["unlawful_to_hold", "confidential", "court_order", "lawful_demand"].includes(one ?? ""),
);
const removed: Check = jsonOf(
  ({ ground: one, by, at }: Record<string, SqlValue>) => ground(JSON.stringify(one)) && actor(by) && instant(at),
);

/** Whether a row holds each column given, of its form, and no other but those it may hold beside them. */
const holds = (row: Row, checks: Readonly<Record<string, Check>>, beside: Readonly<Record<string, Check>> = {}) =>
  Object.entries(checks).every(([column, check]) => check(row[column])) &&
  Object.entries(row).every(([column, value]) => column in checks || beside[column]?.(value) === true);

const isKey = (row: Row): boolean => holds(row, { mark: digest, key: text });

const isDigest = (row: Row): boolean => holds(row, { digest, key_mark: digest, stands: digest, stands_mark: digest });

const isSender = (row: Row): boolean =>
  holds(row, {
    source: idIn(SOURCE_ID),
    digest: none(digest),
    key_mark: none(digest),
    pseudonym: none(text),
    gave_openly: flag,
  }) &&
  (row.digest === null) === (row.key_mark === null) &&
  (row.digest === null) === (row.pseudonym === null);

/** What an answer is about, in the one spelling. */
const answerTo: Check = (value) =>
  jsonOf((to: ConsentTo | "everything") => spelled(to) === value && (to === "everything" || typeof to === "object"))(
    value,
  );

/** What says whose an item is and what it is about: a knock and an answer have a sender, another kind what it is about;
 *  an answer says to what it is one. */
const isWhose = ({ kind, source, about, answer_to }: Row): boolean =>
  kind === "knock" || kind === "answer"
    ? source !== null && about === null && (answer_to !== null) === (kind === "answer")
    : source === null && about !== null && answer_to === null;

const WHOSE = {
  item: idIn(INBOX_ID),
  kind: (value) => typeof value === "string" && /^[a-z0-9]+(?:_[a-z0-9]+)*$/.test(value),
  source: none(idIn(SOURCE_ID)),
  about: none(text),
  answer_to: none(answerTo),
} satisfies Readonly<Record<string, Check>>;

const isClearing = (row: Row): boolean => holds(row, { ...WHOSE, at: instant }) && isWhose(row);

const ITEM_CHECKS = {
  ...WHOSE,
  received: instant,
  state: word("new", "pulled", "recorded", "discarded"),
  secret: flag,
  fingerprint: none(digest),
  answer: none(word("consent", "withdraw")),
  answered_at: none(instant),
  links_only: flag,
  act: none(word("pulled", "recorded", "discarded", "returned")),
  act_by: none(actor),
  act_gatekeeper: none(word("same_again", "only_addresses")),
  act_at: none(instant),
  act_reason: none(text),
  document: none(text),
  arrived: none(instant),
  arrival: none(text),
  filed_by: none(actor),
  held_already: none(flag),
  project: none(text),
  expunged: none(removed),
} satisfies Readonly<Record<string, Check>>;

/** The state that the last thing done with an item leaves it in. */
const LEFT = { pulled: "pulled", recorded: "recorded", discarded: "discarded", returned: "new" } as const;

const isItem = (row: Row): boolean =>
  holds(row, ITEM_CHECKS) &&
  isWhose(row) &&
  (row.answer !== null) === (row.kind === "answer") &&
  (row.answered_at !== null) === (row.kind === "answer") &&
  row.state === (row.act === null ? "new" : LEFT[row.act as keyof typeof LEFT]) &&
  (row.act !== null) === (row.act_at !== null) &&
  (row.act !== null) === (row.act_by !== null || row.act_gatekeeper !== null) &&
  FILED.every((column) => (row[column] === null) === (row.document === null));

/** What an item says of the document its file became, together or not at all. */
const FILED = ["document", "arrived", "arrival", "filed_by", "held_already"] as const;

const isContent = (row: Row): boolean =>
  holds(
    row,
    {
      item: idIn(INBOX_ID),
      capture: none(digest),
      bytes: none(count),
      name: none(text),
      media_type: none(text),
      words: none(text),
      contact: none(text),
      stayed: flag,
    },
    { names: none(text) },
  ) && (row.capture === null) === (row.bytes === null);

const isRemoval = (row: Row): boolean =>
  text(row.item)
    ? holds(
        row,
        { removal: text, item: idIn(INBOX_ID), ground, by_member: actor, at: instant },
        { hold: none(word("none", "in_place", "unknown")), reason: none(text), capture: none(digest) },
      )
    : holds(
        row,
        { removal: text, ground, at: (day) => typeof day === "string" && !Number.isNaN(msOf(day)) },
        {
          capture: none(digest),
        },
      );

const isMark = (row: Row): boolean => holds(row, { mark: digest });

// ---- putting back ----

/** One putting back: what it is of and the instant the part was opened. */
type Putting = { readonly state: InboxState; readonly tx: Transaction; readonly opened: Instant };

/** Records an id as one that was issued elsewhere; one that the ledger knows already stays as it is. */
function issued<P extends string>(tx: Transaction, kind: IdKind<P>, id: unknown): void {
  const recorded = recordId(tx, kind, String(id) as Id<P>);
  if (!recorded.ok && recorded.code !== "id_spent") must(recorded, "an id from a part of a copy");
}

/** Puts back that two digests are of one secret. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
function putDigest({ tx }: Putting, { digest, key_mark, stands, stands_mark }: Row): boolean {
  ofOneSecret(tx, [
    { digest: String(stands), mark: String(stands_mark) },
    { digest: String(digest), mark: String(key_mark) },
  ]);
  return true;
}

const digestIn = ({ digest, key_mark }: Row): Digest | null =>
  digest === null ? null : { digest: String(digest), mark: String(key_mark) };

/** Puts a sender back: one held here stays, and is seen by every member where a part says so. Where the part has their
 *  secret's digest under another key, both are of one secret from now on, and so is whoever else is known by either. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
function putSender({ tx }: Putting, one: Row): boolean {
  const source = String(one.source);
  const [here] = runIn(tx, sql`SELECT * FROM ${SOURCE} WHERE source = ${source}`);
  const theirs = digestIn(one);
  if (here === undefined) {
    issued(tx, SOURCE_ID, source);
    const known = theirs === null ? null : standing(tx, theirs);
    // What is put back of this one is said as it comes; that the others are one with them is said here.
    for (const other of runIn(tx, sql`SELECT source FROM ${SOURCE} WHERE digest = ${known?.digest ?? null}`))
      sayOfSender(tx, String(other.source));
    runIn(
      tx,
      sql`INSERT INTO ${SOURCE} (source, digest, key_mark, pseudonym, gave_openly) VALUES (${source}, ${known?.digest ?? null}, ${known?.mark ?? null}, ${one.pseudonym ?? null}, ${one.gave_openly ?? 0})`,
    );
    return true;
  }
  if (here.pseudonym !== one.pseudonym) return false;
  const held = digestIn(here);
  if (held !== null && theirs !== null) ofOneSecret(tx, [held, theirs]);
  if (isSet(one.gave_openly)) gaveOpenly(tx, source);
  return true;
}

const itemHere = ({ tx }: Putting, item: string): Row | undefined =>
  runIn(tx, sql`SELECT * FROM ${ITEM} WHERE item = ${item}`)[0];

const isCleared = ({ tx }: Putting, item: string): boolean =>
  runIn(tx, sql`SELECT 1 AS cleared FROM ${CLEARED} WHERE item = ${item}`).length > 0;

/** Puts back that an item was cleared: one held here goes, unless something was done with it since or it was
 *  expunged, of which its tombstone stays. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function putCleared(putting: Putting, row: Row): boolean {
  const { state, tx } = putting;
  const one = row as Cleared;
  const here = itemHere(putting, one.item);
  const isKept = (row: Row): boolean => row.expunged !== null || row.document !== null || lastAct(row) > msOf(one.at);
  if (here !== undefined && isKept(here)) return true;
  keepCleared(tx, one);
  if (here !== undefined) clearItem(state, tx, here);
  return true;
}

/** When something was last done with an item, in milliseconds; before everything where nothing was. */
const lastAct = ({ act_at }: Row): number => (act_at === null ? Number.NEGATIVE_INFINITY : msOf(String(act_at)));

const isFinal = ({ state }: Row): boolean => state === "pulled" || state === "recorded";

/** Whether what a part says was last done with an item governs over what is held here: the latest does, but that one
 *  pulled or recorded stays so. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
const governs = (one: Row, here: Row): boolean =>
  isFinal(one) === isFinal(here) ? lastAct(one) > lastAct(here) : isFinal(one);

const DONE = ["state", "act", "act_by", "act_gatekeeper", "act_at", "act_reason"] as const;
/** What a part can say more of an item than is held here. */
const MORE = [...DONE, ...FILED, "answered_at", "project", "expunged"] as const;
type More = Readonly<Record<(typeof MORE)[number], SqlValue>>;

const picked = (row: Row, columns: readonly string[]): Row =>
  Object.fromEntries(columns.map((column) => [column, row[column] ?? null]));

/** The earlier of two removals of one item, or the one there is. */
const firstRemoval = (one: SqlValue, here: SqlValue): SqlValue => {
  if (one === null || here === null) return here ?? one;
  return msOf(json<Removed>(one).at) < msOf(json<Removed>(here).at) ? one : here;
};

/** What is held of an item and what a part says of it, as both say it together. A withdrawal sent again after it was
 *  recorded, by what either says, waits again. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
function together(tx: Transaction, one: Row, here: Row): More {
  const theirs = { ...picked(one, DONE), act_reason: cutAsHere(tx, one.act_reason as string | null) };
  const done: Row = governs(one, here) ? theirs : picked(here, DONE);
  const isOneAct = one.act_at !== null && one.act_at === here.act_at;
  const isAnswered = here.answered_at !== null && msOf(String(one.answered_at)) > msOf(String(here.answered_at));
  const answered = (isAnswered ? one : here).answered_at ?? null;
  const isAgain = done.state === "recorded" && answered !== null && msOf(String(answered)) > lastAct(done);
  return {
    ...done,
    ...(isOneAct ? { act_reason: reasonOf(here.act_reason as string | null, theirs.act_reason) } : {}),
    ...(isAgain ? { ...picked({}, DONE), state: "new" } : {}),
    ...picked(here.document === null ? one : here, FILED),
    answered_at: answered,
    project: here.project ?? one.project ?? null,
    expunged: firstRemoval(one.expunged ?? null, here.expunged ?? null),
  } as More;
}

/** That an item was expunged here, or its document was, on what ground, by whom and when; `null` where neither was. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function goneHere({ state, tx }: Putting, item: string, { document, arrival }: More): Removed | null {
  const [removal] = runIn(tx, sql`SELECT * FROM ${REMOVED} WHERE item = ${item} LIMIT 1`);
  if (removal !== undefined) return removedOf(removal);
  if (document === null || arrivalNamed(state.given.capturing, String(arrival) as Id<string>)?.arrived !== null)
    return null;
  for (let after: CaptureFeedPosition | null = null; ; ) {
    const { gone, next } = documentsGone(state.given.withholding, after, 200);
    const found = gone.find((one) => one.document === document);
    if (found !== undefined) return { ground: found.ground, by: found.by, at: found.at };
    if (gone.length === 0) return null;
    after = next;
  }
}

/** What an item is, which no part says otherwise of one that is held here. */
const FIXED = ["kind", "received", "source", "about", "answer", "answer_to", "secret", "fingerprint"] as const;

/** Whether an item is known, by its mark alone, to have been expunged. */
const isMarked = ({ tx }: Putting, item: string): boolean =>
  runIn(tx, sql`SELECT 1 AS marked FROM ${GONE} WHERE mark = ${sha256(item)}`).length > 0;

/** Keeps that an item was expunged of which its member is told no more, and takes out one that an earlier copy's part
 *  brought whole: it comes back, empty, with a part that says how it was expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function putMark(putting: Putting, { mark }: Row): boolean {
  const { state, tx } = putting;
  if (runIn(tx, sql`SELECT 1 FROM ${GONE} WHERE mark = ${mark ?? null}`).length > 0) return true;
  runIn(tx, sql`INSERT INTO ${GONE} (mark, own) VALUES (${mark ?? null}, 0)`);
  for (const { item } of runIn(tx, sql`SELECT item FROM ${ITEM} WHERE expunged IS NULL AND opened IS NOT NULL`)) {
    if (sha256(String(item)) !== mark) continue;
    sayChanged(tx, String(item));
    stopWaiting(state, tx, runIn(tx, sql`SELECT * FROM ${CONTENT} WHERE item = ${item ?? null}`)[0] ?? null);
    runIn(tx, sql`DELETE FROM ${CONTENT} WHERE item = ${item ?? null}`);
    runIn(tx, sql`DELETE FROM ${ITEM} WHERE item = ${item ?? null}`);
  }
  return true;
}

/** Puts an item back, or puts what a part says of it to what is held here. One that was cleared here stays so, unless
 *  the part says that it was expunged. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function putItem(putting: Putting, one: Row): boolean {
  const { state, tx, opened } = putting;
  const item = String(one.item);
  if (one.expunged === null && itemHere(putting, item) === undefined && isMarked(putting, item)) return true;
  if (one.expunged !== null) runIn(tx, sql`DELETE FROM ${CLEARED} WHERE item = ${item}`);
  if (isCleared(putting, item)) {
    // Every member could see a knock that was cleared, whose sender may be back by this part alone.
    if (one.kind === "knock" && gaveOpenly(tx, String(one.source))) sayGone(tx, item, String(one.source));
    return true;
  }
  if (one.source !== null && runIn(tx, sql`SELECT 1 FROM ${SOURCE} WHERE source = ${String(one.source)}`).length === 0)
    return false;
  if (one.arrival !== null) {
    const others = sql`SELECT 1 FROM ${ITEM} WHERE arrival = ${String(one.arrival)} AND item <> ${item}`;
    if (runIn(tx, others).length > 0) return false;
  }
  const before = itemHere(putting, item);
  if (before !== undefined && FIXED.some((column) => before[column] !== one[column])) return false;
  if (before === undefined) {
    issued(tx, INBOX_ID, item);
    runIn(
      tx,
      sql`INSERT INTO ${ITEM} (item, kind, received, received_ms, state, source, secret, fingerprint, about, answer, answer_to, answered_at, links_only, opened) VALUES (${item}, ${one.kind ?? null}, ${one.received ?? null}, ${msOf(String(one.received))}, 'new', ${one.source ?? null}, ${one.secret ?? null}, ${one.fingerprint ?? null}, ${one.about ?? null}, ${one.answer ?? null}, ${one.answer_to ?? null}, ${one.answered_at ?? null}, ${one.links_only ?? null}, ${opened})`,
    );
  }
  const here = itemHere(putting, item) as Row;
  const now = together(tx, one, here);
  if (before === undefined || MORE.some((column) => here[column] !== now[column])) {
    const clears =
      now.state === "discarded" && now.document === null && now.expunged === null
        ? msOf(String(now.act_at)) + DISCARDS_KEPT_DAYS * DAY
        : null;
    runIn(
      tx,
      sql`UPDATE ${ITEM} SET state = ${now.state}, act = ${now.act}, act_by = ${now.act_by}, act_gatekeeper = ${now.act_gatekeeper}, act_at = ${now.act_at}, act_reason = ${now.act_reason}, document = ${now.document}, arrived = ${now.arrived}, arrival = ${now.arrival}, filed_by = ${now.filed_by}, held_already = ${now.held_already}, answered_at = ${now.answered_at}, project = ${now.project}, expunged = ${now.expunged}, links_only = ${now.expunged === null ? (here.links_only ?? 0) : 0}, clears_ms = ${clears} WHERE item = ${item}`,
    );
    sayChanged(tx, item);
  }
  const gone = now.expunged === null ? goneHere(putting, item, now) : json<Removed>(now.expunged);
  if (gone !== null) empty(state, tx, item, gone);
  return true;
}

/** Takes out what is held of an item that was expunged. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function empty(state: InboxState, tx: Transaction, item: string, gone: Removed): void {
  const [content] = runIn(tx, sql`SELECT * FROM ${CONTENT} WHERE item = ${item}`);
  stopWaiting(state, tx, content ?? null);
  runIn(tx, sql`DELETE FROM ${CONTENT} WHERE item = ${item}`);
  const [marked] = runIn(tx, sql`SELECT 1 FROM ${ITEM} WHERE item = ${item} AND expunged IS NOT NULL`);
  if (marked === undefined) markRemoved(tx, item, gone);
  if (marked === undefined || content !== undefined) sayChanged(tx, item);
}

/** Puts back what an item's sender gave, unless it was expunged; no file that waited comes with it. */
// canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
function putContent(putting: Putting, one: Row): boolean {
  const { tx } = putting;
  const item = String(one.item);
  const here = itemHere(putting, item);
  if (here === undefined) return isCleared(putting, item) || isMarked(putting, item);
  if (here.expunged !== null) return true;
  runIn(
    tx,
    sql`INSERT INTO ${CONTENT} (item, capture, bytes, name, media_type, words, contact, waits, stayed, names) VALUES (${item}, ${one.capture ?? null}, ${one.bytes ?? null}, ${one.name ?? null}, ${one.media_type ?? null}, ${one.words ?? null}, ${one.contact ?? null}, 0, ${one.stayed ?? 0}, ${one.names ?? null}) ON CONFLICT (item) DO NOTHING`,
  );
  return true;
}

/** Puts back what was removed of an item, as far as the part's member could be told it, and empties the item where it is
 *  held. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
function putRemoval(putting: Putting, one: Row): boolean {
  const { state, tx } = putting;
  const removal = String(one.removal);
  const [here] = runIn(tx, sql`SELECT * FROM ${REMOVED} WHERE removal = ${removal}`);
  const full = one.item === undefined && here !== undefined ? here : one;
  const theirs = cutAsHere(tx, (one.reason as string | undefined) ?? null);
  const reason = reasonOf((here?.reason as string | null | undefined) ?? null, theirs);
  const hold = here?.hold ?? one.hold ?? null;
  // One whose hold is learned only now takes a new place, so that whoever has read on is told of it
  // (`expungedUnderHold`).
  if (here !== undefined && here.hold !== hold) runIn(tx, sql`DELETE FROM ${REMOVED} WHERE removal = ${removal}`);
  // The digest is kept only while something holds the bytes, by which its holders are told.
  const isHeld = one.capture != null && holdersOf(state.given.capturing, one.capture as Sha256Hex).length > 0;
  const capture = here?.capture ?? (isHeld ? one.capture : null) ?? null;
  runIn(
    tx,
    sql`INSERT INTO ${REMOVED} (removal, was, item, ground, by_member, at, hold, reason, capture) VALUES (${removal}, 'item', ${full.item ?? null}, ${full.ground ?? null}, ${full.by_member ?? null}, ${full.at ?? null}, ${hold}, ${reason}, ${capture}) ON CONFLICT (removal) DO UPDATE SET item = excluded.item, ground = excluded.ground, by_member = excluded.by_member, at = excluded.at, reason = excluded.reason, capture = excluded.capture`,
  );
  if (one.item !== undefined && itemHere(putting, String(one.item)) !== undefined)
    empty(state, tx, String(one.item), removedOf(one));
  return true;
}

/** Writes what a part holds beside what is held here, and answers how many of its rows couldn't be read. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export function putBack(state: InboxState, rows: readonly LockedRow[], opened: Instant): number {
  return state.write(null, (tx) => {
    const putting: Putting = { state, tx, opened };
    // Each kind of row rests on those before it.
    const each: readonly (readonly [TableDeclaration, (row: Row) => boolean, (on: Putting, row: Row) => boolean])[] = [
      [EARLIER_KEY, isKey, ({ state, tx }, row) => putKey(state, tx, row)],
      [OTHER_DIGEST, isDigest, putDigest],
      [SOURCE, isSender, putSender],
      [CLEARED, isClearing, putCleared],
      [GONE, isMark, putMark],
      [ITEM, isItem, putItem],
      [CONTENT, isContent, putContent],
      [REMOVED, isRemoval, putRemoval],
    ];
    const read = each.flatMap(([table, isOne, put]) =>
      rows.filter((one) => one.table === table.name && isOne(one.row)).filter((one) => put(putting, one.row)),
    );
    return rows.length - read.length;
  });
}
