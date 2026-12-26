// What the rows of two versions show, where rows are read of what is followed: which rows each version holds, how the
// change between them is judged, and the page of differences that a member asks for.
import type { LegistarReading, RegisterReading } from "@civicsmith/found-readers-civic";
import {
  compareRows,
  openRows,
  type RowChanged,
  type RowShelf,
  type RowsCompared,
  type RowsGiven,
  type SourceRow,
} from "@civicsmith/found-row-changes";
import { keptFrom } from "@civicsmith/intake-text";
import type { Id, JsonValue, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusedWhy } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { documentWaits } from "@civicsmith/slice-operations";
import { addressKey, OPERATIONS_PAGE_MAX } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { judgeRecords, recordsOf } from "./bodies.ts";
import { over, rowsText, type Unread, unread, whileReadable } from "./files.ts";
import { listingOf } from "./listings.ts";
import { aboutProceeding, listOfRegister, numberOf, registerOf, rowOfRegister } from "./registers.ts";
import { followedSeen, pauseNow, placeAfter, positionAt, runIn, type State } from "./state.ts";
import { ADDRESS, LOOK, SHELF } from "./tables.ts";
import { accept, atOf, limitOf, refuse } from "./values.ts";

// ---- the rows of one version ----

/** The rows of a version, with what else tells two of them apart. */
type Version = {
  readonly ok: true;
  readonly rows: RowsGiven;
  /** A register's, with what it says of its proceeding and which list it is. */
  readonly register?: RegisterReading;
  /** A page of a body's records. */
  readonly records?: LegistarReading;
  /** Whether more may be listed than the file holds. */
  readonly isPart?: boolean;
  /** What each address is written as, where the rows are known by the form addresses are compared in. */
  readonly named?: ReadonlyMap<string, string>;
};

const given = (rows: readonly SourceRow[]): RowsGiven => ({
  async *rows() {
    yield* rows;
  },
});

/** Reads the rows of a version, by the kind of what is followed: the one place that says which are read. */
// canon:v4vvtc — What is followed, and how each is read
async function versionOf(
  state: State,
  ctx: CallContext,
  { followed, reads }: C.Followed,
  address: string,
  document: string,
): Promise<Version | Unread> {
  switch (reads.of) {
    case "dataset": {
      const opened = await openRows(rowsText(state, ctx, document), reads.key);
      return opened.ok ? { ok: true, rows: opened } : unread("no_rows");
    }
    case "register":
    case "register_query": {
      const read = await registerOf(state, ctx, document, address);
      if (!read.ok) return read;
      const { reading } = read;
      return { ok: true, rows: given(reading.rows.map(rowOfRegister(reading))), register: reading };
    }
    case "policy_portal": {
      const read = await listingOf(state, ctx, reads, followed, document);
      if (!read.ok) return read;
      const { entries, endless } = read;
      const rows = entries.map(({ form, words }) => ({ key: form, fields: [{ field: "words", value: words }] }));
      const named = new Map(entries.map(({ form, address: written }) => [form, written]));
      return { ok: true, rows: given(rows), isPart: endless, named };
    }
    case "body": {
      const read = await recordsOf(state, ctx, address, document);
      if (!read.ok) return read;
      const rows = read.reading.rows.map(({ key, facts }) => ({
        key,
        fields: Object.entries(facts).map(([field, value]) => ({ field, value: value as JsonValue })),
      }));
      return { ok: true, rows: given(rows), records: read.reading };
    }
    case "policy":
      return unread("no_rows");
  }
}

// ---- two versions ----

/** Which list each of two versions is of, where a register's page or a listing holds a part alone or they are different
 *  ones. */
function areOneList(before: Version, after: Version): boolean {
  if (before.isPart === true || after.isPart === true) return false;
  if (before.register === undefined || after.register === undefined) return true;
  const [was, now] = [listOfRegister(before.register), listOfRegister(after.register)];
  const [one, other] = [numberOf(before.register), numberOf(after.register)];
  return was !== null && was === now && (one === null || other === null || one === other);
}

/** What a register says otherwise of its proceeding, as the one row that has no key; `null` where nothing. */
function proceedingChanged(before: Version | Unread, after: Version | Unread): RowChanged | null {
  if (!before.ok || !after.ok || before.register === undefined || after.register === undefined) return null;
  const [was, now] = [aboutProceeding(before.register), aboutProceeding(after.register)];
  const fields = [...new Set([...was.keys(), ...now.keys()])].flatMap((field) => {
    const [a, b] = [was.get(field) || null, now.get(field) || null];
    return JSON.stringify(a) === JSON.stringify(b) ? [] : [{ field, was: a, now: b }];
  });
  return fields.length === 0 ? null : { key: null, became: "changed", why: null, fields };
}

/** How long numbers put away stay where a call was stopped before it cleared them. */
const SHELVED_FOR = 24 * 3_600_000;
/** What one value in storage holds, with room to spare. */
const PIECE = 1_000_000;
/** Lends a comparison a shelf for as long as it lasts. */
async function withShelf<T>(state: State, work: (shelf: RowShelf) => Promise<T>): Promise<T> {
  const mark = state.drawn(12);
  const write = (statement: ReturnType<typeof sql>): void =>
    void state.transact(null, (tx) => accept(runIn(tx, statement)));
  let isUsed = false;
  try {
    return await work({
      async put(part, numbers) {
        isUsed = true;
        write(sql`DELETE FROM ${SHELF} WHERE at < ${atOf(state.given.clock.now() - SHELVED_FOR)}`);
        for (let piece = 0; piece === 0 || piece * PIECE < numbers.length; piece += 1) {
          const some = numbers.slice(piece * PIECE, (piece + 1) * PIECE);
          write(
            sql`INSERT INTO ${SHELF} (comparison, part, piece, numbers, at) VALUES (${mark}, ${part}, ${piece}, ${some}, ${state.now()})`,
          );
        }
      },
      async take(part) {
        const pieces = state
          .rows(sql`SELECT numbers FROM ${SHELF} WHERE comparison = ${mark} AND part = ${part} ORDER BY piece`)
          .map(({ numbers }) => new Uint8Array(numbers as Uint8Array));
        const whole = new Uint8Array(pieces.reduce((size, { length }) => size + length, 0));
        let at = 0;
        for (const piece of pieces) {
          whole.set(piece, at);
          at += piece.length;
        }
        return whole;
      },
    });
  } finally {
    if (isUsed) write(sql`DELETE FROM ${SHELF} WHERE comparison = ${mark}`);
  }
}

type PageAsked = { readonly after: string | null; readonly limit: number } | null;
/** Sets the rows of two versions against each other, or says why that can't be done. */
async function differ(
  state: State,
  before: Version | Unread,
  after: Version | Unread,
  page: PageAsked,
): Promise<(RowsCompared & { readonly about: RowChanged | null }) | Unread | "position_malformed"> {
  const missing = [before, after].filter((one): one is Unread => !one.ok);
  // That one is over a bound, or lacks its words, is told before that the other holds no rows.
  const why = missing.find((one) => one.why !== "no_rows") ?? missing[0];
  if (why !== undefined || !before.ok || !after.ok) return why ?? unread("no_rows");
  if (!areOneList(before, after)) return unread("not_the_same_list");
  const compared = await withShelf(state, (shelf) => compareRows(before.rows, after.rows, shelf, page));
  if (!compared.ok) return compared.code === "over_limit" ? over(compared.size, compared.bound) : "position_malformed";
  const written = (key: string | null): string | null =>
    key === null ? null : (after.named?.get(key) ?? before.named?.get(key) ?? key);
  const about = proceedingChanged(before, after);
  const { counts } = compared;
  return {
    ...compared,
    counts: about === null ? counts : { ...counts, changed: counts.changed + 1 },
    rows: compared.rows.map((row) => ({ ...row, key: written(row.key) })),
    about,
  };
}

// ---- judging a version ----

/** What setting the rows of two versions against each other comes to: how the change is judged, `null` where no row
 *  differs, and what they differ in, or why they could not be compared. */
export type RowsJudged = {
  readonly judged: C.FollowJudged | null;
  readonly rows: NonNullable<C.FollowReading["rows"]>;
};

/** Compares two versions served at one address by their rows, both files being released. Where neither holds rows that
 *  are read here it answers why not, and the two are then judged by their text: a page followed as a register alone,
 *  since a dataset, a listing and a body's records are nothing but their rows. It answers `later` where a file can't be
 *  read at this moment. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:vv9nz7 — When uncertain, monitoring is noisy
export const judgeRows = (
  state: State,
  ctx: CallContext,
  one: C.Followed,
  versions: { readonly address: string; readonly before: string; readonly document: string },
): Promise<RowsJudged | { readonly byText: "no_rows" | "words_lacking" } | "later"> =>
  whileReadable(async () => {
    const { address } = versions;
    const isPage = one.reads.of === "register" || one.reads.of === "register_query";
    const before = await versionOf(state, ctx, one, address, versions.before);
    const after = await versionOf(state, ctx, one, address, versions.document);
    if (isPage && !before.ok && !after.ok) {
      const whys = [before.why, after.why];
      if (whys.every((why) => why === "no_rows" || why === "words_lacking"))
        return { byText: whys.includes("words_lacking") ? "words_lacking" : "no_rows" } as const;
    }
    const found = await differ(state, before, after, null);
    if (found === "position_malformed" || !("counts" in found))
      return { judged: "undetermined", rows: { why: found === "position_malformed" ? "no_rows" : found.why } };
    const { counts, about } = found;
    if (before.ok && before.records !== undefined && after.ok) {
      const changed: RowChanged[] = [];
      const isAny = Object.values(counts).some((count) => count > 0);
      for (let at: string | null = null; isAny; ) {
        const page = await differ(state, before, after, { after: at, limit: 1000 });
        if (page === "position_malformed" || !("counts" in page)) break;
        changed.push(...page.rows);
        at = page.next;
        if (at === null) break;
      }
      return { judged: judgeRecords(address, before.records, changed), rows: counts };
    }
    return { judged: judgedBy(counts, about), rows: counts };
  });
/** Rows only added are the source's normal business; one gone or read otherwise is a change; and where rows could not be
 *  matched, whether there is one can't be told. */
function judgedBy(counts: C.RowCounts, about: RowChanged | null): C.FollowJudged | null {
  if (counts.removed > 0 || counts.changed > 0 || about !== null) return "changed";
  if (counts.undetermined > 0) return "undetermined";
  return counts.added > 0 ? "routine" : null;
}

// ---- what a member asks ----

/** The refusal of what can't be compared, with what it tells beyond its code. */
const refused = ({ why, facts }: Unread): Refused<C.RowsUnread, Pick<RefusedWhy, "facts">> =>
  refuse(why, facts === undefined ? {} : { facts });

type CompareAsked = {
  readonly follow: string;
  readonly before: string;
  readonly after: string;
  readonly position: string | null;
  readonly limit: number;
};

/** The address at which both of two documents were served to something followed, or `null`. */
function servedAtOne(state: State, followed: string, before: string, after: string): string | null {
  const at = (document: string) =>
    state
      .rows(
        sql`SELECT DISTINCT a.address FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.followed = ${followed} AND l.document = ${document}`,
      )
      .map((row) => String(row.address));
  const keys = new Set(at(before).map(addressKey));
  return at(after).find((address) => keys.has(addressKey(address))) ?? null;
}

// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export async function compareRun(state: State, ctx: CallContext, asked: CompareAsked) {
  const { follow, before, after } = asked;
  const one = followedSeen(state, ctx, follow);
  if (one === null) return refuse("follow_unknown");
  if (one.reads.of === "body" || one.reads.of === "policy") return refuse("not_of_that_kind");
  const address = servedAtOne(state, follow, before, after);
  const isSeen = [before, after].every((each) => heldAndVisible(state.given.record, ctx, each as Id<string>).ok);
  if (address === null || !isSeen) return refuse("versions_unknown");
  const list = `compare\n${follow}\n${before}\n${after}`;
  const from = placeAfter(state, list, asked.position);
  if (!from.ok) return from;
  if ([before, after].some((each) => documentWaits(state.given.operating, ctx, each as Id<string>) !== null))
    return refuse("not_readable");
  const limit = limitOf(asked.limit, OPERATIONS_PAGE_MAX);
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  const isKept = [before, after].some((each) => keptFrom(state.given.text, ctx)(each) !== null);
  const found = await whileReadable(async () => {
    const versions = [
      await versionOf(state, ctx, one, address, before),
      await versionOf(state, ctx, one, address, after),
    ] as const;
    if (isKept) {
      const page = await differ(state, ...versions, null);
      return page === "position_malformed" || !("counts" in page)
        ? page
        : { items: [], next: null, counts: page.counts };
    }
    // What a register says of its proceeding comes first, before any of its rows.
    const about = from.value === null ? proceedingChanged(...versions) : null;
    const most = about === null ? limit : limit - 1;
    const place = from.value === null ? null : decodeURIComponent(from.value.slice(1)) || null;
    const page = await differ(state, ...versions, most === 0 ? null : { after: place, limit: most });
    if (page === "position_malformed" || !("counts" in page)) return page;
    const items = about === null ? page.rows : [about, ...page.rows];
    const { added, removed, changed, undetermined } = page.counts;
    // The proceeding alone filled the page: its rows are read on from their start.
    const isMore = most === 0 && added + removed + changed + undetermined > 1;
    return { items, next: isMore ? "" : page.next, counts: page.counts };
  });
  if (found === "later") return refuse("not_readable");
  if (found === "position_malformed") return refuse("position_malformed");
  if (!("counts" in found)) return refused(found);
  const next = found.next === null ? null : positionAt(state, list, `r${encodeURIComponent(found.next)}`);
  const told = { items: found.items, next, counts: found.counts, paused: pauseNow(state) };
  return accept(isKept ? { ...told, membersOnly: true as const } : told);
}
