// What following puts before members, each worked out at each read from what is followed and its looks: a follow or a
// policy that changed, a marked thing that changed, a follow that paused, a watch whose plan ended, a copy that is due,
// and what is not being read.

import { documentFacts } from "@civicsmith/intake-capture";
import { captureAddress } from "@civicsmith/intake-gathering";
import { compareCaptures } from "@civicsmith/intake-interpretation";
import { heldDocuments, newerDocuments } from "@civicsmith/intake-review";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  type Addressed,
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemCase,
  type ItemKind,
  type ItemKindSpec,
  type ItemPage,
  type ItemProducerSpec,
  type ItemRef,
  type ItemSubject,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { FoundRemoved } from "@civicsmith/slice-operations";
import { entityOf, strongestByDocument } from "@civicsmith/substrate-entities";
import { declareNorm, type NormId, normOf } from "@civicsmith/substrate-norms";
import type {
  CopyDueCode,
  FollowChangedCode,
  FollowPausedCode,
  FollowUnreadCode,
  KeepOrStopCode,
  MarkedChangedCode,
  PolicyChangedCode,
  RowCounts,
} from "../contract.ts";
import { foundOf, instantIn, looksBefore, reachOf } from "./counting.ts";
import {
  answerWatchQuestion,
  compareVersions,
  followLooks,
  followSubject,
  giveReading,
  markWatched,
  policyVersions,
  portalEntries,
  readFollowNow,
  setFollowEnd,
  stopFollow,
  TARGET,
  takeOverFollow,
} from "./declare.ts";
import { reachedBy, seesLook } from "./looks.ts";
import { marksOf, titled } from "./marks.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { newlyListed } from "./portal.ts";
import { behindOf, dayOf, dueOf, isLive, isOverdue, policyAddress, settingsOf, subjectOf, whyNot } from "./schedule.ts";
import { isPolicy, limitsOf, ownSession, seesDocument, seesFollowed, seesProject } from "./sight.ts";
import { asked, type FollowingState } from "./state.ts";
import { FOLLOWED, INTEREST_READ, LOOK, READING } from "./tables.ts";
import { at, jsonOrNull, msOf, pageOf, textOrNull } from "./values.ts";
import { askedNow, askedOf, linksAsked, refOf, reliedOn } from "./watched.ts";

const kind = <C extends string>(spec: Omit<ItemKindSpec<C>, "owner" | "machineWork">): ItemKind<C> =>
  must(
    declareItemKind<C>({ ...spec, owner: PACKAGE_NAME, machineWork: false } as ItemKindSpec<C>),
    `the kind of item ${spec.name}`,
  );

// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
export const FOLLOW_CHANGED = kind<FollowChangedCode>({
  name: "follow_changed",
  id: "following-1",
  aboutBody: true,
  class: "noticed",
  setAside: true,
  says: ["rows_changed", "differs_untold", "removed", "newly_listed", "by_comparison", "by_two_looks"],
} as never);
// canon:ksnvxc — Each held policy's published copy is watched on a schedule, and a change is shown "Noticed" for a member to review
export const POLICY_CHANGED = kind<PolicyChangedCode>({
  name: "policy_changed",
  id: "following-2",
  aboutBody: true,
  class: "noticed",
  setAside: true,
  says: ["policy_reads_otherwise", "differs_untold", "removed", "by_comparison", "by_two_looks"],
} as never);
// canon:yjtmcf — Watch mark
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
export const MARKED_CHANGED = kind<MarkedChangedCode>({
  name: "marked_changed",
  id: "following-3",
  aboutBody: true,
  class: "noticed",
  setAside: false,
  says: [
    "marked_changed",
    "newer_copy",
    "source_changed",
    "source_gone",
    "named_in",
    "follow_changed",
    "state_moved",
    "words_changed",
    "parts_changed",
    "by_comparison",
    "by_two_looks",
    "by_the_record",
    "found_in_several_ways",
  ],
} as never);
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const FOLLOW_PAUSED = kind<FollowPausedCode>({
  name: "follow_paused",
  id: "following-4",
  aboutBody: false,
  class: "to_do",
  resolves: [takeOverFollow, stopFollow],
  says: ["follow", "policy_watch", "member_gone"],
} as never);
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export const KEEP_OR_STOP = kind<KeepOrStopCode>({
  name: "keep_or_stop",
  id: "following-5",
  aboutBody: false,
  class: "to_do",
  resolves: [answerWatchQuestion],
  says: ["plan_closed", "promises_met"],
} as never);
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
export const COPY_DUE = kind<CopyDueCode>({
  name: "copy_due",
  id: "following-6",
  aboutBody: false,
  class: "status",
  says: ["copy_due", "account", "fee"],
} as never);
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
export const FOLLOW_UNREAD = kind<FollowUnreadCode>({
  name: "follow_unread",
  id: "following-7",
  aboutBody: false,
  class: "status",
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
} as never);

export const FOLLOWING_ITEMS = Object.freeze([
  FOLLOW_CHANGED,
  POLICY_CHANGED,
  MARKED_CHANGED,
  FOLLOW_PAUSED,
  KEEP_OR_STOP,
  COPY_DUE,
  FOLLOW_UNREAD,
] as const);

// ---- the parts of an item ----

const followRef = (followed: string): ItemRef => ({ kind: TARGET, id: followed });
const documentRef = (document: string): ItemRef => ({ kind: "document", id: document });
const option = (op: AnyOp, on: ItemRef | null = null): ItemAct<AnyOp> => ({ op, on });
const only = (member: Actor): Addressed => [{ to: "member", member }];

type Values = Readonly<Record<string, string | number | boolean | null>>;
const words = <C extends string>(code: C, values: Values = {}) => ({ code, values });

const named = (title: string | null): string | null => (title === null || title.trim() === "" ? null : title);

/** What something followed is called: what it reads, or the body it follows. */
function subjectOfItem(state: FollowingState, ctx: CallContext, row: Row): ItemSubject {
  const id = String(row.followed);
  if (isPolicy(row)) return { ...followRef(id), title: named(policyAddress(row)) };
  const title = titled(state, ctx, { kind: "follow", id });
  return { ...followRef(id), title: title.ok ? named(title.value) : null };
}

const caseOf = (row: Row): ItemCase =>
  row.project === null ? null : { kind: "project", id: String(row.project) as Id<string> };

type Said<C extends string> = {
  readonly kind: ItemKind<C>;
  readonly key: string;
  readonly subject: ItemSubject;
  readonly instances?: readonly ItemSubject[];
  readonly case: ItemCase;
  readonly says: { readonly code: C; readonly values: Values };
  readonly detail?: { readonly code: C; readonly values: Values };
  readonly rests: readonly ItemRef[];
  readonly how?: { readonly code: C; readonly values: Values } | { readonly why: C };
  readonly door?: Item["door"];
  readonly options: readonly ItemAct<AnyOp>[];
  readonly at: Instant;
  readonly addressed: Addressed;
};

const itemOf = <C extends string>(said: Said<C>): Item =>
  ({
    kind: said.kind,
    key: said.key,
    subject: said.subject,
    instances: said.instances ?? [],
    case: said.case,
    summary: said.says,
    detail: said.detail ?? said.says,
    basis: {
      rests: said.rests,
      derivation:
        said.how === undefined
          ? null
          : "why" in said.how
            ? { shown: false, why: said.how.why }
            : { shown: true, how: said.how },
    },
    door: said.door ?? null,
    options: said.options,
    raised: { at: said.at },
    deadline: null,
    addressed: said.addressed,
  }) as unknown as Item;

type Maker = (state: FollowingState, ctx: CallContext) => Iterable<Item>;

/** Everything followed that the call may see, in the order made. */
const followedSeen = (state: FollowingState, ctx: CallContext): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${FOLLOWED} ORDER BY seq`).filter((row) => seesFollowed(state, ctx, row));

/** To whom a change to something followed is told: all who see its project or its policy; or, of no project, the member
 *  behind it alone. */
// canon:yg0twv — The member asks to be told when a named register changes for them
const toldTo = (row: Row): Addressed =>
  isPolicy(row) || row.project !== null ? "all_who_see" : only(String(row.behind) as Actor);

const isToldTo = (row: Row, member: string): boolean => isPolicy(row) || row.project !== null || row.behind === member;

const twoLooks = (look: Row) =>
  words("by_two_looks" as const, { first: (foundOf(look) as FoundRemoved).first, second: String(look.at) });

// ---- something followed changed ----

/** The kinds of subject a change of which is told: a register and a register's answer. A dataset's difference never is,
 *  nor is a body's records changing. */
// canon:k96jgc — Following watches and captures, and never says what a change means
const TOLD: readonly string[] = ["register", "register_query"];

/** What one look of a follow tells, or `null` for nothing: rows that changed, or that its page is gone. */
function changeTold(row: Row, look: Row): Pick<Said<FollowChangedCode>, "says" | "how"> | null {
  const address = String(look.address);
  if (look.word === "removed") return { says: words("removed", { address }), how: twoLooks(look) };
  if (!TOLD.includes(String(row.kind)) || look.word !== "changed") return null;
  const counts = jsonOrNull<RowCounts | { readonly why: string }>(look.counted);
  if (counts === null || "why" in counts)
    return { says: words("differs_untold", { address }), how: words("by_comparison") };
  if (Object.values(counts).every((count) => count === 0)) return null;
  return { says: words("rows_changed", { address, ...counts }), how: words("by_comparison") };
}

/** The looks of a follow or a watch that told of something, in readings that are settled, with when each was. */
const toldLooks = (state: FollowingState, followed: string | null): readonly Row[] =>
  state.rows(
    sql`SELECT l.*, r.id AS reading_id, r.settled AS reading_settled FROM ${LOOK} l JOIN ${READING} r ON r.reading = l.reading WHERE l.told = 1 AND r.settled IS NOT NULL AND (${followed} IS NULL OR l.followed = ${followed}) ORDER BY l.look`,
  );

const rowBy = (state: FollowingState): ((followed: string) => Row | null) => {
  const rows = new Map(state.rows(sql`SELECT * FROM ${FOLLOWED}`).map((row) => [String(row.followed), row]));
  return (followed) => rows.get(followed) ?? null;
};

// canon:dnexe7 — The member follows the court's register
// canon:yhdy2t — One check across many instances is one item with many instances
function* changed(state: FollowingState, ctx: CallContext): Generator<Item> {
  const followedBy = rowBy(state);
  for (const look of toldLooks(state, null)) {
    const row = followedBy(String(look.followed));
    if (row === null || isPolicy(row) || !seesFollowed(state, ctx, row) || !isToldTo(row, ctx.caller)) continue;
    const told = seesLook(state, ctx, look) ? changeTold(row, look) : null;
    if (told === null) continue;
    const name = String(row.followed);
    const [before, document] = [textOrNull(look.before), textOrNull(look.document)];
    const subject = subjectOf(row);
    const isStandard = subject.of === "register" && subject.about?.of === "standard";
    yield itemOf({
      kind: FOLLOW_CHANGED,
      key: `${name}:${String(look.reading_id)}:${String(look.place)}`,
      subject: subjectOfItem(state, ctx, row),
      case: caseOf(row),
      ...told,
      rests: [followRef(name), ...[before, document].filter((one) => one !== null).map(documentRef)],
      options: [
        ...(document === null || before === null ? [] : [option(compareVersions, followRef(name))]),
        ...(isStandard && document !== null ? [option(declareNorm)] : []),
        option(followLooks, followRef(name)),
      ],
      at: instantIn(look.reading_settled),
      addressed: toldTo(row),
    });
  }
  yield* newlyTold(state, ctx);
  yield* interestsTold(state, ctx);
}

/** The readings of watched imports that found a change, each told once to all who see its project. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
function* interestsTold(state: FollowingState, ctx: CallContext): Generator<Item> {
  const { interests } = state.slots;
  if (interests === null) return;
  for (const row of state.rows(sql`SELECT * FROM ${INTEREST_READ} ORDER BY at, reading`)) {
    if (!seesProject(ctx, String(row.project))) continue;
    const reading = String(row.reading);
    const interest = { kind: "import", id: String(row.interest) };
    const values = {
      reading,
      added: Number(row.added),
      removed: Number(row.gone),
      changed: Number(row.changed),
      undetermined: Number(row.not_found),
    };
    yield itemOf({
      kind: FOLLOW_CHANGED,
      key: `${interest.id}:${reading}`,
      subject: { ...interest, title: null },
      case: caseOf(row),
      says: words("rows_changed", values),
      how: words("by_comparison"),
      rests: [interest],
      options: [option(interests.rowsOf)],
      at: instantIn(row.at),
      addressed: "all_who_see",
    });
  }
}

/** The readings of portals that newly listed what the reader sees no copy of. */
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
// canon:m3nb22 — A count is a disclosure
function* newlyTold(state: FollowingState, ctx: CallContext): Generator<Item> {
  for (const row of followedSeen(state, ctx)) {
    if (row.kind !== "policy_portal" || !isToldTo(row, ctx.caller)) continue;
    const name = String(row.followed);
    for (const reading of state.rows(
      sql`SELECT * FROM ${READING} WHERE followed = ${name} AND settled IS NOT NULL ORDER BY reading`,
    )) {
      const count = newlyListed(state, ctx, name, Number(reading.reading));
      if (count === 0) continue;
      const looks = state
        .rows(sql`SELECT * FROM ${LOOK} WHERE reading = ${Number(reading.reading)} AND document IS NOT NULL`)
        .filter((look) => seesLook(state, ctx, look));
      yield itemOf({
        kind: FOLLOW_CHANGED,
        key: `${name}:${String(reading.id)}:listed`,
        subject: subjectOfItem(state, ctx, row),
        case: caseOf(row),
        says: words("newly_listed", { count }),
        how: words("by_comparison"),
        rests: [followRef(name), ...looks.map(({ document }) => documentRef(String(document)))],
        options: [option(portalEntries, followRef(name))],
        at: instantIn(reading.settled),
        addressed: toldTo(row),
      });
    }
  }
}

// ---- a policy's published copy changed ----

/** What one look of a policy's watch tells, or `null` for nothing. */
function policyTold(look: Row): Pick<Said<PolicyChangedCode>, "says" | "how"> | null {
  const address = String(look.address);
  const found = foundOf(look);
  if (found.found === "removed") return { says: words("removed", { address }), how: twoLooks(look) };
  if (found.found !== "changed" || found.judged === "routine") return null;
  const code = found.judged === "undetermined" ? "differs_untold" : "policy_reads_otherwise";
  return { says: words(code, { address }), how: words("by_comparison") };
}

// canon:ksnvxc — Each held policy's published copy is watched on a schedule, and a change is shown "Noticed" for a member to review
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
function* policyChanged(state: FollowingState, ctx: CallContext): Generator<Item> {
  const followedBy = rowBy(state);
  for (const look of toldLooks(state, null)) {
    const row = followedBy(String(look.followed));
    if (row === null || !isPolicy(row) || !seesFollowed(state, ctx, row) || !seesLook(state, ctx, look)) continue;
    const told = policyTold(look);
    const norm = normOf(state.given.norms, ctx, String(row.about) as NormId);
    if (told === null || !norm.ok) continue;
    const name = String(row.followed);
    const [before, document] = [textOrNull(look.before), textOrNull(look.document)];
    const project = limitsOf(state, String(row.about))?.find((one) => {
      const { projects } = ctx.sight;
      return projects === "all" || projects.includes(one);
    });
    yield itemOf({
      kind: POLICY_CHANGED,
      key: `${name}:${String(look.reading_id)}`,
      subject: { kind: "norm", id: String(row.about), title: named(norm.value.citation) },
      case: project === undefined ? null : { kind: "project", id: project },
      ...told,
      rests: [
        { kind: "norm", id: String(row.about) },
        ...[before, document].filter((one) => one !== null).map(documentRef),
      ],
      options: [
        ...(document === null || before === null ? [] : [option(compareCaptures, documentRef(document))]),
        ...(document === null ? [] : [option(declareNorm)]),
        option(policyVersions),
      ],
      at: instantIn(look.reading_settled),
      addressed: "all_who_see",
    });
  }
}

// ---- something a member marked changed ----

type Way = "by_comparison" | "by_two_looks" | "by_the_record";
type MarkedChange = {
  readonly at: Instant;
  readonly code: MarkedChangedCode;
  readonly way: Way;
  readonly rests: ItemRef | null;
};

/** The looks that told of a change or a removal of a document, by what is followed that tells the reader of it itself,
 *  or that no follow of theirs does. */
const toldAlready = (state: FollowingState, ctx: CallContext, look: Row, row: Row): boolean => {
  if (!seesFollowed(state, ctx, row)) return false;
  return isPolicy(row) ? policyTold(look) !== null : isToldTo(row, ctx.caller) && changeTold(row, look) !== null;
};

/** What changed in a marked document since: a newer copy, or how its source stands. A change that a follow or a policy
 *  tells the same member is left out, and so is a difference between two versions of a dataset they see followed. */
// canon:k96jgc — Following watches and captures, and never says what a change means
function ofDocument(state: FollowingState, ctx: CallContext, document: string, since: number): readonly MarkedChange[] {
  const followedBy = rowBy(state);
  const looks = state.rows(
    sql`SELECT * FROM ${LOOK} WHERE told = 1 AND (before = ${document} OR document IN (SELECT document FROM ${LOOK} WHERE document IS NOT NULL AND address_key IN (SELECT address_key FROM ${LOOK} WHERE document = ${document} OR before = ${document}))) ORDER BY look`,
  );
  const isKept = (look: Row): boolean => {
    const row = followedBy(String(look.followed));
    if (row === null || !seesFollowed(state, ctx, row)) return false;
    return toldAlready(state, ctx, look, row) || (row.kind === "dataset" && look.word === "changed");
  };
  const changes: MarkedChange[] = [];
  const newer = newerDocuments(state.given.reviewing)(document as Id<string>) ?? [];
  for (const one of newer) {
    const [facts = null] = documentFacts(state.given.capturing, [one]);
    if (facts === null || msOf(facts.entered) <= since || !seesDocument(state, ctx, one)) continue;
    if (looks.some((look) => look.document === one && isKept(look))) continue;
    changes.push({ at: facts.entered, code: "newer_copy", way: "by_comparison", rests: documentRef(one) });
  }
  const source = heldDocuments(state.given.reviewing, ctx, [document as Id<string>])[0]?.source ?? null;
  if (source === null || msOf(source.at) <= since) return changes;
  const isLooks = (word: string) =>
    looks.some((look) => look.before === document && look.word === word && isKept(look));
  if (source.status === "removed" && !isLooks("removed"))
    changes.push({ at: source.at, code: "source_gone", way: "by_two_looks", rests: null });
  // That the source serves another version is told by the newer copy, where the member may see it.
  if (source.status === "modified" && !isLooks("changed") && !changes.some(({ code }) => code === "newer_copy"))
    changes.push({ at: source.at, code: "source_changed", way: "by_comparison", rests: null });
  return changes;
}

/** What changed in a marked entity since: the documents taken in that name it. */
function ofEntity(state: FollowingState, ctx: CallContext, entity: string, since: number): readonly MarkedChange[] {
  const held = entityOf(state.given.entities, ctx, entity);
  const naming = held.ok ? strongestByDocument(state.given.entities, ctx, held.value.id, 500) : null;
  if (naming === null || !naming.ok) return [];
  return naming.value.documents.flatMap(({ document }): readonly MarkedChange[] => {
    const [facts = null] = documentFacts(state.given.capturing, [document]);
    if (facts === null || msOf(facts.entered) <= since || !seesDocument(state, ctx, document)) return [];
    return [{ at: facts.entered, code: "named_in", way: "by_the_record", rests: documentRef(document) }];
  });
}

/** What a marked follow found since: each look that told of a change or a removal, but one that is told the same member
 *  as the follow's own. */
function ofFollow(state: FollowingState, ctx: CallContext, follow: string, since: number): readonly MarkedChange[] {
  const row = rowBy(state)(follow);
  if (row === null) return [];
  return toldLooks(state, follow).flatMap((look): readonly MarkedChange[] => {
    const when = instantIn(look.reading_settled);
    if (msOf(when) <= since || !seesLook(state, ctx, look) || toldAlready(state, ctx, look, row)) return [];
    if (row.kind === "dataset" && look.word === "changed") return [];
    const way = look.word === "removed" ? "by_two_looks" : "by_comparison";
    return [{ at: when, code: "follow_changed", way, rests: null }];
  });
}

/** What another package tells of a thing of its own. */
const ofOther = (
  state: FollowingState,
  ctx: CallContext,
  of: string,
  id: string,
  since: Instant,
): readonly MarkedChange[] =>
  (asked(() => state.markables.get(of)?.changes(ctx, id as Id<string>, since) ?? null) ?? [])
    .filter((one) => msOf(one.at) > msOf(since))
    .map(({ at: when, what }) => ({ at: when, code: what, way: "by_the_record", rests: null }));

function changesOf(state: FollowingState, ctx: CallContext, mark: Row): readonly MarkedChange[] {
  const [of, id, since] = [String(mark.kind), String(mark.item), instantIn(mark.since)];
  switch (of) {
    case "document":
      return ofDocument(state, ctx, id, msOf(since));
    case "entity":
      return ofEntity(state, ctx, id, msOf(since));
    case "follow":
      return ofFollow(state, ctx, id, msOf(since));
    default:
      return ofOther(state, ctx, of, id, since);
  }
}

// canon:yjtmcf — Watch mark
// canon:25nyjs — A watch mark is read back only to the member who set it
// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
function* marked(state: FollowingState, ctx: CallContext): Generator<Item> {
  for (const mark of marksOf(state, ctx.caller)) {
    const thing = { kind: String(mark.kind), id: String(mark.item) };
    const title = titled(state, ctx, thing);
    if (!title.ok) continue;
    const byDay = new Map<string, MarkedChange[]>();
    for (const change of changesOf(state, ctx, mark)) {
      const day = dayOf(state, msOf(change.at));
      byDay.set(day, [...(byDay.get(day) ?? []), change]);
    }
    for (const [day, changes] of [...byDay].sort(([a], [b]) => (a < b ? -1 : 1))) {
      const counts: Record<string, number> = {};
      for (const { code } of changes) counts[code] = (counts[code] ?? 0) + 1;
      const ways = [...new Set(changes.map(({ way }) => way))];
      const [way, ...others] = ways;
      const codes = Object.keys(counts);
      const code = (codes.length === 1 ? codes[0] : "marked_changed") as MarkedChangedCode;
      const values = { changes: changes.length, day, ...counts };
      const reference: ItemRef = thing.kind === "follow" ? followRef(thing.id) : thing;
      yield itemOf({
        kind: MARKED_CHANGED,
        key: `${String(mark.since)}:${thing.kind}:${thing.id}:${day}`,
        subject: { ...reference, title: named(title.value) },
        case: null,
        says: words(code, values),
        rests: [reference, ...changes.flatMap(({ rests }) => (rests === null ? [] : [rests]))],
        how: way === undefined || others.length > 0 ? { why: "found_in_several_ways" } : words(way),
        options: [option(markWatched)],
        at: changes.map((one) => one.at).sort((a, b) => msOf(b) - msOf(a))[0] as Instant,
        addressed: only(ctx.caller as Actor),
      });
    }
  }
}

// ---- nobody stands behind it ----

/** Whether something that would be read is not, since nobody stands behind it. */
const isPaused = (state: FollowingState, row: Row): boolean =>
  isLive(state, row) && behindOf(state, row).active !== true;

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
function* paused(state: FollowingState, ctx: CallContext): Generator<Item> {
  for (const row of followedSeen(state, ctx)) {
    if (!isPaused(state, row)) continue;
    const { member, since } = behindOf(state, row);
    const name = String(row.followed);
    const projects = isPolicy(row)
      ? limitsOf(state, String(row.about))
      : row.project === null
        ? null
        : [String(row.project)];
    // An item names only projects its reader sees; its owners see their own.
    const seen = (projects ?? []).filter((one) => {
      const { projects: all } = ctx.sight;
      return all === "all" || all.includes(one as Id<string>);
    });
    const [first, ...others] = seen.map((project) => ({ to: "owners" as const, project: project as Id<string> }));
    yield itemOf({
      kind: FOLLOW_PAUSED,
      key: `${name}:${since}`,
      subject: subjectOfItem(state, ctx, row),
      case: seen[0] === undefined ? null : { kind: "project", id: seen[0] as Id<string> },
      says: words(isPolicy(row) ? "policy_watch" : "follow"),
      detail: words("member_gone", { member }),
      rests: [followRef(name)],
      door: isPolicy(row) ? [option(takeOverFollow, followRef(name))] : null,
      options: [],
      at: since,
      addressed: first === undefined ? "nobody_yet" : [first, ...others],
    });
  }
}

// ---- a plan that relied on a watch ended ----

// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
function* asking(state: FollowingState, ctx: CallContext): Generator<Item> {
  const byWatch = new Map<string, Row[]>();
  for (const link of linksAsked(state, ctx, null)) {
    if (reliedOn(state, refOf(link), String(link.plan))) continue;
    const key = `${String(link.kind)}:${String(link.watch)}`;
    byWatch.set(key, [...(byWatch.get(key) ?? []), link]);
  }
  for (const [key, links] of byWatch) {
    const [first] = links;
    if (first === undefined) continue;
    const due = links.map((link) => askedNow(state, ctx, link)).filter((one) => one !== null);
    const [soonest] = due.sort((a, b) => msOf(a.since) - msOf(b.since));
    if (soonest === undefined) continue;
    const of = askedOf(state, first);
    const watch = refOf(first);
    const title = watch.of === "follow" ? titled(state, ctx, { kind: "follow", id: watch.id }) : null;
    yield itemOf({
      kind: KEEP_OR_STOP,
      key: `${key}:${String(first.id)}`,
      subject: {
        kind: WATCHED_AS[watch.of],
        id: watch.id,
        title: title?.ok === true ? named(title.value) : null,
      },
      case: first.project === null ? null : { kind: "project", id: String(first.project) as Id<string> },
      says: words(soonest.because, { plans: links.length }),
      rests: links.map((link) => ({ kind: "watch_link", id: String(link.id) })),
      door: [option(answerWatchQuestion, { kind: "watch_link", id: String(first.id) })],
      options: [],
      at: soonest.since,
      addressed: [of] as unknown as Addressed,
    });
  }
}

const WATCHED_AS = { follow: "followed", address: "standing_act", duty: "obligation", question: "question" } as const;

// ---- a copy that is due ----

// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
function* copyDue(state: FollowingState, ctx: CallContext): Generator<Item> {
  for (const row of followedSeen(state, ctx)) {
    if (isPolicy(row) || row.kind === "body" || row.behind !== ctx.caller || !isLive(state, row)) continue;
    const { access } = settingsOf(row);
    const due = dueOf(state, row);
    if (access === "open" || due === null || due > state.now()) continue;
    const on = followRef(String(row.followed));
    yield itemOf({
      kind: COPY_DUE,
      key: `${on.id}:${due}`,
      subject: subjectOfItem(state, ctx, row),
      case: caseOf(row),
      says: words("copy_due"),
      detail: words(access),
      rests: [on],
      options: [option(captureAddress), option(giveReading, on), option(setFollowEnd, on)],
      at: at(due),
      addressed: only(ctx.caller as Actor),
    });
  }
}

// ---- what is not being read ----

type Unread = { readonly code: FollowUnreadCode; readonly since: Instant; readonly values: Values };

/** Why something followed is not being read, where a member can end that. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
function unreadBy(state: FollowingState, ctx: CallContext, row: Row): Unread | null {
  const why = whyNot(state, row, ctx);
  const since = at(Number(row.due ?? row.set_ms));
  for (const code of ["browser_unread", "body_unread", "address_closed"] as const)
    if (why.includes(code)) return { code, since: row.blocked === null ? since : at(Number(row.blocked)), values: {} };
  if (why.length > 0) return null;
  const { failing } = reachedBy(state, ctx, row);
  if (failing !== null) {
    const [look] = [...firstLooks(state, ctx, row)];
    if (look !== undefined) {
      const told = unreadLook(look);
      if (told !== null) return { ...told, since: failing.since };
    }
  }
  return isOverdue(state, row) ? { code: "overdue", since, values: {} } : null;
}

/** The last look at something followed that says something of its source, of our pacing or of a stop of our own. */
function* firstLooks(state: FollowingState, ctx: CallContext, row: Row): Generator<Row> {
  for (const look of looksBefore(state, String(row.followed), Number.MAX_SAFE_INTEGER))
    if (seesLook(state, ctx, look) && reachOf(look) !== "silent") {
      yield look;
      return;
    }
}

/** What a look that could read nothing is told as; `null` for one that found its page gone, which is told as that. */
function unreadLook(look: Row): Pick<Unread, "code" | "values"> | null {
  const found = foundOf(look);
  const values = { address: String(look.address) };
  switch (found.found) {
    case "held_back":
      return { code: "held_by_our_pacing", values };
    case "refused":
    case "unreachable":
      return { code: found.found, values };
    case "not_followed":
      return { code: "leads_elsewhere", values: { ...values, to: textOrNull(look.moved_to) } };
    case "not_taken":
      return { code: "not_taken", values };
    case "indeterminate":
      if (found.why === "held_from_use") return { code: "held_from_use", values };
      if (found.why === "browser_stopped" || found.why === "capture_stopped") return { code: "stopped_here", values };
      return found.why === "shell" || found.why === "not_rendered" ? { code: "shell_only", values } : null;
    default:
      return null;
  }
}

// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
function* unread(state: FollowingState, ctx: CallContext): Generator<Item> {
  if (pauseNow(state) !== null) return;
  const isAsked = new Set(linksAsked(state, ctx, null).map(({ watch }) => String(watch)));
  for (const row of followedSeen(state, ctx)) {
    const name = String(row.followed);
    if (!isLive(state, row) || isPaused(state, row) || isAsked.has(name)) continue;
    if (!isPolicy(row) && row.kind !== "body" && settingsOf(row).access !== "open") continue;
    const told = unreadBy(state, ctx, row);
    if (told === null) continue;
    const on = followRef(name);
    yield itemOf({
      kind: FOLLOW_UNREAD,
      key: `${name}:${told.code}:${told.since}`,
      subject: subjectOfItem(state, ctx, row),
      case: caseOf(row),
      says: words(told.code, told.values),
      rests: [on],
      options: [
        ...(told.code === "browser_unread" ? [option(takeOverFollow, on)] : []),
        ...(told.code === "leads_elsewhere" ? [option(followSubject)] : []),
        option(readFollowNow, on),
        option(followLooks, on),
      ],
      at: told.since,
      addressed: "all_who_see",
    });
  }
}

// ---- the producers ----

const POSITION = "position_malformed" as string as ForeignCode;

/** A producer that works its items out anew at each read, the position being the last item's own key. */
const producer = (state: FollowingState, name: string, of: ItemKind<string>, make: Maker): ItemProducerSpec => ({
  name,
  raises: [of],
  read: async (ctx, after, limit): Promise<Outcome<ItemPage, ForeignCode>> => {
    if (!ownSession(ctx)) return accept({ items: [], next: null });
    const items = [...make(state, ctx)];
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

export const producersOf = (state: FollowingState): readonly ItemProducerSpec[] => [
  producer(state, "following_changed", FOLLOW_CHANGED, changed),
  producer(state, "following_policy_changed", POLICY_CHANGED, policyChanged),
  producer(state, "following_marked_changed", MARKED_CHANGED, marked),
  producer(state, "following_paused", FOLLOW_PAUSED, paused),
  producer(state, "following_keep_or_stop", KEEP_OR_STOP, asking),
  producer(state, "following_copy_due", COPY_DUE, copyDue),
  producer(state, "following_unread", FOLLOW_UNREAD, unread),
];
