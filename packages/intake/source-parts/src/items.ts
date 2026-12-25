// What members are told, each of them alone: to choose a passphrase, and that something they may see stayed out of a
// copy. An item is derived at each reading.
import type { Instant } from "@civicsmith/kernel-grammar";
import {
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { isChosenFor } from "./choosing.ts";
import { lockMyPart, PACKAGE_NAME } from "./declare.ts";
import { seesSomething } from "./owners.ts";
import type { State } from "./state.ts";
import { copiesTaken, isPurged } from "./states.ts";
import { CHOICE, COPY, STAYED_OUT } from "./tables.ts";
import { accept, must } from "./values.ts";

// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
const CHOOSE: ItemKind<C.ChooseByCode> = must(
  declareItemKind<C.ChooseByCode>({
    owner: PACKAGE_NAME,
    name: "choose_passphrase",
    // Never given to another kind: what members did with items is kept under it.
    id: "source-part-1",
    aboutBody: false,
    machineWork: false,
    says: ["choose_passphrase"],
    class: "to_do",
    resolves: [lockMyPart],
  }),
  "the kind of item for choosing a passphrase",
);
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
const STAYED: ItemKind<C.StayedOutCode> = must(
  declareItemKind<C.StayedOutCode>({
    owner: PACKAGE_NAME,
    name: "stayed_out_of_copy",
    id: "source-part-2",
    aboutBody: false,
    machineWork: false,
    says: ["stayed_out_of_copy"],
    class: "noticed",
    setAside: false,
  }),
  "the kind of item for what stayed out of a copy",
);
export const SOURCE_PARTS_ITEMS: typeof C.SOURCE_PARTS_ITEMS = Object.freeze([CHOOSE, STAYED] as const);

/** An item of a copy's, told to one member alone. */
function itemOf(
  ctx: CallContext,
  kind: Item["kind"],
  code: string,
  { copy, at, until }: { readonly copy: string; readonly at: string; readonly until: string | null },
): Item {
  const on: ItemRef = { kind: "team_copy", id: copy };
  const words = { code, values: until === null ? {} : { until } };
  return {
    kind,
    key: copy,
    subject: { ...on, title: null },
    instances: [],
    // canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
    case: "installation",
    summary: words,
    detail: words,
    basis: { rests: [on], derivation: null },
    door: null,
    options: [],
    raised: { at: at as never },
    deadline: until === null ? null : { at: until as never },
    addressed: [{ to: "member", member: ctx.caller }],
  };
}

/** Every item of the caller's, in the order the copies were asked for: what is to be chosen, then what stayed out. */
function itemsFor(state: State, ctx: CallContext): readonly Item[] {
  const chose = new Set(
    state.rows(sql`SELECT copy FROM ${CHOICE} WHERE member = ${ctx.caller}`).map(({ copy }) => String(copy)),
  );
  // Looked for whether or not a copy is taken, as `partsAsked` does: a queue that is read more slowly while one is would
  // tell of it.
  // canon:m3nb22 — A count is a disclosure
  const sees = seesSomething(state, ctx);
  const open = copiesTaken(state).filter((copy) => isChosenFor(state, copy) && !chose.has(copy.copy));
  const toChoose = sees ? open : [];
  const stayed = state
    .rows(
      sql`SELECT s.copy, s.at, c.asked_at FROM ${STAYED_OUT} s JOIN ${COPY} c ON c.copy = s.copy WHERE s.member = ${ctx.caller} ORDER BY c.seq`,
    )
    .filter((row) => !isPurged(state, String(row.asked_at) as Instant));
  return [
    ...toChoose.map(({ copy, askedAt, until }) =>
      itemOf(ctx, CHOOSE, "choose_passphrase", { copy, at: askedAt, until }),
    ),
    ...stayed.map(({ copy, at }) =>
      itemOf(ctx, STAYED, "stayed_out_of_copy", { copy: String(copy), at: String(at), until: null }),
    ),
  ];
}

const placeOf = ({ kind, key }: Item): string => `${kind.description.name}:${key}`;

export const producer = (state: State): ItemProducerSpec => ({
  name: "source_parts",
  raises: SOURCE_PARTS_ITEMS,
  async read(ctx, after, limit) {
    if (!state.isSession(ctx)) return accept({ items: [], next: null });
    const items = itemsFor(state, ctx);
    // A position names the last item answered. One that has left meanwhile has the reading begin again, which passes
    // nothing over.
    const from = after === null ? 0 : items.findIndex((item) => placeOf(item) === after) + 1;
    const page = items.slice(from, from + limit);
    const last = page.at(-1);
    const hasMore = last !== undefined && from + page.length < items.length;
    return accept({ items: page, next: hasMore ? placeOf(last) : null });
  },
});
