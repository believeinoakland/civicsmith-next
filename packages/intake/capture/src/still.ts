// The item that tells who may act on a document still holding bytes that were removed elsewhere. It is derived at each
// reading from what is kept beside a removal, and says of the removed document its ground and the day alone.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { Addressee, Item, ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { removedElsewhere } from "@civicsmith/kernel-provenance";
import { type ExpungeGround, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { expungeDocument } from "./declare.ts";
import { keptBeside, remainsOf } from "./expunge.ts";
import { CAPTURE_ITEMS } from "./items.ts";
import { holderTold } from "./limited.ts";
import { ON_DOCUMENT } from "./names.ts";
import { rowOf } from "./rows.ts";
import { limitsOf, limitsShown, seenDoc } from "./sight.ts";
import { page, type State } from "./state.ts";
import { type DocRow, GONE } from "./tables.ts";
import { accept, refuse } from "./values.ts";

const GROUNDS = ["unlawful_to_hold", "confidential", "court_order", "lawful_demand"] as const;
type Ground = ExpungeGround["ground"];
/** Bytes of a document that were removed elsewhere, as it may be told: the ground, and the day as `YYYY-MM-DD`. */
type Told = { readonly row: DocRow; readonly ground: Ground; readonly on: string };

const DAY = 86_400_000;
const DAYS = 2 ** 16;
const dayOf = (on: string): number => Math.floor(Date.parse(`${on}T00:00:00.000Z`) / DAY);
/** An item's place: its document's, then the day's, then the ground's, so that it is the same at every reading and in a
 *  copy put back, and needs no row of its own. */
const placeOf = ({ row, ground, on }: Told): number =>
  (row.n * DAYS + dayOf(on)) * GROUNDS.length + GROUNDS.indexOf(ground);

/** Whether the call could have seen a document that was limited so when it was removed. */
function couldSee({ sight }: CallContext, limitedTo: readonly string[] | null): boolean {
  if (limitedTo === null || sight.projects === "all") return true;
  const among = (projects: readonly string[]) => limitedTo.some((project) => projects.includes(project));
  return among(sight.projects) && !among(sight.keptAway ?? []);
}

/** All that the call may be told, in order, two removals of one day on one ground being one. Provenance says it of a
 *  home of the bytes; of an archive, or a page, it is judged here by the same rule. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
function toldTo(state: State, ctx: CallContext): readonly Told[] {
  const found = new Map<number, Told>();
  const homes = new Set<string>();
  const tell = (told: Told) => found.set(placeOf(told), told);
  for (const position of keptBeside(state)) {
    const { apart, holders } = remainsOf(state, position);
    const [kept] = state.rows(sql`SELECT * FROM ${GONE} WHERE position = ${position}`);
    if (kept === undefined) continue;
    const { ground, at } = rowOf(GONE, kept);
    for (const { document, home } of holders) {
      const row = seenDoc(state, ctx, document);
      if (row === null) continue;
      if (!home) {
        // Without the row that is kept apart nothing says whose confidence it was, so nothing is told.
        const may = ground.ground !== "confidential" || (apart !== null && couldSee(ctx, apart.limited_to));
        if (may) tell({ row, ground: ground.ground, on: at.slice(0, 10) });
      } else if (!homes.has(document)) {
        homes.add(document);
        for (const one of removedElsewhere(state.given.provenance, ctx, document))
          tell({ row, ground: one.ground, on: one.on });
      }
    }
  }
  return [...found].sort(([a], [b]) => a - b).map(([, told]) => told);
}

/** Whose the item is, naming the call only projects it sees. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
function addressed(state: State, ctx: CallContext, { row, ground }: Told): Item["addressed"] {
  const { document } = row;
  const tell = holderTold(state, document);
  if (tell === "administrators") return [{ to: "administrators" }];
  const owners = (limitsShown(state, ctx, document) ?? []).map((project): Addressee => ({ to: "owners", project }));
  const member = "member" in tell ? tell.member : null;
  // A holder who has left every project it is limited to sees neither it nor this, and what may not be held can't wait.
  const cutOff =
    member !== null &&
    ground === "unlawful_to_hold" &&
    limitsOf(state, document)?.every((project) => !state.given.joined(project, member)) === true;
  const all: readonly Addressee[] = [
    ...(member === null ? [] : [{ to: "member", member } as const]),
    ...(member === null || cutOff ? owners : []),
  ];
  const [first, ...rest] = all;
  return first === undefined ? "nobody_yet" : [first, ...rest];
}

function itemOf(state: State, ctx: CallContext, told: Told): Item<C.BytesHeldCode> {
  const { row, ground, on } = told;
  const document = { kind: ON_DOCUMENT, id: row.document };
  const values = { name: row.name, on };
  const raised: Instant = instantAt(dayOf(on) * DAY, "millisecond");
  return {
    kind: CAPTURE_ITEMS[2],
    key: `${row.document}.${ground}.${on}`,
    subject: { ...document, title: row.name },
    instances: [],
    case: null,
    summary: { code: "removed_elsewhere", values },
    detail: { code: ground, values },
    basis: { rests: [document], derivation: null },
    door: null,
    options: [{ op: expungeDocument, on: document }],
    raised: { at: raised },
    deadline: null,
    addressed: addressed(state, ctx, told),
  };
}

/** Raises an item for each document that still holds the bytes of one expunged, as `CAPTURE_ITEMS` says who sees it. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export const stillHeldProducer = (state: State): ItemProducerSpec => ({
  name: "removed_bytes_held",
  raises: [CAPTURE_ITEMS[2]],
  read: async (ctx, after, limit) => {
    if (ctx.class !== "interface") return accept({ items: [], next: null });
    const all = toldTo(state, ctx);
    const read = (last: number | null, most: number) =>
      all.filter((told) => last === null || placeOf(told) > last).slice(0, most);
    const answer = page(state, "removed bytes held", after, limit, read, (told) => itemOf(state, ctx, told), placeOf);
    return answer.ok ? answer : refuse(answer.code as string as ForeignCode);
  },
});
