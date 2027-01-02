// Following the reader's own work with the assistant while its panel is before them: how far each piece is, that they are
// there to see it, and taking each answer over onto their device, where the conversation is kept for a time.

import type { AssistantAsked } from "@civicsmith/slice-assistant";
import { type Arguments, look, type Reading, type ScreenDesk } from "@civicsmith/ui-shell";
import type { MemberPick } from "./adjusted.ts";
import { type Answer, OPS } from "./ops.ts";

export type Progress = Answer<"runProgress">;
export type Shown = Answer<"readRun">;
export type Quoted = Answer<"quoteRun">;
/** What is asked, as a screen sends it. */
export type Asked = Arguments<AssistantAsked>;
/** What was asked of a piece of work, or `null` once that is deleted. */
export type AskedOf = NonNullable<Shown["own"]>["asked"];
export type Over = Shown["over"];

/** An answer as the reader's device keeps it, by the mark it came with: the piece of work as it stood then, and what it
 *  came to. What the device keeps is the one truth of answers, over all the browser's tabs. */
export type Kept = {
  readonly form: 1;
  readonly mark: string;
  readonly shown: Shown;
  readonly asked: AskedOf;
  readonly came: Pick<Progress, "understood" | "result" | "searches" | "news">;
  /** When it was taken over. */
  readonly at: number;
  /** What its member changed of it, in the order in which they did. They stand with the answer, and go when it goes. */
  readonly picks?: readonly MemberPick[];
};

/** A piece of work that is followed: as it was last read; what was asked of it, which stays known here once the program
 *  has deleted it; how far it is, or why that can't be told; and, once an answer came that the device doesn't keep, why
 *  it doesn't. */
export type Followed = {
  readonly shown: Shown;
  readonly asked: AskedOf;
  readonly progress: Reading<Progress>;
  readonly notKept: "shared" | "failed" | null;
};

/** What the keeper has of the conversation: what the device keeps, as it was last read there and never otherwise, `null`
 *  until that is known; when that reading began, `null` once a later one failed, since another tab may have kept more by
 *  now; whether the newest reading failed, and not that none has ended yet; and what is followed, by its run. */
export type Held = {
  readonly kept: readonly Kept[] | null;
  readonly readAt: number | null;
  readonly isUnreadable: boolean;
  readonly followed: Readonly<Record<string, Followed>>;
  /** What their member changed of answers that the device didn't keep, by the answers' marks, until it keeps them after all. */
  readonly picks: Readonly<Record<string, readonly MemberPick[]>>;
  /** The mark of the answer whose last change couldn't be kept, until the next one. */
  readonly notPicked: string | null;
};
export const HELD_NOTHING: Held = {
  ...{ kept: null, readAt: null, isUnreadable: false },
  ...{ followed: {}, picks: {}, notPicked: null },
};

/** What the reader is about to ask, with what it would take; how many of the oldest turns this page left out, as the
 *  program counts them (`RunQuoted.leavesOut` of `slice/assistant`); and the piece of work that waits for them to accept
 *  it, or `null` where it is still to be begun. `nth` is its number among all that was quoted while the page stood, which one
 *  shown anew keeps. */
export type Quote = {
  readonly nth: number;
  readonly asked: Asked;
  readonly cut: number;
  readonly run: string | null;
  readonly came: Reading<Quoted>;
};
/** What of the panel's memory the keeper sets. */
export type Told = { readonly held: Held; readonly quote: Quote | null };

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const DAY = 24 * 60 * MINUTE;
/** How often a turn is taken; and how often what waits is asked about, and which work there is. */
const OFTEN = 3 * SECOND;
const WAITING = 15 * SECOND;
const SELDOM = 45 * SECOND;
/** How long a conversation is kept on the reader's device. */
// canon:7z23py — Transcripts are internal notes, never in the record
export const KEPT_DAYS = 30;
/** How many of the reader's pieces of work are looked through for what is under way or not taken over yet. */
const LOOKED_THROUGH = 50;

const isEndedRun = ({ own }: Shown): boolean => own?.state.state === "ended";
/** Whether an answer of work that ended still waits for a device, as the work itself tells it. */
const waitsForDevice = ({ own }: Shown): boolean => own !== null && (own.asked !== null || own.forgottenAt !== null);
/** Whether one may wait though the work doesn't tell: while a litigation hold covers its project, when an answer goes is
 *  told no more than of one that is gone. */
export const mayWait = (shown: Shown): boolean =>
  isEndedRun(shown) && !waitsForDevice(shown) && shown.over.kind === "project";
const isEnded = ({ state }: Progress): boolean => state.state === "ended";
/** Whether what is kept is all that its work came to: only one that reads for a standing question gives more than one
 *  answer, each for some news. */
export const isWhole = ({ came }: Kept): boolean => came.news === null;
/** The project a piece of work was over, or `null`. */
const projectOf = ({ shown: { over } }: Kept): string | null => (over.kind === "project" ? over.item : null);

/** What stands on the device for an answer, filled in with what came of the same one: nothing that stands is taken away
 *  or made poorer, since another tab may have come first and the program's copy may be gone by now. What stood is given
 *  back itself where nothing is added. */
export function filledIn(stood: Kept | null, one: Kept): Kept {
  if (stood?.form !== 1) return one;
  const [had, has] = [stood.came, one.came];
  const filled: Kept = {
    ...stood,
    // Work that ended by now is told as it ended.
    shown: isEndedRun(stood.shown) || !isEndedRun(one.shown) ? stood.shown : one.shown,
    asked: stood.asked ?? one.asked,
    came: {
      understood: had.understood ?? has.understood,
      result: had.result ?? has.result,
      searches: had.searches.length > 0 ? had.searches : has.searches,
      news: had.news ?? has.news,
    },
    ...(stood.picks === undefined && one.picks !== undefined ? { picks: one.picks } : {}),
  };
  return JSON.stringify(filled) === JSON.stringify(stood) ? stood : filled;
}

export class Keeper {
  readonly #desk: ScreenDesk<Told>;
  #held: Held = HELD_NOTHING;
  /** When each thing was last done, by its name. */
  readonly #last = new Map<string, number>();
  #quoting: Quote | null = null;
  #quoted = 0;
  #timer: number | null = null;
  /** Ends hearing of what the browser's other tabs keep. */
  readonly #hearsNoMore: () => void;
  #ended = false;
  /** What the panel lists over the thing it stands beside. */
  #listed: readonly Shown[] = [];
  /** How often the device was read, and which of those readings is held. */
  #reads = 0;
  #newest = 0;

  constructor(desk: ScreenDesk<Told>) {
    this.#desk = desk;
    this.#hearsNoMore = desk.kept?.heard(() => void this.#readKept()) ?? (() => {});
    this.#again();
  }

  end(): void {
    this.#ended = true;
    this.#hearsNoMore();
    if (this.#timer !== null) this.#desk.window.clearTimeout(this.#timer);
  }

  /** Asks what a piece of work would take, anew each time; `again` is the number of a quote that is only shown anew. */
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  async quote(asked: Asked, cut: number, run: string | null = null, again?: number): Promise<void> {
    this.#quoted += again === undefined ? 1 : 0;
    const waiting: Quote = { nth: again ?? this.#quoted, asked, cut, run, came: { is: "waiting" } };
    this.#quoting = waiting;
    this.#desk.remember({ quote: waiting });
    const came = await this.#desk.ask(look(OPS.quoteRun, asked));
    // One asked for since, or put away, is not overtaken by an answer that comes late.
    if (this.#quoting === waiting && !this.#ended) this.#desk.remember({ quote: { ...waiting, came } });
  }
  /** Takes what the panel lists, which may be older than all that is looked through here: it is looked at with the rest. */
  lists(listed: readonly Shown[]): void {
    this.#listed = listed;
  }
  putAway(): void {
    this.#quoting = null;
    this.#desk.remember({ quote: null });
  }

  /** Changes what the member picked of an answer, where the device keeps it and else here, for as long as this page stands. Of two
   *  tabs each changes what stands then. What an estimate would send along was told before, so it is put away. */
  // canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
  async pick(mark: string, change: (picks: readonly MemberPick[]) => readonly MemberPick[]): Promise<void> {
    if (this.#quoting !== null && this.#quoting.run === null) this.putAway();
    const { kept, followed, picks } = this.#held;
    const isOnlyHere = Object.values(followed).some(
      ({ progress, notKept }) => notKept !== null && progress.is === "read" && progress.value.mark === mark,
    );
    if (isOnlyHere && kept?.some((one) => one.mark === mark) !== true)
      return this.#hold({ picks: { ...picks, [mark]: change(picks[mark] ?? []) }, notPicked: null });
    const isPicked = await this.#pickOnDevice(mark, change);
    this.#hold({ notPicked: isPicked ? null : mark });
    await this.#readKept();
  }
  /** Answers whether the device keeps the answer, with what was changed. */
  async #pickOnDevice(mark: string, change: (picks: readonly MemberPick[]) => readonly MemberPick[]): Promise<boolean> {
    let isThere = false;
    const stands = await this.#desk.kept?.keep(mark, (stood) => {
      const one = stood as Kept | null;
      isThere = one?.form === 1;
      return one?.form === 1 ? { ...one, picks: change(one.picks ?? []) } : stood;
    });
    return stands != null && isThere;
  }

  /** Follows a piece of work the reader has just begun. */
  async follow(run: string): Promise<void> {
    await this.#readAnew(run);
    await this.#progress(run);
  }

  #again(): void {
    this.#timer = this.#desk.window.setTimeout(() => {
      void this.#turn().finally(() => {
        if (!this.#ended) this.#again();
      });
    }, OFTEN);
  }
  /** Whether something is due, and then notes that it is done now. */
  #isDue(name: string, after: number): boolean {
    const now = this.#desk.now();
    if (now - (this.#last.get(name) ?? Number.NEGATIVE_INFINITY) < after) return false;
    this.#last.set(name, now);
    return true;
  }
  #hold(some: Partial<Held>): void {
    this.#held = { ...this.#held, ...some };
    if (!this.#ended) this.#desk.remember({ held: this.#held });
  }
  #change(run: string, some: Partial<Followed>): void {
    const was = this.#held.followed[run];
    if (was !== undefined) this.#hold({ followed: { ...this.#held.followed, [run]: { ...was, ...some } } });
  }

  async #turn(): Promise<void> {
    // Again now and then, though each tab hears of the others: one that slept may have missed it.
    if (this.#held.readAt === null || this.#isDue("kept", SELDOM)) await this.#readKept();
    // What has been kept for long enough goes though the panel is never opened again.
    if (this.#held.kept !== null && this.#isDue("tidy", DAY)) await this.#tidy();
    // Nothing else is asked for a panel nobody has open: what was asked goes on without it.
    if (!this.#desk.isBefore()) return;
    if (this.#isDue("work", SELDOM)) await this.#findWork();
    const open = Object.values(this.#held.followed).filter(
      ({ progress }) => progress.is !== "read" || !isEnded(progress.value),
    );
    await Promise.all(
      open.map(async ({ shown: { run }, progress }) => {
        const works = progress.is === "read" && progress.value.state.state === "working";
        // How far it is doesn't tell that it moved to another account, or what it cost so far.
        if (this.#isDue(`shown ${run}`, WAITING)) await this.#readAnew(run);
        // What is under way is asked about at every turn, and what waits less often.
        if (works || this.#isDue(`progress ${run}`, WAITING)) await this.#progress(run);
        await this.#attend(run);
      }),
    );
    // Work that is over and whose answer the device couldn't take, or couldn't give back, is tried again.
    for (const { shown, progress } of Object.values(this.#held.followed))
      if (progress.is === "read" && isEnded(progress.value) && progress.value.mark !== null)
        if (this.#isDue(`take ${shown.run}`, SELDOM)) await this.#take(shown.run, progress.value);
  }

  /** Says that the reader is there, watching, for as long as this page is the one in front of them. */
  // canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
  async #attend(run: string): Promise<void> {
    // A page that is shown beside the window the reader works in is not the one in front of them.
    if (this.#desk.window.document.hasFocus() && this.#isDue(`attend ${run}`, MINUTE))
      await this.#desk.tell(OPS.attendRun, { run });
  }

  /** The reader's own work that goes on, however old, or that may have an answer no device has taken over: the
   *  newest, and what the panel lists. */
  async #findWork(): Promise<void> {
    const [newest, ...going] = await Promise.all([this.#runs(false, null), this.#goingOn()]);
    // What the panel lists was read longest ago, so the others are taken before it.
    const all = [...this.#listed, ...(newest?.items ?? []), ...going.flat()];
    const mine = [...new Map(all.map((shown) => [shown.run, shown])).values()].filter(({ own }) => own !== null);
    // What a hold covers doesn't tell whether an answer waits, so it is asked about once, where this device has none.
    const found = mine.filter(
      (one) =>
        this.#held.followed[one.run] === undefined &&
        (!isEndedRun(one) || waitsForDevice(one) || (mayWait(one) && !this.#isWhole(one.run))),
    );
    for (const shown of found) {
      this.#follow(shown);
      if (isEndedRun(shown)) await this.#progress(shown.run);
    }
  }
  async #runs(open: boolean, after: string | null): Promise<Answer<"runs"> | null> {
    const came = await this.#desk.ask(look(OPS.runs, { over: null, open, after, limit: LOOKED_THROUGH }));
    return came.is === "read" ? came.value : null;
  }
  async #goingOn(): Promise<readonly Shown[]> {
    const all: Shown[] = [];
    let after: string | null = null;
    do {
      const page: Answer<"runs"> | null = await this.#runs(true, after);
      all.push(...(page?.items ?? []));
      after = page?.next ?? null;
    } while (after !== null);
    return all;
  }
  #follow(shown: Shown): void {
    const one: Followed = { shown, asked: shown.own?.asked ?? null, progress: { is: "waiting" }, notKept: null };
    this.#hold({ followed: { ...this.#held.followed, [shown.run]: one } });
  }
  /** Whether the device keeps all that a piece of work came to, which of one that reads for a standing question it can't
   *  tell. */
  readonly #isWhole = (run: string): boolean =>
    this.#held.kept?.some((one) => one.shown.run === run && isWhole(one)) === true;
  async #readAnew(run: string): Promise<void> {
    const came = await this.#desk.ask(look(OPS.readRun, { run }));
    if (came.is !== "read") return;
    const was = this.#held.followed[run];
    if (was === undefined) return this.#follow(came.value);
    // What was asked never changes, and is gone from the program once another tab has said that the answer was taken.
    this.#change(run, { shown: came.value, asked: came.value.own?.asked ?? was.asked });
  }

  async #progress(run: string): Promise<void> {
    this.#last.set(`progress ${run}`, this.#desk.now());
    const came = await this.#desk.ask(look(OPS.runProgress, { run }));
    const was = this.#held.followed[run];
    // What was known stands while the program can't be reached.
    if (was === undefined || (came.is === "unreached" && was.progress.is === "read")) return;
    if (came.is !== "read") return this.#change(run, { progress: came });
    const { state, mark } = came.value;
    const moved = was.progress.is !== "read" || was.progress.value.state.state !== state.state;
    // Another tab of this browser may have taken its answer over, so the device is read again before it is told that
    // nothing waits: what it kept before then proves nothing.
    if (mark === null && (moved || isEnded(came.value))) await this.#readKept();
    this.#change(run, { progress: came });
    if (moved || mark !== null) await this.#readAnew(run);
    // It is there whatever the work came to, and the next answer is given only once this one was taken.
    if (mark !== null) await this.#take(run, came.value);
  }

  /** Takes an answer over onto the reader's device, and has the team's copy delete its own once it stands there and was
   *  read back from there: until then the program's is what is shown. Several may be at it at once, in this tab and in
   *  others: each only fills in what stands. */
  // canon:7z23py — Transcripts are internal notes, never in the record
  async #take(run: string, { mark, understood, result, searches, news, state }: Progress): Promise<void> {
    const followed = this.#held.followed[run];
    if (mark === null || followed === undefined) return;
    this.#last.set(`take ${run}`, this.#desk.now());
    const { shown, asked } = followed;
    if (this.#desk.kept === null) return this.#change(run, { notKept: "shared" });
    const one: Kept = {
      form: 1,
      mark,
      // How far it is came with the answer, and may be newer than what the work was last read as.
      shown: shown.own === null ? shown : { ...shown, own: { ...shown.own, state } },
      asked,
      came: { understood, result, searches, news },
      at: this.#desk.now(),
    };
    let taken: Kept["picks"];
    const stands = await this.#desk.kept.keep(mark, (stood) => {
      taken = this.#held.picks[mark];
      return filledIn(stood as Kept | null, taken === undefined ? one : { ...one, picks: taken });
    });
    if (stands === null) return this.#change(run, { notKept: "failed" });
    // Where another tab kept the answer with picks of its own, those stand, and that these went is told.
    let isPicked = taken === undefined || JSON.stringify((stands as unknown as Kept).picks) === JSON.stringify(taken);
    // More may have been made while the device wrote.
    for (let last = this.#held.picks[mark]; isPicked && last !== undefined && last !== taken; ) {
      const now = last;
      isPicked = await this.#pickOnDevice(mark, () => now);
      taken = now;
      last = this.#held.picks[mark];
    }
    const { [mark]: _, ...others } = this.#held.picks;
    this.#hold({ picks: others, ...(isPicked ? {} : { notPicked: mark }) });
    this.#change(run, { notKept: null });
    if (!(await this.#readKept()) || this.#held.kept?.some((each) => each.mark === mark) !== true) return;
    const told = await this.#desk.tell(OPS.answerTaken, { run, mark });
    // Only one that reads for a standing question may have more to give, and only once this one is taken. Until that is
    // known the same would be given again, so it waits for its next turn; and work that ended is found again then.
    if (isWhole(one) || (told.is !== "read" && state.state === "ended")) this.#letGo(run);
    else if (told.is === "read" && this.#held.followed[run] !== undefined) await this.#progress(run);
  }
  #letGo(run: string): void {
    const { [run]: _, ...others } = this.#held.followed;
    this.#hold({ followed: others });
  }

  /** Reads what the device keeps, which is what is shown of it; answers whether it could be read. What was read before
   *  stands while it can't, and proves no more that something isn't there. */
  async #readKept(): Promise<boolean> {
    const readAt = this.#desk.now();
    this.#last.set("kept", readAt);
    if (this.#desk.kept === null) {
      this.#hold({ kept: [], readAt, isUnreadable: false });
      return true;
    }
    this.#reads += 1;
    const read = this.#reads;
    const all = await this.#desk.kept.all();
    if (all === null) {
      if (read > this.#newest && (this.#held.readAt !== null || !this.#held.isUnreadable))
        this.#hold({ readAt: null, isUnreadable: true });
      return false;
    }
    // Of two readings at once the one begun last is the newer, in whatever order they come.
    if (read < this.#newest) return true;
    this.#newest = read;
    // What an earlier release kept in another form is left where it is, and not shown.
    const kept = (all as unknown as readonly Kept[]).filter((one) => one?.form === 1);
    // An estimate goes by the answers as they stood, so one that waits is put away once a pick moved, in another tab too.
    const picksOf = (some: readonly Kept[] | null, of: string): string =>
      JSON.stringify(some?.find(({ mark }) => mark === of)?.picks ?? []);
    const isMoved = this.#held.kept?.some(
      ({ mark }) => kept.some((one) => one.mark === mark) && picksOf(this.#held.kept, mark) !== picksOf(kept, mark),
    );
    if (isMoved === true && this.#quoting?.run === null) this.putAway();
    this.#hold({ kept, readAt, isUnreadable: false });
    return true;
  }

  /** Deletes what has been kept for long enough, or whose project has published since; and nothing of a project that a
   *  litigation hold covers, or of which that can't be told. */
  // canon:7z23py — Transcripts are internal notes, never in the record
  async #tidy(): Promise<void> {
    const { kept } = this.#held;
    if (kept === null || this.#desk.kept === null) return;
    const isOld = ({ at }: Kept): boolean => this.#desk.now() - at >= KEPT_DAYS * DAY;
    let isGone = false;
    for (const project of new Set(kept.map(projectOf))) {
      const theirs = kept.filter((one) => projectOf(one) === project);
      const due = project === null ? theirs.filter(isOld) : await this.#dueOf(project, theirs, isOld);
      for (const { mark } of due) isGone = (await this.#desk.kept.drop(mark)) || isGone;
    }
    if (isGone) await this.#readKept();
  }
  async #dueOf(project: string, theirs: readonly Kept[], isOld: (one: Kept) => boolean): Promise<readonly Kept[]> {
    const cases = await this.#desk.ask(look(OPS.listCases, { project, after: null, limit: 1 }));
    const published = cases.is === "read" ? (cases.value.cases[0]?.publishedAt ?? null) : null;
    const due = theirs.filter((one) => isOld(one) || (published !== null && Date.parse(published) >= one.at));
    if (due.length === 0) return [];
    const holds = await this.#desk.ask(
      look(OPS.litigationHolds, { on: { project }, released: false, after: null, limit: 1 }),
    );
    return holds.is === "read" && holds.value.items.length === 0 && holds.value.unseen.length === 0 ? due : [];
  }
}
