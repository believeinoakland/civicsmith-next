// Where what the system noticed comes from: three packages whose checks have a measured rate, what is overdue, and what
// packages above register. Each is read here and brought to one shape; whether something may be shown is judged here
// alone, by its owner's own word of its rate. A source that doesn't answer is said to be unread, never empty.
import { bounds, type DateTime, localDay } from "@civicsmith/found-civil-time";
import { compareInstants, type Id, type Instant, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { entityOf } from "@civicsmith/substrate-entities";
import { type CheckId, checkNoticedBy, interestChecks } from "@civicsmith/substrate-interest-checks";
import { type DetectorId, detectorNoticedBy, detectors } from "@civicsmith/substrate-money-sums";
import {
  type ObligationId,
  type OverdueOccurrence,
  obligationOf,
  overdueNow,
  type Transition,
  transitionsFor,
} from "@civicsmith/substrate-obligations";
import { type PatternId, patternNoticedBy, patterns } from "@civicsmith/substrate-patterns";
import type * as C from "../contract.ts";
import { FALSE_ALARMS_MAX } from "./declare.ts";
import { State } from "./state.ts";
import { accept, partsOf, refuse, shareText } from "./values.ts";

/** One thing a check found, with a key that stays the same while it is that thing, and since when at the latest it is
 *  found as it stands, `null` where that isn't told. */
export type Instance = C.NoticedInstance & { readonly key: string; readonly foundBy: Instant | null };
/** What one check of one source, at one version, found for one project or for none, that the call may see: every
 *  instance, the newest first. */
export type Found = Omit<C.NoticedFinding, "finding" | "instances" | "more" | "decision"> & {
  readonly key: C.NoticedKey;
  /** What the check is called, `null` where its source gives it no name. */
  readonly label: string | null;
  readonly instances: readonly Instance[];
  /** Of something overdue, what the newest occurrence is of, where the call can read all three. It is for the item alone,
   *  made at each read, and is no part of what a finding answers or a decision keeps. */
  readonly owed?: Owed;
};
/** What is owed, in the member's words; who owes it; and the day it was due. */
type Owed = { readonly act: string; readonly who: string; readonly day: string };
/** One check at one version: what is asked of a source for one finding alone. */
export type Only = { readonly check: string; readonly version: number | null };
export type SourceRead = {
  readonly found: readonly Found[];
  /** The findings that are not shown because the rate their check is measured at is too high, or was never measured. */
  readonly closed: ReadonlySet<string>;
  /** Whether something may be missing, since the source, or a rate it states, could not be read. */
  readonly unread: boolean;
};
const NOTHING: SourceRead = { found: [], closed: new Set(), unread: false };
const UNREAD: SourceRead = { ...NOTHING, unread: true };

/** The one spelling of a finding: a digest of its source, check, version and project, so that it stays the same in a
 *  copy put back. */
export const keyOf = (source: C.NoticedSource, { check, version }: Only, project: string | null): C.NoticedKey =>
  sha256(JSON.stringify([source, check, version, project])) as string as C.NoticedKey;
/** What is newer comes first; what has no date before all that has one; and, of one instant, in one order that stays. */
export type Dated = { readonly at: Instant | null; readonly key: string };
export function newestFirst(a: Dated, b: Dated): number {
  if (a.at === null || b.at === null) {
    if (a.at !== b.at) return a.at === null ? -1 : 1;
  } else {
    const later = compareInstants(b.at, a.at);
    if (later !== 0) return later;
  }
  return a.key < b.key ? -1 : a.key === b.key ? 0 : 1;
}
/** An instance's key is what it is about and what it rests on, never when it was found: an interest check tells that by
 *  who asks; nor what went of it, which is told to one call alone. */
const instanceOf = (
  subject: Id<string> | null,
  rests: readonly Id<string>[],
  at: Instant | null,
  removed: readonly RemovedNote[],
  apart: string | number = "",
): Instance => ({
  key: sha256(JSON.stringify([subject, [...rests].sort(), apart])),
  ...{ subject, rests, at, foundBy: at },
  removed: oneEach(removed),
});
/** Each letter once, with the last day told of it. */
function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}

// ---- the gate ----

type Gate = "open" | "closed" | "unread";
/** Whether what was measured at a rate may be shown; `null` is one that was never measured. */
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
// canon:153tbg — A closed gate never stops a consumer from running; it only keeps the results from being shown
function gateOf(rate: string | null): Gate {
  if (rate === null) return "closed";
  const parts = partsOf(rate);
  return parts === null ? "unread" : parts <= (partsOf(FALSE_ALARMS_MAX) as bigint) ? "open" : "closed";
}

// ---- the three whose checks have a rate ----

/** A check as its owner lists it, at the version that runs now. */
type Listed = {
  readonly check: string;
  readonly version: number;
  readonly label: string;
  readonly derivation: string;
  readonly denominator: string;
  readonly rate: string | null;
};
type PageOf<T> = Outcome<{ readonly items: readonly T[]; readonly next: string | null }, string>;
type Checked = {
  readonly list: (state: State, ctx: CallContext) => Promise<readonly Listed[] | null>;
  readonly page: (
    state: State,
    ctx: CallContext,
    asked: {
      readonly project: Id<string>;
      readonly check: string;
      readonly version: number;
      readonly after: string | null;
    },
  ) => PageOf<Instance>;
};
const PAGE = 500;
const paged = <T>(page: PageOf<T>, as: (one: T) => Instance): PageOf<Instance> =>
  page.ok ? accept({ items: page.value.items.map(as), next: page.value.next }) : page;
const rateOf = (gate: { readonly falseAlarmRate: number | string } | null): string | null =>
  gate === null ? null : shareText(gate.falseAlarmRate);

type CheckedName = "money_detector" | "interest_check" | "pattern";
const CHECKED: Readonly<Record<CheckedName, Checked>> = {
  money_detector: {
    async list({ given }, ctx) {
      const all = await call(given.ops, ctx, detectors, {});
      if (!all.ok) return null;
      return all.value.map((one) => ({ ...one, check: one.id, rate: rateOf(one.gate) }));
    },
    page: ({ given }, ctx, { check, ...asked }) =>
      paged(
        detectorNoticedBy(given.moneySums, ctx, { ...asked, detector: check as DetectorId, limit: PAGE }),
        ({ facts, found, subject }) => instanceOf(subject, facts, found, []),
      ),
  },
  interest_check: {
    async list({ given }, ctx) {
      const all = await call(given.ops, ctx, interestChecks, {});
      if (!all.ok) return null;
      // Its condition is data, read with the check, and its name is all that its definer says of it in words.
      return all.value.map((one) => ({
        ...one,
        check: one.id,
        label: one.name,
        derivation: one.name,
        rate: rateOf(one.gate),
      }));
    },
    page: ({ given }, ctx, { check, ...asked }) =>
      paged(
        checkNoticedBy(given.checks, ctx, { ...asked, check: check as CheckId, limit: PAGE }),
        ({ derivation, found, removed }) => instanceOf(null, derivation, found, removed),
      ),
  },
  pattern: {
    async list({ given }, ctx) {
      const all = await call(given.ops, ctx, patterns, {});
      if (!all.ok) return null;
      return all.value.map((one) => ({ ...one, check: one.id, rate: rateOf(one.gate) }));
    },
    page: ({ given }, ctx, { check, ...asked }) =>
      paged(
        patternNoticedBy(given.patterns, ctx, { ...asked, pattern: check as PatternId, limit: PAGE }),
        ({ found, restsOn, subject }) => instanceOf(subject, restsOn, found, []),
      ),
  },
};

/** Everything of a list read page by page, or `null` where a page is refused or doesn't move on. */
function everyPage<T>(read: (after: string | null) => PageOf<T>): readonly T[] | null {
  const all: T[] = [];
  for (let after: string | null = null; ; ) {
    const page = read(after);
    if (!page.ok) return null;
    all.push(...page.value.items);
    if (page.value.next === null) return all;
    if (page.value.next === after) return null;
    after = page.value.next;
  }
}
async function readChecked(
  state: State,
  ctx: CallContext,
  source: CheckedName,
  project: Id<string>,
  only: Only | null,
) {
  const { list, page } = CHECKED[source];
  const listed = await list(state, ctx);
  if (listed === null) return UNREAD;
  const found: Found[] = [];
  const closed = new Set<string>();
  let isUnread = false;
  for (const { check, denominator, derivation, label, rate, version } of listed) {
    if (only !== null && (only.check !== check || only.version !== version)) continue;
    const key = keyOf(source, { check, version }, project);
    const gate = gateOf(rate);
    if (gate !== "open") {
      if (gate === "closed") closed.add(key);
      else isUnread = true;
      continue;
    }
    const instances = everyPage((after) => page(state, ctx, { project, check, version, after }));
    if (instances === null) isUnread = true;
    else if (instances.length > 0)
      found.push({
        ...{ key, source, check, version, project, label, derivation, denominator },
        ...{ falseAlarms: rate, grade: null, level: "meaning" },
        instances: [...instances].sort(newestFirst),
      });
  }
  return { found, closed, unread: isUnread };
}

// ---- what is overdue ----

/** How often an occurrence stopped being overdue: once it comes overdue again it is another instance, though it is for
 *  the same day. */
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
const timesEnded = ({ occurrence }: OverdueOccurrence): number =>
  occurrence.transitions.filter(({ state }, i, all) => state !== "overdue" && all[i - 1]?.state === "overdue").length;
/** What the call is told went of what set an occurrence running, of what met it and of whether its source is in force. */
// canon:tnxf4b — The removal of cited material is never silent
function overdueLeft({ occurrence }: OverdueOccurrence): readonly RemovedNote[] {
  const { derivation, matchRemoved, triggerRemoved } = occurrence;
  const source = derivation.sourceInForce;
  return [...triggerRemoved, ...matchRemoved, ...("answer" in source ? (source.answer.removed ?? []) : [])];
}
/** The one local day that an occurrence was due, or `null` where that isn't told or it may be one of several. */
function dayDue({ due }: OverdueOccurrence["occurrence"]): string | null {
  if (!("due" in due)) return null;
  const days = new Set<string | null>();
  for (const at of "candidates" in due.due ? due.due.candidates : [due.due]) {
    const covers = bounds(at as DateTime);
    if ("refused" in covers || covers.earliest === null || covers.latest === null) return null;
    // It covers up to the first instant after it.
    const last = new Date(Date.parse(covers.latest) - 1000).toISOString().replace(".000", "");
    for (const instant of [covers.earliest, last]) {
      const day = localDay(instant, at.zone);
      days.add(typeof day === "string" ? day : null);
    }
  }
  const [day = null] = days;
  return days.size === 1 ? day : null;
}
/** What an overdue occurrence is of, by the version it was worked out by: a duty's always, since nobody owes what a
 *  prohibition forbids, and none of one is overdue. */
function owedOf({ given }: State, ctx: CallContext, one: OverdueOccurrence): Owed | null {
  const day = dayDue(one.occurrence);
  const today = new Date(given.clock.now()).toISOString().slice(0, 10);
  const held = obligationOf(given.obligations, ctx, one.obligation, today);
  const fields = held.ok ? held.value.versions.find(({ version }) => version === one.version)?.fields : undefined;
  if (day === null || fields === undefined) return null;
  const who = entityOf(given.entities, ctx, fields.obligor);
  return who.ok ? { act: fields.performance.act, who: who.value.label, day } : null;
}
async function readOverdue(state: State, ctx: CallContext, only: Only | null): Promise<SourceRead> {
  const by = new Map<ObligationId, OverdueOccurrence[]>();
  let isUnread = false;
  for (let after: string | null = null; ; ) {
    const obligation = (only?.check ?? null) as ObligationId | null;
    const page = await overdueNow(state.given.obligations, ctx, { obligation, after, limit: PAGE });
    if (!page.ok) return page.code === "obligation_unknown" ? NOTHING : UNREAD;
    for (const one of page.value.items) by.set(one.obligation, [...(by.get(one.obligation) ?? []), one]);
    isUnread ||= page.value.unread.length > 0;
    if (page.value.next === null) break;
    if (page.value.next === after) return UNREAD;
    after = page.value.next;
  }
  const found = [...by].map(([obligation, all]): Found => {
    const { derivation } = (all[0] as OverdueOccurrence).occurrence;
    const source = "overdue_obligation";
    const each = all.map((one) => {
      const { key, trigger } = one.occurrence;
      const rests = trigger.kind === "event" ? [obligation, trigger.ref as Id<string>] : [obligation];
      return { one, as: instanceOf(key as string as Id<string>, rests, one.since, overdueLeft(one), timesEnded(one)) };
    });
    each.sort((a, b) => newestFirst(a.as, b.as));
    const owed = owedOf(state, ctx, (each[0] as (typeof each)[number]).one);
    return {
      key: keyOf(source, { check: obligation, version: null }, null),
      ...{ source, check: obligation, version: null, project: null, label: null },
      // What its due day is counted by, a code of obligations'; the day itself is read on the obligation.
      ...{ derivation: derivation.basis, denominator: null, falseAlarms: null, grade: null, level: derivation.level },
      instances: each.map(({ as }) => as),
      ...(owed === null ? {} : { owed }),
    };
  });
  return { found, closed: new Set(), unread: isUnread };
}

/** An overdue occurrence, by its key, and by when it was due. */
export type Late = Pick<C.NoticedInstance, "at" | "subject">;
/** What an overdue occurrence is told apart by: which it is, and by when it was due, since one due on another day by a paper
 *  that not everybody sees is another thing to be told. */
export const lateAs = ({ at, subject }: Late): string => JSON.stringify([subject, at === null ? null : Date.parse(at)]);
/** The occurrences of a duty that the call was told came overdue, as that was recorded: none where it may not see the duty,
 *  or its changes can't be read. Of one due on any of several days no day is told. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function toldOverdue({ given }: State, ctx: CallContext, obligation: string): Promise<readonly Late[]> {
  const asked = { obligation, occurrence: null, knownOn: null, limit: PAGE };
  const all = await everyRead<Transition>(async (after) => {
    const page = await transitionsFor(given.obligations, ctx, { ...asked, after });
    return page.ok ? page.value : null;
  });
  const late = (all ?? []).filter(({ state }) => state === "overdue");
  return late.map(({ derivation: { dueDate }, occurrence }) => {
    const covers = dueDate === null ? null : bounds(dueDate as DateTime);
    const at = covers === null || "refused" in covers ? null : (covers.latest as Instant | null);
    return { subject: occurrence as string as Id<string>, at };
  });
}

// ---- what packages above register ----

/** The names the package keeps for its own sources. */
const OWN: ReadonlySet<string> = new Set([...Object.keys(CHECKED), "overdue_obligation"]);
/** Registers a further source, for a package above this one. */
export const registerNoticedSource: typeof C.registerNoticedSource = (handle, name, reader) => {
  const { sources } = State.of(handle);
  if (OWN.has(name) || sources.has(name)) return refuse("source_taken");
  sources.set(name, reader);
  return accept(true);
};
type Read<T> = (after: string | null) => Promise<C.UnderstandingPage<T> | null>;
async function everyRead<T>(read: Read<T>): Promise<readonly T[] | null> {
  const all: T[] = [];
  for (let after: string | null = null; ; ) {
    const page = await read(after);
    if (page === null || (page.next !== null && page.next === after)) return null;
    all.push(...page.items);
    if (page.next === null) return all;
    after = page.next;
  }
}
async function readRegistered(
  state: State,
  ctx: CallContext,
  name: string,
  project: Id<string> | null,
  only: Only | null,
) {
  const reader = state.sources.get(name);
  if (reader === undefined) return UNREAD;
  const source = { registered: name };
  const limit = PAGE;
  const listed = await everyRead((after) => reader.findings(ctx, { project, only, after, limit }));
  if (listed === null) return UNREAD;
  const found: Found[] = [];
  const closed = new Set<string>();
  let isUnread = false;
  /** Whether an instance names what it rests on by things that are held; whether the call sees them is asked apart. */
  const isHeld = ({ rests }: C.NoticedInstance): boolean =>
    rests.length > 0 &&
    rests.every((id) => id.startsWith("ENT-") || heldAndVisible(state.given.record, state.given.whole(), id).ok);
  for (const one of listed) {
    const { check, falseAlarms, version } = one;
    const key = keyOf(source, one, project);
    // One that states no rate is a plain derivation.
    const gate = falseAlarms === null ? "open" : gateOf(falseAlarms);
    if (gate === "closed") closed.add(key);
    if (gate !== "open") {
      isUnread ||= gate === "unread";
      continue;
    }
    const all = one.more
      ? await everyRead((after) => reader.instances(ctx, { project, check, version, after, limit }))
      : one.instances;
    const { denominator, derivation, grade, level } = one;
    if (all === null || (falseAlarms !== null && denominator === null)) {
      isUnread = true;
      continue;
    }
    const whole = all.filter(isHeld);
    isUnread ||= whole.length < all.length;
    const instances = whole
      .map(({ at, rests, removed, subject }) => instanceOf(subject, rests, at, removed))
      .sort(newestFirst);
    if (instances.length > 0)
      found.push({
        ...{ key, source, check, version, project, label: null, derivation, denominator, falseAlarms, grade, level },
        instances,
      });
  }
  return { found, closed, unread: isUnread };
}

// ---- any of them ----

/** The sources that may have noticed something for a project, or for none. */
export const sourcesFor = (state: State, project: string | null): readonly C.NoticedSource[] => [
  ...(project === null ? (["overdue_obligation"] as const) : (Object.keys(CHECKED) as CheckedName[])),
  ...[...state.sources.keys()].map((registered) => ({ registered })),
];
/** What a source noticed for a project, or for none, that the call may see: all of it, or one check's at one version. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export async function readSource(
  state: State,
  ctx: CallContext,
  source: C.NoticedSource,
  project: string | null,
  only: Only | null,
): Promise<SourceRead> {
  const began = state.instant();
  const read = await readAny(state, ctx, source, project as Id<string> | null, only);
  // A check that no run has read as the call sees it is told as found at the present, which says nothing of when.
  const settled = (one: Instance): Instance =>
    one.at !== null && compareInstants(one.at, began) >= 0 ? { ...one, foundBy: null } : one;
  return { ...read, found: read.found.map((one) => ({ ...one, instances: one.instances.map(settled) })) };
}
async function readAny(
  state: State,
  ctx: CallContext,
  source: C.NoticedSource,
  of: Id<string> | null,
  only: Only | null,
): Promise<SourceRead> {
  if (typeof source === "object") {
    // What a package above does wrong is its own: here its source is unread, and the others are answered.
    try {
      return await readRegistered(state, ctx, source.registered, of, only);
    } catch {
      return UNREAD;
    }
  }
  if (source === "overdue_obligation") return of === null ? readOverdue(state, ctx, only) : NOTHING;
  return of === null ? NOTHING : readChecked(state, ctx, source, of, only);
}
