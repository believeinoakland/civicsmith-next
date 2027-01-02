// What members are told of a taking: a To-do for the administrators who can agree, and a Status for each step to everyone
// who has a part in it. Each is worked out at every reading, under the caller's own sight.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { declareItemKind, type Item, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { dayOf } from "./acts.ts";
import {
  agreeToLockedCopies,
  makeMyLawyersFile,
  myLawyersFiles,
  openTakings,
  PACKAGE_NAME,
  stopLockedCopies,
  stopMyLawyersFile,
  stopToldFile,
  toldFiles,
} from "./declare.ts";
import { mayStopOwn, type OwnDid, ownOf, ownStands } from "./own.ts";
import { factsOf, hasPart, holdSeen, ownFacts, projectOf } from "./sight.ts";
import type { State } from "./state.ts";
import { type Did, endedAt, type Held, mayStop, spanOf, standsNow, takingsHeld } from "./states.ts";
import { toldTo } from "./team-told.ts";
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
    says: [
      "copies_asked",
      "copies_agreed",
      "copies_downloaded",
      "copies_stopped",
      "copies_ended",
      "copies_for_team",
      "copies_for_team_stopped",
    ],
    class: "status",
  }),
  "the kind of item for a step of a taking",
);
const OWN_TOLD = must(
  declareItemKind<C.OwnFileToldCode>({
    ...base,
    name: "own_lawyers_file",
    id: "held-copies-3",
    says: ["own_file_offered", "own_file_made", "own_file_downloaded", "own_file_stopped"],
    class: "status",
  }),
  "the kind of item for a member's own file",
);
export const HELD_COPIES_ITEMS: typeof C.HELD_COPIES_ITEMS = Object.freeze([WANTED, TOLD, OWN_TOLD] as const);

type Raised = { readonly at: Instant; readonly item: Item };
/** What an item says of the taking it is about: by its id alone, and the project only to who sees the hold and may name
 *  that. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
function about(
  state: State,
  ctx: CallContext,
  held: Held,
  thing: { readonly kind: string; readonly id: Id<string> } = { kind: "locked_copies_taking", id: held.taking },
) {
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
/** From which day to which a file can be downloaded, or could have been. */
const daysOf = (state: State, { from, until }: Pick<C.ToldFile, "from" | "until">) => ({
  from: dayOf(state, from),
  until: dayOf(state, until),
});
/** A step is told to all who have a part, the one whose act it was among them: an act made in somebody's name is so seen by
 *  them. And so is that one ended since a member was deactivated while it waited, but not who. */
async function told(state: State, ctx: CallContext): Promise<readonly Raised[]> {
  const mine = takingsHeld(state).filter((held) => hasPart(ctx, held));
  const all = await Promise.all(
    mine.map(async (held) => ({ held, on: mayStop(standsNow(state, held, await factsOf(state, held)).stands) })),
  );
  const steps = all.flatMap(({ held, on }) => {
    const look = { op: openTakings, on: null } as const;
    const members = [...new Set<Actor>([held.placedBy, held.asked.by])].sort();
    const raised = (key: string, said: Item<C.CopiesToldCode>["summary"], at: Instant): Raised => {
      const item: Item<C.CopiesToldCode> = {
        ...about(state, ctx, held),
        kind: TOLD,
        key,
        summary: said,
        detail: said,
        door: [on ? { op: stopLockedCopies, on: null } : look],
        options: on ? [look] : [],
        raised: { at },
        deadline: null,
        addressed: [{ to: "administrators" }, ...members.map((member) => ({ to: "member", member }) as const)],
      };
      return { at, item };
    };
    const ended = endedAt(state, held);
    return [
      ...held.deeds.map(({ act, did, by, at }) => raised(act, { code: SAYS[did], values: { by } }, at)),
      ...(ended === null || held.agreed === null
        ? []
        : [
            raised(`${held.taking}.ended`, { code: "copies_ended", values: daysOf(state, spanOf(held.agreed)) }, ended),
          ]),
    ];
  });
  return [...steps, ...toTeam(state, ctx)];
}

/** To every other member, where nobody would be told but who asked and who agreed: that a file for a lawyer is being made,
 *  and when it can be downloaded; and that it was stopped, or ended since a member was deactivated. By whom, why and for
 *  which dispute isn't said, nor how often it was downloaded, and that to who may see the hold too; what it is about has an
 *  id that names no taking. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function toTeam(state: State, ctx: CallContext): readonly Raised[] {
  return toldTo(state, ctx).flatMap(({ file: { file, from, until, may }, agreedAt, stoppedAt, endedAt: ended }) => {
    const thing = { kind: "lawyers_file", id: file } as const;
    const look = { op: toldFiles, on: null } as const;
    const raised = (key: string, code: C.CopiesToldCode, at: Instant): Raised => {
      const said = { code, values: daysOf(state, { from, until }) } as const;
      const item: Item<C.CopiesToldCode> = {
        ...{ kind: TOLD, key, subject: { ...thing, title: null }, instances: [], case: null },
        ...{ basis: { rests: [thing], derivation: null }, summary: said, detail: said },
        ...{ door: [may.stop ? { op: stopToldFile, on: null } : look], options: may.stop ? [look] : [] },
        ...{ raised: { at }, deadline: null, addressed: "all_who_see" },
      };
      return { at, item };
    };
    return [
      raised(`${file}.team`, "copies_for_team", agreedAt),
      ...(stoppedAt === null ? [] : [raised(`${file}.team-stopped`, "copies_for_team_stopped", stoppedAt)]),
      ...(ended === null ? [] : [raised(`${file}.team-ended`, "copies_ended", ended)]),
    ];
  });
}

const OWN_SAYS: Readonly<Record<OwnDid, C.OwnFileToldCode>> = {
  made: "own_file_made",
  downloaded: "own_file_downloaded",
  stopped: "own_file_stopped",
};
/** To a member alone: that a file was made for a lawyer, from which something stayed out that they may see; and each step of
 *  a file of their own, so that one made in their name is seen by them. Nobody else is told of either, nor that anybody
 *  was: it would tell who may see a source. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
async function toldOwn(state: State, ctx: CallContext): Promise<readonly Raised[]> {
  if (ctx.class !== "interface") return [];
  const look = { op: myLawyersFiles, on: null } as const;
  const all = await Promise.all(
    ownOf(state, ctx.caller).map(async (own) => ({
      own,
      ...ownStands(state, own, await ownFacts(state, ctx, own.held)),
    })),
  );
  return all.flatMap(({ own, stands }) => {
    const { file, held, member, toldAt, deeds } = own;
    const raised = (key: string, code: C.OwnFileToldCode, at: Instant, act: Item["options"][number] | null): Raised => {
      const said = { code, values: {} } as const;
      const item: Item<C.OwnFileToldCode> = {
        ...about(state, ctx, held, { kind: "own_lawyers_file", id: file }),
        kind: OWN_TOLD,
        key,
        summary: said,
        detail: said,
        door: [act ?? look],
        options: act === null ? [] : [look],
        raised: { at },
        deadline: null,
        addressed: [{ to: "member", member }],
      };
      return { at, item };
    };
    const stop = mayStopOwn(own, stands) ? ({ op: stopMyLawyersFile, on: null } as const) : null;
    const make = stands === "offered" ? ({ op: makeMyLawyersFile, on: null } as const) : null;
    return [
      raised(file, "own_file_offered", toldAt, make),
      ...deeds.map(({ act, did, at }) => raised(act, OWN_SAYS[did], at, stop)),
    ];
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
      ["own_lawyers_file", OWN_TOLD, toldOwn],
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
