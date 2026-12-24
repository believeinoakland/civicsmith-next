// The six consumers. Each goes through the projects a bounded batch a firing, keeps for each how far it came, writes
// what it found before that position, and leaves nothing that a second run would double. They read under a sight of
// everything, so nothing they keep is told to a member as it is.
import { type CaptureFeedPosition, documentsGone } from "@civicsmith/intake-capture";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type CascadePosition,
  type CascadeSetOff,
  cascadesSetOff,
  onProject,
  replayCascade,
} from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { askHold, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { type Drawing, receiveDrawings } from "@civicsmith/slice-inquiry";
import { hasPublished } from "@civicsmith/slice-publication";
import { workLeft } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { foldAccount } from "./account.ts";
import { WAITS } from "./account-words.ts";
import { bookOf, booksOf, stanceBook } from "./books.ts";
import { type Gone, removeWords } from "./expunge.ts";
import { drawnOn } from "./goes-on.ts";
import { isDocument } from "./ids.ts";
import { standingOf } from "./life.ts";
import { DAY_MS, FEED_A_FIRING, PROJECTS_A_FIRING } from "./limits.ts";
import { gapsIn, isFlow, measure } from "./measure.ts";
import { endReminders } from "./milestones.ts";
import * as M from "./moves.ts";
import { ITSELF } from "./names.ts";
import { must } from "./outcome.ts";
import { lookAgain, stanceShown } from "./reading.ts";
import { Reading } from "./sight.ts";
import { showStake } from "./stakes.ts";
import { everyShelf, type ProjectsState, runIn, type Shelf } from "./state.ts";
import { GAP, HELD, MEASURED, NEWS, READ_FROM } from "./tables.ts";
import { understandingChangedAfter, workServes } from "./understood.ts";
import { json, keyOf } from "./values.ts";
import { foldWork } from "./work.ts";

/** After the packages whose feeds it reads. */
const PHASE = must(parsePhase(4), "the consumers' phase");

/** What one consumer does for one project: when it is next wanted there, and the work. */
type Task = {
  readonly name: C.ProjectsConsumer;
  /** The moment from which there is work in the project, in milliseconds; `null` for none. */
  readonly from: (shelf: Shelf, now: number) => number | null;
  readonly run: (shelf: Shelf, ctx: CallContext) => Promise<void>;
  /** How long work may wait before it goes ahead of what serves more. */
  readonly cadence: number;
};

const hasWork = (shelf: Shelf): boolean =>
  shelf.row(sql`SELECT 1 AS held FROM ${HELD} WHERE project = ${shelf.project} LIMIT 1`) !== null;
const isOpen = (shelf: Shelf): boolean => standingOf(shelf, bookOf(shelf, "work")?.acts ?? []) === "open";
const wholeReading = (shelf: Shelf): Reading => new Reading(shelf, shelf.whole, null);

/** The order in which projects are dealt with: first what waited a whole cadence, then what has an open gap, then what
 *  serves an aspiration in force, then what waited longest. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function ordered(state: ProjectsState, task: Task, now: number) {
  const due = everyShelf(state).flatMap((shelf) => {
    const from = task.from(shelf, now);
    if (from === null || from > now) return [];
    const last = shelf.atNumber(`ran ${task.name}`) ?? 0;
    const hasGap = shelf.row(sql`SELECT 1 AS held FROM ${GAP} WHERE project = ${shelf.project} LIMIT 1`) !== null;
    const rank =
      now - last > task.cadence
        ? 0
        : hasGap
          ? 1
          : workServes(state.given.understanding, shelf.project, shelf.project) === "aspiration"
            ? 2
            : 3;
    return [{ shelf, rank, last }];
  });
  return due.sort((a, b) => a.rank - b.rank || a.last - b.last).map(({ shelf }) => shelf);
}

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:aqe6nw — What a consumer costs a team
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
function consumer(state: ProjectsState, task: Task): ConsumerSpec {
  const wanted = (now: Instant): Instant | null => {
    let first: number | null = null;
    for (const shelf of everyShelf(state)) {
      const from = task.from(shelf, Date.parse(now));
      if (from !== null) first = Math.min(first ?? Number.POSITIVE_INFINITY, from);
    }
    return first === null ? null : instantAt(Math.max(first, Date.parse(now)), "millisecond");
  };
  return {
    name: task.name,
    phase: PHASE,
    wake: wanted,
    due: wanted,
    run: async (ctx) => {
      const shelves = ordered(state, task, state.now()).slice(0, PROJECTS_A_FIRING);
      for (const shelf of shelves) {
        await task.run(shelf, ctx);
        shelf.write(ITSELF, (tx) => shelf.setAt(tx, `ran ${task.name}`, state.now()));
      }
      return { endedRows: shelves.length > 0 };
    },
    holdsItself: false,
  };
}

// ---- telling inquiry what the project draws on ----

const DRAWINGS = "told_drawings";
const drawingsPage = (shelf: Shelf, limit: number) => (after: number | null) => M.ownAfter(shelf, after, limit);

function drawingOf(shelf: Shelf, question: string): Drawing | null {
  const book = stanceBook(shelf, question);
  if (book === null) return null;
  const reading = wholeReading(shelf);
  const held = reading.stance(question);
  const shown = held === null ? null : stanceShown(reading, held, null);
  const draws = held !== null && held.stance.state !== "left";
  if (held === null || !draws) return { draws: false, stands: null, concluded: null };
  const { stands, conclusion } = held.stance;
  return {
    draws,
    stands: stands === null ? null : { version: stands.version, digest: stands.digest },
    concluded:
      conclusion === null ? null : { claim: shown?.conclusion?.claim ?? null, by: conclusion.by, at: conclusion.at },
  };
}
// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
// canon:jhfs3f — The outbox is delivered at least once, and each projection is idempotent, keyed by the message's id
const drawings: Task = {
  name: "project-drawings",
  cadence: DAY_MS,
  from: (shelf, now) =>
    M.marked(shelf, M.RETELL).length > 0 || M.isBehind(shelf, DRAWINGS, drawingsPage(shelf, 1)) ? now : null,
  run: async (shelf, ctx) => {
    const { state, project } = shelf;
    const tell = (question: string, order: number): void => {
      const drawing = drawingOf(shelf, question);
      if (drawing === null) return;
      const message = `${project}:${order}`;
      must(
        receiveDrawings(state.given.inquiries, ctx, [
          { message, project, question: question as Id<string>, order, drawing },
        ]),
        "the telling of a drawing",
      );
    };
    // Inquiry keeps what it is told in its own scope, so it is told first, and the position is written after.
    for (;;) {
      const { items, next } = M.ownAfter(shelf, shelf.atNumber(DRAWINGS), FEED_A_FIRING);
      if (items.length === 0 || next === null) break;
      const last = new Map<string, number>();
      for (const { question, position } of items) if (question !== null) last.set(question, position);
      for (const [question, order] of last) tell(question, order);
      shelf.write(ITSELF, (tx) => shelf.setAt(tx, DRAWINGS, next));
    }
    for (const question of M.marked(shelf, M.RETELL)) {
      tell(question, Math.max(state.now(), (shelf.atNumber(DRAWINGS) ?? 0) + 1));
      shelf.write(ITSELF, (tx) => shelf.setAt(tx, M.RETELL + question, null));
    }
  },
};

// ---- replaying what moved in the team's scopes ----

const SCOPES = ["corpus", "meaning", "published"] as const;
type Cascades = { readonly items: readonly CascadeSetOff[]; readonly next: number | null };
const cascadesPage =
  (shelf: Shelf, scope: (typeof SCOPES)[number], limit: number) =>
  (after: number | null): Cascades => {
    const read = must(
      cascadesSetOff(shelf.record, shelf.whole, scope, after as CascadePosition | null, limit),
      "the reading of cascades",
    );
    return { items: read.cascades, next: read.next };
  };
// canon:cqpe2q — A cascade flags every direct dependent
// canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
const cascades: Task = {
  name: "project-cascades",
  cadence: DAY_MS,
  // Another package's bundle of the project may cite what moved, whatever this one holds.
  from: (shelf, now) =>
    SCOPES.some((scope) => M.isBehind(shelf, `cascades_${scope}`, cascadesPage(shelf, scope, 1))) ? now : null,
  run: async (shelf, ctx) => {
    const stances = new Map(booksOf(shelf, "stance").map((book) => [String(book.id), book]));
    for (const scope of SCOPES)
      M.follow(
        shelf,
        `cascades_${scope}`,
        cascadesPage(shelf, scope, 50),
        (tx, set) => {
          for (const one of set) {
            const { flagged } = must(
              replayCascade(onProject(shelf.state.given.record, shelf.project), tx, ctx, one),
              "the replay of a cascade",
            );
            for (const id of flagged) {
              const [drawn] = stances.get(id)?.acts ?? [];
              if (drawn?.did === "drawn_on") M.markLook(shelf, tx, drawn.question);
            }
          }
        },
        10,
      );
  },
};

// ---- what moved under the project's own work ----

const understoodPage = (shelf: Shelf, limit: number) => (after: number | null) => {
  const { changes, next } = understandingChangedAfter(shelf.state.given.understanding, after as never, limit);
  return { items: changes, next };
};
export const STANCE_MOVED = "stance_moved ";
export const QUIET = "quiet_since";
const QUIET_AT = "quiet_at";
const NEWS_KEPT = 30 * DAY_MS;

const isMoved = (shelf: Shelf): boolean =>
  M.isBehind(shelf, M.FEEDS.questions, M.questionsPage(shelf, 1)) ||
  M.isBehind(shelf, M.FEEDS.steps, M.stepsPage(shelf, 1)) ||
  M.isBehind(shelf, M.FEEDS.understood, understoodPage(shelf, 1)) ||
  M.isBehind(shelf, M.FEEDS.news, M.newsPage(shelf, 1)) ||
  M.isBehind(shelf, M.FEEDS.own, (after) => M.ownAfter(shelf, after, 1)) ||
  M.marked(shelf, M.LOOK).length > 0 ||
  shelf.at(M.QUIET_DUE) !== null;

// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
const moves: Task = {
  name: "project-moves",
  cadence: DAY_MS,
  // Whether a question still waits is told by no feed, so an open project's quiet is looked at once a day besides.
  from: (shelf, now) =>
    !hasWork(shelf) ? null : isMoved(shelf) ? now : isOpen(shelf) ? (shelf.atNumber(QUIET_AT) ?? 0) + DAY_MS : null,
  run: async (shelf) => {
    M.takeOwn(shelf, 10);
    M.takeMoves(shelf, 10);
    M.takeSteps(shelf, 10);
    const { watched } = foldWork(bookOf(shelf, "work")?.acts ?? []);
    const acts = (watched?.sources ?? []).flatMap((one) => ("watch" in one ? [String(one.watch)] : []));
    M.takeNews(shelf, new Set(acts), 10);
    M.follow(
      shelf,
      M.FEEDS.understood,
      understoodPage(shelf, FEED_A_FIRING),
      (tx, changes) => {
        for (const { did, question } of changes)
          if (question !== null && (did === "finding_moved" || did === "reevaluated")) M.markLook(shelf, tx, question);
      },
      10,
    );
    const reading = wholeReading(shelf);
    for (const question of M.marked(shelf, M.LOOK).slice(0, STANCES_A_FIRING)) {
      const held = reading.stance(question);
      const look = held === null || held.stance.conclusion === null ? null : (await lookAgain(reading, held)).look;
      const name = STANCE_MOVED + question;
      const isToTell = look !== null && look.causes.length > 0;
      shelf.write(ITSELF, (tx) => {
        if (!isToTell) shelf.setAt(tx, name, null);
        else if (shelf.at(name) === null) shelf.setAt(tx, name, shelf.state.instant());
        shelf.setAt(tx, M.LOOK + question, null);
      });
    }
    await weighQuiet(shelf, reading);
    const before = instantAt(shelf.state.now() - NEWS_KEPT, "millisecond");
    shelf.write(ITSELF, (tx) => {
      runIn(tx, sql`DELETE FROM ${NEWS} WHERE project = ${shelf.project} AND at < ${before}`);
      endReminders(shelf, tx);
    });
  },
};
const STANCES_A_FIRING = 50;

/** Keeps that the work is quiet, for as long as no step is left to do. Whether a question waits for something is no
 *  package's to tell but to a member, so a reader's own asking settles that. */
// canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
async function weighQuiet(shelf: Shelf, reading: Reading): Promise<void> {
  const { steps } = shelf.state.given;
  const ended = isOpen(shelf) ? shelf.at(M.STEP_ENDED) : null;
  const left = ended === null ? null : await workLeft(steps, shelf.whole, shelf.project, drawnOn(reading));
  const since = left !== null && !left.open && !left.awaited ? ended : null;
  shelf.write(ITSELF, (tx) => {
    shelf.setAt(tx, QUIET, since);
    shelf.setAt(tx, QUIET_AT, shelf.state.now());
    shelf.setAt(tx, M.QUIET_DUE, null);
  });
}

// ---- the gaps ----

const GAPS_AT = "gaps_at";
const PROGRESS = "progress";
export const ADDED = "gaps_added ";

// canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
const gaps: Task = {
  name: "project-gaps",
  cadence: 2 * DAY_MS,
  from: (shelf, now) => {
    if (!hasWork(shelf)) return null;
    if (shelf.at(M.GAPS_DUE) !== null || M.isBehind(shelf, M.FEEDS.own, (after) => M.ownAfter(shelf, after, 1)))
      return now;
    // One that authority closed by its own act tells nothing of it, and its gaps are to weigh on nothing any more.
    if (!isOpen(shelf))
      return shelf.row(sql`SELECT 1 AS held FROM ${READ_FROM} WHERE project = ${shelf.project} LIMIT 1`) === null
        ? null
        : now;
    const isMeasured = foldWork(bookOf(shelf, "work")?.acts ?? []).condition !== null;
    // What is placed in a flow is told by no feed.
    return isMeasured ? (shelf.atNumber(GAPS_AT) ?? 0) + DAY_MS : null;
  },
  run: async (shelf) => {
    M.takeOwn(shelf, 10);
    const reading = wholeReading(shelf);
    const { book, work } = reading.work();
    const measured = isOpen(shelf) ? await measure(reading, work) : null;
    const missing = measured === null ? [] : gapsIn(measured);
    const { project, state } = shelf;
    shelf.write(ITSELF, (tx) => {
      const had = new Set(
        runIn(tx, sql`SELECT gap FROM ${GAP} WHERE project = ${project}`).map(({ gap }) => String(gap)),
      );
      const added = new Set(missing.filter(({ gap }) => !had.has(gap)).map(({ need }) => need));
      for (const need of added) shelf.setAt(tx, ADDED + need, (shelf.atNumber(ADDED + need) ?? 0) + 1);
      for (const gap of had)
        if (!missing.some((one) => one.gap === gap))
          runIn(tx, sql`DELETE FROM ${GAP} WHERE project = ${project} AND gap = ${gap}`);
      for (const { gap, need } of missing)
        runIn(
          tx,
          sql`INSERT INTO ${GAP} (project, gap, need, at) VALUES (${project}, ${gap}, ${need}, ${state.instant()}) ON CONFLICT (project, gap) DO NOTHING`,
        );
      runIn(tx, sql`DELETE FROM ${READ_FROM} WHERE project = ${project}`);
      if (measured !== null) keepReadFrom(shelf, tx, measured);
      if (measured !== null && book !== null) keepMeasured(shelf, tx, String(book.id), measured);
      shelf.setAt(tx, GAPS_AT, state.now());
      shelf.setAt(tx, M.GAPS_DUE, null);
    });
  },
};

type Measured = Awaited<ReturnType<typeof measure>>;
/** Keeps what the condition was read from: what an open gap is over, by which work is ordered; the sources it rests on;
 *  and the facts its amounts were added up from. */
function keepReadFrom(shelf: Shelf, tx: Transaction, { needs }: Measured): void {
  const keep = (how: "gap" | "source" | "fact", thing: string): void => {
    if (how === "source" && !isDocument(thing)) return;
    runIn(
      tx,
      sql`INSERT INTO ${READ_FROM} (project, how, thing) VALUES (${shelf.project}, ${how}, ${thing}) ON CONFLICT (project, how, thing) DO NOTHING`,
    );
  };
  for (const one of needs) {
    const isGap = one.progress.state === "not_met";
    if (!isFlow(one)) {
      if (isGap) keep("gap", one.need.question);
      for (const document of one.documents) keep("source", document);
      continue;
    }
    if (isGap && one.instances.length === 0) keep("gap", one.need.of);
    for (const { of, state, placed, amount } of one.instances) {
      if (isGap && state === "short") for (const thing of [of, ...placed]) keep("gap", thing);
      for (const thing of placed) keep("source", thing);
      if (amount !== null && amount.total !== null) for (const fact of amount.from) keep("fact", fact);
    }
  }
}

/** Keeps that progress came to stand otherwise, with everything both readings were worked out from. */
// canon:z0917b — Pursuit record
// canon:m3nb22 — A count is a disclosure
function keepMeasured(shelf: Shelf, tx: Transaction, work: string, { needs, progress }: Measured): void {
  const things = needs.flatMap((one) =>
    isFlow(one)
      ? [one.need.of, ...one.instances.flatMap(({ of, placed }) => [of, ...placed])]
      : [one.need.question, ...one.documents],
  );
  const now = { state: progress.state, from: [...new Set<string>(things)].sort() };
  const held = shelf.at(PROGRESS);
  const last = held === null ? null : json<typeof now>(held);
  if (last !== null && last.state !== now.state) {
    const [row] = runIn(tx, sql`SELECT max(n) AS n FROM ${MEASURED} WHERE project = ${shelf.project}`);
    const both = [...new Set([...last.from, ...now.from])].sort();
    runIn(
      tx,
      sql`INSERT INTO ${MEASURED} (project, n, work, at, read_from) VALUES (${shelf.project}, ${Number(row?.n ?? 0) + 1}, ${work}, ${shelf.state.instant()}, ${keyOf(both)})`,
    );
  }
  shelf.setAt(tx, PROGRESS, keyOf(now));
}

// ---- the stake shown to the public ----

const STAKE = "stake_shown";
const stakeOf = (shelf: Shelf): string | null => {
  const stake = shelf.state.given.stake(shelf.project);
  return stake === null ? null : (stake.since ?? "never");
};
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
const stakes: Task = {
  name: "project-stakes",
  cadence: DAY_MS,
  from: (shelf, now) => {
    const stake = stakeOf(shelf);
    const isShown = stake === null || stake === shelf.at(STAKE);
    return isShown || !hasPublished(shelf.state.given.publication, shelf.project) ? null : now;
  },
  run: async (shelf) => {
    const stake = stakeOf(shelf);
    const shown = showStake(shelf.state, shelf.project);
    if (shown.ok) shelf.write(ITSELF, (tx) => shelf.setAt(tx, STAKE, stake));
  },
};

// ---- forgetting what named a document that was removed ----

const GONE = "read_gone";
const gonePage = (shelf: Shelf, limit: number) => (after: number | null) => {
  const { gone, next } = documentsGone(shelf.state.given.capturing, after as CaptureFeedPosition | null, limit);
  return { items: gone, next };
};
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
const forgetting: Task = {
  name: "project-forgetting",
  cadence: DAY_MS,
  from: (shelf, now) => {
    if (!hasWork(shelf)) return null;
    if (M.isBehind(shelf, GONE, gonePage(shelf, 1))) return now;
    return M.marked(shelf, WAITS).length > 0 ? (shelf.atNumber(FORGOT_AT) ?? 0) + DAY_MS : null;
  },
  run: async (shelf, ctx) => {
    M.follow(
      shelf,
      GONE,
      gonePage(shelf, FEED_A_FIRING),
      (tx, all) => {
        const accounts = booksOf(shelf, "account").map((book) => ({ book, named: namedBy(book) }));
        for (const { document, ground, by } of all)
          for (const { book, named } of accounts)
            if (named.has(document)) shelf.setAt(tx, WAITS + book.id, keyOf({ ground, by } satisfies Gone));
      },
      10,
    );
    for (const id of M.marked(shelf, WAITS)) {
      const gone = json<Gone & { readonly ground: ExpungeGround }>(shelf.at(WAITS + id));
      const isDone = await askHold(shelf.store, { form: "bundle", bundle: shelf.project }, (hold) => {
        // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
        if (hold.stands !== false && gone.ground.ground === "confidential") return false;
        shelf.write(ITSELF, (tx) => {
          const { state } = shelf;
          removeWords(shelf, tx, ctx, { bundle: id }, gone, hold, {
            writer: "mechanical",
            operation: state.forgetting,
          });
          shelf.setAt(tx, WAITS + id, null);
        });
        return true;
      });
      if (!isDone) break;
    }
    shelf.write(ITSELF, (tx) => shelf.setAt(tx, FORGOT_AT, shelf.state.now()));
  },
};
const FORGOT_AT = "forgot_at";

/** Every document an account names. */
function namedBy(book: Parameters<typeof foldAccount>[0]): ReadonlySet<string> {
  const { kept, found } = foldAccount(book);
  const at = found?.found ?? null;
  const document = at === null ? [] : ["record" in at ? at.record : at.piece.document];
  return new Set<string>([...kept.rests, ...document]);
}

export const consumers = (state: ProjectsState): readonly ConsumerSpec[] =>
  [drawings, cascades, moves, gaps, stakes, forgetting].map((task) => consumer(state, task));
