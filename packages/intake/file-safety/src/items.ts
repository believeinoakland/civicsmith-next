// What file safety puts before members: a hold placed, a file whose every address is listed, a hold that waits for its
// second word; and before administrators, a tool in trouble and a copy left behind. Each is worked out at each read.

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
import type { AddressListedCode, CopyLeftCode, HoldPlacedCode, SecondWordCode, ToolTroubleCode } from "../contract.ts";
import { fileSafetyOf, HOLD_KIND, releaseHold, removeSecurityTool, TOOL_KIND, testSecurityTool } from "./declare.ts";
import { fileOf, ownSession, rowOf, sees } from "./files.ts";
import { type Hold, holdOf, liveWord } from "./hold-rows.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import type { SafetyState } from "./state.ts";
import { FILE, HOLD, LEFT } from "./tables.ts";
import { spentAt, type ToolRow, toolRows } from "./tool-rows.ts";
import { monthOf, pageOf } from "./values.ts";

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
    resolves: [releaseHold as unknown as AnyOp],
    says: ["one_word_given"],
  }),
  "the kind of item about a hold that waits for a second word",
);

// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
const TROUBLE: ItemKind<ToolTroubleCode> = must(
  declareItemKind<ToolTroubleCode>({
    ...common,
    name: "security_tool_in_trouble",
    id: "file-safety-4",
    class: "status",
    says: ["switched_off", "handling_changed", "not_offered", "budget_spent"],
  }),
  "the kind of item about a tool in trouble",
);

// canon:qqk2mf — Every outside tool states its data handling before it is enabled
const COPY_LEFT: ItemKind<CopyLeftCode> = must(
  declareItemKind<CopyLeftCode>({
    ...common,
    name: "copy_left_behind",
    id: "file-safety-5",
    class: "to_do",
    resolves: "general_resolve",
    says: ["copy_left"],
  }),
  "the kind of item about a copy left behind",
);

export const FILE_SAFETY_ITEMS = Object.freeze([PLACED, LISTED, SECOND_WORD, TROUBLE, COPY_LEFT] as const);

const act = (op: unknown, on: ItemRef): ItemAct<AnyOp> => ({ op: op as AnyOp, on });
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
  const file = fileOf(row);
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

// ---- the team's tools ----

type Trouble = { readonly tool: ToolRow; readonly code: ToolTroubleCode; readonly key: string; readonly at: Instant };

/** Each tool in trouble now, named by which time it came to be. */
const troublesOf = (state: SafetyState): readonly Trouble[] =>
  toolRows(state).flatMap((tool): readonly Trouble[] => {
    if (tool.state === "switched_off" || tool.state === "handling_changed" || tool.state === "not_offered")
      return [{ tool, code: tool.state, key: `${tool.tool} ${tool.troubles}`, at: tool.stateSince }];
    const spent = tool.everyFile && tool.state === "on" ? spentAt(state, tool) : null;
    return spent === null
      ? []
      : [{ tool, code: "budget_spent", key: `${tool.tool} ${monthOf(state.now())}`, at: spent }];
  });

function troubleItem(ctx: CallContext, { tool, code, key, at }: Trouble): Item | null {
  if (!ctx.sight.administers) return null;
  const on: ItemRef = { kind: TOOL_KIND, id: tool.tool };
  return {
    kind: TROUBLE,
    key,
    subject: { ...on, title: tool.offered },
    instances: [],
    case: "installation",
    summary: { code, values: { tool: tool.offered } },
    detail: { code, values: { tool: tool.offered } },
    basis: { rests: [on], derivation: null },
    door: null,
    // A test ends only what another answer of the tool can.
    options: [...(code === "switched_off" ? [act(testSecurityTool, on)] : []), act(removeSecurityTool, on)],
    raised: { at },
    deadline: null,
    addressed: [{ to: "administrators" }],
  };
}

function leftItem(ctx: CallContext, row: Row): Item | null {
  if (!ctx.sight.administers) return null;
  const on: ItemRef = { kind: "left_copy", id: String(row.name) };
  const values = { name: String(row.name), tool: String(row.offered) };
  return {
    kind: COPY_LEFT,
    key: String(row.name),
    subject: { ...on, title: null },
    instances: [],
    case: "installation",
    summary: { code: "copy_left", values },
    detail: { code: "copy_left", values },
    basis: { rests: [on], derivation: null },
    door: null,
    options: [],
    raised: { at: String(row.at) as Instant },
    deadline: null,
    addressed: [{ to: "administrators" }],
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
    producer(
      state,
      "security_tools_in_trouble",
      TROUBLE,
      () => troublesOf(state),
      ({ key, at }) => ({ at, id: key }),
      troubleItem,
    ),
    producer(
      state,
      "copies_left",
      COPY_LEFT,
      () => state.rows(sql`SELECT * FROM ${LEFT} ORDER BY left_no`),
      (row) => ({ at: String(row.at) as Instant, id: String(row.name) }),
      leftItem,
    ),
  ];
};
