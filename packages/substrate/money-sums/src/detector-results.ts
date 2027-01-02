// What the detectors noticed, as a project reads it: only from a version measured at most 20%, only where the detector is
// on, and only where the call may see all that a result turns on. Every other result is withheld, and never counted.
import { type Id, type Instant, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { Page } from "@civicsmith/substrate-entities";
import { factOf, isSetTold, MONEY_SET_ID, statesOf } from "@civicsmith/substrate-money";
import type * as C from "../contract.ts";
import type { Noticed } from "../contract.ts";
import { seesProject } from "./acts.ts";
import { parseDetectorResults } from "./declare.ts";
import type { HeldNoticed, HeldRests } from "./detector-run.ts";
import { gateOf, isStatedWhole, switchedOn, versionRow } from "./detectors.ts";
import { accept, refuse } from "./outcome.ts";
import { idText, json, pageLimit, text } from "./shapes.ts";
import type { SumsState } from "./state.ts";
import { DETECTOR_RESULT } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most false-alarm rate a version may have measured for its results to be shown. */
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
const GATE_MAX = 0.2;

/** A result as answered, from its row. */
const noticedView = (row: Row): Noticed => ({
  ...json<HeldNoticed>(row.noticed),
  version: Number(row.version),
  found: text(row.made_at) as Instant,
});

/** Whether a version's results are shown for a project: its latest gate measured at most 20%, and the detector on. */
// canon:4ehffh — A detector version's results are shown only where its measured false-alarm rate is at most 20%
function versionShown(state: SumsState, detector: string, version: number, project: string): boolean {
  const gate = gateOf(state, detector, version);
  return gate !== null && gate.falseAlarmRate <= GATE_MAX && switchedOn(state, detector, project);
}

/** Whether what a version noticed still stands: not once a parameter that it was noticed by states nothing any more.
 *  Its next run takes these out, and until then none is shown. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
function noticedStands(state: SumsState, detector: string, version: number): boolean {
  const row = versionRow(state, detector, version);
  return row !== null && isStatedWhole(state, row);
}

/** Of the results given, those of which the call may see all that the run read: each fact and what that adjusts, with every
 *  other state of their figures, and every fact that an act on any of these names; and what the facts concerned, by which
 *  the run told two payments apart, of any fact that the call sees. A run sees the whole record, so this is asked in the
 *  reader's own sight; of the facts of all together first, and of fewer and fewer only where something is out of it. One
 *  held before it was kept what the facts concerned is shown to nobody until its next run. Nor is one of a set that is not
 *  told to the call, as a trail of a hidden project is not. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function seenOf(state: SumsState, ctx: CallContext, rows: readonly Row[]): readonly Row[] {
  const seen = new Set<string>();
  const concerns = new Map<string, readonly string[] | null>();
  const concernsSeen = (fact: string): readonly string[] | null => {
    const known = concerns.get(fact);
    if (known !== undefined) return known;
    const read = factOf(state.money, ctx, fact);
    const told = read.ok ? read.value.concerns : null;
    concerns.set(fact, told);
    return told;
  };
  const isTold = ({ concerned }: HeldRests): boolean =>
    concerned.every(([fact, of]) => {
      const told = concernsSeen(fact);
      return told === null || of.every((one) => told.includes(one));
    });
  const ask = (some: readonly (readonly [string, HeldRests])[]): void => {
    if (some.length === 0) return;
    const facts = new Set<Id<string>>(some.flatMap(([, rests]) => rests.facts));
    const { held, unseen } = statesOf(state.money, ctx, [...facts]);
    if (!unseen && !held.includes(null)) {
      for (const [row, rests] of some) if (isTold(rests)) seen.add(row);
    } else if (some.length > 1) {
      const half = Math.ceil(some.length / 2);
      ask(some.slice(0, half));
      ask(some.slice(half));
    }
  };
  ask(
    [...new Set(rows.map((row) => text(row.rests)))].flatMap((held) => {
      const rests = json<HeldRests | readonly string[]>(held);
      return "concerned" in rests ? [[held, rests] as const] : [];
    }),
  );
  const sets = new Map<string, boolean>();
  const isSubjectTold = (subject: string): boolean => {
    if (!parseId(MONEY_SET_ID, subject).ok) return true;
    const told = sets.get(subject) ?? isSetTold(state.money, ctx, subject as Id<string>);
    sets.set(subject, told);
    return told;
  };
  return rows.filter((row) => seen.has(text(row.rests)) && isSubjectTold(text(row.subject)));
}

/** A page of what the detectors switched on for a project noticed, with how many of their evaluations were
 *  undetermined, counted apart: only from a version whose latest gate measured at most 20%, only where the call may see
 *  all that the result read (`seenOf`); every other result withheld and not counted. */
// canon:9pp8x7 — A detector's results are held apart and reach members only as "Noticed", the machine's, as a hypothesis
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export async function detectorResultsRun(
  state: SumsState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<Noticed> & { readonly undetermined: number }, "arguments_malformed" | "position_malformed"> {
  const args = parseDetectorResults(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  const project = idText(args.value.project);
  if (limit === null || project === null) return refuse("arguments_malformed");
  const { after } = args.value;
  // A project the call may not see answers as one with nothing noticed, which no position is one of.
  if (!seesProject(ctx, project))
    return after === null ? accept({ items: [], next: null, undetermined: 0 }) : refuse("position_malformed");
  const known = new Map<string, { readonly isShown: boolean; readonly stands: boolean }>();
  const passing = seenOf(
    state,
    ctx,
    state.rows(sql`SELECT * FROM ${DETECTOR_RESULT} ORDER BY seq`).filter((row) => {
      const [detector, version] = [text(row.detector), Number(row.version)];
      const key = `${detector} ${version}`;
      const of = known.get(key) ?? {
        isShown: versionShown(state, detector, version, project),
        stands: noticedStands(state, detector, version),
      };
      known.set(key, of);
      return of.isShown && (of.stands || row.undetermined !== null);
    }),
  );
  const noticed = passing.filter((row) => row.undetermined === null);
  // A position is a result's own key, a digest, never its number, which would tell how many
  // were withheld before it.
  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const from = after === null ? 0 : noticed.findIndex((row) => row.result_key === after) + 1;
  if (after !== null && from === 0) return refuse("position_malformed");
  const shown = noticed.slice(from);
  const page = shown.slice(0, limit);
  const last = page.at(-1);
  return accept({
    items: page.map(noticedView),
    next: shown.length > limit && last !== undefined ? text(last.result_key) : null,
    undetermined: passing.filter((row) => row.undetermined !== null).length,
  });
}

/** How many results a page of one version's reads from storage at a time. */
const NOTICED_BATCH = 200;

/** A page of what one version noticed that `detectorResults` answers the call for the project, the latest found first,
 *  read in that order from the index and no further than the page. A position is the last result's key, as there. */
// canon:m3nb22 — A count is a disclosure
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function detectorNoticedByRead(
  state: SumsState,
  ctx: CallContext,
  { project, detector, version, after, limit: asked }: Parameters<typeof C.detectorNoticedBy>[2],
): Outcome<Page<Noticed>, "arguments_malformed" | "detector_unknown" | "position_malformed"> {
  const limit = pageLimit(asked);
  if (limit === null || idText(project) === null) return refuse("arguments_malformed");
  if (!Number.isInteger(version) || versionRow(state, detector, version) === null) return refuse("detector_unknown");
  const isShown =
    seesProject(ctx, project) &&
    versionShown(state, detector, version, project) &&
    noticedStands(state, detector, version);
  let last: Row | null = null;
  if (after !== null) {
    const [row] = state.rows(
      sql`SELECT * FROM ${DETECTOR_RESULT} WHERE result_key = ${after} AND detector = ${detector} AND version = ${version} AND undetermined IS NULL`,
    );
    if (!isShown || row === undefined || seenOf(state, ctx, [row]).length === 0) return refuse("position_malformed");
    last = row;
  }
  const seen: Row[] = [];
  while (isShown && seen.length <= limit) {
    const rows: readonly Row[] =
      last === null
        ? state.rows(
            sql`SELECT * FROM ${DETECTOR_RESULT} WHERE detector = ${detector} AND version = ${version} AND undetermined IS NULL ORDER BY made_at DESC, result_key DESC LIMIT ${NOTICED_BATCH}`,
          )
        : state.rows(
            sql`SELECT * FROM ${DETECTOR_RESULT} WHERE detector = ${detector} AND version = ${version} AND undetermined IS NULL AND (made_at, result_key) < (${text(last.made_at)}, ${text(last.result_key)}) ORDER BY made_at DESC, result_key DESC LIMIT ${NOTICED_BATCH}`,
          );
    seen.push(...seenOf(state, ctx, rows));
    last = rows.at(-1) ?? null;
    if (rows.length < NOTICED_BATCH) break;
  }
  const page = seen.slice(0, limit);
  const end = page.at(-1);
  return accept({
    items: page.map(noticedView),
    next: seen.length > limit && end !== undefined ? text(end.result_key) : null,
  });
}
