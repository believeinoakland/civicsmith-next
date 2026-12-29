// The world of the feed's tests: capture with what it rests on, so that documents are held and their authority is asked
// of; another package that raises items; and the feed over them. What the composition root makes for it is made here of
// what a case says: which questions there are and who sees them, what stands above a thing, who declared an expertise,
// and what waits in the packages below.

import type { RequestsAnsweredReader } from "@civicsmith/kernel-authority";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { MEMBERS_PACKAGE, memberFacts, membersWithExpertise } from "@civicsmith/kernel-members";
import type { ItemHold, ItemKind, ItemRef, ReadItem } from "@civicsmith/kernel-notice";
import { declareItemKind, itemReader, registerItemProducer } from "@civicsmith/kernel-notice";
import { type CallContext, declareOp, type ForeignCode, provideOp } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import type { WorkRequest } from "@civicsmith/kernel-work";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import {
  actor,
  at,
  world as begin,
  type Given,
  packageName,
  START,
  starter,
  value,
  type Who,
  type World,
} from "@civicsmith/world";
import { capturingOf } from "@civicsmith/world/intake-capture";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import {
  type AskedOver,
  type AskedReader,
  type AskedRun,
  FEED_ITEMS,
  FEED_PACKAGE,
  type Feed,
  type FeedItem,
  type FeedWaiting,
  type MayBeAskedReader,
  memberRoute,
  type Named,
  readFeed,
  type SharedWithReader,
  startFeed,
} from "../../contract.ts";

/** Another package, whose items a case makes as it likes. */
const OTHER: PackageDeclaration<"meaning"> = {
  name: packageName("test-others"),
  scope: "meaning",
  tables: [],
  idKinds: [],
  dependsOn: [],
};
const lookAt = value(
  declareOp<{ readonly thing: string }, "one", null, "arguments_malformed", "authored">({
    owner: OTHER.name,
    name: "look_at_thing",
    classes: ["interface"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "authored",
    weight: { rung: "reversible", neverUndone: false, effectOutside: false },
    parse: (input) => ({ ok: true, value: input as { readonly thing: string } }),
  }),
);
const base = { owner: OTHER.name, aboutBody: false, machineWork: false, says: ["said"] } as const;
export const OTHERS = {
  toDo: value(
    declareItemKind({ ...base, name: "thing_to_do", id: "others-1", class: "to_do", resolves: [lookAt as never] }),
  ),
  noticed: value(declareItemKind({ ...base, name: "thing_noticed", id: "others-2", class: "noticed", setAside: true })),
  status: value(declareItemKind({ ...base, name: "thing_status", id: "others-3", class: "status" })),
  /** A to-do that names no act of its own. */
  general: value(
    declareItemKind({ ...base, name: "thing_to_end", id: "others-5", class: "to_do", resolves: "general_resolve" }),
  ),
  noticedToo: value(
    declareItemKind({ ...base, name: "thing_noticed_too", id: "others-4", class: "noticed", setAside: true }),
  ),
};

/** An item the other package holds. What is left out is about nothing much, raised at the start, told to all. */
export type Raised = {
  readonly kind: keyof typeof OTHERS;
  readonly key: string;
  readonly case?: ReadItem["case"];
  readonly subject?: ItemRef;
  readonly instances?: readonly string[];
  readonly raised?: Instant;
  readonly deadline?: ReadItem["deadline"];
  readonly addressed?: ReadItem["addressed"];
};
export const question = (id: string) => ({ kind: "question", id: id as Id<string> }) as const;
export const inProject = (id: string) => ({ kind: "project", id: id as Id<string> }) as const;
export const to = (member: string): ReadItem["addressed"] => [{ to: "member", member: actor(member) }];

export type FeedWorld = ReturnType<typeof world>;

/** What a case says of the world, which it may change at any moment. */
const saying = () => ({
  /** Questions, by id, with who may see each; everybody where that is left out. */
  questions: new Map<
    string,
    { readonly title: string; readonly state?: string; readonly seenBy?: readonly string[] }
  >(),
  titles: new Map<string, string>(),
  /** What stands one step above a thing, by its id. */
  above: new Map<string, readonly string[]>(),
  aboveFails: false,
  /** What happens while what stands above a thing is awaited. */
  meanwhile: null as (() => Promise<unknown>) | null,
  /** The requests to join that the caller answered. */
  answered: [] as ReturnType<RequestsAnsweredReader>,
  /** Why nothing that was asked for can be done any more. */
  over: null as AskedOver | null,
  /** Whether what is asked for stays with whoever asks it. */
  alone: false,
  /** Projects that what is asked concerns, though it doesn't name them. */
  drawing: [] as readonly string[],
  /** Who left which project, as "member project". */
  left: new Set<string>(),
  /** Whether the assistant could take what is asked; the runs it has, by request; what it was given; and the code it
   *  refuses with instead. No AI stands behind it. */
  assists: false,
  runs: new Map<string, AskedRun>(),
  given: [] as WorkRequest[],
  refusing: null as string | null,
  /** The feed's handle, once it has started. */
  handle: null as Feed | null,
  /** The waits for producers that were begun and not stopped. */
  waits: 0,
  expertise: new Map<string, readonly { readonly label: string; readonly confirmed: boolean }[]>(),
  founder: null as string | null,
  items: [] as Raised[],
  /** A refusal the other package answers with instead. */
  failing: null as string | null,
  waiting: {
    requests: [],
    invitations: [],
    administrators: [],
    ownerAdditions: [],
    ownerRemovals: [],
    expertise: [],
    ownerless: [],
    keys: [],
  } as { -readonly [K in keyof FeedWaiting]: ReturnType<FeedWaiting[K]> },
});
type Said = ReturnType<typeof saying>;

function otherItems(hold: ItemHold, said: Said): void {
  value(
    registerItemProducer(hold, {
      name: "others",
      raises: Object.values(OTHERS),
      async read(_ctx, after, limit) {
        if (said.failing !== null) return { ok: false, code: said.failing as ForeignCode };
        const from = after === null ? 0 : Number(after);
        const items = said.items.slice(from, from + limit).map((one) => {
          const subject = one.subject ?? { kind: "thing", id: one.key };
          const act = { op: lookAt as never, on: null };
          return {
            kind: OTHERS[one.kind] as ItemKind<string>,
            key: one.key,
            subject: { ...subject, title: null },
            instances: (one.instances ?? []).map((id) => ({ kind: "thing", id, title: null })),
            case: one.case ?? null,
            summary: { code: "said", values: {} },
            detail: { code: "said", values: {} },
            basis: { rests: [subject], derivation: null },
            door: null,
            options: one.kind === "status" ? [act] : [],
            raised: { at: one.raised ?? at(START) },
            deadline: one.deadline ?? null,
            addressed: one.addressed ?? ("all_who_see" as const),
          };
        });
        const next = from + limit < said.items.length ? String(from + limit) : null;
        return { ok: true, value: { items, next } };
      },
    }),
  );
}

/** What the ops on members that the feed calls answer. */
function memberOps(w: World, said: Said): void {
  const own = w.holds(MEMBERS_PACKAGE);
  // They hold labels to be the same one whatever their letter case.
  const isSame = (one: string, other: string): boolean => one.toLowerCase() === other.toLowerCase();
  const confirmed = [{ by: actor("ann"), at: at(START), withdrawnBy: null, withdrawnAt: null }];
  value(
    provideOp(
      own.ops,
      membersWithExpertise,
      async (_ctx, { label }) => ({
        ok: true,
        value: [...said.expertise]
          .filter(([who, held]) => w.here.members.get(who)?.active && held.some((one) => isSame(one.label, label)))
          .map(([who]) => actor(who)),
      }),
      null,
      null,
    ),
  );
  value(
    provideOp(
      own.ops,
      memberFacts,
      async (_ctx, { member }) => ({
        ok: true,
        value: {
          member,
          active: true,
          administrator: false,
          founder: false,
          capabilities: [],
          cover: null,
          expertise: (said.expertise.get(member) ?? []).map((one) => ({
            label: one.label as never,
            confirmations: one.confirmed ? confirmed : [],
          })),
        },
      }),
      null,
      null,
    ),
  );
}

const feedOf = (said: Said) =>
  starter("ui-feed", (w) => {
    const own = w.holds(FEED_PACKAGE);
    const { authority } = w;
    const seesQuestion = (ctx: CallContext, id: string): boolean => {
      const held = said.questions.get(id);
      return held !== undefined && (held.seenBy?.includes(ctx.caller) ?? true);
    };
    const named = async (ctx: CallContext, id: string): Promise<Named | null> => {
      const asked = said.questions.get(id);
      if (asked !== undefined)
        return seesQuestion(ctx, id)
          ? { kind: "question", title: asked.title, state: asked.state ?? "open", final: false }
          : null;
      if (w.here.projects.has(id))
        return authority.sees(ctx, id as Id<string>)
          ? { kind: "project", title: `Project ${id}`, state: "active", final: false }
          : null;
      return heldAndVisible(w.reader, ctx, id as Id<string>).ok
        ? { kind: "document", title: said.titles.get(id) ?? null }
        : null;
    };
    /** What a request asks here: some things, by their ids, and a member's words. */
    const asked: AskedReader = async (ctx, { ask, subject }) => {
      const { of, words } = ask as { readonly of: readonly string[]; readonly words: string };
      const [about = null] = await Promise.all(of.map((id) => named(ctx, id)));
      for (const id of of) if ((await named(ctx, id)) === null) return null;
      return about === null
        ? null
        : {
            says: "hypotheses",
            subject: { kind: about.kind, id: of[0] ?? "", title: about.title },
            case: about.kind === "question" ? question(of[0] ?? "") : null,
            words,
            names: subject === null ? of : [...of, subject],
            over: said.over,
          };
    };
    const sharedWith: SharedWithReader = async (_, { ask }) => {
      const { of } = ask as { readonly of: readonly string[] };
      const named = of.filter((id) => w.here.projects.has(id));
      return said.alone ? null : [...named, ...said.drawing].map((id) => id as Id<string>);
    };
    /** Whether a member who isn't calling sees all that. */
    const mayBeAsked: MayBeAskedReader = async (_, member, { ask }) =>
      (ask as { readonly of: readonly string[] }).of.every((id) =>
        w.here.projects.has(id)
          ? authority.joined(id as Id<string>, member)
          : (said.questions.get(id)?.seenBy?.includes(member) ?? true),
      );
    const everywhere = (ctx: CallContext) => ctx.sight.projects === "all";
    const handle = value(
      startFeed({
        store: own.store,
        ops: own.ops,
        record: own.record(),
        scheduler: own.scheduler,
        items: own.items(Object.values(FEED_ITEMS)),
        reader: itemReader(w.catalog),
        provenance: provenanceOf(w),
        contribute: authority.contribute,
        position: authority.position,
        owners: authority.owners,
        joined: authority.joined,
        lastJoined: (project, member) =>
          authority.joined(project, member) || said.left.has(`${member} ${project}`) ? at(START) : null,
        hidden: authority.hidden,
        custody: () => ({
          administrators: [...w.here.members]
            .filter(([, one]) => one.administers && one.active)
            .map(([who]) => actor(who))
            .sort(),
          founder: said.founder === null ? null : actor(said.founder),
        }),
        activeMember: authority.activeMember,
        waiting: Object.fromEntries(
          Object.keys(said.waiting).map((name) => [name, () => said.waiting[name as keyof FeedWaiting]]),
        ) as never as FeedWaiting,
        answered: () => said.answered,
        named,
        above: async (ctx, of) => {
          if (said.aboveFails) throw new Error("what stands above could not be read");
          await said.meanwhile?.();
          const all = said.above.get(of.id) ?? [];
          const seen = await Promise.all(
            all.map(async (id) => {
              const kind = said.questions.has(id) ? ("question" as const) : ("project" as const);
              const one: Named | null = everywhere(ctx)
                ? { kind, title: id, state: "active", final: false }
                : await named(ctx, id);
              return one === null || one.kind === "document" ? null : { ...one, id: id as Id<string>, depth: 1 };
            }),
          );
          return { above: seen.filter((one) => one !== null), leftOut: seen.includes(null) };
        },
        patience: () => {
          said.waits += 1;
          return {
            over: new Promise(() => {}),
            stop: () => {
              said.waits -= 1;
            },
          };
        },
        zone: () => "America/Los_Angeles",
        clock: w.clock,
        randomness: w.randomness,
        asked,
        sharedWith,
        mayBeAsked,
        run: async (_, request) => said.runs.get(request) ?? null,
        assists: () => async () => said.assists,
        demandKnown: w.demandKnown,
      }),
    );
    said.handle = handle;
    const route = memberRoute(handle);
    if (route.route === "member")
      route.registered(async (_, request) => {
        said.given.push(request);
        if (said.refusing !== null) return { ok: false, code: said.refusing as ForeignCode };
        said.runs.set(request.id, { run: `run of ${request.id}`, stands: "waits", says: "run_estimate" });
        return { ok: true, value: true };
      });
    return handle;
  });

export function world(state: DurableObjectState, env: CasesEnv, given: Given = {}) {
  const w = begin(state, env, given);
  const said = saying();
  capturingOf(w);
  memberOps(w, said);
  otherItems(w.holds(OTHER).items(Object.values(OTHERS)), said);
  feedOf(said)(w);
  /** The caller's whole feed, in the usual order. */
  const feed = async (who: Who, order: "usual" | "raised" | "due" | "case" | "kind" = "usual") =>
    (await w.done(who, readFeed, { order, class: null, after: null, limit: 200 })).items;
  /** The items of one kind in the caller's feed. */
  const ofKind = async (who: Who, kind: { readonly description: { readonly name: string } }) =>
    (await feed(who)).filter((one) => one.kind === kind.description.name);
  // The world itself, since the starters know it by itself.
  return Object.assign(w, { said, feed, ofKind });
}
/** The keys of items, by which a case names them. */
export const keys = (items: readonly FeedItem[]): readonly string[] =>
  items.map(({ id }) => id.slice(id.indexOf(":") + 1));
