// What the system noticed and nobody asked for, read from its owners at each asking: what each check found alike is one
// finding, with every instance beside it.

import { type Grade, weakerGrade } from "@civicsmith/kernel-dimension";
import { canonicalJson, type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { call, type LookNature, type Op } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { patternResults, patterns } from "@civicsmith/substrate-analysis";
import { detectorResults, detectors } from "@civicsmith/substrate-money";
import {
  type ObligationId,
  type OverduePosition,
  occurrenceAt,
  overdueNoticed,
} from "@civicsmith/substrate-obligations";
import { checkResults, interestChecks } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { GATE_MAX, SHOWN_MOST } from "./limits.ts";
import { opened, sealed } from "./positions.ts";
import type { Eyes } from "./sight.ts";
import type { UnderstandingState } from "./state.ts";
import { ASKED } from "./tables.ts";
import { asData, compared, json, plain } from "./values.ts";

/** Which check found something, at which version, and for which project, or for none. */
export type Finding = {
  readonly source: C.NoticedSource;
  readonly check: string;
  readonly version: number | null;
  readonly project: string | null;
};
/** What a finding says, with every instance the call may see. */
export type Noticed = Pick<C.NoticedFinding, "derivation" | "denominator" | "falseAlarms" | "grade" | "level"> & {
  readonly of: Finding;
  readonly instances: readonly C.NoticedInstance[];
  /** Whether there are more than were read. */
  readonly more: boolean;
};

/** The most pages read of one source for one asking, and the most a page of an owner's holds. */
const PAGES_MOST = 20;
const PAGE = 500;

// ---- its key ----

const ORIGINS = { money_detector: 0, interest_check: 1, pattern: 2, overdue_obligation: 3 } as const;
type Key = readonly [number | string, string, number | null, string | null];
const NAMED = Object.entries(ORIGINS);
export const isRegistered = (source: C.NoticedSource): source is { readonly registered: string } =>
  typeof source === "object";

/** A finding in one form, by which what was decided of it is found again. */
export const formOf = ({ source, check, version, project }: Finding): string =>
  canonicalJson([isRegistered(source) ? source.registered : ORIGINS[source], check, version, project]);
const readForm = ([of, check, version, project]: Key): Finding => {
  const named = NAMED.find(([, number]) => number === of)?.[0];
  const source = (named ?? { registered: String(of) }) as C.NoticedSource;
  return { source, check, version, project };
};
export const findingRead = (form: unknown): Finding => readForm(json<Key>(form));

// canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
export const keyOf = (state: UnderstandingState, finding: Finding): C.NoticedKey =>
  sealed(state, "noticed", json<JsonValue>(formOf(finding))) as C.NoticedKey;

/** The finding a key names, or the one a question was made of, by the name its origin gives. */
export function findingOf(state: UnderstandingState, key: string): Finding | null {
  const read = opened<JsonValue>(state, "noticed", key);
  if (read !== undefined) return readForm(asData<Key>(read));
  const asked = state.row(sql`SELECT finding FROM ${ASKED} WHERE name = ${key}`);
  return asked === null ? null : findingRead(asked.finding);
}
/** Whether the call may learn that something was noticed: what was noticed for a project is told to those taking part. */
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export const seesFinding = (eyes: Eyes, { project }: Finding): boolean => project === null || eyes.takesPart(project);

// ---- its instances ----

/** An instance told from every other, whatever order they come in. */
export const markOf = (instance: C.NoticedInstance): string => sha256(canonicalJson(plain(instance))).slice(0, 20);
/** What a date sorts by, the newest first and what has none before all. */
export const dated = (at: string | null): string => at ?? "~";
const newest = (a: C.NoticedInstance, b: C.NoticedInstance): number =>
  compared(dated(b.at), dated(a.at)) || compared(markOf(a), markOf(b));

/** The instances shown with a finding, and whether there are more. */
export const shownInstances = ({ instances, more }: Noticed): Pick<C.NoticedFinding, "instances" | "more"> => ({
  instances: instances.slice(0, SHOWN_MOST),
  more: more || instances.length > SHOWN_MOST,
});

// ---- its owners ----

/** What an owner's look answers the call, `null` where it refuses. */
export async function looked<A, T extends JsonValue, K extends string>(
  { state, ctx }: Eyes,
  op: Op<A, T, K, LookNature>,
  args: A,
): Promise<T | null> {
  const answer = (await call(state.given.ops, ctx, op, args)) as Outcome<T, string>;
  return answer.ok ? answer.value : null;
}
type Page<T> = { readonly items: readonly T[]; readonly next: string | null };
/** Every item of a paged look, as far as is read; `null` where a page can't be. */
async function every<T>(
  read: (after: string | null) => Promise<Page<T> | null>,
): Promise<{ readonly items: readonly T[]; readonly more: boolean } | null> {
  const items: T[] = [];
  let after: string | null = null;
  for (let page = 0; page < PAGES_MOST; page++) {
    const one: Page<T> | null = await read(after);
    if (one === null) return null;
    items.push(...one.items);
    after = one.next;
    if (after === null) return { items, more: false };
  }
  return { items, more: true };
}
function grouped<T>(items: readonly T[], by: (item: T) => string): ReadonlyMap<string, readonly T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) groups.set(by(item), [...(groups.get(by(item)) ?? []), item]);
  return groups;
}
const undated = (subject: Id<string> | null, rests: readonly string[]): C.NoticedInstance => ({
  subject,
  rests: rests as readonly Id<string>[],
  at: null,
});

// canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
async function detected(eyes: Eyes, project: string): Promise<readonly Noticed[] | null> {
  const [found, known] = [
    await every((after) => looked(eyes, detectorResults, { project, after, limit: PAGE })),
    await looked(eyes, detectors, {}),
  ];
  if (found === null || known === null) return null;
  return [...grouped(found.items, ({ check }) => check)].flatMap(([check, all]) => {
    const detector = known.find(({ id }) => id === check);
    const [first] = all;
    if (detector === undefined || first === undefined) return [];
    return {
      of: { source: "money_detector" as const, check, version: detector.version, project },
      instances: all.map(({ subject, facts }) => undated(subject, facts)).sort(newest),
      more: found.more,
      derivation: detector.derivation,
      denominator: detector.denominator,
      falseAlarms: detector.gate === null ? null : String(detector.gate.falseAlarmRate),
      grade: null,
      level: first.level,
    };
  });
}

async function checked(eyes: Eyes, project: string): Promise<readonly Noticed[] | null> {
  const [found, known] = [
    await every((after) => looked(eyes, checkResults, { project, after, limit: PAGE })),
    await looked(eyes, interestChecks, {}),
  ];
  if (found === null || known === null) return null;
  return [...grouped(found.items, ({ check, version }) => `${check} ${version}`).values()].flatMap((all) => {
    const [first] = all;
    if (first === undefined) return [];
    const check = known.find(({ id, version }) => id === first.check && version === first.version);
    return {
      of: { source: "interest_check" as const, check: first.check, version: first.version, project },
      instances: all.map(({ derivation }) => undated(null, derivation)).sort(newest),
      more: found.more,
      derivation: check?.name ?? first.check,
      denominator: first.denominator,
      falseAlarms: check?.gate == null ? null : String(check.gate.falseAlarmRate),
      grade: null,
      level: null,
    };
  });
}

// canon:m659tj — A pattern's result is labeled the machine's, in the hypothesis layer, shown as "Noticed"; a pattern runs in every project unless a member taking part switches it off
async function patterned(eyes: Eyes, project: string): Promise<readonly Noticed[] | null> {
  const [found, known] = [
    await every((after) => looked(eyes, patternResults, { project, pattern: null, after, limit: PAGE })),
    await looked(eyes, patterns, {}),
  ];
  if (found === null || known === null) return null;
  return [...grouped(found.items, ({ pattern, version }) => `${pattern} ${version}`).values()].flatMap((all) => {
    const [first] = all;
    if (first === undefined) return [];
    const pattern = known.find(({ id, version }) => id === first.pattern && version === first.version);
    return {
      of: { source: "pattern" as const, check: first.pattern, version: first.version, project },
      instances: all.map(({ subject, restsOn }) => undated(subject, restsOn)).sort(newest),
      more: found.more,
      derivation: pattern?.derivation ?? first.derivation,
      denominator: pattern?.denominator ?? null,
      falseAlarms: pattern?.gate?.falseAlarmRate ?? null,
      grade: null,
      level: null,
    };
  });
}

// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
async function overdue(eyes: Eyes): Promise<readonly Noticed[] | null> {
  const { state, ctx } = eyes;
  const { obligations } = state.given;
  const found = await every(async (after) => {
    const page = overdueNoticed(obligations, ctx, after as OverduePosition | null, PAGE);
    return page.ok ? page.value : null;
  });
  if (found === null) return null;
  const asOf = state.second();
  const out: Noticed[] = [];
  for (const [obligation, all] of grouped(found.items, (one) => one.obligation)) {
    const instances: C.NoticedInstance[] = [];
    let grade: Grade | null = null;
    let [derivation, level, latest]: [string, C.NoticedFinding["level"], string] = ["", null, ""];
    for (const [occurrence, changes] of grouped(all, (one) => one.occurrence)) {
      const read = await occurrenceAt(obligations, ctx, { obligation, occurrence, asOf });
      // One that was met since is overdue no longer; whether it was can't be told where a source is silent.
      if (!read.ok && read.code === "date_malformed")
        throw new TypeError("understanding: an occurrence was asked for as of no instant");
      if (!read.ok && read.code !== "occurrence_unread") continue;
      if (read.ok && read.value.occurrence.state !== "overdue") continue;
      const trigger = read.ok ? read.value.occurrence.trigger : null;
      const event = trigger?.kind === "event" ? [trigger.ref as Id<string>] : [];
      const at = changes.map((one) => one.at).reduce((a, b) => (a > b ? a : b));
      const of = obligation as ObligationId;
      instances.push({ subject: of, rests: [of, ...event], at });
      if (!read.ok) continue;
      const { source, trigger: dated } = read.value;
      const own = dated === null ? source.grade : weakerGrade(source.grade, dated.grade);
      grade = grade === null ? own : weakerGrade(grade, own);
      if (at <= latest) continue;
      // The days it was counted between and by what, of the one overdue last: its owner gives no words for it.
      const how = read.value.occurrence.derivation;
      latest = at;
      derivation = [how.triggerDate?.value, how.dueDate?.value, how.basis].filter((one) => one != null).join(" ");
      level = how.level;
    }
    if (instances.length === 0) continue;
    out.push({
      of: { source: "overdue_obligation", check: obligation, version: null, project: null },
      instances: instances.sort(newest),
      more: found.more,
      derivation,
      denominator: null,
      falseAlarms: null,
      grade: grade === null ? null : asData<C.NoticedFinding["grade"]>(grade),
      level,
    });
  }
  return out;
}

async function registered(
  eyes: Eyes,
  name: string,
  reader: C.NoticedReader,
  project: string | null,
): Promise<readonly Noticed[] | null> {
  const of = project as Id<string> | null;
  const found = await every((after) => reader.findings(eyes.ctx, { project: of, only: null, after, limit: PAGE }));
  if (found === null) return null;
  const out: Noticed[] = [];
  for (const { check, version, instances, more, derivation, denominator, falseAlarms, grade, level } of found.items) {
    const asked = { project: of, check, version };
    const all = more ? await every((after) => reader.instances(eyes.ctx, { ...asked, after, limit: PAGE })) : null;
    if (more && all === null) return null;
    out.push({
      of: { source: { registered: name }, check, version, project },
      instances: [...(all?.items ?? instances)].sort(newest),
      more: all?.more ?? false,
      ...{ derivation, denominator, falseAlarms, grade, level },
    });
  }
  return out;
}

/** Whether something is told at a rate it was measured at: a plain derivation has none. */
const isLow = ({ falseAlarms }: Pick<Noticed, "falseAlarms">): boolean =>
  falseAlarms === null || Number(falseAlarms) <= GATE_MAX;
/** What a source above tells for a project, or for none, at whatever rate it was measured. */
const fromAbove = (eyes: Eyes, name: string, project: string | null): Promise<readonly Noticed[] | null> =>
  eyes.once("above", JSON.stringify([name, project]), async () => {
    const reader = eyes.state.noticed.get(name);
    return reader === undefined ? null : registered(eyes, name, reader, project);
  });

type Read = { readonly source: C.NoticedSource; readonly found: readonly Noticed[] | null };
/** What every source noticed for a project, or for none, that may be shown at its measured rate; `found` is `null` for one that can't be read. */
export function sourcesFor(eyes: Eyes, project: string | null): Promise<readonly Read[]> {
  return eyes.once("noticed", project ?? "", async () => {
    const read: Read[] = [];
    if (project === null) read.push({ source: "overdue_obligation", found: await overdue(eyes) });
    else {
      read.push({ source: "money_detector", found: await detected(eyes, project) });
      read.push({ source: "interest_check", found: await checked(eyes, project) });
      read.push({ source: "pattern", found: await patterned(eyes, project) });
    }
    for (const name of eyes.state.noticed.keys())
      read.push({ source: { registered: name }, found: (await fromAbove(eyes, name, project))?.filter(isLow) ?? null });
    return read;
  });
}

/** A finding as it is noticed now: `no_longer` where its check finds nothing, or the call may not see it, and `unread`
 *  where its source can't be read. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export async function nowOf(eyes: Eyes, finding: Finding): Promise<Noticed | "no_longer" | "unread"> {
  if (!seesFinding(eyes, finding)) return "no_longer";
  const { source } = finding;
  const name = isRegistered(source) ? source.registered : source;
  const from = (await sourcesFor(eyes, finding.project)).find(
    (one) => (isRegistered(one.source) ? one.source.registered : one.source) === name,
  );
  if (from === undefined || from.found === null) return "unread";
  const form = formOf(finding);
  return from.found.find(({ of }) => formOf(of) === form) ?? "no_longer";
}
export async function noticedNow(eyes: Eyes, key: string): Promise<Noticed | "no_longer" | "unread"> {
  const finding = findingOf(eyes.state, key);
  return finding === null ? "no_longer" : nowOf(eyes, finding);
}

/** Whether what a check found may be shown at the rate its version was measured at. One of a version since replaced was
 *  measured before anybody decided on it. */
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
export async function mayShow(eyes: Eyes, finding: Finding): Promise<boolean> {
  const { source, check, version, project } = finding;
  if (isRegistered(source)) {
    const form = formOf(finding);
    const told = (await fromAbove(eyes, source.registered, project))?.find(({ of }) => formOf(of) === form);
    return told === undefined || isLow(told);
  }
  type Gated = {
    readonly id: string;
    readonly version: number;
    readonly gate: { readonly falseAlarmRate: number | string } | null;
  };
  const known = await eyes.once("gates", JSON.stringify(source), async (): Promise<readonly Gated[] | null> => {
    if (source === "money_detector") return looked(eyes, detectors, {});
    if (source === "pattern") return looked(eyes, patterns, {});
    return source === "interest_check" ? looked(eyes, interestChecks, {}) : [];
  });
  if (known === null) return false;
  const now = known.find((one) => one.id === check && one.version === version);
  if (now === undefined) return true;
  if (now.gate === null) return false;
  return source === "interest_check" || Number(now.gate.falseAlarmRate) <= GATE_MAX;
}
