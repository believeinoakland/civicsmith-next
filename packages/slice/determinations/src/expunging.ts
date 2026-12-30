// Removing for good what may not be held: the words an act wrote, on a determination or on what followed its breach
// (`slice/breach-effects`), or what a comparison held apart says. That it was done stays, by whom and when, and so does
// every outcome.
//
// Everything of one record goes in one commit: the rows that hold it, the document written anew without it, and every
// earlier version of that document. The litigation hold is asked of the bundle whose rows go, or, for a comparison, of
// its project.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { bundleHistory, expungeHistory, readBundle, type VersionKey } from "@civicsmith/kernel-record";
import {
  askHold,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type OneBundle,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { answersWrote, removeAnswers } from "@civicsmith/slice-norm-answers";
import type * as C from "../contract.ts";
import { actOn, actOnProject } from "./acts.ts";
import { renewBundle } from "./bundles.ts";
import { comparisonsOfGone, contentKept } from "./comparisons.ts";
import { type ArgsOf, act, type RunOf } from "./declare.ts";
import { CAUSE_GONE, EFFECTS } from "./effects.ts";
import { type ActorRefused, actorRefused, determinationSeen, type Eyes, eyesOn, mayAct } from "./eyes.ts";
import { tell, tellUnderHold } from "./feed.ts";
import { idOf, runIn, type State } from "./state.ts";
import { COMPARISON, WORDS } from "./tables.ts";
import { accept, either, ground, listOf, must, parser, refuse, shape, text } from "./values.ts";
import { actKept, lastingReason, type Text } from "./words.ts";

type Refusing<T, K extends string> = Outcome<T, K, OffendingItems>;
type Asked = ArgsOf<typeof C.expungeFromDeterminations>;
type What = Asked["what"][number];

export const PARSE_EXPUNGING = parser<Asked>({
  what: listOf(either(shape({ act: text }), shape({ comparison: text }), shape({ comparisonsOfGone: text }))),
  ground,
  reason: text,
});
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromDeterminations: typeof C.expungeFromDeterminations = act(
  "expunge_from_determinations",
  PARSE_EXPUNGING,
  "terminal",
  { asksPassword: true },
);

// ---- what is to go ----

/** What one thing named is of: the record, or the project of a comparison, that the hold is asked of; and the rows that
 *  hold it still, none where it is gone already. */
type Target = {
  readonly eyes: Eyes;
  readonly over: Id<string>;
  readonly rows: readonly { readonly table: TableDeclaration; readonly key: Row }[];
  /** An act that `slice/breach-effects` keeps, by which determination the feed names, and whether any of it stands. */
  readonly effect: { readonly act: string; readonly told: C.DeterminationId; readonly stands: boolean } | null;
  /** An act that `slice/norm-answers` keeps, on an act and a norm of the project, and whether its words are there. */
  readonly answer: { readonly act: string; readonly stands: boolean } | null;
};
const stands = ({ rows, effect, answer }: Target): boolean =>
  rows.length > 0 || effect?.stands === true || answer?.stands === true;

/** The rows of what an act wrote: a text in each of its slots; or, of an act on what a breach did or what cured it, that
 *  `slice/breach-effects` holds it. Why something was expunged is no such text: it can't be cut later. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function ofAct(state: State, ctx: CallContext, id: string): Target | null {
  const kept = actKept(state, id);
  const answered = kept === null ? answersWrote(state.given.answers, ctx, id) : null;
  if (answered !== null) {
    const eyes = eyesOn(state, ctx, answered.of.project);
    return eyes === null
      ? null
      : { eyes, over: eyes.project, rows: [], effect: null, answer: { act: id, stands: answered.stands } };
  }
  if (kept === null) {
    const wrote = state.effects?.wrote(ctx, id) ?? null;
    const seen = wrote === null ? null : determinationSeen(state, ctx, wrote.told);
    return wrote === null || seen === null
      ? null
      : {
          eyes: seen.eyes,
          over: wrote.over,
          rows: [],
          effect: { act: id, told: wrote.told, stands: wrote.stands },
          answer: null,
        };
  }
  if (kept.on === null || kept.did === "expunge") return null;
  const { on, slots } = kept;
  const eyes = determinationSeen(state, ctx, on)?.eyes ?? null;
  if (eyes === null || Object.keys(slots).length === 0) return null;
  const rows = state
    .rows(sql`SELECT slot FROM ${WORDS} WHERE act = ${id} ORDER BY slot`)
    .map(({ slot = null }) => ({ table: WORDS, key: { act: id, slot, on_bundle: on } }));
  return { eyes, over: idOf(on), rows, effect: null, answer: null };
}
function ofComparison(state: State, ctx: CallContext, proposal: string): Target | null {
  const kept = contentKept(state, ctx, proposal);
  if (kept === null) return null;
  const { eyes, table } = kept;
  const rows = table === null ? [] : [{ table, key: { proposal, project: eyes.project } }];
  return { eyes, over: eyes.project, rows, effect: null, answer: null };
}
/** Every comparison of a project that names something since gone, though nobody is shown one; none where there is none. */
function ofGone(state: State, ctx: CallContext, project: string): Target | null {
  const eyes = eyesOn(state, ctx, project);
  const gone = eyes === null ? [] : comparisonsOfGone(state, ctx, eyes.project);
  if (eyes === null || gone.length === 0) return null;
  const rows = gone.map(({ proposal, table }) => ({ table, key: { proposal, project: eyes.project } }));
  return { eyes, over: eyes.project, rows, effect: null, answer: null };
}
/** By what each thing named is named. */
const nameOf = (one: What): string =>
  "act" in one ? one.act : "comparison" in one ? one.comparison : one.comparisonsOfGone;
function targetOf(state: State, ctx: CallContext, one: What): Target | null {
  if ("act" in one) return ofAct(state, ctx, one.act);
  return "comparison" in one ? ofComparison(state, ctx, one.comparison) : ofGone(state, ctx, one.comparisonsOfGone);
}
type Found = { readonly over: Id<string>; readonly asked: readonly What[] };
/** Everything named, by the record it is of; or why it can't go: each that never held words here or that the caller may
 *  not see, and then the caller's place in the project of any. */
function found(state: State, ctx: CallContext, asked: readonly What[]) {
  const nothing: Id<string>[] = [];
  const targets = new Map<Id<string>, { readonly asked: What[]; readonly found: Target[] }>();
  for (const one of asked) {
    const target = targetOf(state, ctx, one);
    if (target === null) {
      nothing.push(idOf(nameOf(one)));
      continue;
    }
    const of = targets.get(target.over) ?? { asked: [], found: [] };
    of.asked.push(one);
    of.found.push(target);
    targets.set(target.over, of);
  }
  if (nothing.length > 0 || asked.length === 0) return refuse("nothing_there", { items: nothing });
  for (const target of [...targets.values()].flatMap((one) => one.found)) {
    const may = mayAct(target.eyes);
    if (!may.ok) return may;
  }
  return accept([...targets].map(([over, one]) => ({ over, ...one })));
}

// ---- the ground, and the hold ----

type Barred = GroundIncomplete | HoldInPlace | HoldUnknown;
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function groundRefused(state: State, given: ExpungeGround): GroundIncomplete | C.DemandKindUnlisted | null {
  if (Object.values(given).some((value) => value.trim() === "")) return "ground_incomplete";
  const isUnlisted = given.ground === "lawful_demand" && !state.given.demandKinds().includes(given.demandKind);
  return isUnlisted ? "demand_kind_unlisted" : null;
}
/** Why what is confidential waits, where a hold stands or it can't be told. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const heldBack = (given: ExpungeGround, stands: boolean | null): HoldInPlace | HoldUnknown | null => {
  if (given.ground !== "confidential" || stands === false) return null;
  return stands === null ? "hold_unknown" : "hold_in_place";
};
/** The refusal of a removal that a member can meet, or `null` for one that went on; any other is a defect here. */
function barring(done: { readonly ok: true } | { readonly ok: false; readonly code: string }): Barred | null {
  if (done.ok) return null;
  const { code } = done;
  if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return code;
  throw new TypeError(`determinations: an expunging was refused (${code})`);
}

// ---- taking it out ----

/** The versions of a record's document before the one that stands. */
function earlierVersions(state: State, bundle: Id<string>): readonly VersionKey[] {
  const { record, whole } = state.given;
  const { version: live } = must(readBundle(record, whole(), bundle), "a record's bundle");
  const versions = new Set<VersionKey>();
  for (let after = 0; ; ) {
    const page = must(bundleHistory(record, whole(), bundle, after, 200), "the history of a record's document");
    for (const { version } of page.revisions) if (version !== live) versions.add(version);
    if (page.next === after || page.revisions.length === 0) return [...versions];
    after = page.next;
  }
}
type Removing = {
  readonly tx: Transaction;
  readonly ctx: CallContext;
  readonly ground: ExpungeGround;
  readonly hold: HoldAnswer;
  readonly why: Text;
};
/** Takes the rows out. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function takeRows({ tx, ctx, ground: on, hold }: Removing, rows: Target["rows"]): Barred | null {
  for (const { table, key } of rows) {
    const barred = barring(expunge(tx, table, key, on, ctx.caller, hold));
    if (barred !== null) return barred;
  }
  return null;
}
/** Takes out what is named of one record, or of one project's comparisons, if any of it is there still. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
function take(state: State, removing: Removing, over: Id<string>, targets: readonly Target[]): Barred | null {
  const { tx, ctx, ground: on, hold, why } = removing;
  const rows = new Map(targets.flatMap((one) => one.rows).map((row) => [JSON.stringify(row.key), row]));
  const [first] = targets;
  if (first === undefined || !targets.some(stands)) return null;
  const { eyes } = first;
  const effects = targets.flatMap((one) => one.effect ?? []);
  const barred =
    takeRows(removing, [...rows.values()]) ??
    (effects.length === 0
      ? null
      : (state.effects?.remove(
          tx,
          ctx,
          effects.map(({ act: id }) => id),
          { ground: on, hold, reason: why.words },
        ) ?? null));
  if (barred !== null) return barred;
  const answers = targets.flatMap((one) => (one.answer?.stands === true ? [one.answer.act] : []));
  const kept =
    answers.length === 0
      ? null
      : removeAnswers(state.given.answers, tx, ctx, answers, { ground: on, hold, reason: why.words });
  if (kept !== null) return kept;
  const texts = new Map([["reason", why] as const]);
  if (over === eyes.project) {
    for (const { proposal = null } of [...rows.values()].map(({ key }) => key))
      runIn(tx, sql`UPDATE ${COMPARISON} SET state = 'expunged' WHERE proposal = ${proposal}`);
    actOnProject(state, tx, eyes, texts);
  } else if (effects[0] !== undefined && effects[0].told !== over) {
    // A part of a harm is a record of its own, whose document and history went with its words.
    tell(state, tx, { determination: effects[0].told, project: eyes.project }, EFFECTS.expunge.tells);
  } else {
    const isCause = [...rows.values()].some(({ table, key }) => table === WORDS && key.slot === "cause");
    actOn(state, tx, eyes, "expunge", over, over, texts, { tells: isCause ? CAUSE_GONE : undefined });
    renewBundle(state, tx, ctx, over);
    const [version, ...more] = earlierVersions(state, over);
    const history = { bundle: over, ground: on, hold };
    const left =
      version === undefined
        ? null
        : barring(expungeHistory(state.given.record, tx, ctx, { ...history, versions: [version, ...more] }));
    if (left !== null) return left;
  }
  tellUnderHold(state, tx, ctx, { project: eyes.project, over, ground: on, hold });
  return null;
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
export const runExpunge: RunOf<typeof C.expungeFromDeterminations> = async (state, ctx, asked) => {
  const refused = actorRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const why = lastingReason(asked.reason, "reason");
  if (!why.ok) return why;
  const given = asked.ground as ExpungeGround;
  const wrong = groundRefused(state, given);
  if (wrong !== null) return refuse(wrong);
  const all = found(state, ctx, asked.what);
  if (!all.ok) return all;
  const due: readonly Found[] = all.value.filter((one) => one.found.some(stands));
  const { store } = state.given;
  const onlyOf = (bundle: Id<string>): OneBundle => ({ form: "bundle", bundle });
  for (const { over } of due) {
    const waits = heldBack(given, await askHold(store, onlyOf(over), ({ stands }) => stands));
    if (waits !== null) return refuse(waits, { items: [over] });
  }
  for (const { over, asked: named } of due) {
    const done = await askHold(store, onlyOf(over), (hold) =>
      state.transact(ctx, (tx): Refusing<true, Barred | C.NothingThere | ActorRefused> => {
        const now = found(state, ctx, named);
        if (!now.ok) return now;
        const targets = now.value.flatMap((one) => one.found);
        const barred =
          heldBack(given, hold.stands) ?? take(state, { tx, ctx, ground: given, hold, why: why.value }, over, targets);
        return barred === null ? accept(true) : refuse(barred, { items: [over] });
      }),
    );
    if (!done.ok) return done;
  }
  return accept({ expunged: true });
};
