// Following the reader's own work with the assistant while its panel is before them: how far each piece is, that they are
// there to see it, and taking each answer over onto their device, where the conversation is kept for a time.

import type { AssistantAsked } from "@civicsmith/slice-assistant";
import { type Arguments, look, type Reading, type ScreenDesk } from "@civicsmith/ui-shell";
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
 *  came to. */
export type Kept = {
  readonly form: 1;
  readonly mark: string;
  readonly shown: Shown;
  readonly asked: AskedOf;
  readonly came: Pick<Progress, "understood" | "result" | "searches" | "news">;
  /** When it was taken over. */
  readonly at: number;
};

/** A piece of work that is followed: as it was last read; how far it is, or why that can't be told; and, once an answer
 *  came that the device doesn't keep, why it doesn't. */
export type Followed = {
  readonly shown: Shown;
  readonly progress: Reading<Progress>;
  readonly notKept: "shared" | "failed" | null;
};

/** What the keeper has of the conversation: what the device keeps, `null` until that is known, and when that was last
 *  read, since another tab of the browser keeps answers there too; and what is followed, by its run. */
export type Held = {
  readonly kept: readonly Kept[] | null;
  readonly readAt: number;
  readonly followed: Readonly<Record<string, Followed>>;
};
export const HELD_NOTHING: Held = { kept: null, readAt: 0, followed: {} };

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
/** The project a piece of work was over, or `null`. */
const projectOf = ({ shown: { over } }: Kept): string | null => (over.kind === "project" ? over.item : null);

export class Keeper {
  readonly #desk: ScreenDesk<Told>;
  #held: Held = HELD_NOTHING;
  /** When each thing was last done, by its name. */
  readonly #last = new Map<string, number>();
  #quoting: Quote | null = null;
  #quoted = 0;
  /** The work that was over, for whose answer the device was read once more. */
  readonly #readFor = new Set<string>();
  #timer: number | null = null;
  #ended = false;

  constructor(desk: ScreenDesk<Told>) {
    this.#desk = desk;
    this.#again();
  }

  end(): void {
    this.#ended = true;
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
  putAway(): void {
    this.#quoting = null;
    this.#desk.remember({ quote: null });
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
    if (this.#held.kept === null) await this.#readKept();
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
  }

  /** Says that the reader is there, watching, for as long as this page is the one in front of them. */
  // canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
  async #attend(run: string): Promise<void> {
    // A page that is shown beside the window the reader works in is not the one in front of them.
    if (this.#desk.window.document.hasFocus() && this.#isDue(`attend ${run}`, MINUTE))
      await this.#desk.tell(OPS.attendRun, { run });
  }

  /** The reader's own work that goes on, however old, or that has an answer no device has taken over. */
  async #findWork(): Promise<void> {
    const [newest, ...going] = await Promise.all([this.#runs(false, null), this.#goingOn()]);
    const all = [...(newest?.items ?? []), ...going.flat()];
    const mine = [...new Map(all.map((shown) => [shown.run, shown])).values()].filter(({ own }) => own !== null);
    const found = mine.filter(({ run }) => this.#held.followed[run] === undefined);
    for (const shown of found.filter((one) => !isEndedRun(one) || waitsForDevice(one))) {
      this.#follow(shown);
      if (isEndedRun(shown)) await this.#progress(shown.run);
    }
    const untold = found.filter(
      (one) => isEndedRun(one) && !waitsForDevice(one) && !this.#isWhole(one.run) && !this.#readFor.has(one.run),
    );
    if (untold.length === 0) return;
    // Another tab of this browser may have taken them over since the device was read, which is looked at once.
    await this.#readKept();
    for (const { run } of untold) this.#readFor.add(run);
    for (const shown of untold.filter((one) => mayWait(one) && !this.#isWhole(one.run))) {
      this.#follow(shown);
      await this.#progress(shown.run);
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
    this.#hold({
      followed: { ...this.#held.followed, [shown.run]: { shown, progress: { is: "waiting" }, notKept: null } },
    });
  }
  /** Whether the device keeps all that a piece of work came to, which of one that reads for a standing question it can't
   *  tell. */
  #isWhole(run: string): boolean {
    const theirs = (this.#held.kept ?? []).filter(({ shown }) => shown.run === run);
    return theirs.length > 0 && theirs.every(({ came }) => came.news === null);
  }
  async #readAnew(run: string): Promise<void> {
    const came = await this.#desk.ask(look(OPS.readRun, { run }));
    if (came.is !== "read") return;
    if (this.#held.followed[run] !== undefined) return this.#change(run, { shown: came.value });
    this.#follow(came.value);
  }

  async #progress(run: string): Promise<void> {
    this.#last.set(`progress ${run}`, this.#desk.now());
    const came = await this.#desk.ask(look(OPS.runProgress, { run }));
    const was = this.#held.followed[run];
    // What was known stands while the program can't be reached.
    if (was === undefined || (came.is === "unreached" && was.progress.is === "read")) return;
    this.#change(run, { progress: came });
    if (came.is !== "read") return;
    const { state } = came.value;
    const moved = was.progress.is !== "read" || was.progress.value.state.state !== state.state;
    if (moved || came.value.mark !== null) await this.#readAnew(run);
    // It is there whatever the work came to, and the next answer is given only once this one was taken.
    if (came.value.mark !== null) await this.#take(run, came.value);
    // Another tab of this browser may have taken it over meanwhile.
    else if (isEnded(came.value)) await this.#readKept();
  }

  /** Takes an answer over onto the reader's device, and has the team's copy delete its own once it truly stands there.
   *  Two may be at it at once, a turn and an act of the reader's: the device then keeps one, and one is held. */
  // canon:7z23py — Transcripts are internal notes, never in the record
  async #take(run: string, { mark, understood, result, searches, news, state }: Progress): Promise<void> {
    const followed = this.#held.followed[run];
    if (mark === null || followed === undefined) return;
    const { shown } = followed;
    if (this.#desk.kept === null) return this.#change(run, { notKept: "shared" });
    const one: Kept = {
      form: 1,
      mark,
      // How far it is came with the answer, and may be newer than what the work was last read as.
      shown: shown.own === null ? shown : { ...shown, own: { ...shown.own, state } },
      asked: shown.own?.asked ?? null,
      came: { understood, result, searches, news },
      at: this.#desk.now(),
    };
    const isHeld = (): boolean => this.#held.kept?.some((before) => before.mark === mark) === true;
    if (!isHeld() && !(await this.#desk.kept.keep(mark, one))) return this.#change(run, { notKept: "failed" });
    // Only one that reads for a standing question may have more to give.
    const hasEnded = state.state === "ended";
    if (hasEnded && news === null) this.#letGo(run);
    else this.#change(run, { notKept: null });
    if (!isHeld()) this.#hold({ kept: [...(this.#held.kept ?? []), one] });
    const told = await this.#desk.tell(OPS.answerTaken, { run, mark });
    // The next answer is given once this one is taken. Until that is known the same would be given again, so it waits
    // for its next turn; and work that ended has none while it is followed.
    if (told.is !== "read" && hasEnded) this.#letGo(run);
    if (told.is === "read" && this.#held.followed[run] !== undefined) await this.#progress(run);
  }
  #letGo(run: string): void {
    const { [run]: _, ...others } = this.#held.followed;
    this.#hold({ followed: others });
  }

  async #readKept(): Promise<void> {
    if (this.#desk.kept === null) return this.#hold({ kept: [], readAt: this.#desk.now() });
    const all = await this.#desk.kept.all();
    // What an earlier release kept in another form is left where it is, and not shown.
    if (all === null) return;
    const kept = (all as unknown as readonly Kept[]).filter((one) => one?.form === 1);
    this.#hold({ kept, readAt: this.#desk.now() });
  }

  /** Deletes what has been kept for long enough, or whose project has published since; and nothing of a project that a
   *  litigation hold covers, or of which that can't be told. */
  // canon:7z23py — Transcripts are internal notes, never in the record
  async #tidy(): Promise<void> {
    const { kept } = this.#held;
    if (kept === null || this.#desk.kept === null) return;
    const isOld = ({ at }: Kept): boolean => this.#desk.now() - at >= KEPT_DAYS * DAY;
    const gone = new Set<string>();
    for (const project of new Set(kept.map(projectOf))) {
      const theirs = kept.filter((one) => projectOf(one) === project);
      const due = project === null ? theirs.filter(isOld) : await this.#dueOf(project, theirs, isOld);
      for (const { mark } of due) if (await this.#desk.kept.drop(mark)) gone.add(mark);
    }
    if (gone.size > 0) this.#hold({ kept: (this.#held.kept ?? []).filter(({ mark }) => !gone.has(mark)) });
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
