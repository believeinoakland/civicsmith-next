// What sweeps puts before members: each condition of a sweep in force that may need a look, worked out at each read from
// its runs.
import type { Outcome } from "@civicsmith/kernel-grammar";
import {
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemKindSpec,
  type ItemPage,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type StandingAct, stopAct } from "@civicsmith/slice-standing-acts";
import type { SweepCondition } from "../contract.ts";
import { backlogOf } from "./backlog.ts";
import { sweepRuns, TARGET } from "./declare.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { inForce, ownSession, seenSweep } from "./sight.ts";
import type { SweepsState } from "./state.ts";
import { conditionsOf } from "./sweeping.ts";
import { SWEEP } from "./tables.ts";
import { pageOf } from "./values.ts";

type Code = SweepCondition["condition"];

// canon:phyj1j — What a sweep keeps of its runs, and five conditions that may need a member's look
const CONDITION: ItemKind<Code> = must(
  declareItemKind<Code>({
    owner: PACKAGE_NAME,
    name: "sweep_condition",
    id: "sweeps-1",
    aboutBody: false,
    class: "status",
    machineWork: false,
    says: ["held_at_ceiling", "yield_anomaly", "pages_unreachable", "redirected_out", "silent"],
  } as never as ItemKindSpec<Code>),
  "the kind of item sweep_condition",
);

export const SWEEPS_ITEMS = Object.freeze([CONDITION] as const);

/** The numbers a condition says. */
function numbersOf(one: SweepCondition): Readonly<Record<string, number | null>> {
  switch (one.condition) {
    case "held_at_ceiling":
      return { waiting: one.waiting, ceiling: one.ceiling };
    case "yield_anomaly":
      return { filed: one.filed, usual: one.usual };
    case "silent":
      return { runs: one.runs };
    case "pages_unreachable":
      return { addresses: one.pages.length };
    default:
      return { addresses: one.redirects.length };
  }
}

function itemOf({ act, called, project }: StandingAct, one: SweepCondition): Item {
  const on = { kind: TARGET, id: act };
  const said = { code: one.condition, values: numbersOf(one) };
  return {
    kind: CONDITION,
    key: `${act}:${one.condition}:${one.since}`,
    subject: { ...on, title: called },
    instances: [],
    case: project === null ? null : { kind: "project", id: project },
    summary: said,
    detail: said,
    basis: { rests: [on], derivation: null },
    door: null,
    options: [
      { op: sweepRuns, on },
      { op: stopAct, on },
    ],
    raised: { at: one.since },
    deadline: null,
    addressed: "all_who_see",
  } as unknown as Item;
}

const conditions = (state: SweepsState, ctx: CallContext): readonly Item[] =>
  state.rows(sql`SELECT sweep FROM ${SWEEP} ORDER BY seq`).flatMap(({ sweep }) => {
    const act = seenSweep(state, ctx, String(sweep));
    if (act === null || !inForce(act)) return [];
    return conditionsOf(state, act, backlogOf(state, act.act)).map((one) => itemOf(act, one));
  });

const POSITION = "position_malformed" as string as ForeignCode;

/** A producer that works its items out anew at each read, the position being the last item's own key. */
// canon:qq843j — The items this construct generates
export const producerOf = (state: SweepsState): ItemProducerSpec => ({
  name: "sweeps_condition",
  raises: [CONDITION],
  read: async (ctx, after, limit): Promise<Outcome<ItemPage, ForeignCode>> => {
    if (!ownSession(ctx)) return accept({ items: [], next: null });
    const items = conditions(state, ctx);
    const start = after === null ? 0 : items.findIndex(({ key }) => key === after) + 1;
    if (after !== null && start === 0) return refuse(POSITION);
    return accept(
      pageOf(
        items.slice(start),
        limit,
        (item) => item,
        ({ key }) => key,
      ),
    );
  },
});
