// What members are told: that a case they asked for is in, or was not brought in; what came on a docket they watch, or
// that it can't be read; what is raised on what they accepted; and what waits because its member has left.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import {
  type Addressed,
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { EntryBody } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { standingAccepted, unstatedOf, unstatedSince } from "./acceptances.ts";
import { bringingShown, type Held, heldRead } from "./bringings.ts";
import * as D from "./declare.ts";
import { entryRead, lastRead } from "./docket.ts";
import { type Edition, editionOf, editionRead, editionsOf, importedOf } from "./editions.ts";
import { marksOf } from "./findings.ts";
import { questionsOn } from "./flags.ts";
import { DAY_MS, DOCKET_UNREAD_MS, ENDED_SHOWN_MS, IMPORT_LIMITS } from "./limits.ts";
import { raisedSince } from "./moves.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { orderAfter, positionAt } from "./positions.ts";
import { type ImportState, isSession } from "./state.ts";
import { ACCEPTED, BRINGING, DOCKET, EDITION, ENTRY, WATCH } from "./tables.ts";
import { textOrNull } from "./values.ts";
import { behindOf, watchersOf, watchOf, watchShown } from "./watching.ts";

const op = (one: unknown): AnyOp => one as AnyOp;
const base = (n: number, name: string) =>
  ({ owner: PACKAGE_NAME, name, id: `import-${n}`, aboutBody: false, machineWork: false }) as const;

export const BRINGING_ENDED: ItemKind<C.BringingEndedCode> = must(
  declareItemKind<C.BringingEndedCode>({
    ...base(1, "bringing_ended"),
    says: [
      "all_recreated",
      "some_in_part",
      "some_did_not",
      "files_added",
      "waits_for_member",
      "nothing_brought",
      "in_our_name",
    ],
    class: "noticed",
    setAside: false,
  }),
  "the kind of item for a bringing in that ended",
);
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export const BRINGING_PAUSED: ItemKind<C.BringingPausedCode> = must(
  declareItemKind<C.BringingPausedCode>({
    ...base(2, "bringing_paused"),
    says: ["bringing_paused"],
    class: "to_do",
    resolves: [D.takeUpBringing, D.stopBringing].map(op),
  }),
  "the kind of item for a bringing in whose member left",
);
/** Every kind of entry there is: one `slice/publication` adds does not compile until it is told of here. */
const ENTRY_KINDS = Object.keys({
  response: true,
  statement: true,
  reaction: true,
  receipt: true,
  new_edition: true,
  disclosure: true,
  outcome: true,
  withdrawal: true,
  deletion: true,
  copy_deletion: true,
  standing_granted: true,
  standing_withdrawn: true,
  take_back: true,
  court_order: true,
} satisfies Record<EntryBody["kind"], true>) as readonly EntryBody["kind"][];
export const DOCKET_ENTRY: ItemKind<C.DocketEntryCode> = must(
  declareItemKind<C.DocketEntryCode>({
    ...base(3, "docket_entry"),
    says: [
      ...ENTRY_KINDS.map((kind) => `entry_${kind}` as const),
      "entry_refused",
      "entry_withheld",
      "entries_there_already",
    ],
    class: "noticed",
    setAside: false,
  }),
  "the kind of item for an entry of a docket",
);
export const ACCEPTANCE_RAISED: ItemKind<C.AcceptanceRaisedCode> = must(
  declareItemKind<C.AcceptanceRaisedCode>({
    ...base(4, "acceptance_raised"),
    says: [
      "newer_edition",
      "withdrawn_by_publisher",
      "deleted_by_publisher",
      "key_not_listed",
      "no_longer_recreates",
      "gap_not_stated",
    ],
    class: "to_do",
    resolves: [D.keepAcceptance, D.withdrawAcceptance].map(op),
  }),
  "the kind of item for what is raised on an acceptance",
);
export const DOCKET_WATCH_PAUSED: ItemKind<C.WatchPausedCode> = must(
  declareItemKind<C.WatchPausedCode>({
    ...base(5, "docket_watch_paused"),
    says: ["watch_paused"],
    class: "to_do",
    resolves: [op(D.watchDocket)],
  }),
  "the kind of item for a watch whose members left",
);
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
export const DOCKET_UNREAD: ItemKind<C.DocketUnreadCode> = must(
  declareItemKind<C.DocketUnreadCode>({
    ...base(6, "docket_unread"),
    says: ["docket_unread", "address_gone", "page_not_read", "docket_shorter", "browser_unread"],
    class: "status",
  }),
  "the kind of item for a docket that isn't read",
);
export const IMPORT_ITEMS: typeof C.IMPORT_ITEMS = Object.freeze([
  BRINGING_ENDED,
  BRINGING_PAUSED,
  DOCKET_ENTRY,
  ACCEPTANCE_RAISED,
  DOCKET_WATCH_PAUSED,
  DOCKET_UNREAD,
] as const);

// ---- making one ----

type Raising<K extends string> = {
  readonly kind: ItemKind<K>;
  readonly key: string;
  readonly on: { readonly kind: string; readonly id: string; readonly title: string | null };
  readonly code: K;
  readonly values: Readonly<Record<string, string | number | boolean | null>>;
  readonly rests?: readonly { readonly kind: string; readonly id: string }[];
  readonly options?: readonly unknown[];
  readonly at: Instant;
  readonly addressed: Addressed;
};
function made<K extends string>(given: Raising<K>): Item {
  const { kind, key, on, code, values, rests = [], options = [], at, addressed } = given;
  const { title: _title, ...subject } = on;
  const words = { code, values };
  const item: Item<K> = {
    kind,
    key,
    subject: on,
    instances: [],
    case: null,
    summary: words,
    detail: words,
    basis: { rests: [subject, ...rests], derivation: null },
    door: null,
    options: options.map((one): ItemAct<AnyOp> => ({ op: op(one), on: subject })),
    raised: { at },
    deadline: null,
    addressed,
  };
  return item as unknown as Item;
}
const to = (member: Actor): Addressed => [{ to: "member", member }];
const caseOf = (state: ImportState, imported: string) => {
  const held = importedOf(state, imported);
  const newest = editionsOf(state, imported)[0];
  return {
    on: { kind: "imported_case", id: imported, title: newest?.title ?? null },
    values: { team: held?.team ?? null, title: newest?.title ?? null },
  };
};

// ---- bringings in ----

const dated = (ms: number): Instant => instantAt(ms, "millisecond");
function bringingItem(state: ImportState, ctx: CallContext, row: Row): Item | null {
  const held = heldRead(row);
  const isGone = !state.given.activeMember(held.member);
  if (held.state === "coming" && isGone)
    return made({
      kind: BRINGING_PAUSED,
      key: held.id,
      on: { kind: "bringing", id: held.id, title: null },
      code: "bringing_paused",
      values: { team: textOrNull(row.team), from: held.address },
      at: dated(held.touched),
      addressed: "nobody_yet",
    });
  if (held.member !== ctx.caller) return null;
  const said = endedAs(state, held);
  if (said === null) return null;
  const shown = bringingShown(state, held, IMPORT_LIMITS.waitDays * DAY_MS);
  const { code, edition } = said;
  return made({
    kind: BRINGING_ENDED,
    key: `${held.id}:${code}`,
    on:
      edition === null
        ? { kind: "bringing", id: held.id, title: null }
        : { kind: "imported_edition", id: edition.id, title: edition.title },
    code,
    values: {
      team: shown.case?.team ?? null,
      edition: shown.case?.edition ?? null,
      from: held.address,
      why: shown.state === "failed" ? shown.why : null,
      ...(edition === null ? {} : countsOf(state, edition)),
    },
    options: edition === null ? [D.takeUpBringing] : [D.importedEdition],
    at: dated(held.touched),
    addressed: to(held.member),
  });
}
const countsOf = (state: ImportState, edition: Edition) => {
  const { findings, recreated, recreated_in_part, did_not_recreate } = marksOf(state, edition.id);
  return { findings, recreated, inPart: recreated_in_part, didNot: did_not_recreate };
};
/** What there is to tell of a bringing in to the member it is done for, `null` while it goes on. */
function endedAs(
  state: ImportState,
  held: Held,
): { readonly code: C.BringingEndedCode; readonly edition: Edition | null } | null {
  if (held.state === "coming")
    return held.waits?.why === "browser_unread" ? { code: "waits_for_member", edition: null } : null;
  if (held.state === "failed")
    return { code: held.row.why === "not_published_by_us" ? "in_our_name" : "nothing_brought", edition: null };
  if (held.state !== "done") return null;
  const edition = editionOf(state, String(held.row.edition ?? ""));
  if (edition === null) return null;
  if (held.row.held === "added") return { code: "files_added", edition };
  const { recreated_in_part, did_not_recreate, findings, recreated } = marksOf(state, edition.id);
  if (recreated === null) return null;
  if (did_not_recreate !== null && did_not_recreate > 0) return { code: "some_did_not", edition };
  return { code: recreated_in_part !== 0 || recreated !== findings ? "some_in_part" : "all_recreated", edition };
}

// ---- dockets ----

/** An entry that came since the caller set their watch; those the first reading found are told in one item, by the last
 *  of them. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
function entryItem(state: ImportState, ctx: CallContext, row: Row): Item | null {
  const imported = String(row.imported);
  const mine = watchersOf(state, imported).find(({ member }) => member === ctx.caller);
  if (mine === undefined) return null;
  const isBefore = Date.parse(String(row.seen_at)) < Date.parse(mine.at);
  const isAtFirst = Number(row.at_first) === 1;
  if (isBefore) return null;
  const { on, values } = caseOf(state, imported);
  const told = { kind: DOCKET_ENTRY, on, at: String(row.seen_at) as Instant, addressed: to(ctx.caller) };
  const options = [D.docketSeen];
  if (isAtFirst) {
    const [last] = state.rows(
      sql`SELECT max(n) AS last, count(*) AS entries FROM ${ENTRY} WHERE imported = ${imported} AND at_first = 1`,
    );
    if (Number(last?.last) !== Number(row.n)) return null;
    const entries = Number(last?.entries);
    return made({
      ...told,
      key: `${imported}:first`,
      code: "entries_there_already",
      values: { ...values, entries },
      options,
    });
  }
  const entry = entryRead(state, row);
  const code: C.DocketEntryCode =
    entry.is === "refused" ? "entry_refused" : entry.is === "withheld" ? "entry_withheld" : `entry_${entry.kind}`;
  return made({
    ...told,
    key: `${imported}:${entry.entry}:${entry.sha256.slice(0, 16)}`,
    code,
    values: {
      ...values,
      entry: entry.entry,
      date: entry.date,
      kind: entry.kind,
      signedBy: entry.key,
      why: entry.is === "refused" ? entry.why : null,
    },
    options,
  });
}

const GONE_THERE: readonly string[] = ["not_published_there", "source_refused", "not_a_public_page"];
const NOT_READ: readonly string[] = [
  "public_format_unknown",
  "public_page_too_large",
  "public_page_malformed",
  "public_page_other",
];
/** What there is to tell of a watch: that nobody is behind it any longer, or that its docket goes unread. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
function watchItem(state: ImportState, ctx: CallContext, row: Row): Item | null {
  const imported = String(row.imported);
  const watchers = watchersOf(state, imported);
  const behind = behindOf(state, watchers);
  const watch = watchOf(state, imported);
  if (behind === null || watch === null) return null;
  const { on, values } = caseOf(state, imported);
  if (!behind.active)
    return made({
      kind: DOCKET_WATCH_PAUSED,
      key: imported,
      on,
      code: "watch_paused",
      values,
      at: behind.since,
      addressed: "nobody_yet",
    });
  const last = lastRead(state, imported);
  const since = textOrNull<Instant>(
    state.row(sql`SELECT unread_since FROM ${DOCKET} WHERE imported = ${imported}`)?.unread_since,
  );
  const isMine = watchers.some(({ member }) => member === ctx.caller);
  if (!isMine || last?.outcome !== "unread" || since === null) return null;
  if (watchShown(state, imported)?.paused !== null || state.now() - Date.parse(since) <= DOCKET_UNREAD_MS) return null;
  const { why } = last;
  const code: C.DocketUnreadCode =
    why === "entries_gone"
      ? "docket_shorter"
      : why === "browser_unread"
        ? why
        : NOT_READ.includes(why)
          ? "page_not_read"
          : GONE_THERE.includes(why)
            ? "address_gone"
            : "docket_unread";
  return made({
    kind: DOCKET_UNREAD,
    key: imported,
    on,
    code,
    values: { ...values, publisher: watch.address, why },
    options: [D.readDocketNow, D.watchDocket],
    at: since,
    addressed: to(ctx.caller),
  });
}

// ---- acceptances ----

/** What is raised on the acceptances of an edition, by what weighs most of it. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
async function raisedItem(state: ImportState, ctx: CallContext, row: Row): Promise<Item | null> {
  const edition = editionRead(row);
  const rows = standingAccepted(state, edition.id);
  const suspended = rows.filter((one) => one.suspended !== null);
  const moves = new Map(
    rows.flatMap((one) => raisedSince(state, edition, Number(one.settled))).map(({ n, move }) => [n, move]),
  );
  const unstated = rows.filter((one) => one.suspended === null && unstatedOf(state, one).length > 0);
  if (suspended.length === 0 && moves.size === 0 && unstated.length === 0) return null;
  const all = [...moves.values()];
  const last = (happened: C.PublisherMove["happened"]) => all.findLast((move) => move.happened === happened);
  const move = last("deleted") ?? last("withdrawn") ?? last("new_edition");
  const code: C.AcceptanceRaisedCode =
    suspended.length > 0
      ? "no_longer_recreates"
      : move === undefined
        ? "gap_not_stated"
        : move.key === "not_listed"
          ? "key_not_listed"
          : move.happened === "deleted"
            ? "deleted_by_publisher"
            : move.happened === "withdrawn"
              ? "withdrawn_by_publisher"
              : "newer_edition";
  const members = [...new Set(rows.map((one) => String(one.by_actor) as Actor))].filter((member) =>
    state.given.activeMember(member),
  );
  const [first, ...others] = members;
  const resting = await questionsOn(state, ctx, edition.id, 1000);
  const at = [
    ...suspended.map((one) => String(one.suspended)),
    ...all.map(({ seenAt }) => seenAt),
    ...unstated.map((one) => unstatedSince(state, one)),
  ].sort()[0] as Instant;
  const newer = last("new_edition");
  return made({
    kind: ACCEPTANCE_RAISED,
    key: `${edition.id}:${code}:${Math.max(0, ...moves.keys())}`,
    on: { kind: "imported_edition", id: edition.id, title: edition.title },
    code,
    values: {
      team: importedOf(state, edition.imported)?.team ?? null,
      edition: edition.number,
      newer: newer?.happened === "new_edition" ? newer.edition : null,
      ground: move?.happened === "deleted" ? move.ground : null,
      happened: move?.happened ?? null,
      findings: suspended.length > 0 ? suspended.length : rows.length,
      questions: resting.size,
    },
    options: newer === undefined ? [] : [D.importFromAddress],
    at,
    addressed:
      first === undefined
        ? "nobody_yet"
        : [{ to: "member", member: first }, ...others.map((member) => ({ to: "member" as const, member }))],
  });
}

// ---- the producer ----

/** The rows each kind of thing is told from, in the order of their numbers, and what each tells the caller. */
type Shelf = {
  readonly rows: (state: ImportState, after: number) => readonly Row[];
  readonly item: (state: ImportState, ctx: CallContext, row: Row) => Item | null | Promise<Item | null>;
};
const SHELVES: readonly Shelf[] = [
  {
    rows: (state, after) =>
      state.rows(
        sql`SELECT * FROM ${BRINGING} WHERE listed = 1 AND n > ${after} AND state IN ('coming', 'failed', 'done') AND (state = 'coming' OR touched > ${state.now() - ENDED_SHOWN_MS}) ORDER BY n LIMIT 100`,
      ),
    item: bringingItem,
  },
  {
    rows: (state, after) =>
      state.rows(
        sql`SELECT * FROM ${EDITION} WHERE n > ${after} AND edition IN (SELECT edition FROM ${ACCEPTED} WHERE withdrawn IS NULL) ORDER BY n LIMIT 100`,
      ),
    item: raisedItem,
  },
  {
    rows: (state, after) => state.rows(sql`SELECT * FROM ${WATCH} WHERE n > ${after} ORDER BY n LIMIT 100`),
    item: watchItem,
  },
  {
    rows: (state, after) => state.rows(sql`SELECT * FROM ${ENTRY} WHERE n > ${after} ORDER BY n LIMIT 200`),
    item: entryItem,
  },
];

export const producer = (state: ImportState): ItemProducerSpec => ({
  name: "import",
  raises: IMPORT_ITEMS as unknown as ItemProducerSpec["raises"],
  read: async (ctx, after, limit) => {
    // A position names the shelf that was being read, and how far.
    const [shelf = "0", position = null] = after === null ? [] : after.split(".", 2);
    const list = (index: number) => ["items", index, ctx.caller];
    const first = Number(shelf);
    const from = orderAfter(state, list(first), after === null ? null : position, 0);
    if (!/^[0-3]$/.test(shelf) || !from.ok) return refuse("position_malformed" as ForeignCode);
    // Every item leads to an act a member takes in their session.
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const items: Item[] = [];
    for (let index = first; index < SHELVES.length; index += 1) {
      const { rows, item } = SHELVES[index] as Shelf;
      let last = index === first ? from.value : 0;
      for (let batch = rows(state, last); batch.length > 0; batch = rows(state, last))
        for (const row of batch) {
          last = Number(row.n);
          const one = await item(state, ctx, row);
          if (one !== null) items.push(one);
          if (items.length === limit)
            return accept({ items, next: `${index}.${positionAt(state, list(index), last)}` });
        }
    }
    return accept({ items, next: null });
  },
});
