// What this package puts before administrators: a tool in trouble, and a copy left behind. Each is worked out at each read.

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
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CopyLeftCode, ToolTroubleCode } from "../contract.ts";
import { removeSecurityTool, TOOL_KIND, testSecurityTool } from "./declare.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { ownSession, type ToolsState } from "./state.ts";
import { LEFT } from "./tables.ts";
import { spentAt, type ToolRow, toolRows } from "./tool-rows.ts";
import { monthOf, pageOf } from "./values.ts";

const common = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;

// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
const TROUBLE: ItemKind<ToolTroubleCode> = must(
  declareItemKind<ToolTroubleCode>({
    ...common,
    name: "security_tool_in_trouble",
    id: "file-tools-1",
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
    id: "file-tools-2",
    class: "to_do",
    resolves: "general_resolve",
    says: ["copy_left"],
  }),
  "the kind of item about a copy left behind",
);

export const FILE_TOOLS_ITEMS = Object.freeze([TROUBLE, COPY_LEFT] as const);

const act = (op: AnyOp, on: ItemRef): ItemAct<AnyOp> => ({ op, on });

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

/** A producer of things in the order of their places, told to an administrator's own session. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
const producer = <T>(
  state: ToolsState,
  name: string,
  kind: ItemKind<string>,
  all: () => readonly T[],
  placeOf: (one: T) => Place,
  itemOf: (one: T) => Item,
): ItemProducerSpec => ({
  name,
  raises: [kind],
  read: async (ctx, after, limit): Promise<Outcome<ItemPage, ForeignCode>> => {
    if (!ownSession(state, ctx) || !ctx.sight.administers) return accept({ items: [], next: null });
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
        ({ one }) => itemOf(one),
        ({ place }) => placeWritten(place),
      ),
    );
  },
});

type Trouble = { readonly tool: ToolRow; readonly code: ToolTroubleCode; readonly key: string; readonly at: Instant };

/** Each tool in trouble now, named by which time it came to be. */
const troublesOf = (state: ToolsState): readonly Trouble[] =>
  toolRows(state).flatMap((tool): readonly Trouble[] => {
    if (tool.state === "switched_off" || tool.state === "handling_changed" || tool.state === "not_offered")
      return [{ tool, code: tool.state, key: `${tool.tool} ${tool.troubles}`, at: tool.stateSince }];
    const spent = tool.everyFile && tool.state === "on" ? spentAt(state, tool) : null;
    return spent === null
      ? []
      : [{ tool, code: "budget_spent", key: `${tool.tool} ${monthOf(state.now())}`, at: spent }];
  });

function troubleItem({ tool, code, key, at }: Trouble): Item {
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

function leftItem(row: Row): Item {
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

export const producersOf = (state: ToolsState): readonly ItemProducerSpec[] => [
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
