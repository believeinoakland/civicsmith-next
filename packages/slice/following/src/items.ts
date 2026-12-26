// What members are told, each item worked out as it is read, under the reader's own sight. Two producers: one goes
// through the settled readings in the order they were settled, the other through what stands, by id. Neither order
// moves as things are read.
import { captureAddress } from "@civicsmith/intake-gathering";
import { compareCaptures } from "@civicsmith/intake-interpretation";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemCase,
  type ItemKind,
  type ItemKindSpec,
  type ItemProducerSpec,
  type ItemRef,
  type ItemSubject,
  type ItemWords,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import {
  compareVersions,
  type FollowedId,
  followLooks,
  giveReading,
  interestRowsOf,
  type NotRead,
  portalEntries,
  type ReadingsTold,
  readFollowNow,
  readingsSettledAfter,
  type SettledPosition,
  toldOf,
} from "@civicsmith/slice-follow-readings";
import { declareNorm, type NormId, normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { followSubject, PACKAGE_NAME, policyVersions, setFollowEnd, stopFollow, takeOverFollow } from "./declare.ts";
import { pauseNow } from "./reads.ts";
import { projectsSeeing } from "./slot.ts";
import {
  askedOf,
  isOurs,
  joins,
  type Kept,
  keptOf,
  orderAfter,
  positionAt,
  type State,
  seesProject,
  standsNow,
} from "./state.ts";
import { FOLLOWED } from "./tables.ts";
import { type News, type Told, toldBy } from "./tellings.ts";
import { accept, must, refuse } from "./values.ts";

// ---- the kinds ----

type SpecOf<S> = S extends unknown ? Omit<S, "owner" | "machineWork"> : never;
const kind = <K extends string>(spec: SpecOf<ItemKindSpec<K>>): ItemKind<K> =>
  must(
    declareItemKind({ owner: PACKAGE_NAME, machineWork: false, ...spec } as unknown as ItemKindSpec<K>),
    `the kind of item ${spec.name}`,
  );

// An id is never given to another kind: what members did with items is kept under it.
export const FOLLOW_CHANGED: typeof C.FOLLOW_CHANGED = kind({
  name: "follow_changed",
  id: "following-1",
  class: "noticed",
  setAside: true,
  aboutBody: true,
  says: [
    "rows_changed",
    "reads_otherwise",
    "differs_untold",
    "removed",
    "newly_listed",
    "by_comparison",
    "by_two_looks",
  ],
});
export const POLICY_CHANGED: typeof C.POLICY_CHANGED = kind({
  name: "policy_changed",
  id: "following-2",
  class: "noticed",
  setAside: true,
  aboutBody: true,
  says: ["policy_reads_otherwise", "differs_untold", "removed", "by_comparison", "by_two_looks"],
});
export const FOLLOW_PAUSED: typeof C.FOLLOW_PAUSED = kind({
  name: "follow_paused",
  id: "following-3",
  class: "to_do",
  resolves: [takeOverFollow, stopFollow],
  aboutBody: false,
  says: ["follow", "policy_watch", "member_gone"],
});
export const COPY_DUE: typeof C.COPY_DUE = kind({
  name: "copy_due",
  id: "following-4",
  class: "status",
  aboutBody: false,
  says: ["copy_due", "account", "fee"],
});
export const FOLLOW_UNREAD: typeof C.FOLLOW_UNREAD = kind({
  name: "follow_unread",
  id: "following-5",
  class: "status",
  aboutBody: false,
  says: [
    "overdue",
    "unreachable",
    "refused",
    "leads_elsewhere",
    "shell_only",
    "held_from_use",
    "not_taken",
    "held_by_our_pacing",
    "stopped_here",
    "browser_unread",
    "body_unread",
    "address_closed",
  ],
});
export const FOLLOWING_ITEMS: typeof C.FOLLOWING_ITEMS = Object.freeze([
  FOLLOW_CHANGED,
  POLICY_CHANGED,
  FOLLOW_PAUSED,
  COPY_DUE,
  FOLLOW_UNREAD,
] as const);

// ---- what an item is about ----

const act = (op: AnyOp, on: ItemRef | null): ItemAct<AnyOp> => ({ op, on });
const documentRef = (id: Id<string>): ItemRef => ({ kind: "document", id });
const refOf = ({ kind, id }: Kept): ItemRef => ({ kind: kind === "policy" ? "policy_watch" : "follow", id });
/** What an item is about: a follow, which has no title, or the policy a watch reads; `null` where the call sees it no
 *  longer. */
function subjectOf(state: State, ctx: CallContext, kept: Kept): ItemSubject | null {
  if (kept.kind === "follow") return { ...refOf(kept), title: null };
  const policy = normOf(state.given.norms, ctx, kept.reads.policy as NormId);
  return policy.ok ? { kind: "norm", id: policy.value.id, title: policy.value.citation } : null;
}
const caseOf = (project: Id<string> | null): ItemCase => (project === null ? null : { kind: "project", id: project });
const projectOf = (kept: Kept): Id<string> | null => (kept.kind === "follow" ? kept.project : null);

// ---- what changed ----

/** How what an item says was derived: by two held versions, or by the looks between which it was confirmed. */
function derived<K extends string>(news: News): ItemWords<K | "by_comparison" | "by_two_looks"> {
  if (news.by === "by_comparison") return { code: "by_comparison", values: {} };
  const looks = news.of.flatMap(({ looks }) => looks).sort((a, b) => Date.parse(a) - Date.parse(b));
  return { code: "by_two_looks", values: { first: looks[0] ?? null, second: looks.at(-1) ?? null } };
}
const goneWords = (news: Extract<News, { readonly by: "by_two_looks" }>) => ({
  code: "removed" as const,
  values: { pages: news.of.length, address: news.of.length === 1 ? news.of[0].address : null },
});
/** The documents a piece of news rests on. */
function documentsOf(news: News): readonly ItemRef[] {
  if (news.by === "by_two_looks")
    return news.of.flatMap(({ document }) => (document === null ? [] : documentRef(document)));
  return news.of.found === "changed" ? [documentRef(news.of.before), documentRef(news.of.now)] : [];
}

/** What an item says of a follow or of a stated interest. One whose rows weren't compared gives no counts, and says
 *  whether its text was. */
function wordsOfFollow(news: News): ItemWords<C.FollowChangedCode> {
  if (news.by === "by_two_looks") return goneWords(news);
  const { of } = news;
  if (of.found === "listed") return { code: "newly_listed", values: { entries: of.entries } };
  if (of.found === "rows") return { code: "rows_changed", values: { ...of.rows, address: null } };
  const { address, judged, rows } = of;
  if (rows !== null && !("why" in rows)) return { code: "rows_changed", values: { ...rows, address } };
  return { code: judged === "undetermined" ? "differs_untold" : "reads_otherwise", values: { address } };
}
function wordsOfPolicy(news: News): ItemWords<C.PolicyChangedCode> {
  if (news.by === "by_two_looks") return goneWords(news);
  const { of } = news;
  const code = of.found === "changed" && of.judged === "changed" ? "policy_reads_otherwise" : "differs_untold";
  return { code, values: { address: of.found === "changed" ? of.address : null } };
}
function offersOfFollow(state: State, kept: Kept | null, news: News, on: ItemRef): readonly ItemAct<AnyOp>[] {
  if (news.by === "by_two_looks") return [];
  const { of } = news;
  if (of.found === "listed") return [act(portalEntries, on)];
  if (of.found === "rows") {
    const rowsOf = interestRowsOf(state.given.readings);
    return rowsOf === null ? [] : [act(rowsOf, on)];
  }
  const about = kept?.kind === "follow" && kept.reads.of === "register" ? kept.reads.about : null;
  return [
    // Where no rows were set against each other, the two texts can still be.
    ...(of.rows === null || "why" in of.rows ? [act(compareCaptures, documentRef(of.now))] : []),
    act(compareVersions, on),
    ...(about?.of === "standard" ? [act(declareNorm, { kind: "norm", id: about.id })] : []),
  ];
}

function changeItems(state: State, ctx: CallContext, { settled, kept, news }: Told): readonly Item[] {
  const interest: ItemSubject = { kind: "interest", id: settled.of, title: null };
  const subject = kept === null ? interest : subjectOf(state, ctx, kept);
  if (subject === null) return [];
  const thing = kept === null ? { kind: interest.kind, id: interest.id } : refOf(kept);
  return news.map((one): Item => {
    const shared = {
      // What was read, which entry of the feed settled it, since a reading has another for each file released later, and
      // which of the two things that one entry may tell.
      key: `${settled.of}:${sha256(`${settled.reading}\n${settled.position}`).slice(0, 32)}:${one.by}`,
      subject,
      instances: [],
      case: caseOf(settled.project),
      door: null,
      raised: { at: settled.at },
      deadline: null,
    };
    const rests = [thing, ...documentsOf(one)];
    if (kept?.kind !== "policy") {
      const words = wordsOfFollow(one);
      return {
        ...shared,
        kind: FOLLOW_CHANGED,
        summary: words,
        detail: words,
        basis: { rests, derivation: { shown: true, how: derived<C.FollowChangedCode>(one) } },
        options: offersOfFollow(state, kept, one, thing),
        addressed: settled.project === null ? [{ to: "member", member: ctx.caller }] : "all_who_see",
      };
    }
    const words = wordsOfPolicy(one);
    const norm = { kind: subject.kind, id: subject.id };
    const compared = one.by === "by_comparison" && one.of.found === "changed" ? one.of.now : null;
    return {
      ...shared,
      kind: POLICY_CHANGED,
      summary: words,
      detail: words,
      basis: { rests, derivation: { shown: true, how: derived<C.PolicyChangedCode>(one) } },
      options: [
        ...(compared === null ? [] : [act(compareCaptures, documentRef(compared))]),
        act(declareNorm, norm),
        act(policyVersions, norm),
      ],
      addressed: "all_who_see",
    };
  });
}

const CHANGES = "changes";
const BATCH = 100;
/** Where a list of changes goes on: after a settled reading, and, of one that tells two things, after how many. */
const changeAfter = (state: State, position: string | null) => {
  if (position === null) return accept({ after: null, told: 0 });
  const from = orderAfter(state, `${CHANGES}:${position.slice(-1)}`, position.slice(0, -1), 0);
  return from.ok ? accept({ after: from.value, told: Number(position.slice(-1)) }) : from;
};
const changesProducer = (state: State): ItemProducerSpec => ({
  name: "following_changes",
  raises: [FOLLOW_CHANGED, POLICY_CHANGED],
  async read(ctx, position, limit) {
    const from = changeAfter(state, position);
    if (!from.ok) return refuse(from.code as string as ForeignCode);
    const { after: begin, told } = from.value;
    const found: { readonly item: Item; readonly at: string }[] = [];
    // One that has told a part of what it has to tell is read again.
    let after = (begin === null ? null : told > 0 ? begin - 1 : begin) as SettledPosition | null;
    for (let going = true; going && found.length <= limit; ) {
      const { settled, next } = readingsSettledAfter(state.given.readings, ctx, null, after, BATCH);
      for (const one of settled) {
        const items = changeItems(state, ctx, toldBy(state, ctx, one));
        const skipped = one.position === begin ? told : 0;
        for (const [i, item] of items.entries())
          if (i >= skipped) {
            const done = i + 1 === items.length ? 0 : i + 1;
            found.push({ item, at: `${positionAt(state, `${CHANGES}:${done}`, one.position)}${done}` });
          }
      }
      going = settled.length > 0 && next !== after;
      after = next;
    }
    const page = found.slice(0, limit);
    return accept({
      items: page.map(({ item }) => item),
      next: found.length > limit ? (page.at(-1)?.at ?? null) : null,
    });
  },
});

// ---- what isn't read ----

const stateOf = (state: State, ctx: CallContext, kept: Kept) => ({
  instances: [],
  deadline: null,
  case: caseOf(projectOf(kept)),
  basis: { rests: [refOf(kept)], derivation: null } as const,
  subject: subjectOf(state, ctx, kept),
});

/** The projects whose owners are asked to take over what paused, those the call sees alone. */
const ownersAsked = (state: State, ctx: CallContext, kept: Kept): readonly Id<string>[] =>
  (projectsSeeing(state, kept) ?? []).filter((project) => seesProject(ctx, project));

/** What paused since the member behind it left, to whoever may take it over and to the owners who are asked. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
function pausedItem(state: State, ctx: CallContext, kept: Kept, { running }: ReadingsTold): Item | null {
  const owners = ownersAsked(state, ctx, kept);
  const mayTakeOver = state.given.contribute(ctx) && (kept.kind === "policy" || joins(state, ctx, kept.project));
  const isAsked = owners.some((project) => state.given.position(ctx, project) === "owner");
  const { subject, ...rest } = stateOf(state, ctx, kept);
  if (subject === null || !(mayTakeOver || isAsked)) return null;
  const takeOver = act(takeOverFollow, refOf(kept));
  const [first, ...others] = owners.map((project) => ({ to: "owners" as const, project }));
  return {
    ...rest,
    kind: FOLLOW_PAUSED,
    key: `${kept.id}:${kept.member}:${kept.since}`,
    subject,
    summary: { code: kept.kind === "policy" ? "policy_watch" : "follow", values: { next: running.next } },
    detail: { code: "member_gone", values: { member: kept.member } },
    door: kept.kind === "policy" ? [takeOver] : [takeOver, act(stopFollow, refOf(kept))],
    options: [],
    // Whether a member is active is all that is told of them, and not since when.
    raised: { at: null, why: "member_gone" },
    addressed: first === undefined ? "nobody_yet" : [first, ...others],
  };
}

/** That a new copy is due of what only a member's own act reads: to the member behind it alone. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
function copyItem(state: State, ctx: CallContext, kept: Kept, { running }: ReadingsTold): Item | null {
  if (kept.member !== ctx.caller || kept.kind !== "follow" || running.next === null) return null;
  const { subject, ...rest } = stateOf(state, ctx, kept);
  const { access } = kept.settings;
  if (subject === null || access === "open") return null;
  const on = refOf(kept);
  return {
    ...rest,
    kind: COPY_DUE,
    key: `${kept.id}:${running.next}`,
    subject,
    summary: { code: "copy_due", values: { next: running.next } },
    detail: { code: access, values: { address: "address" in kept.reads ? kept.reads.address : null } },
    door: [act(captureAddress, null)],
    options: [act(giveReading, on), act(setFollowEnd, on)],
    raised: { at: running.next },
    addressed: [{ to: "member", member: kept.member }],
  };
}

const MEMBERS_CAN_END = ["browser_unread", "body_unread", "address_closed"] as const;
type MembersCanEnd = (typeof MEMBERS_CAN_END)[number];
/** Why something is not being read, as an item says it, since when (`null` where that isn't known here), which turn of
 *  it waits, and what more is told; `null` where nothing of the kind holds. What keeps it from being asked comes before what its last reading met, and being overdue last. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
function unreadBy(why: readonly NotRead[], { running, failing }: ReadingsTold) {
  const { next, overdue } = running;
  const held = MEMBERS_CAN_END.find((one: MembersCanEnd) => why.includes(one));
  if (held !== undefined) return { code: held, since: null, turn: next, values: { next } };
  if (failing !== null) {
    const { why: code, since, other: _, ...values } = failing;
    return { code, since, turn: since, values: { ...values, since } };
  }
  return overdue ? { code: "overdue" as const, since: next, turn: next, values: { next } } : null;
}
function unreadItem(
  state: State,
  ctx: CallContext,
  kept: Kept,
  told: ReadingsTold,
  why: readonly NotRead[],
): Item | null {
  const unread = unreadBy(why, told);
  if (unread === null || askedOf(state, ctx, [kept.id])[0] === true) return null;
  const { subject, ...rest } = stateOf(state, ctx, kept);
  if (subject === null) return null;
  const { code, since, turn, values } = unread;
  const on = refOf(kept);
  const { next, overdue } = told.running;
  const words = { code, values } as ItemWords<C.FollowUnreadCode>;
  const remedy =
    code === "browser_unread"
      ? [act(takeOverFollow, on)]
      : code === "leads_elsewhere" && kept.kind === "follow"
        ? [act(followSubject, null)]
        : [];
  return {
    ...rest,
    kind: FOLLOW_UNREAD,
    key: `${kept.id}:${code}:${turn ?? ""}`,
    subject,
    summary: words,
    detail: overdue ? { code: "overdue", values: { next } } : words,
    door: null,
    options: [...remedy, act(readFollowNow, on), act(followLooks, on)],
    raised: since === null ? { at: null, why: code } : { at: since as Instant },
    addressed: "all_who_see",
  };
}

/** The one item that something standing raises for the call, if any. Being paused comes before a copy that is due, and
 *  either before being unread. */
function itemOf(state: State, ctx: CallContext, kept: Kept, told: ReadingsTold, isPaused: boolean): Item | null {
  if (standsNow(state, kept) !== "standing") return null;
  const { running } = told;
  const why: readonly NotRead[] = running.runs ? [] : running.why;
  if (why.includes("member_gone")) return pausedItem(state, ctx, kept, told);
  if (why.includes("act_required") && running.due) return copyItem(state, ctx, kept, told);
  return isPaused ? null : unreadItem(state, ctx, kept, told, why);
}

const standingProducer = (state: State): ItemProducerSpec => ({
  name: "following_standing",
  raises: [FOLLOW_PAUSED, COPY_DUE, FOLLOW_UNREAD],
  async read(ctx, position, limit) {
    // A position is the id of the last thing told, which the call sees.
    if (position !== null && !isOurs(position)) return refuse("position_malformed" as string as ForeignCode);
    const isPaused = pauseNow(state) !== null;
    const found: { readonly item: Item; readonly at: FollowedId }[] = [];
    for (let after: string | null = position ?? ""; after !== null && found.length <= limit; ) {
      const ids: readonly FollowedId[] = state
        .rows(sql`SELECT id FROM ${FOLLOWED} WHERE state = 'standing' AND id > ${after} ORDER BY id LIMIT ${BATCH}`)
        .map(({ id }) => String(id) as FollowedId);
      const all = keptOf(state, ids);
      for (const [i, told] of toldOf(state.given.readings, ctx, ids).entries()) {
        const kept = all[i] ?? null;
        const item = kept === null || told === null ? null : itemOf(state, ctx, kept, told, isPaused);
        if (item !== null && kept !== null) found.push({ item, at: kept.id });
      }
      after = ids.length < BATCH ? null : (ids.at(-1) ?? null);
    }
    const page = found.slice(0, limit);
    return accept({
      items: page.map(({ item }) => item),
      next: found.length > limit ? (page.at(-1)?.at ?? null) : null,
    });
  },
});

export const itemProducers = (state: State): readonly ItemProducerSpec[] => [
  changesProducer(state),
  standingProducer(state),
];
