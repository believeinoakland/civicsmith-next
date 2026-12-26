// The consumer that deletes what is held of runs once its time is over, and removes what is held of a document expunged
// (rule: what is held of a run's words). It does a piece before it marks it done, and may be stopped at any instant or
// run twice. What a litigation hold keeps is set apart, so that what comes after it goes on, and is tried again once a
// day, since a hold's end is told to nobody here.
// canon:7z23py — Transcripts are internal notes, never in the record
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
import type { CaptureFeedPosition } from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, askHold, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { resultWithout, wordsWithout } from "@civicsmith/slice-answer-check";
import { type ExpungingWith, forgetWebOf } from "@civicsmith/slice-run-web";
import { leftOver, letGo } from "./answers.ts";
import { holdOver, type Kept, keepExpunged, removes, removesWeb } from "./expunging.ts";
import { move } from "./moves.ts";
import { carryOn } from "./owed.ts";
import { answersOver, readingsOf, restsOf } from "./read.ts";
import { type Run, runAt } from "./runs.ts";
import { keep, runIn, type State } from "./state.ts";
import { ANSWER, DRAFT, FIND, FIND_WORDS, KEPT, RESTS, WORDS } from "./tables.ts";
import { accept, asText, must, orNothing, readBack, written } from "./values.ts";
import { withoutTurns } from "./without.ts";
import { askedOf, dropWords, KEPT_FOR, putWords, typedIn, type Words, type WordsKind, wordsOf } from "./words.ts";

const FEED = "documents gone";
/** Before the position of a document, and what of it a hold kept: a run by its number, a find, or the web's. */
const WAITING = "waiting/";
const BATCH = 20;
const AGAIN = 24 * 60 * 60_000;

// ---- what no device took ----

type Due = { readonly n: number; readonly answer: number; readonly from: number };
/** Each answer that is over and still here, with the instant from which it goes: a day after, or a day after a hold
 *  last kept it. The first due comes first. */
const waiting = (state: State): readonly Due[] =>
  state
    .rows(
      sql`SELECT n, answer, over_at, held FROM ${ANSWER} WHERE over_at IS NOT NULL AND taken IS NULL AND forgotten IS NULL`,
    )
    .map((row) => {
      const held = orNothing(row.held, asText);
      const from = held === null ? Date.parse(asText(row.over_at)) + KEPT_FOR : Date.parse(held) + AGAIN;
      return { n: Number(row.n), answer: Number(row.answer), from };
    })
    .sort((a, b) => a.from - b.from);

async function forgets(state: State, { n, answer }: Due): Promise<void> {
  const run = runAt(state, n);
  if (run === null) return;
  const goes = () =>
    state.transact(null, (tx) => {
      letGo(state, tx, run, answer, "forgotten");
      return accept(true);
    });
  // A run belongs to what it is over, so one over no project is under no hold.
  if (run.project === null) goes();
  else
    await askHold(state.given.store, { form: "bundle", bundle: run.project }, (hold) =>
      hold.stands === false
        ? goes()
        : state.transact(null, (tx) => {
            runIn(tx, sql`UPDATE ${ANSWER} SET held = ${state.instant()} WHERE n = ${n} AND answer = ${answer}`);
            return accept(true);
          }),
    );
}

// ---- what is held of a document expunged ----

type Gone = { readonly document: string; readonly ground: ExpungeGround; readonly by: Actor };
/** One thing that holds something of a document. */
type Of = { readonly run: number } | { readonly find: string } | "web";
type Kepts = Gone & { readonly of: Of; readonly tried: Instant };

const after = (state: State): CaptureFeedPosition | null => {
  const held = state.kept(FEED);
  return held === null ? null : (Number(held) as CaptureFeedPosition);
};
const kepts = (state: State) =>
  state
    .rows(sql`SELECT name, value FROM ${KEPT} WHERE name LIKE ${`${WAITING}%`}`)
    .map(({ name, value }) => {
      const one = readBack<Kepts>(value);
      return { name: asText(name), one, from: Date.parse(one.tried) + AGAIN };
    })
    .sort((a, b) => a.from - b.from);

/** The runs that read a document, by their ids. */
const readers = (state: State, document: string): ReadonlySet<RunId> =>
  new Set(answersOver(state, document).map(({ run }) => run));
/** Whether what was asked gives back a turn that a run which read the document said. */
const quotes = (words: Words["asked"] | null, ran: ReadonlySet<string>): boolean =>
  words?.asked !== null &&
  words?.asked !== undefined &&
  withoutTurns(words.asked, (run) => !ran.has(run)) !== words.asked;

/** Everything here that may hold words of a document: the runs that read it or were given back what one of those said,
 *  the finds one of those made, or that found it, and what those had of the web. */
function holders(state: State, document: string): readonly Of[] {
  const ran = readers(state, document);
  const runs = new Set(answersOver(state, document).map(({ n }) => n));
  for (const row of state.rows(sql`SELECT n, value FROM ${WORDS} WHERE kind = 'asked'`))
    if (quotes(readBack<Words["asked"]>(row.value), ran)) runs.add(Number(row.n));
  const holding = [...runs].filter((n) => state.rows(sql`SELECT n FROM ${WORDS} WHERE n = ${n} LIMIT 1`).length > 0);
  const finds = state.rows(
    sql`SELECT f.find FROM ${FIND} f JOIN ${FIND_WORDS} w ON w.find = f.find WHERE f.found = ${document} OR f.find IN (SELECT id FROM ${RESTS} WHERE role = 'found' AND sort = 'document' AND what = ${document})`,
  );
  return [...holding.map((run) => ({ run })), ...finds.map((row) => ({ find: asText(row.find) })), "web"];
}

const EITHER_WAY: readonly WordsKind[] = ["answered", "sent_back", "sent"];
/** Removes, of one run, what it read in a document and whatever may quote it. An answer that is over keeps what stands
 *  without it; one that is still worked at begins its step again without it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
function removesFrom(
  state: State,
  tx: Transaction,
  run: Run,
  document: string,
  expunging: ExpungingWith,
): Outcome<true, Kept> {
  let went = false;
  let atWork = false;
  const remove = (answer: number, kind: WordsKind, id = ""): Outcome<boolean, Kept> => {
    const removed = removes(tx, WORDS, { n: run.n, answer, kind, id }, expunging);
    if (removed.ok && removed.value) went = true;
    return removed;
  };
  const ran = readers(state, document);
  const asked = run.openedBy === "standing" ? 0 : 1;
  const words = wordsOf(state, run, asked, "asked");
  if (words !== null && words.asked !== null && quotes(words, ran)) {
    const removed = remove(asked, "asked");
    if (!removed.ok) return removed;
    putWords(tx, run, asked, "asked", { ...words, asked: withoutTurns(words.asked, (one) => !ran.has(one as RunId)) });
    atWork = true;
  }
  for (const { n, answer } of answersOver(state, document)) {
    if (n !== run.n) continue;
    const rests = restsOf(state, run, answer, "read");
    const reads = (id: string) => rests.get(id)?.documents.some((one) => one === document) === true;
    const result = wordsOf(state, run, answer, "result");
    const understood = wordsOf(state, run, answer, "understood");
    const working = run.work?.answer === answer;
    for (const [id] of rests)
      if (reads(id)) {
        const removed = remove(answer, "used", id);
        if (!removed.ok) return removed;
        if (removed.value && working) atWork = true;
      }
    const readable = readingsOf(state, run, answer, (id) => !reads(id));
    const typed = typedIn(askedOf(state, run, answer)?.asked ?? null);
    for (const kind of EITHER_WAY)
      for (const row of state.rows(
        sql`SELECT id FROM ${WORDS} WHERE n = ${run.n} AND answer = ${answer} AND kind = ${kind}`,
      )) {
        const removed = remove(answer, kind, asText(row.id));
        if (!removed.ok) return removed;
      }
    if (understood !== null && !wordsWithout(understood, readable, typed)) {
      const removed = remove(answer, "understood");
      if (!removed.ok) return removed;
    }
    if (result === null) continue;
    const removed = remove(answer, "result");
    if (!removed.ok) return removed;
    if (working && result.is !== "proposed") continue;
    const left = resultWithout(result, readable, typed, "no_longer_seen");
    putWords(tx, run, answer, "result", left);
    if (result.is !== "draft" && result.is !== "interview") continue;
    const stand = new Set(
      (left.is === "draft" ? left.framings : left.is === "interview" ? left.answers : []).map(({ draft }) => draft),
    );
    for (const { draft } of result.is === "draft" ? result.framings : result.answers)
      if (!stand.has(draft)) runIn(tx, sql`UPDATE ${DRAFT} SET words = NULL WHERE draft = ${draft}`);
  }
  if (went) keepExpunged(state, tx, String(run.run ?? run.n), run.project, expunging, null);
  const work = run.work;
  if (atWork && work?.state === "working") move(state, tx, run.n, { event: "begun_again" });
  if (atWork && work?.state === "waiting" && work.wait?.for === "login") {
    // The address it waits at may be one that the document showed: the step asks for it again where it still may.
    dropWords(tx, run, work.answer, "address");
    move(state, tx, run.n, { event: "resumed" });
  }
  return accept(true);
}

/** Removes what one of the holders has of a document, and answers by what it was kept. */
async function removesOf(state: State, ctx: CallContext, gone: Gone, of: Of): Promise<Kept | null> {
  const { document, ground, by } = gone;
  if (of === "web") {
    const runs = [...readers(state, document)];
    return removesWeb(state, gone, { form: "bundle", bundle: document as Id<string> }, (tx, expunging) =>
      forgetWebOf(state.given.web, tx, document as Id<string>, expunging, runs),
    );
  }
  const run = "run" in of ? runAt(state, of.run) : null;
  if ("run" in of && run === null) return null;
  const over = run === null ? ({ form: "whole" } as const) : holdOver(run);
  const removed = await askHold(state.given.store, over, (hold) =>
    state.transact(by, (tx): Outcome<true, Kept> => {
      const expunging = { ground, by, hold };
      if ("find" in of) {
        const went = removes(tx, FIND_WORDS, { find: of.find }, expunging);
        if (!went.ok) return went;
        if (went.value) keepExpunged(state, tx, of.find, null, expunging, null);
        return accept(true);
      }
      const now = runAt(state, of.run);
      return now === null ? accept(true) : removesFrom(state, tx, now, document, expunging);
    }),
  );
  if (!removed.ok) return removed.code;
  if (run !== null) await carryOn(state, run.n, ctx);
  return null;
}

const markWaits = (state: State, name: string, gone: Gone, of: Of): void =>
  void state.transact(null, (tx) => {
    keep(tx, name, written({ ...gone, of, tried: state.instant() } satisfies Kepts));
    return accept(true);
  });

/** When there is something to do, asked afresh of what is held; `null` with nothing owed. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:gcrkad — A consumer whose wake does not advance and is already past is held
function wanted(state: State, now: Instant): Instant | null {
  if (documentsGone(state.given.withholding, after(state), 1).gone.length > 0 || leftOver(state).length > 0) return now;
  const next = [waiting(state)[0]?.from, kepts(state)[0]?.from].filter((from) => from !== undefined);
  return next.length === 0 ? null : instantAt(Math.min(...next), "millisecond");
}

export const forgettingConsumer = (state: State): ConsumerSpec => ({
  name: "assistant-forgetting",
  // After the packages whose feed it reads.
  phase: must(parsePhase(6), "the phase"),
  wake: (now) => wanted(state, now),
  due: (now) => wanted(state, now),
  holdsItself: false,
  async run(ctx) {
    const past = <T extends { readonly from: number }>(those: readonly T[]) =>
      those.filter(({ from }) => from <= state.now()).slice(0, BATCH);
    const again = past(kepts(state));
    for (const { name, one } of again) {
      const kept = await removesOf(state, ctx, one, one.of);
      if (kept !== null) markWaits(state, name, one, one.of);
      else
        state.transact(null, (tx) => {
          runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${name}`);
          return accept(true);
        });
    }
    const { gone } = documentsGone(state.given.withholding, after(state), BATCH);
    for (const { position, document, ground, by } of gone) {
      const one = { document, ground, by };
      for (const of of holders(state, document)) {
        const kept = await removesOf(state, ctx, one, of);
        if (kept !== null)
          markWaits(state, `${WAITING}${position}/${of === "web" ? of : "run" in of ? of.run : of.find}`, one, of);
      }
      state.transact(null, (tx) => {
        keep(tx, FEED, position);
        return accept(true);
      });
    }
    const due = past(waiting(state));
    for (const one of due) await forgets(state, one);
    const left = leftOver(state).slice(0, BATCH);
    for (const { n, answer } of left)
      state.transact(null, (tx) => {
        dropWords(tx, { n }, answer);
        return accept(true);
      });
    return { endedRows: again.length + gone.length + due.length + left.length > 0 };
  },
});
