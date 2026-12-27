// What members are told: that something a project rests on is in conflict with a record its member may not see.
import type { Instant } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { type Candidate, candidateRead, seesWhole } from "./candidate.ts";
import * as D from "./declare.ts";
import { holdersOfBoth } from "./holders.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { orderAfter, positionAt } from "./positions.ts";
import { newestFirst } from "./reading.ts";
import { kindOf, type SideKind, thingOf } from "./sides.ts";
import { Eyes } from "./sight.ts";
import { type ContradictionState, isSession } from "./state.ts";
import { askingOf, responsesTo, toldOf, unseenStanding } from "./unseen.ts";

const base = (n: number, name: string, machineWork: boolean) =>
  ({ owner: PACKAGE_NAME, name, id: `contradiction-${n}`, aboutBody: false, machineWork }) as const;

// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
const UNSEEN: ItemKind<C.UnseenCode> = must(
  declareItemKind<C.UnseenCode>({
    ...base(5, "unseen_conflicts", false),
    says: ["unseen_record", "another_asked", "projects_named", "responded"],
    class: "to_do",
    resolves: [D.askToResolve, D.respondToConflict],
  }),
  "the kind of item for a conflict with an unseen record",
);
export const UNSEEN_ITEMS: typeof C.UNSEEN_ITEMS = Object.freeze([UNSEEN] as const);

/** The words a kind of thing an item names is told by. */
const REF: Readonly<Record<SideKind, string>> = {
  claim: "question",
  conclusion: "question",
  passage: "document",
  rule: "norm",
  amount: "money_fact",
};
const refTo = (side: C.Side): ItemRef => ({ kind: REF[kindOf(side)], id: thingOf(side) });
/** The most of a side's words an item quotes. */
const QUOTED_MOST = 200;
function quotedOf(eyes: Eyes, side: C.Side): string | null {
  const { words } = eyes.words(side);
  if (words === null) return null;
  const all = [...words];
  return all.length > QUOTED_MOST ? `${all.slice(0, QUOTED_MOST).join("")}…` : words;
}

const onIt = (op: AnyOp, on: ItemRef): ItemAct<AnyOp> => ({ op, on });
/** The items of a conflict whose other side the caller may not see, one for each of their projects that holds this
 *  one. Nothing in one says which kind of record the other is. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
function unseenItems(eyes: Eyes, one: Candidate): readonly Item<C.UnseenCode>[] {
  const { whole, state } = eyes;
  const projects = holdersOfBoth(whole, one.a, one.b).filter(({ project }) => eyes.takesPart(project));
  return projects.flatMap(({ project }): readonly Item<C.UnseenCode>[] => {
    const told = toldOf(eyes, one, project);
    if (told === null || told.seesBoth || unseenStanding(told) !== "stands") return [];
    const asking = askingOf(whole, one, project);
    const hasResponse =
      asking.everyoneAsked &&
      responsesTo(state, one.id, project, Number.MAX_SAFE_INTEGER).some((row) => row.project !== project);
    const code: C.UnseenCode = hasResponse
      ? "responded"
      : asking.everyoneAsked
        ? "projects_named"
        : asking.askedByAnother
          ? "another_asked"
          : "unseen_record";
    const on = { kind: "contradiction", id: one.id };
    const words = { code, values: { side: quotedOf(eyes, one[told.name]) } };
    return [
      {
        kind: UNSEEN,
        key: `${one.id}:${project}`,
        subject: { ...on, title: null },
        instances: [],
        case: { kind: "project", id: project },
        summary: words,
        detail: words,
        basis: { rests: [refTo(told.side)], derivation: null },
        door: [onIt(asking.asked === null ? D.askToResolve : D.respondToConflict, on)],
        options: [],
        raised: { at: one.at as Instant },
        deadline: null,
        addressed: "nobody_yet",
      },
    ];
  });
}

export const producer = (state: ContradictionState): ItemProducerSpec => ({
  name: "contradiction",
  raises: UNSEEN_ITEMS as unknown as ItemProducerSpec["raises"],
  read: async (ctx: CallContext, after, limit) => {
    // Every item leads to an act a member takes in their session.
    const list = ["items", ctx.caller];
    const [index = "0", position = null] = after === null ? [] : after.split(".", 2);
    const from = orderAfter(state, list, after === null ? null : position, Number.MAX_SAFE_INTEGER);
    if (!from.ok || !/^\d{1,4}$/.test(index)) return refuse("position_malformed" as ForeignCode);
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const eyes = new Eyes(state, ctx);
    const items: Item[] = [];
    // One candidate may give several items, so a position holds the candidate and how many of its items were read.
    let skipped = after === null ? 0 : Number(index);
    for (const row of newestFirst(state, after === null ? from.value : from.value + 1)) {
      const one = candidateRead(state, row);
      const all = (seesWhole(eyes, one) ? [] : unseenItems(eyes, one)) as unknown as readonly Item[];
      const start = one.n === from.value ? skipped : 0;
      skipped = 0;
      for (const [i, item] of all.entries()) {
        if (i < start) continue;
        items.push(item);
        if (items.length === limit) return accept({ items, next: `${i + 1}.${positionAt(state, list, one.n)}` });
      }
    }
    return accept({ items, next: null });
  },
});
