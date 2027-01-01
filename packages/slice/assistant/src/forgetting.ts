// The consumer that deletes what is held of runs once its time is over, and removes what is held of a document expunged,
// or was read in the file of a letter that gave way while the letter stays (rule: what is held of a run's words). It does
// a piece before it marks it done, and may be stopped at any instant or run twice. What a litigation hold keeps is set
// apart, so that what comes after it goes on, and is tried again once a day, since a hold's end is told to nobody here.
// canon:7z23py — Transcripts are internal notes, never in the record
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
import type { CaptureFeedPosition } from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import { type CascadePosition, cascadesSetOff, originalsOf } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, askHoldOf, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { resultWithout, wordsWithout } from "@civicsmith/slice-answer-check";
import { type ExpungingWith, forgetWebOf, showDocument } from "@civicsmith/slice-run-web";
import { leftOver, letGo } from "./answers.ts";
import { holdOver, type Kept, keepExpunged, removes, removesTurns, removesWeb } from "./expunging.ts";
import { move } from "./moves.ts";
import { carryOn } from "./owed.ts";
import { aiMayHave, answersOver, type Rests, readingsOf, restsOf, runsOver, webGoneOf } from "./read.ts";
import { answersOf, isShared, type Run, runAt } from "./runs.ts";
import { keep, runIn, type State } from "./state.ts";
import { ANSWER, DRAFT, FIND, FIND_WORDS, KEPT, PROPOSAL, RESTS, RUN, WORDS, WORK } from "./tables.ts";
import { accept, asText, must, orNothing, readBack, written } from "./values.ts";
import { withoutTurns } from "./without.ts";
import {
  allWordsOf,
  askedOf,
  askedSince,
  dropWords,
  KEPT_FOR,
  putWords,
  typedIn,
  type Words,
  type WordsKind,
  wordsOf,
} from "./words.ts";

const FEED = "documents gone";
/** The record's cascades, which tell of a letter whose file gave way. */
const CASCADES = "cascades of corpus";
const PAGE = 200;
/** Before the position of a document, and what of it a hold kept: a run by its number, a find, or the web's. */
const WAITING = "waiting/";
const BATCH = 20;
const AGAIN = 24 * 60 * 60_000;

// ---- what no device took ----

type Due = { readonly n: number; readonly answer: number; readonly from: number };
/** Each answer that is over and still here, with the instant from which it goes: a day after, at once where its run was
 *  cut short as it was opened and no device waits for it, or a day after a hold last kept it. The first due comes first. */
const waiting = (state: State): readonly Due[] =>
  state
    .rows(
      sql`SELECT a.n, a.answer, a.over_at, a.held, r.cut_short FROM ${ANSWER} a JOIN ${RUN} r ON r.n = a.n WHERE a.over_at IS NOT NULL AND a.taken IS NULL AND a.forgotten IS NULL`,
    )
    .map((row) => {
      const held = orNothing(row.held, asText);
      const waits = Number(row.cut_short) === 0 ? KEPT_FOR : 0;
      const from = held === null ? Date.parse(asText(row.over_at)) + waits : Date.parse(held) + AGAIN;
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
  const isAlone = run.run !== null && run.member !== null && run.project === null && !isShared(run);
  const asks = (own: boolean): Promise<boolean> =>
    askHoldOf(
      state.given.store,
      {
        over: holdOver(run),
        ...(own && run.run !== null && run.member !== null ? { own: { member: run.member, thing: run.run } } : {}),
      },
      (hold, isJudged) => {
        // A run belongs to what it is over, so one over no project is under no hold until a judge of locks is registered.
        if (hold.stands === false || (run.project === null && !isJudged)) goes();
        else if (own) return false;
        else
          state.transact(null, (tx) => {
            runIn(tx, sql`UPDATE ${ANSWER} SET held = ${state.instant()} WHERE n = ${n} AND answer = ${answer}`);
            return accept(true);
          });
        return true;
      },
    );
  // What its member alone saw goes for good, but where they were told of a dispute: nobody is there to say whether it
  // bears on that, so it goes all the same and leaves a locked copy, as what others saw does.
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  if (!isAlone || !(await asks(true))) await asks(false);
}

// ---- what is held of a document expunged ----

/** A document expunged; or, with `until`, the file of one that stays, of which all goes that was read up to then. */
type Gone = {
  readonly document: string;
  readonly until: Instant | null;
  readonly ground: ExpungeGround;
  readonly by: Actor;
};
type Went = Pick<Gone, "document" | "until">;
/** One thing that holds something of a document; `proposed` is what a run proposed, which other packages hold. */
type Of = { readonly run: number } | { readonly find: string } | { readonly proposed: number } | "web";
/** Why something is left: by what it was kept, or since a proposal is on its way, whose owner may hold it a moment later. */
type Left = Kept | "sending";
type Kepts = Gone & { readonly of: Of; readonly tried: Instant };

const after = (state: State): CaptureFeedPosition | null => {
  const held = state.kept(FEED);
  return held === null ? null : (Number(held) as CaptureFeedPosition);
};
const kepts = (state: State) =>
  state
    .rows(sql`SELECT name, value FROM ${KEPT} WHERE name LIKE ${`${WAITING}%`}`)
    .map(({ name, value }) => {
      const one = { until: null, ...readBack<Omit<Kepts, "until"> & Partial<Kepts>>(value) };
      return { name: asText(name), one, from: Date.parse(one.tried) + AGAIN };
    })
    .sort((a, b) => a.from - b.from);

/** The runs that read what went, by their ids. */
const readers = (state: State, { document, until }: Went): ReadonlySet<RunId> =>
  new Set(answersOver(state, document, until).map(({ run }) => run));
/** Whether what was asked gives back a turn that a run which read the document said. */
const quotes = (words: Words["asked"] | null, ran: ReadonlySet<string>): boolean =>
  words?.asked !== null &&
  words?.asked !== undefined &&
  withoutTurns(words.asked, (run) => !ran.has(run)) !== words.asked;

/** Everything here that may hold words of a document: the runs that read it or were given back what one of those said,
 *  the finds one of those made, or that found it, what those had of the web, and what any that read it proposed, though
 *  none of its own words are left. */
function holders(state: State, went: Went): readonly Of[] {
  const { document, until } = went;
  const ran = readers(state, went);
  const runs = new Set(answersOver(state, document, until).map(({ n }) => n));
  for (const row of state.rows(sql`SELECT n, value FROM ${WORDS} WHERE kind = 'asked'`))
    if (quotes(readBack<Words["asked"]>(row.value), ran)) runs.add(Number(row.n));
  const holding = [...runs].filter((n) => state.rows(sql`SELECT n FROM ${WORDS} WHERE n = ${n} LIMIT 1`).length > 0);
  const finds = state.rows(
    sql`SELECT f.find FROM ${FIND} f JOIN ${FIND_WORDS} w ON w.find = f.find WHERE (${until} IS NULL OR w.how IS NOT NULL) AND ((f.found = ${document} AND (${until} IS NULL OR f.at <= ${until})) OR f.find IN (SELECT id FROM ${RESTS} WHERE role = 'found' AND sort = 'document' AND what = ${document} AND (${until} IS NULL OR at <= ${until})))`,
  );
  // The feed tells of a file again with each later change of its letter's, and what a run had of the web since stays.
  const past = until === null ? null : state.kept(webGoneOf(document));
  const web = until === null || (ran.size > 0 && (past === null || past < until)) ? (["web"] as const) : [];
  const proposed = state.given.wordsForgetters().length === 0 ? [] : runsOver(state, document, until);
  return [
    ...holding.map((run) => ({ run })),
    ...finds.map((row) => ({ find: asText(row.find) })),
    ...web,
    // After the runs: one at work begins its step again first, and proposes nothing more from what went.
    ...proposed.map(({ n }) => ({ proposed: n })),
  ];
}

const EITHER_WAY: readonly WordsKind[] = ["answered", "sent_back", "sent"];
/** Whether a use of a tool read what went. */
const hasRead = (of: Rests | undefined, { document, until }: Went): boolean =>
  of?.rows.some(({ sort, what, at }) => sort === "document" && what === document && (until === null || at <= until)) ===
  true;
/** Whether an answer had begun its step anew, without what it read in a letter's old file, before the consumer came: what
 *  its AI wrote since was made of none of that. Of one whose words were let go it can't be told. */
const begunSince = (state: State, run: Run, answer: number, went: Went, reads: (id: string) => boolean): boolean =>
  went.until !== null &&
  answersOf(state, run).some((one) => one.answer === answer && one.taken === null && one.forgotten === null) &&
  !allWordsOf(state, run, answer, "used").some(({ id }) => reads(id));
/** Removes, of one run, what it read in a document and whatever may quote it. An answer that is over keeps what stands
 *  without it; one that is still worked at begins its step again without it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
function removesFrom(
  state: State,
  tx: Transaction,
  run: Run,
  gone: Went,
  expunging: ExpungingWith,
): Outcome<true, Kept> {
  let went = false;
  let atWork = false;
  const remove = (answer: number, kind: WordsKind, id = ""): Outcome<boolean, Kept> => {
    const removed = removes(tx, WORDS, { n: run.n, answer, kind, id }, expunging);
    if (removed.ok && removed.value) went = true;
    return removed;
  };
  const ran = readers(state, gone);
  // What a member said themselves stays; what the assistant said may quote it.
  const turns = removesTurns(state, tx, run, (one) => one.by === "assistant" && ran.has(one.run as RunId), expunging);
  if (!turns.ok) return turns;
  if (turns.value) went = true;
  for (const { n, answer } of answersOver(state, gone.document, gone.until)) {
    if (n !== run.n) continue;
    const rests = restsOf(state, run, answer, "read");
    const reads = (id: string) => hasRead(rests.get(id), gone);
    const anew = !turns.value && begunSince(state, run, answer, gone, reads);
    const result = wordsOf(state, run, answer, "result");
    const understood = wordsOf(state, run, answer, "understood");
    const working = run.work?.answer === answer;
    const since = askedSince(state, run, answer, reads);
    for (const [id] of rests)
      if (reads(id)) {
        const removed = remove(answer, "used", id);
        if (!removed.ok) return removed;
        if (removed.value && working) atWork = true;
      }
    for (const { id, left } of since) {
      const removed = remove(answer, "used", id);
      if (!removed.ok) return removed;
      putWords(tx, run, answer, "used", left, id);
    }
    const readable = readingsOf(state, run, answer, (id) => !reads(id));
    const typed = typedIn(askedOf(state, run, answer)?.asked ?? null);
    for (const kind of anew ? [] : EITHER_WAY)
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
    if (result === null || (anew && result.is !== "proposed")) continue;
    const removed = remove(answer, "result");
    if (!removed.ok) return removed;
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

/** Has every package that holds what a run proposed remove the AI's own words of it, from when it first had read what
 *  went. */
// canon:2fvj3r — Expunging
async function removesProposed(state: State, gone: Gone, n: number): Promise<Left | null> {
  const run = runAt(state, n);
  const read = runsOver(state, gone.document, gone.until).find((one) => one.n === n);
  if (run === null || read === undefined) return null;
  // One on its way now may be held after its owner was asked, so it is asked again.
  const sending = sql`SELECT id FROM ${PROPOSAL} WHERE n = ${n} AND state = 'sending' LIMIT 1`;
  let left: Left | null = state.rows(sending).length > 0 ? "sending" : null;
  const { ground, by } = gone;
  for (const name of [run.caller, run.run])
    if (name !== null)
      for (const { forget } of state.given.wordsForgetters()) {
        const went = await forget({ by: name, from: read.from }, { ground, by });
        if (!went.ok) left = went.code;
      }
  return left;
}
/** Removes what one of the holders has of a document, and answers why any of it is left. */
async function removesOf(state: State, ctx: CallContext, gone: Gone, of: Of): Promise<Left | null> {
  const { document, until, ground, by } = gone;
  // It goes the way that the document went.
  const as = { ground: ground.ground, follows: document as Id<string> };
  if (of === "web") {
    const runs = [...readers(state, gone)];
    const over = { form: "bundle", bundle: document as Id<string> } as const;
    const kept = await removesWeb(state, gone, { over, ...as }, (tx, expunging) =>
      forgetWebOf(state.given.web, tx, document as Id<string>, expunging, runs),
    );
    if (until !== null && kept === null) {
      showsAgain(state, document);
      // What a hold kept of an earlier file may go after that of a later one.
      const before = state.kept(webGoneOf(document));
      if (before === null || before < until) state.transact(null, (tx) => accept(keep(tx, webGoneOf(document), until)));
    }
    return kept;
  }
  if ("proposed" in of) return removesProposed(state, gone, of.proposed);
  const run = "run" in of ? runAt(state, of.run) : null;
  if ("run" in of && run === null) return null;
  const over = run === null ? ({ form: "whole" } as const) : holdOver(run);
  const removed = await askHoldOf(state.given.store, { over, ...as }, (hold) =>
    state.transact(by, (tx): Outcome<true, Kept> => {
      const expunging = { ground, by, hold };
      if ("find" in of) {
        const [words] = until === null ? [] : runIn(tx, sql`SELECT * FROM ${FIND_WORDS} WHERE find = ${of.find}`);
        const { question = null, why = null } = words ?? {};
        const went = removes(tx, FIND_WORDS, { find: of.find }, expunging);
        if (!went.ok) return went;
        // Why a member set it aside is their own, and stays while the letter does.
        if (went.value && why !== null)
          runIn(tx, sql`INSERT INTO ${FIND_WORDS} (find, question, why) VALUES (${of.find}, ${question}, ${why})`);
        if (went.value) keepExpunged(state, tx, of.find, null, expunging, null);
        return accept(true);
      }
      const now = runAt(state, of.run);
      return now === null ? accept(true) : removesFrom(state, tx, now, gone, expunging);
    }),
  );
  if (!removed.ok) return removed.code;
  if (run !== null) await carryOn(state, run.n, ctx);
  return null;
}

/** Shows each run at work again the addresses in what it has read since in a letter whose file gave way, which went with
 *  those that the old one showed. */
function showsAgain(state: State, document: string): void {
  for (const { n } of state.rows(sql`SELECT n FROM ${WORK} ORDER BY n`)) {
    const run = runAt(state, Number(n));
    if (run === null || run.run === null || run.work === null) continue;
    if (!aiMayHave(state, run, [document as Id<string>]).has(document)) continue;
    const { answer } = run.work;
    const rests = restsOf(state, run, answer, "read");
    for (const { id, value } of allWordsOf(state, run, answer, "used"))
      if (value.own?.document === document && rests.get(id)?.old === false)
        showDocument(
          state.given.web,
          run.run,
          value.own.document,
          value.own.parts.map(({ words }) => words),
        );
  }
}

const markWaits = (state: State, name: string, gone: Gone, of: Of): void =>
  void state.transact(null, (tx) => {
    keep(tx, name, written({ ...gone, of, tried: state.instant() } satisfies Kepts));
    return accept(true);
  });

/** Removes what every holder has of what went, and sets apart what is left, under names that begin with the one
 *  given. */
async function removesAll(state: State, ctx: CallContext, one: Gone, name: string): Promise<void> {
  for (const of of holders(state, one)) {
    const kept = await removesOf(state, ctx, one, of);
    if (kept !== null) markWaits(state, `${WAITING}${name}/${nameOf(of)}`, one, of);
  }
}
const nameOf = (of: Of): string | number =>
  of === "web" ? of : "run" in of ? of.run : "find" in of ? of.find : `proposed/${of.proposed}`;
/** Reads the record's cascades on, and removes what was read in each file that gave way since, on the ground and in the
 *  name of the act that it followed. It answers how many there were. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
async function filesGone(state: State, ctx: CallContext): Promise<number> {
  for (let files = 0; ; ) {
    const kept = state.kept(CASCADES);
    const from = kept === null ? null : (Number(kept) as CascadePosition);
    const { cascades, next } = must(
      cascadesSetOff(state.given.record, ctx, "corpus", from, PAGE),
      "the corpus's feed of cascades",
    );
    if (cascades.length === 0 || next === null) return files;
    const changed = cascades.flatMap(({ event }) => (event.cause === "source_status" ? [event.source] : []));
    for (const document of new Set(changed))
      for (const { at: until, ground, by } of originalsOf(state.given.record, document).gone) {
        await removesAll(state, ctx, { document, until, ground, by }, `${document}/${until}`);
        files += 1;
      }
    state.transact(null, (tx) => accept(keep(tx, CASCADES, next)));
    // No wake of this consumer's tells that more is left, so none is.
    if (cascades.length < PAGE) return files;
  }
}

/** When there is something to do, asked afresh of what is held; `null` with nothing owed. The cascades can't be asked
 *  here, without a call's context: a file that gives way leaves the alarm at hand, and every firing reads them. */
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
  due: () => "every_firing",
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
      await removesAll(state, ctx, { document, until: null, ground, by }, String(position));
      state.transact(null, (tx) => {
        keep(tx, FEED, position);
        return accept(true);
      });
    }
    const files = await filesGone(state, ctx);
    const due = past(waiting(state));
    for (const one of due) await forgets(state, one);
    const left = leftOver(state).slice(0, BATCH);
    for (const { n, answer } of left)
      state.transact(null, (tx) => {
        dropWords(tx, { n }, answer);
        return accept(true);
      });
    return { endedRows: again.length + gone.length + files + due.length + left.length > 0 };
  },
});
