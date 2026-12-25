// What export puts before members: to every administrator, each export the log holds, to a bound; and to the author of private leads,
// each export that left out some of theirs. Both are worked out at each read from what the ops answer from.
import type { Outcome } from "@civicsmith/kernel-grammar";
import {
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemPage,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { ExportBegunCode, ExportLogEntry, LeadsLeftOutCode, LeftOutNotice, TeamCopyKind } from "../contract.ts";
import { NOTICES_MAX } from "./constants.ts";
import { exportLog } from "./declare.ts";
import { newestExports, newestLeftOut } from "./log.ts";
import { accept, must, refuse } from "./outcome.ts";
import { type ExportState, positionOf, positionText, reached } from "./state.ts";
import { PACKAGE_NAME } from "./tables.ts";

const noticed = <C extends string>(name: string, id: string, says: readonly C[]): ItemKind<C> =>
  must(
    declareItemKind<C>({
      owner: PACKAGE_NAME,
      name,
      id,
      class: "noticed",
      setAside: false,
      aboutBody: false,
      machineWork: false,
      says,
    }),
    `the kind of item ${name}`,
  );

// canon:pg8wrt — Every full export is recorded and every administrator is told
export const EXPORT_BEGUN = noticed<ExportBegunCode>("export_begun", "export-1", [
  "complete_begun",
  "reduced_begun",
  "reason_given",
  "reason_given_older_ones",
]);
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export const LEADS_LEFT_OUT = noticed<LeadsLeftOutCode>("leads_left_out", "export-2", [
  "being_left_out",
  "left_out",
  "newest_told",
  "newest_told_older_ones",
]);
export const EXPORT_ITEMS = Object.freeze([EXPORT_BEGUN, LEADS_LEFT_OUT] as const);

/** What every item about an export has alike. */
const about = (id: string, began: Item["raised"]["at"]) => {
  const on: ItemRef = { kind: "export", id };
  return {
    key: id,
    subject: { ...on, title: null },
    instances: [],
    // canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
    case: "installation",
    basis: { rests: [on], derivation: null },
    door: null,
    raised: { at: began },
    deadline: null,
  } as Omit<Item, "kind" | "summary" | "detail" | "options" | "addressed">;
};

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
const BEGUN: Readonly<Record<TeamCopyKind, ExportBegunCode>> = { complete: "complete_begun", reduced: "reduced_begun" };

function begunItem({ export: id, kind, began, by, reason, signed }: ExportLogEntry, more: boolean): Item {
  const values = { copy: kind, began, by, signer: signed?.by ?? null, reason, bound: NOTICES_MAX, more };
  return {
    ...about(id, began),
    kind: EXPORT_BEGUN,
    summary: { code: BEGUN[kind], values },
    detail: { code: more ? "reason_given_older_ones" : "reason_given", values },
    options: [{ op: exportLog, on: null }],
    addressed: [{ to: "administrators" }],
  };
}

// The operator's reason is left out, as it is of the op's answer.
function leftOutItem(
  { state, caller }: { readonly state: ExportState; readonly caller: CallContext["caller"] },
  { export: id, began, ends, leftOut }: LeftOutNotice,
  more: boolean,
): Item {
  const isOpen = leftOut.some(({ settled }) => settled === null) && !reached(state.now(), ends);
  // Leads are all that is left out of what members write (`LeftOutCode`).
  const count = leftOut.reduce((sum, one) => sum + one.count, 0);
  const values = { began, count, bound: NOTICES_MAX, more };
  return {
    ...about(id, began),
    kind: LEADS_LEFT_OUT,
    summary: { code: isOpen ? "being_left_out" : "left_out", values },
    detail: { code: more ? "newest_told_older_ones" : "newest_told", values },
    options: [],
    addressed: [{ to: "member", member: caller }],
  };
}

// ---- the producers ----

type Told = { readonly place: number; readonly item: Item };

/** A page of what is told, after a position of that list: what is told is bounded, so it is worked out whole. */
function paged(
  list: string,
  told: readonly Told[],
  after: string | null,
  limit: number,
): Outcome<ItemPage, ForeignCode> {
  const before = after === null ? null : positionOf([list], after);
  if (after !== null && (before === null || !/^[1-9]\d{0,15}$/.test(before)))
    return refuse("position_unknown" as string as ForeignCode);
  const rest = told.filter(({ place }) => before === null || place < Number(before));
  const page = rest.slice(0, limit);
  return accept({
    items: page.map(({ item }) => item),
    next: rest.length > limit ? positionText([list], String(page.at(-1)?.place)) : null,
  });
}

export function producersOf(state: ExportState): readonly ItemProducerSpec[] {
  const producer = (kind: ItemKind<string>, toldTo: (ctx: CallContext) => readonly Told[]): ItemProducerSpec => {
    const { name } = kind.description;
    return {
      name,
      raises: [kind],
      read: async (ctx, after, limit) => {
        // As a call served does, so that what is left out is registered before anybody is told of it.
        state.isClosed = true;
        return paged(name, ctx.class === "interface" && ctx.session !== null ? toldTo(ctx) : [], after, limit);
      },
    };
  };
  return [
    // canon:pg8wrt — Every full export is recorded and every administrator is told
    producer(EXPORT_BEGUN, (ctx) => {
      if (!ctx.sight.administers) return [];
      const { placed, more } = newestExports(state);
      return placed.map(({ place, entry }) => ({ place, item: begunItem(entry, more) }));
    }),
    // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
    producer(LEADS_LEFT_OUT, ({ caller }) => {
      const { placed, more } = newestLeftOut(state, caller);
      return placed.map(({ place, notice }) => ({ place, item: leftOutItem({ state, caller }, notice, more) }));
    }),
  ];
}
