// The kinds of item the feed raises itself, and their producers: tasks, and what `kernel/authority` and
// `kernel/credentials` hold that waits for a member and cannot raise, being below `kernel/notice`. Each is read from
// its owner as the feed is read.
import {
  agreeOwner,
  answerRequest,
  confirmExpertise,
  endorseAdministrator,
  joinProject,
  rescueProject,
  voteAdministratorRemoval,
  voteOwnerRemoval,
} from "@civicsmith/kernel-authority";
import { setKeyStatus } from "@civicsmith/kernel-credentials";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import {
  type Addressee,
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
  type ItemRef,
  type ItemWords,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { determineAuthority } from "@civicsmith/kernel-provenance";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ASKED_OVER, ASKED_SAYS, RUN_SAYS } from "./asked.ts";
import { type Held, listedFor, mayOf, mayTake, runOf, toldOf } from "./asked-whose.ts";
import {
  askForCheck,
  forwardAsked,
  forwardTask,
  letGoAsked,
  PACKAGE_NAME,
  putTaskAside,
  recordCheck,
  startAssistantOn,
  takeAsked,
  takeCheck,
} from "./declare.ts";
import { checkOf, isReached } from "./inbox.ts";
import { subjectSeen } from "./reads.ts";
import { isSession, positionAt, type State, seesBundle, whereOf } from "./state.ts";
import { TASK } from "./tables.ts";
import { historyOf, holderOf, projectSeen, type Task, tasks } from "./tasks.ts";
import { accept, byText, must, refuse } from "./values.ts";

/** `n` is the number of the kind's catalog id, never given to another kind: what members did with items is kept under
 *  it. */
const kind = <const Code extends string>(
  n: number,
  name: string,
  says: readonly Code[],
  resolves: readonly AnyOp[] | "general_resolve" | "status",
): ItemKind<Code> =>
  must(
    declareItemKind<Code>({
      owner: PACKAGE_NAME,
      name,
      id: `feed-${n}`,
      aboutBody: false,
      machineWork: false,
      says,
      ...(resolves === "status" ? { class: "status" as const } : { class: "to_do" as const, resolves }),
    }),
    `the kind of item ${name}`,
  );

/** The sentence of what another member asked, beside the one of what the reader did. */
const byOther = <Says extends C.AskedSays>(says: Says): `by_${Says}` => `by_${says}`;

export const FEED_ITEMS: typeof C.FEED_ITEMS = Object.freeze({
  authorityUndetermined: kind(
    1,
    "authority_undetermined",
    ["undetermined", "detail", "from_receipt"],
    [determineAuthority, forwardTask, putTaskAside],
  ),
  checkAsked: kind(2, "check_asked", ["asked", "taken_by_you", "passed_to_you", "asked_by"], [takeCheck, recordCheck]),
  checkUntaken: kind(3, "check_untaken", ["untaken", "asked_by"], "status"),
  joinAsked: kind(4, "join_asked", ["asks_to_join", "from_request"], [answerRequest]),
  ballotOpen: kind(
    5,
    "ballot_open",
    [
      "administrator_proposed",
      "administrator_removal",
      "owner_proposed",
      "owner_removal",
      "standing",
      "unacted",
      "enough",
    ],
    [endorseAdministrator, voteAdministratorRemoval, agreeOwner, voteOwnerRemoval],
  ),
  expertiseDeclared: kind(6, "expertise_declared", ["declared", "from_member"], "status"),
  projectOwnerless: kind(7, "project_ownerless", ["no_active_owner", "from_project"], "status"),
  // The operator may revoke a key by the act that approves one, and no act open to a machine may resolve a To-do.
  // canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
  keyPending: kind(8, "key_pending", ["pending", "from_member"], "status"),
  // What says that it is done is its member alone: no later act, and no run's end, is taken for it.
  // canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
  workAsked: kind(
    10,
    "work_asked",
    [...ASKED_SAYS, ...ASKED_SAYS.map(byOther), ...ASKED_OVER, ...RUN_SAYS, "passed_on"],
    "general_resolve",
  ),
  // Nobody of those told has to take it, so it is no to-do, and each may mute it.
  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  workToTake: kind(11, "work_to_take", ASKED_SAYS.map(byOther), "status"),
  projectInvited: kind(9, "project_invited", ["invited", "from_invitation"], [joinProject]),
});

// ---- the parts of an item ----

/** A key made of several things, or of one that may be long. */
const keyOf = (...of: readonly string[]): string => sha256(of.join("\n"));
const words = <Code extends string>(code: Code, values: ItemWords<Code>["values"] = {}): ItemWords<Code> => ({
  code,
  values,
});
const on = (op: AnyOp, ref: ItemRef | null): ItemAct<AnyOp> => ({ op, on: ref });
const project = (id: Id<string>): ItemRef => ({ kind: "project", id });
const member = (id: Actor): ItemRef => ({ kind: "member", id });
const named = (ref: ItemRef, title: string | null = null) => ({ ...ref, title });
/** What every item here is alike in: it is about one thing, is due by no day, and says how it was read. */
const derived = <Code extends string>(ref: ItemRef, how: ItemWords<Code>) =>
  ({ instances: [], basis: { rests: [ref], derivation: { shown: true, how } }, options: [], deadline: null }) as const;

/** A producer of a list that is read whole and answered in pages, each thing at an order of its own that stays. */
const listed = (
  state: State,
  name: string,
  raises: readonly ItemKind<string>[],
  read: (ctx: CallContext) => readonly { readonly order: string; readonly item: () => Promise<Item | null> }[],
): ItemProducerSpec => ({
  name,
  raises,
  async read(ctx, after, limit) {
    let from = "";
    if (after !== null) {
      const where = whereOf(state, name, ctx, after);
      if (!where.ok) return refuse(where.code as string as ForeignCode);
      from = where.value;
    }
    // Nothing waits for a caller that is no member's own session.
    const all = (isSession(ctx) ? read(ctx) : [])
      .filter(({ order }) => order > from)
      .sort((one, other) => byText(one.order, other.order));
    const page = all.slice(0, limit);
    const last = page.at(-1);
    const items = (await Promise.all(page.map(({ item }) => item()))).filter((item) => item !== null);
    return accept({
      items,
      next: all.length > page.length && last !== undefined ? positionAt(state, name, ctx, last.order) : null,
    });
  },
});
const orderOf = (at: Instant, key: string): string => `${at} ${key}`;
const only = (item: Item) => async (): Promise<Item> => item;

// ---- tasks ----

/** The line by which a task was passed on to whoever has it, or `null` where nobody passed it on: they took it
 *  themself, or it was routed to them. */
function passedTo(state: State, task: Task, holder: Actor | null): C.TaskLine | null {
  const last = holder === null ? undefined : historyOf(state, task).findLast(({ to }) => to === holder);
  return last?.did === "forwarded" ? last : null;
}
/** A document's task, whose issuer the member determines, or passes on. */
// canon:y0cd3w — An undetermined authority raises a task
function authorityItem(state: State, ctx: CallContext, task: Task, holder: Actor | null, title: string | null): Item {
  const { subject, made, task: id } = task;
  const passed = passedTo(state, task, holder);
  const focus = projectSeen(state, ctx, id);
  const values = { from: passed?.by ?? null, note: passed?.note ?? null };
  return {
    ...derived(subject, words("from_receipt")),
    kind: FEED_ITEMS.authorityUndetermined,
    key: id,
    subject: named(subject, title),
    case: focus === null ? null : { kind: "project", id: focus },
    summary: words("undetermined"),
    detail: words("detail", values),
    door: [
      on(determineAuthority, subject),
      on(forwardTask, { kind: "task", id }),
      on(putTaskAside, { kind: "task", id }),
    ],
    raised: { at: made },
    addressed: holder === null ? "nobody_yet" : [{ to: "member", member: holder }],
  };
}
/** A check as those asked are told of it, or as whoever took it or was passed it is. */
function askedItem(state: State, ctx: CallContext, task: Task, holder: Actor | null, title: string | null): Item {
  const { subject, task: id } = task;
  const { by, at, expertise, note } = checkOf(state, task);
  const focus = projectSeen(state, ctx, id);
  const ref = { kind: "task", id };
  const passed = passedTo(state, task, holder);
  const asks = { by, expertise, note };
  // canon:q8d9qp — An item's summary is in the record's voice and invents nothing
  const said =
    passed === null
      ? words(holder === null ? "asked" : "taken_by_you", asks)
      : words("passed_to_you", { ...asks, from: passed.by, said: passed.note });
  return {
    // Said alike to all: who owns the project tells of it, and some of those reached may not see it.
    // canon:z00r6r — Sight: discoverable and hidden
    ...derived(subject, words("asked_by", { by })),
    kind: FEED_ITEMS.checkAsked,
    key: id,
    subject: named(subject, title),
    case: focus === null ? null : { kind: "project", id: focus },
    summary: said,
    detail: said,
    door: [on(holder === null ? takeCheck : recordCheck, ref)],
    options: holder === null ? [] : [on(forwardTask, ref), on(putTaskAside, ref)],
    raised: { at },
    addressed: holder === null ? [{ to: "expertise", label: expertise }] : [{ to: "member", member: holder }],
  };
}
/** The same check as the owner who asked is told of it, while nobody has it. */
// canon:v1cqjq — A project owner may ask for a check by naming an expertise
function untakenItem(state: State, ctx: CallContext, task: Task, title: string | null): Item {
  const { subject, task: id } = task;
  const { by, at, expertise, reached } = checkOf(state, task);
  const focus = projectSeen(state, ctx, id);
  const said = words("untaken", { expertise, reached });
  return {
    ...derived(subject, words("asked_by", { by })),
    kind: FEED_ITEMS.checkUntaken,
    key: id,
    subject: named(subject, title),
    case: focus === null ? null : { kind: "project", id: focus },
    summary: said,
    detail: said,
    door: null,
    options: [on(putTaskAside, { kind: "task", id }), on(askForCheck, null)],
    raised: { at },
    addressed: [{ to: "member", member: by }],
  };
}

/** The caller's tasks: those they have, those nobody has, and the checks they were asked for or asked for themselves.
 *  Another's are not among them, though an administrator may handle one they see elsewhere. */
function tasksFor(state: State, ctx: CallContext) {
  const open = tasks(state, sql`SELECT * FROM ${TASK} WHERE closed IS NULL ORDER BY n`).filter(
    ({ ended, subject }) => ended === null && seesBundle(state, ctx, subject.id),
  );
  return open.flatMap((task) => {
    const holder = holderOf(state, task);
    const with_ = (order: string, make: (title: string | null) => Item) => ({
      order,
      item: async () => {
        const subject = await subjectSeen(state, ctx, task.subject);
        return subject === null ? null : make(subject.title);
      },
    });
    const at = orderOf(task.made, task.task);
    if (task.kind === "authority_undetermined")
      return holder === null || holder === ctx.caller
        ? [with_(`${at} 1`, (title) => authorityItem(state, ctx, task, holder, title))]
        : [];
    const isAsked = holder === ctx.caller || (holder === null && isReached(state, task, ctx.caller));
    const isUntaken = holder === null && checkOf(state, task).by === ctx.caller;
    return [
      ...(isAsked ? [with_(`${at} 1`, (title) => askedItem(state, ctx, task, holder, title))] : []),
      ...(isUntaken ? [with_(`${at} 2`, (title) => untakenItem(state, ctx, task, title))] : []),
    ];
  });
}

// ---- what the kernel holds ----

const joins = (state: State) => (ctx: CallContext) =>
  state.given.waiting.requests(ctx).map(({ project: id, name, member: who, comment, at }) => {
    const said = words("asks_to_join", { member: who, project: name, comment });
    const key = keyOf(id, who, at);
    return {
      order: orderOf(at, key),
      item: only({
        ...derived(project(id), words("from_request", { member: who })),
        kind: FEED_ITEMS.joinAsked,
        key,
        subject: named(project(id), name),
        case: { kind: "project", id },
        summary: said,
        detail: said,
        door: null,
        raised: { at },
        addressed: [{ to: "owners", project: id }],
      }),
    };
  });

// canon:s2acrc — An invited member joins by their own act
const invitations = (state: State) => (ctx: CallContext) =>
  state.given.waiting.invitations(ctx).map(({ project: id, name, by, at }) => {
    const said = words("invited", { by, project: name });
    const key = keyOf(id, at);
    return {
      order: orderOf(at, key),
      item: only({
        ...derived(project(id), words("from_invitation", { by })),
        kind: FEED_ITEMS.projectInvited,
        key,
        subject: named(project(id), name),
        case: { kind: "project", id },
        summary: said,
        detail: said,
        door: null,
        raised: { at },
        addressed: [{ to: "member", member: ctx.caller }],
      }),
    };
  });

type Tally = ReturnType<C.FeedWaiting["ownerRemovals"]>[number]["tally"];
/** How a ballot stands: nobody has acted, some have, or as many as it needs, so that it carries at one more act. */
const standingOf = ({ acted, needed }: Tally) =>
  acted.length === 0 ? "unacted" : acted.length < needed ? "standing" : "enough";
/** An open ballot, told to each who may still act, with who has acted and for whom it waits, as its tally names them; of
 *  a removal, with the reason given. */
// canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
// canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
// canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
function ballot(
  ctx: CallContext,
  code: "administrator_proposed" | "administrator_removal" | "owner_proposed" | "owner_removal",
  op: AnyOp,
  about: { readonly ref: ItemRef; readonly title: string | null; readonly project: Id<string> | null },
  who: string,
  {
    by,
    at,
    tally,
    ...given
  }: { readonly by: Actor; readonly at: Instant; readonly tally: Tally; readonly reason?: string | null },
) {
  const [first, ...others] = tally.awaited.map((one): Addressee => ({ to: "member", member: one }));
  if (first === undefined || !tally.awaited.includes(ctx.caller)) return [];
  const { ref, title, project: of } = about;
  const key = keyOf(code, ref.id, who);
  const counted = { acted: tally.acted.length, needed: tally.needed };
  return [
    {
      order: orderOf(at, key),
      item: only({
        ...derived(ref, words(code)),
        basis: { rests: [ref], derivation: null },
        kind: FEED_ITEMS.ballotOpen,
        key,
        subject: named(ref, title),
        case: of === null ? "installation" : { kind: "project", id: of },
        summary: words(code, {
          who,
          by,
          project: title,
          ...counted,
          ...(given.reason !== undefined && { reason: given.reason }),
        }),
        detail: words(standingOf(tally), {
          ...counted,
          eligible: tally.eligible,
          voted: tally.acted.join(", "),
          awaited: tally.awaited.join(", "),
        }),
        door: [on(op, ref)],
        raised: { at },
        addressed: [first, ...others],
      }),
    },
  ];
}
const ballots = (state: State) => (ctx: CallContext) => {
  const { administrators, ownerAdditions, ownerRemovals } = state.given.waiting;
  const team = administrators(ctx).flatMap((one) => {
    if (one.kind === "administrator_removal")
      return ballot(
        ctx,
        one.kind,
        voteAdministratorRemoval,
        { ref: member(one.member), title: null, project: null },
        one.member,
        one,
      );
    const { candidate } = one;
    const ref = "member" in candidate ? member(candidate.member) : { kind: "invitee", id: String(candidate.cover) };
    return ballot(ctx, one.kind, endorseAdministrator, { ref, title: null, project: null }, ref.id, one);
  });
  const owners = [
    ...ownerAdditions(ctx).map((one) => ({ one, code: "owner_proposed", op: agreeOwner }) as const),
    ...ownerRemovals(ctx).map((one) => ({ one, code: "owner_removal", op: voteOwnerRemoval }) as const),
  ].flatMap(({ one, code, op }) =>
    ballot(ctx, code, op, { ref: project(one.project), title: one.name, project: one.project }, one.member, one),
  );
  return [...team, ...owners];
};

const expertise = (state: State) => (ctx: CallContext) =>
  state.given.waiting.expertise(ctx).map(({ member: who, label, at }) => {
    const key = keyOf(who, label);
    const said = words("declared", { member: who, expertise: label });
    return {
      order: orderOf(at, key),
      item: only({
        ...derived(member(who), words("from_member", { member: who })),
        kind: FEED_ITEMS.expertiseDeclared,
        key,
        subject: named(member(who)),
        case: "installation",
        summary: said,
        detail: said,
        door: [on(confirmExpertise, member(who))],
        raised: { at },
        addressed: [{ to: "administrators" }],
      }),
    };
  });

/** Told to all who see it as a Status item: only an administrator can give the project an owner, and its members are to
 *  know that it has none. */
const ownerless = (state: State) => (ctx: CallContext) =>
  state.given.waiting.ownerless(ctx).map(({ project: id, name, since }) => {
    const said = words("no_active_owner", { project: name });
    return {
      order: orderOf(since, id),
      item: only({
        ...derived(project(id), words("from_project")),
        kind: FEED_ITEMS.projectOwnerless,
        key: keyOf(id, since),
        subject: named(project(id), name),
        case: { kind: "project", id },
        summary: said,
        detail: said,
        door: [on(rescueProject, project(id))],
        raised: { at: since },
        addressed: "all_who_see",
      }),
    };
  });

// canon:t9ncqh — A signing key is registered only to an enrolled, active member
const keys = (state: State) => (ctx: CallContext) =>
  state.given.waiting.keys(ctx).map(({ key: id, kind: form, member: who, registeredBy, at }) => {
    const key = keyOf(who, id, at);
    const said = words("pending", { member: who, by: registeredBy, form });
    return {
      order: orderOf(at, key),
      item: only({
        ...derived(member(who), words("from_member", { member: who })),
        kind: FEED_ITEMS.keyPending,
        key,
        subject: named({ kind: "signing_key", id }),
        case: "installation",
        summary: said,
        detail: said,
        door: [on(setKeyStatus, { kind: "signing_key", id })],
        raised: { at },
        addressed: [{ to: "administrators" }],
      }),
    };
  });

// ---- work asked for ----

/** A request for work, as whoever has it meets it: what was asked, by whom, of what, in their words; and why it can't be
 *  done any more, or how the assistant's run for it stands. As the others meet it who may take it, while nobody has: that,
 *  and the act of taking it. `null` for what the caller isn't told of or can do nothing with: one that another took; one
 *  that nobody can do now, for whoever hasn't it; and, while the assistant works on it, for whoever has it. One marked
 *  done is told to whoever asked it and whoever had it. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
// canon:1s6kfb — Every capability works fully without the assistant, and the assistant is never silently degraded
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
async function workItem(
  state: State,
  ctx: CallContext,
  held: Held,
  assists: ReturnType<C.AssistsReader>,
): Promise<Item | null> {
  const told = await toldOf(state, ctx, held, true);
  if (told === null) return null;
  const { has, isTaken } = told;
  // One truth for all who are told of it: it is whoever asked's until another takes it, and nobody's only once they
  // can't act on it any more.
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  const isOf = has === null ? null : ([{ to: "member", member: has }] as const);
  const { says, subject, over, words: own, case: under } = told.asked;
  const isMine = held.asker === ctx.caller;
  const said = isMine ? says : byOther(says);
  const values = { words: own, ...(!isMine && { by: held.asker }) };
  const item = {
    key: held.request,
    subject,
    instances: [],
    case: under,
    summary: words(said, values),
    basis: { rests: [{ kind: subject.kind, id: subject.id }], derivation: null },
    door: null,
    raised: { at: held.at },
    deadline: null,
  } as const;
  if (has !== ctx.caller && !held.done)
    return !isMine && over === null && mayTake(ctx, told)
      ? {
          ...item,
          kind: FEED_ITEMS.workToTake,
          detail: item.summary,
          options: [on(takeAsked, null)],
          addressed: isOf ?? "all_who_see",
        }
      : null;
  if (isOf === null) return null;
  // Of one marked done it is told what it was, whatever became of a run.
  const run = held.done ? null : await runOf(state, ctx, held, says);
  if (run?.stands === "works") return null;
  const { last } = held;
  const from = isTaken && last?.did === "forwarded" ? last.by : null;
  const may = await mayOf(ctx, told, run, assists);
  const options = [
    ...(may.start ? [on(startAssistantOn, null)] : []),
    ...(may.take ? [on(takeAsked, null)] : []),
    ...(may.passOn ? [on(forwardAsked, null)] : []),
    ...(may.letGo ? [on(letGoAsked, null)] : []),
  ];
  return {
    ...item,
    kind: FEED_ITEMS.workAsked,
    detail: words(over ?? run?.says ?? (from === null ? said : "passed_on"), {
      ...values,
      ...(run?.stands === "ended" && { proposed: run.proposed }),
      ...(from !== null && { from }),
    }),
    options,
    addressed: isOf,
  };
}
const worksAsked = (state: State) => (ctx: CallContext) => {
  const assists = state.given.assists(ctx);
  return listedFor(state, ctx).map((held) => ({
    order: orderOf(held.at, held.request),
    item: () => workItem(state, ctx, held, assists),
  }));
};

/** One producer for each owner that is read, so that one that fails takes nothing from the others. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
export const producers = (state: State): readonly ItemProducerSpec[] => {
  const all = FEED_ITEMS;
  return [
    listed(state, "feed_tasks", [all.authorityUndetermined, all.checkAsked, all.checkUntaken], (ctx) =>
      tasksFor(state, ctx),
    ),
    listed(state, "feed_joins", [all.joinAsked], joins(state)),
    listed(state, "feed_invitations", [all.projectInvited], invitations(state)),
    listed(state, "feed_ballots", [all.ballotOpen], ballots(state)),
    listed(state, "feed_expertise", [all.expertiseDeclared], expertise(state)),
    listed(state, "feed_ownerless", [all.projectOwnerless], ownerless(state)),
    listed(state, "feed_asked", [all.workAsked, all.workToTake], worksAsked(state)),
    listed(state, "feed_keys", [all.keyPending], keys(state)),
  ];
};
