// What members are told of a taking: a To-do for the administrators who can agree, and a Status for each step to everyone
// who has a part in it. Each is worked out at every reading, under the caller's own sight.
import type { Instant } from "@civicsmith/kernel-grammar";
import { declareItemKind, type Item, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { agreeToLockedCopies, openTakings, PACKAGE_NAME, stopLockedCopies } from "./declare.ts";
import { factsOf, hasPart, holdSeen, projectOf } from "./sight.ts";
import type { State } from "./state.ts";
import { type Did, type Held, mayStop, standsNow, takingsHeld } from "./states.ts";
import { accept, must } from "./values.ts";

const base = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;
const WANTED = must(
  declareItemKind<C.CopiesWantedCode>({
    ...base,
    name: "locked_copies_wanted",
    // Never given to another kind: what members did with items is kept under it.
    id: "held-copies-1",
    says: ["copies_wanted"],
    class: "to_do",
    resolves: [agreeToLockedCopies, stopLockedCopies],
  }),
  "the kind of item for an asking",
);
const TOLD = must(
  declareItemKind<C.CopiesToldCode>({
    ...base,
    name: "locked_copies_told",
    id: "held-copies-2",
    says: ["copies_asked", "copies_agreed", "copies_downloaded", "copies_stopped"],
    class: "status",
  }),
  "the kind of item for a step of a taking",
);
export const HELD_COPIES_ITEMS: typeof C.HELD_COPIES_ITEMS = Object.freeze([WANTED, TOLD] as const);

type Raised = { readonly at: Instant; readonly item: Item };
/** What an item says of the taking it is about: by its id alone, and the project only to who sees the hold and may name
 *  that. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
function about(state: State, ctx: CallContext, held: Held) {
  const thing = { kind: "locked_copies_taking", id: held.taking };
  const hold = holdSeen(state, ctx, held.hold);
  const project = hold === null ? null : projectOf(state, hold);
  const isNamed =
    project !== null && (ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project));
  return {
    subject: { ...thing, title: null },
    instances: [],
    case: isNamed ? ({ kind: "project", id: project } as const) : null,
    basis: { rests: [thing], derivation: null },
  } as const;
}
const isAdministrators = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.sight.administers;

// canon:y830vm — An administrator's powers beyond membership, and nothing else
async function wanted(state: State, ctx: CallContext): Promise<readonly Raised[]> {
  if (!isAdministrators(ctx)) return [];
  const waiting = takingsHeld(state).filter(
    ({ agreed, stopped, asked }) => agreed === null && stopped === null && asked.by !== ctx.caller,
  );
  const all = await Promise.all(
    waiting.map(async (held) => ({ held, ...standsNow(state, held, await factsOf(state, held)) })),
  );
  return all.flatMap(({ held, stands, until }): Raised[] => {
    if (stands !== "asked") return [];
    const { by, at } = held.asked;
    const said = { code: "copies_wanted", values: { by } } as const;
    const item: Item<C.CopiesWantedCode> = {
      ...about(state, ctx, held),
      kind: WANTED,
      key: held.taking,
      summary: said,
      detail: said,
      door: [
        { op: agreeToLockedCopies, on: null },
        { op: stopLockedCopies, on: null },
      ],
      options: [],
      raised: { at },
      deadline: until === null ? null : { at: until },
      addressed: [{ to: "administrators" }],
    };
    return [{ at, item }];
  });
}

const SAYS: Readonly<Record<Did, C.CopiesToldCode>> = {
  asked: "copies_asked",
  agreed: "copies_agreed",
  downloaded: "copies_downloaded",
  stopped: "copies_stopped",
};
/** A step is told to all who have a part, the one whose act it was among them: an act made in somebody's name is so seen by
 *  them. */
async function told(state: State, ctx: CallContext): Promise<readonly Raised[]> {
  const mine = takingsHeld(state).filter((held) => hasPart(ctx, held));
  const all = await Promise.all(
    mine.map(async (held) => ({ held, on: mayStop(standsNow(state, held, await factsOf(state, held)).stands) })),
  );
  return all.flatMap(({ held, on }) => {
    const look = { op: openTakings, on: null } as const;
    const members = [...new Set<Actor>([held.placedBy, held.asked.by])].sort();
    return held.deeds.map(({ act, did, by, at }): Raised => {
      const said = { code: SAYS[did], values: { by } } as const;
      const item: Item<C.CopiesToldCode> = {
        ...about(state, ctx, held),
        kind: TOLD,
        key: act,
        summary: said,
        detail: said,
        door: [on ? { op: stopLockedCopies, on: null } : look],
        options: on ? [look] : [],
        raised: { at },
        deadline: null,
        addressed: [{ to: "administrators" }, ...members.map((member) => ({ to: "member", member }) as const)],
      };
      return { at, item };
    });
  });
}

const orderOf = ({ at, item }: Raised): string => `${at} ${item.key}`;
/** Each kind is raised by a producer of its own, since what keeps one item from being shown keeps back all that its
 *  producer gave. A position is the order of the last item answered, all of which its reader was told. */
// canon:s9eqwz — Every item carries a class and a catalogued kind of that class, or its producer's items are withheld and the producer named
export const producers = (state: State): readonly ItemProducerSpec[] =>
  (
    [
      ["locked_copies_wanted", WANTED, wanted],
      ["locked_copies_told", TOLD, told],
    ] as const
  ).map(([name, kind, raise]) => ({
    name,
    raises: [kind],
    async read(ctx, after, limit) {
      const all = (await raise(state, ctx))
        .map((one) => ({ ...one, order: orderOf(one) }))
        .filter(({ order }) => after === null || order > after)
        .toSorted((a, b) => (a.order < b.order ? -1 : a.order > b.order ? 1 : 0));
      const page = all.slice(0, limit);
      const last = page.at(-1);
      return accept({
        items: page.map(({ item }) => item),
        next: all.length > limit && last !== undefined ? last.order : null,
      });
    },
  }));
