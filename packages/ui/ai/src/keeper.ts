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
  readonly notKept: "shared" | "no_room" | null;
};

/** What the keeper has of the conversation: what the device keeps, `null` until that is known; and what is followed, by
 *  its run. */
export type Held = {
  readonly kept: readonly Kept[] | null;
  readonly followed: Readonly<Record<string, Followed>>;
};
export const HELD_NOTHING: Held = { kept: null, followed: {} };

/** What the reader is about to ask, with what it would take; how many of the oldest turns this page left out, as the
 *  program counts them (`RunQuoted.leavesOut` of `slice/assistant`); and the piece of work that waits for them to accept
 *  it, or `null` where it is still to be begun. */
export type Quote = {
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

const isEnded = ({ state }: Progress): boolean => state.state === "ended";
/** The project a piece of work was over, or `null`. */
const projectOf = ({ shown: { over } }: Kept): string | null => (over.kind === "project" ? over.item : null);

export class Keeper {
  readonly #desk: ScreenDesk<Told>;
  #held: Held = HELD_NOTHING;
  /** When each thing was last done, by its name. */
  readonly #last = new Map<string, number>();
  #quoting: Quote | null = null;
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

  /** Asks what a piece of work would take, anew each time. */
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  async quote(asked: Asked, cut: number, run: string | null = null): Promise<void> {
    const waiting: Quote = { asked, cut, run, came: { is: "waiting" } };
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

  /** The reader's own work that goes on, or whose answer no device has taken over. */
  async #findWork(): Promise<void> {
    const came = await this.#desk.ask(look(OPS.runs, { over: null, open: false, after: null, limit: LOOKED_THROUGH }));
    if (came.is !== "read") return;
    const mine = came.value.items.filter(({ run, own }) => own !== null && this.#held.followed[run] === undefined);
    for (const shown of mine) {
      const { own, run } = shown;
      // What was asked is deleted with a run's only answer, once a device has it.
      if (own === null || (own.state.state === "ended" && own.asked === null)) continue;
      this.#hold({
        followed: { ...this.#held.followed, [run]: { shown, progress: { is: "waiting" }, notKept: null } },
      });
      if (own.state.state === "ended") await this.#progress(run);
    }
  }
  async #readAnew(run: string): Promise<void> {
    const came = await this.#desk.ask(look(OPS.readRun, { run }));
    if (came.is !== "read") return;
    if (this.#held.followed[run] !== undefined) return this.#change(run, { shown: came.value });
    this.#hold({
      followed: { ...this.#held.followed, [run]: { shown: came.value, progress: { is: "waiting" }, notKept: null } },
    });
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
    if (came.value.mark !== null && came.value.result !== null) await this.#take(run, came.value);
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
    if (!isHeld() && !(await this.#desk.kept.keep(mark, one))) return this.#change(run, { notKept: "no_room" });
    const { [run]: _, ...others } = this.#held.followed;
    this.#hold({
      ...(!isHeld() && { kept: [...(this.#held.kept ?? []), one] }),
      ...(state.state === "ended" && { followed: others }),
    });
    const told = await this.#desk.tell(OPS.answerTaken, { run, mark });
    // A piece of work that reads for a standing question gives its next answer once this one is taken. Until that is
    // known it would give the same again, so it waits for its next turn.
    if (told.is === "read" && state.state !== "ended") await this.#progress(run);
  }

  async #readKept(): Promise<void> {
    if (this.#desk.kept === null) return this.#hold({ kept: [] });
    const all = await this.#desk.kept.all();
    // What an earlier release kept in another form is left where it is, and not shown.
    if (all !== null) this.#hold({ kept: (all as unknown as readonly Kept[]).filter((one) => one?.form === 1) });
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
