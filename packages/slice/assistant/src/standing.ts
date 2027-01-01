// Reading what a member's standing question found new, with no member there: one run for each question, opened in an act
// of the member's, that reads each news in turn and proposes nothing. `slice/standing` keeps the question and its news,
// and is told that a reading was made or why not, never what it answered.
// canon:xrdpye — A member's standing question that runs without a member's act only reads
// canon:s7qamn — Only when something new turns up does the assistant read it
import { PART_BOUNDS } from "@civicsmith/fleet-agent";
import { localDay } from "@civicsmith/found-civil-time";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { teamZone } from "@civicsmith/kernel-instance";
import { type CallContext, call, type ForeignCode, type RunId } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { ChooseCode } from "@civicsmith/slice-ai-use";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import { standingReader } from "@civicsmith/slice-projects";
import type { StandingReader } from "@civicsmith/slice-standing";
import type * as C from "../contract.ts";
import { overWrong } from "./asking.ts";
import { tried, useAsked } from "./choosing.ts";
import type { AtWork } from "./composed.ts";
import { ASSISTANT_LIMITS } from "./declare.ts";
import { ends } from "./entering.ts";
import { move, notReadBy } from "./moves.ts";
import { inOrder } from "./order.ts";
import { carryOn } from "./owed.ts";
import { unavailable } from "./quote.ts";
import { aiMayHave, factsOf } from "./read.ts";
import { inSession, type Run, runAt } from "./runs.ts";
import { opens } from "./starting.ts";
import { once, runIn, State } from "./state.ts";
import { ANSWER, NEWS, OWED, STANDING } from "./tables.ts";
import { accept, asText, type Json, lineOf, must, orNothing, readBack, refuse, written } from "./values.ts";
import { putWords } from "./words.ts";

/** How long the credential of a run that reads for a standing question lasts, in days: the longest there is, so that the
 *  question's last day may be moved. The run is closed as the question ends. */
export const STANDING_DAYS = 365;
const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;
const BATCH = 10;
type Things = Parameters<StandingReader["read"]>[2];
type NotRead = C.NewsNotRead;
const foreign = (code: NotRead | C.StartCode | "not_a_session" | "words_malformed") => code as string as ForeignCode;

/** What a reading waits out, so that it keeps nobody from having a question read: of the code of any other an account
 *  that serves it is lacking. */
const WAITED_OUT: { readonly [K in C.ReadingWaits]: true } = {
  provider_down: true,
  payer_not_agreed: true,
  recipient_not_told: true,
  limit_reached: true,
  free_amount_used: true,
  room_taken: true,
  keep_away_unreadable: true,
};
const isWaitedOut = (code: ChooseCode): boolean => Object.hasOwn(WAITED_OUT, code);

/** The instant at which a local day is over in a zone, to the minute; `null` for what is no day. No zone is more than a
 *  day from UTC, so it lies between the day's own beginning there and the end of the day after. */
function endOf(day: string, zone: string): Instant | null {
  const noon = Date.parse(`${day}T12:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(noon)) return null;
  const isPast = (at: number) => {
    const local = localDay(instantAt(at, "second"), zone);
    if (typeof local !== "string") throw new TypeError(`assistant: the day in ${zone} was refused (${local.refused})`);
    return local > day;
  };
  let [within, past] = [noon - 1.5 * DAY, noon + 1.5 * DAY];
  while (past - within > 60_000) {
    const middle = Math.floor((within + past) / 2);
    if (isPast(middle)) past = middle;
    else within = middle;
  }
  return instantAt(Math.floor(past / 60_000) * 60_000, "millisecond");
}

// ---- the questions, and their news ----

type Question = { readonly question: string; readonly run: Run; readonly ends: number };
const questionKept = (state: State, question: string): Question | null => {
  const [row] = state.rows(sql`SELECT question, n, ends FROM ${STANDING} WHERE question = ${question}`);
  const run = row === undefined ? null : runAt(state, Number(row.n));
  return row === undefined || run === null ? null : { question, run, ends: Date.parse(asText(row.ends)) };
};
/** Why a question's news can be read by no run, whenever; `null` where one can. */
function unread(state: State, kept: Question | null): NotRead | null {
  if (kept === null) return "reading_off";
  const { run } = kept;
  if (run.end !== null) {
    const { end } = run.end;
    if (end.why === "refused") return notReadBy(end.code);
    // One of a member who is gone ended as its credential did.
    if (end.why === "credential_ended" && !state.given.activeMember(run.mintedBy)) return "member_left";
    return end.why === "credential_ended" ? "credential_ended" : "reading_off";
  }
  if (!state.given.activeMember(run.mintedBy)) return "member_left";
  // canon:tg3dnr — A project's states
  if (run.project !== null && standingReader(state.given.projects)(run.project) !== "open") return "project_not_open";
  return state.now() >= kept.ends ? "reading_ended" : null;
}
/** Has news be told as not read. */
const notRead = (state: State, news: string, why: NotRead): void =>
  void state.transact(null, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${NEWS} SET state = 'not_read', why = ${why}, told = 0 WHERE news = ${news} AND state = 'waiting'`,
    );
    return accept(true);
  });

/** Begins the reading of the news that has waited longest for a question whose run stands between two, and answers
 *  whether it did, or settled that no run reads it. */
async function begins(state: State, question: string, ctx: CallContext | null): Promise<boolean> {
  const [row] = state.rows(
    sql`SELECT news FROM ${NEWS} WHERE question = ${question} AND state = 'waiting' ORDER BY at, rowid LIMIT 1`,
  );
  if (row === undefined) return false;
  const news = asText(row.news);
  const kept = questionKept(state, question);
  const why = unread(state, kept);
  if (why !== null || kept === null) {
    notRead(state, news, why ?? "reading_off");
    return true;
  }
  const { n } = kept.run;
  const moved = state.transact(null, (tx) => {
    const begun = move(state, tx, n, { event: "news", news });
    if (begun.ok) runIn(tx, sql`UPDATE ${NEWS} SET state = 'reading' WHERE news = ${news}`);
    return begun;
  });
  if (!moved.ok) return false;
  await carryOn(state, n, ctx);
  return true;
}
/** What the news that an answer is for brought: those things alone that the run may see now, by id and place. Its words
 *  the run reads where the thing is. */
export function newsOf(state: State, ctx: CallContext, run: Run, answer: number): Json {
  const [row] = state.rows(
    sql`SELECT w.things FROM ${NEWS} w JOIN ${ANSWER} a ON a.news = w.news WHERE a.n = ${run.n} AND a.answer = ${answer} AND w.state = 'reading'`,
  );
  if (row === undefined) return null;
  const things = readBack<Things>(row.things);
  const ids = things.map((thing) => ("id" in thing ? thing.id : thing.document) as string as Id<string>);
  const seen = thingsSeen(state.given.stances, ctx, ids);
  // A thing that is no document has no facts here.
  const facts = factsOf(state, ids);
  const documents = [...new Set(ids.filter((_id, at) => facts[at] !== null))];
  const may = aiMayHave(state, run, documents);
  return things.filter(
    (_thing, at) => seen[at] === "seen" && (facts[at] === null || may.has(String(ids[at]))),
  ) as unknown as Json;
}

// ---- the slot ----

async function allows(
  state: State,
  ctx: CallContext,
  { question, over, words: said, until }: Parameters<StandingReader["allow"]>[1],
): Promise<Awaited<ReturnType<StandingReader["allow"]>>> {
  if (!inSession(ctx)) return refuse(foreign("not_a_session"));
  const words = lineOf(said, ASSISTANT_LIMITS.words);
  const { zone } = must(await call(state.given.ops, ctx, teamZone, {}), "the team's time zone");
  const last = endOf(until, zone ?? "UTC");
  if (words === null || last === null) return refuse(foreign("words_malformed"));
  const kept = questionKept(state, question);
  if (kept !== null && kept.run.end === null && kept.run.run !== null && kept.run.work?.state !== "opening") {
    // canon:r5nsz0 — A run is driven and closed only by its principal
    if (kept.run.member !== ctx.caller) return refuse(foreign("subject_absent"));
    state.transact(ctx, (tx) => {
      runIn(tx, sql`UPDATE ${STANDING} SET until = ${until}, ends = ${last} WHERE question = ${question}`);
      putWords(tx, kept.run, 0, "asked", { asked: { is: "ask", words, before: [] }, given: null });
      return accept(true);
    });
    return accept({ run: kept.run.run });
  }
  const wrong = overWrong(state, ctx, over) ?? (await unavailable(state));
  if (wrong !== null) return refuse(foreign(wrong.code));
  const project = over.kind === "project" ? (over.item as Id<string>) : null;
  const away = state.given.materialForAi(project === null ? [] : [project]);
  if (!away.ok && away.code !== "keep_away_unreadable")
    return refuse(foreign(notReadBy(away.code as string as ForeignCode)));
  const bounds = PART_BOUNDS.ask.usual;
  // canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
  const choice = await tried(
    state,
    ctx,
    useAsked(
      { openedBy: "standing", part: "ask", member: ctx.caller, project, replyIn: null },
      { act: state.drawn(), present: false, agreed: [], instead: null, room: bounds },
    ),
  );
  if (!choice.ok && !isWaitedOut(choice.code)) return refuse(foreign(choice.code));
  const opened = await opens(state, ctx, {
    openedBy: "standing",
    part: "ask",
    over,
    bounds,
    step: null,
    agreed: [],
    replyIn: null,
    words: { asked: { is: "ask", words, before: [] }, given: null },
    job: null,
    shown: null,
    request: null,
    work: null,
    remakes: null,
    then: "allowed",
    days: STANDING_DAYS,
    also: (tx, run) =>
      runIn(
        tx,
        sql`INSERT INTO ${STANDING} (question, n, project, until, ends) VALUES (${question}, ${run.n}, ${run.project}, ${until}, ${last}) ON CONFLICT (question) DO UPDATE SET n = excluded.n, project = excluded.project, until = excluded.until, ends = excluded.ends`,
      ),
  });
  return opened.ok ? accept({ run: opened.value }) : refuse(opened.code as string as ForeignCode);
}

async function reads(state: State, question: string, news: string, things: Things) {
  const known = () => state.rows(sql`SELECT news FROM ${NEWS} WHERE news = ${news}`).length > 0;
  if (known()) return accept(true as const);
  const kept = questionKept(state, question);
  const why = unread(state, kept);
  // That its last day is over is told as any reading's end is.
  if (why !== null && why !== "reading_ended") return refuse(foreign(why));
  state.transact(null, (tx) => {
    if (!known())
      runIn(
        tx,
        sql`INSERT INTO ${NEWS} (news, question, project, things, state, at, told) VALUES (${news}, ${question}, ${kept?.run.project ?? null}, ${written(things)}, 'waiting', ${state.instant()}, 1)`,
      );
    return accept(true);
  });
  await begins(state, question, null);
  await tellsNews(state);
  return accept(true as const);
}

/** Closes a question's run, and tells what news had not been read. It answers once the run is closed. */
async function endsFor(state: State, question: string) {
  const kept = questionKept(state, question);
  if (kept === null) return accept(true as const);
  const { n } = kept.run;
  state.transact(null, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${NEWS} SET state = 'not_read', why = 'reading_ended', told = 0 WHERE question = ${question} AND state IN ('waiting', 'reading')`,
    );
    const run = runAt(state, n);
    const end = { why: "stopped" } as const;
    if (run === null || run.work === null) return accept(true);
    if (run.work.state === "opening") move(state, tx, n, { event: "cut_short" });
    else if (run.work.state === "between") move(state, tx, n, { event: "ended", end });
    else ends(state, tx, run as AtWork, end, "ended");
    return accept(true);
  });
  await carryOn(state, n);
  await tellsNews(state);
  if (state.rows(sql`SELECT id FROM ${OWED} WHERE n = ${n} LIMIT 1`).length > 0)
    return refuse(foreign("assistant_unavailable"));
  state.transact(null, (tx) => {
    runIn(tx, sql`DELETE FROM ${STANDING} WHERE question = ${question}`);
    return accept(true);
  });
  return accept(true as const);
}

/** Tells `slice/standing` of each news that was read or won't be, once it is there to be told, and drops what the news
 *  brought. One that it doesn't take keeps back no other. */
// canon:7z23py — Transcripts are internal notes, never in the record
async function tellsNews(state: State): Promise<void> {
  const { tells } = state;
  if (tells === null) return;
  let failed: unknown = null;
  for (const row of untold(state)) {
    try {
      const run = orNothing(row.run, asText) as RunId | null;
      await tells(
        asText(row.question) as Parameters<typeof tells>[0],
        asText(row.news) as Parameters<typeof tells>[1],
        row.state === "read" && run !== null
          ? { read: true, run }
          : { read: false, why: asText(row.why) as ForeignCode },
      );
      state.transact(null, (tx) => {
        runIn(tx, sql`UPDATE ${NEWS} SET told = 1, things = '[]' WHERE news = ${asText(row.news)}`);
        return accept(true);
      });
    } catch (error) {
      failed ??= error;
    }
  }
  if (failed !== null) throw failed;
}
const untold = (state: State): readonly Row[] =>
  state.rows(sql`SELECT news, question, state, run, why FROM ${NEWS} WHERE told = 0 ORDER BY at LIMIT 50`);

export const standingReading: typeof C.standingReading = (assistant) => {
  const state = State.of(assistant);
  return {
    allow: (ctx, asked) => once(state, `standing ${asked.question}`, () => allows(state, ctx, asked)),
    read: (question, news, things) => reads(state, question, news, things),
    ended: (tell) => {
      state.tells = tell;
    },
    end: (question) => endsFor(state, question),
  };
};

/** The questions whose oldest waiting news can be begun now, or that no run reads any more. */
const waiting = (state: State) =>
  state
    .rows(sql`SELECT question, min(at) AS since FROM ${NEWS} WHERE state = 'waiting' GROUP BY question`)
    .flatMap((row) => {
      const question = asText(row.question);
      const kept = questionKept(state, question);
      if (unread(state, kept) === null && kept?.run.work?.state !== "between") return [];
      return [
        { question, over: kept?.run.over ?? ({ kind: "record" } as const), since: Date.parse(asText(row.since)) },
      ];
    });
export const standingConsumer = (state: State): ConsumerSpec => {
  /** News that waits behind a reading is told of once its question's last day is over, though that goes on. */
  const wanted = (now: Instant): Instant | null => {
    if ((state.tells !== null && untold(state).length > 0) || waiting(state).length > 0) return now;
    const [next] = state.rows(
      sql`SELECT min(s.ends) AS ends FROM ${STANDING} s JOIN ${NEWS} w ON w.question = s.question WHERE w.state = 'waiting'`,
    );
    return orNothing(next?.ends, asText) as Instant | null;
  };
  return {
    name: "assistant-standing",
    // After the looks of the questions, in the same firing.
    phase: must(parsePhase(8), "the phase"),
    wake: wanted,
    due: wanted,
    holdsItself: false,
    async run(ctx) {
      const batch = inOrder(state, waiting(state), HOUR).slice(0, BATCH);
      for (const { question } of batch) await begins(state, question, ctx);
      const told = untold(state).length;
      await tellsNews(state);
      return { endedRows: batch.length + told > 0 };
    },
  };
};
