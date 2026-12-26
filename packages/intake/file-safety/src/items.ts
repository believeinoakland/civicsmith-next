// What file safety puts before members: a hold placed, a file whose every address is listed, and a hold that waits for
// its second word. Each is worked out at each read.

import { arrivalsOf } from "@civicsmith/intake-capture";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemPage,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { AddressListedCode, HoldPlacedCode, SecondWordCode } from "../contract.ts";
import { fileSafetyOf, HOLD_KIND, releaseHold } from "./declare.ts";
import { fileOf, ownSession, rowOf, sees } from "./files.ts";
import { type Hold, holdOf, liveWord } from "./hold-rows.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import type { SafetyState } from "./state.ts";
import { FILE, HOLD } from "./tables.ts";
import { pageOf } from "./values.ts";

const common = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;

// canon:ms6qtr — When a finding holds a file, the members who can see it are told once, naming no one
const PLACED: ItemKind<HoldPlacedCode> = must(
  declareItemKind<HoldPlacedCode>({
    ...common,
    name: "scan_hold_placed",
    id: "file-safety-1",
    class: "noticed",
    setAside: false,
    says: ["threat_found", "warned", "hold_stands", "hold_released", "warning_ended"],
  }),
  "the kind of item about a hold placed",
);

// canon:zwx918 — A document from a site known to be bad is still captured, as high risk, and opens first in the safe view
const LISTED: ItemKind<AddressListedCode> = must(
  declareItemKind<AddressListedCode>({
    ...common,
    name: "address_listed",
    id: "file-safety-2",
    class: "noticed",
    setAside: false,
    says: ["addresses_listed"],
  }),
  "the kind of item about a listed address",
);

// canon:a7gg5j — A hold is released by two different members, each with a reason
const SECOND_WORD: ItemKind<SecondWordCode> = must(
  declareItemKind<SecondWordCode>({
    ...common,
    name: "second_word_waited_for",
    id: "file-safety-3",
    class: "to_do",
    resolves: [releaseHold],
    says: ["one_word_given"],
  }),
  "the kind of item about a hold that waits for a second word",
);

export const FILE_SAFETY_ITEMS = Object.freeze([PLACED, LISTED, SECOND_WORD] as const);

const act = (op: AnyOp, on: ItemRef): ItemAct<AnyOp> => ({ op, on });
const documentRef = (id: string): ItemRef => ({ kind: "document", id });
const titled = (title: string | null): string | null => (title === null || title.trim() === "" ? null : title);

const position = "position_malformed" as string as ForeignCode;

/** Where a thing stands among a producer's: when it began, which whoever is told of it sees, and its id. A place needs
 *  nothing to be there still, so that a page is read on from though its last item has gone. */
type Place = { readonly at: Instant; readonly id: string };
const isAfter = (one: Place, other: Place): boolean => one.at > other.at || (one.at === other.at && one.id > other.id);
const placeWritten = ({ at, id }: Place): string => `${at} ${id}`;
const placeRead = (position: string): Place | null => {
  const [, at, id] = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z) (.+)$/.exec(position) ?? [];
  return at === undefined || id === undefined ? null : { at: at as Instant, id };
};

/** A producer of things in the order of their places, told to a member's own session. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
const producer = <T>(
  state: SafetyState,
  name: string,
  kind: ItemKind<string>,
  all: () => readonly T[],
  placeOf: (one: T) => Place,
  itemOf: (ctx: CallContext, one: T) => Item | null,
): ItemProducerSpec => ({
  name,
  raises: [kind],
  read: async (ctx, after, limit): Promise<Outcome<ItemPage, ForeignCode>> => {
    if (!ownSession(state, ctx)) return accept({ items: [], next: null });
    const from = after === null ? null : placeRead(after);
    if (after !== null && from === null) return refuse(position);
    const rest = all()
      .map((one) => ({ one, place: placeOf(one) }))
      .filter(({ place }) => from === null || isAfter(place, from))
      .sort((a, b) => (isAfter(a.place, b.place) ? 1 : -1));
    return accept(
      pageOf(
        rest,
        limit,
        ({ one }) => itemOf(ctx, one),
        ({ place }) => placeWritten(place),
      ),
    );
  },
});

// ---- holds ----

const titleOf = (state: SafetyState, { document }: Hold): string | null =>
  titled(rowOf(state, document, null)?.name ?? null);

/** What a hold is for, in values: its first finding, and how many there are. */
const naming = ({ findings }: Hold) => ({
  engine: findings[0]?.engine ?? null,
  finding: findings[0]?.name ?? null,
  findings: findings.length,
});

function placedItem(state: SafetyState, ctx: CallContext, hold: Hold): Item | null {
  if (!sees(state, ctx, hold.document)) return null;
  const values = naming(hold);
  const now = { stands: "hold_stands", released: "hold_released", ended: "warning_ended" } as const;
  const document = documentRef(hold.document);
  return {
    kind: PLACED,
    key: hold.hold,
    subject: { ...document, title: titleOf(state, hold) },
    instances: [],
    case: null,
    summary: { code: hold.warning ? "warned" : "threat_found", values },
    detail: { code: now[hold.state], values },
    basis: { rests: [document, { kind: HOLD_KIND, id: hold.hold }], derivation: null },
    door: null,
    options: [
      act(fileSafetyOf, document),
      ...(hold.state === "stands" ? [act(releaseHold, { kind: HOLD_KIND, id: hold.hold })] : []),
    ],
    raised: { at: hold.placed },
    deadline: null,
    addressed: "all_who_see",
  };
}

function secondWordItem(state: SafetyState, ctx: CallContext, hold: Hold): Item | null {
  const word = liveWord(state, hold);
  if (word === null || word.by === ctx.caller || !sees(state, ctx, hold.document)) return null;
  const on: ItemRef = { kind: HOLD_KIND, id: hold.hold };
  const values = { ...naming(hold), by: word.by, reason: word.reason };
  return {
    kind: SECOND_WORD,
    // Another first word is another thing to answer.
    key: `${hold.hold} ${hold.words}`,
    subject: { ...on, title: titleOf(state, hold) },
    instances: [],
    case: null,
    summary: { code: "one_word_given", values },
    detail: { code: "one_word_given", values },
    basis: { rests: [on, documentRef(hold.document)], derivation: null },
    door: [act(releaseHold, on)],
    options: [act(fileSafetyOf, documentRef(hold.document))],
    raised: { at: word.at },
    deadline: null,
    addressed: "nobody_yet",
  };
}

// ---- a listed address ----

function listedItem(state: SafetyState, ctx: CallContext, row: Row): Item | null {
  const file = fileOf(state, row);
  const captor = arrivalsOf(state.given.capturing, file.document)[0]?.by ?? null;
  if (captor !== ctx.caller || !sees(state, ctx, file.document)) return null;
  const document = documentRef(file.document);
  return {
    kind: LISTED,
    key: file.document,
    subject: { ...document, title: titled(file.name) },
    instances: [],
    case: null,
    summary: { code: "addresses_listed", values: {} },
    detail: { code: "addresses_listed", values: {} },
    basis: { rests: [document], derivation: null },
    door: null,
    options: [act(fileSafetyOf, document)],
    raised: { at: String(row.listed_at) as Instant },
    deadline: null,
    addressed: [{ to: "member", member: ctx.caller }],
  };
}

export const producersOf = (state: SafetyState): readonly ItemProducerSpec[] => {
  const holds = (): readonly Hold[] => state.rows(sql`SELECT * FROM ${HOLD} ORDER BY hold_no`).map(holdOf);
  const byHold = ({ hold, placed }: Hold): Place => ({ at: placed, id: hold });
  return [
    producer(state, "scan_holds_placed", PLACED, holds, byHold, (ctx, hold) => placedItem(state, ctx, hold)),
    producer(
      state,
      "listed_addresses",
      LISTED,
      () => state.rows(sql`SELECT * FROM ${FILE} WHERE listed_at IS NOT NULL AND is_a = 'document' ORDER BY file_no`),
      (row) => ({ at: String(row.listed_at) as Instant, id: String(row.document) }),
      (ctx, row) => listedItem(state, ctx, row),
    ),
    producer(
      state,
      "second_words",
      SECOND_WORD,
      () => holds().filter((hold) => hold.state === "stands"),
      byHold,
      (ctx, hold) => secondWordItem(state, ctx, hold),
    ),
  ];
};
