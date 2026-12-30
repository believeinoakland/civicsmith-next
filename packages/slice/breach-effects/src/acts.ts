// The form of every act here, and the writing of what an act leaves. An act judges, waits for whatever only waiting
// answers, and in its transaction, which waits for nothing, reads all it rests on again and judges by what it finds.

import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { flagOn, readBundle, recordReevaluation } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as D from "@civicsmith/slice-determinations";
import { tellOfBreach } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { consequenceDocument, makeBundle, wordsGiven } from "./bundles.ts";
import { type ActorRefused, actorRefused, type Eyes, mayAct, type Seen } from "./eyes.ts";
import { type ConsequenceStated, keepStood, type Pinned } from "./kept.ts";
import { runIn, type State } from "./state.ts";
import { ACT, CONSEQUENCE, HARMED } from "./tables.ts";
import { accept, must, refuse, written } from "./values.ts";
import { keepTexts, slotsOf, type Texts } from "./words.ts";

// ---- the form of an act ----

type Refusing<T, K extends string> = Outcome<T, K, OffendingItems>;
/** Runs an act. `on` answers what it is on and whether the caller may act on it, and is asked twice: first, and in the
 *  transaction, where sight, the caller's place and the record are read as they stand then. `prepare` does all that has
 *  to be waited for, and reads every digest; `write` judges again what `prepare` judged, by what it finds, and writes.
 *  A refusal of any of them writes nothing. */
// canon:343836 — A write over a stale base is never silently applied
export async function acting<On, Prepared, T, KOn extends string, KPrepared extends string, KWritten extends string>(
  state: State,
  ctx: CallContext,
  on: () => Refusing<On, KOn>,
  prepare: (on: On) => Promise<Refusing<Prepared, KPrepared>>,
  write: (tx: Transaction, on: On, prepared: Prepared) => Refusing<T, KWritten>,
): Promise<Refusing<T, KOn | KPrepared | KWritten>> {
  const first = on();
  if (!first.ok) return first;
  const prepared = await prepare(first.value);
  if (!prepared.ok) return prepared;
  return state.transact(ctx, (tx): Refusing<T, KOn | KWritten> => {
    const again = on();
    return again.ok ? write(tx, again.value, prepared.value) : again;
  });
}
/** What an act on a record is on: refused by why the call is no member's own act; then as unknown, where the caller
 *  doesn't see it; and only then by their place in its project. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function onRecord<Found extends Seen<unknown>, Unknown extends string>(
  state: State,
  ctx: CallContext,
  seen: Found | null,
  unknown: Unknown,
): Outcome<Found, ActorRefused | Unknown> {
  const refused = actorRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  if (seen === null) return refuse(unknown);
  const may = mayAct(seen.eyes);
  return may.ok ? accept(seen) : may;
}

// ---- what an act leaves ----

/** The acts here (`settle_consequence` is a part revised to nothing where the norm is shown never to have been broken), by
 *  what each has the feed of `slice/determinations` say of the determination that the record it is on is
 *  read under. A look is a member's look at the determination, kept with each part of the harm under it; an expunging, that
 *  package's own act, which tells it: neither tells anything here. */
const TELLS = Object.freeze({
  record_consequence: "consequence",
  revise_consequence: "consequence",
  settle_consequence: "consequence",
  state_addressed: "consequence",
  link_cure: "cured",
  end_cure: "cure_ended",
  look: null,
  expunge: null,
} as const);
export type ActDone = keyof typeof TELLS;

/** Keeps an act, by the member whose call it is, and gives it its id. `on` is `null` while its bundle is being made. */
function keepAct(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  did: ActDone,
  project: string,
  on: string | null,
  texts: Texts,
): D.DeterminationActId {
  const act = state.drawn() as D.DeterminationActId;
  runIn(
    tx,
    sql`INSERT INTO ${ACT} (act, did, project, on_bundle, by_actor, at, slots) VALUES (${act}, ${did}, ${project}, ${on}, ${ctx.caller}, ${state.instant()}, ${slotsOf(texts)})`,
  );
  if (on !== null) keepTexts(tx, act, on, texts);
  return act;
}
/** Tells what an act did, once it is written. */
function tellDone(state: State, tx: Transaction, did: ActDone, determination: D.DeterminationId): void {
  const tells = TELLS[did];
  if (tells !== null) tellOfBreach(state.given.determinations, tx, determination, tells);
}

/** Clears the record's flag on a bundle, if it has one. The record keeps the act that looked, and not its words, which
 *  stand in one place alone. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function clearFlag(eyes: Eyes, tx: Transaction, bundle: Id<string>, note: string): void {
  const { record, whole } = eyes.state.given;
  const flag = must(flagOn(record, whole(), bundle), "the flag on a record");
  if (flag === null) return;
  const { version } = must(readBundle(record, whole(), bundle), "a record's bundle");
  must(recordReevaluation(record, tx, eyes.ctx, bundle, version, note), "a look at a flagged record");
}

/** Keeps an act on a record that stands: `on` is the bundle it is on, and `told` the determination the feed names. */
export function actOn(
  state: State,
  tx: Transaction,
  eyes: Eyes,
  did: Exclude<ActDone, "record_consequence" | "revise_consequence" | "settle_consequence">,
  on: string,
  told: D.DeterminationId,
  texts: Texts,
): D.DeterminationActId {
  const act = keepAct(state, tx, eyes.ctx, did, eyes.project, on, texts);
  tellDone(state, tx, did, told);
  return act;
}

/** Records one part of a harm, new or in another's place, on a determination; `settles` says that it measures zero because
 *  the evidence shows no breach. */
export function makeConsequence(
  state: State,
  tx: Transaction,
  eyes: Eyes,
  determination: D.DeterminationId,
  stated: ConsequenceStated,
  made: {
    readonly texts: Texts;
    /** What is pinned with it, by all that it names. */
    readonly stood: (names: ReadonlySet<string>) => readonly Pinned[];
    readonly inPlaceOf: C.ConsequenceId | null;
    readonly settles: boolean;
  },
): C.ConsequenceId {
  const revised = made.settles ? "settle_consequence" : "revise_consequence";
  const did = made.inPlaceOf === null ? "record_consequence" : revised;
  const act = keepAct(state, tx, eyes.ctx, did, eyes.project, null, made.texts);
  const says = consequenceDocument(act, determination, stated, wordsGiven(made.texts));
  const consequence = makeBundle(state, tx, eyes.ctx, eyes.project, says) as C.ConsequenceId;
  runIn(tx, sql`UPDATE ${ACT} SET on_bundle = ${consequence} WHERE act = ${act}`);
  keepTexts(tx, act, consequence, made.texts);
  const { affected, extent, followsBy, measure, norm, period, portion } = stated;
  const entity = affected.is === "person" ? null : affected.entity;
  runIn(
    tx,
    sql`INSERT INTO ${CONSEQUENCE} (consequence, determination, norm, portion, affected, entity, measure, extent, period_from, period_to, question, answer, replaces, act) VALUES (${consequence}, ${determination}, ${norm}, ${portion}, ${affected.is}, ${entity}, ${written(measure)}, ${written(extent)}, ${period.from}, ${period.to}, ${followsBy?.question ?? null}, ${followsBy?.answer ?? null}, ${made.inPlaceOf}, ${act})`,
  );
  if (affected.is === "person" && affected.named !== null)
    runIn(
      tx,
      sql`INSERT INTO ${HARMED} (consequence, entity, document, address) VALUES (${consequence}, ${affected.named.entity}, ${affected.named.in.document}, ${affected.named.in.address})`,
    );
  keepStood(tx, act, consequence, made.stood(new Set(says.names.map(([thing]) => thing))));
  tellDone(state, tx, did, determination);
  return consequence;
}
