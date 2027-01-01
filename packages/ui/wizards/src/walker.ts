// The walk: which wizard a member is being taken through, at which step, and what of each kind they last had open. It is
// held in the memory of the guide's panel, which lasts while they are signed in and the page is open, and nowhere else:
// where somebody stopped is kept nowhere. The page Wizards and the mark on each screen begin a walk by this same walker,
// which is the one thing in this package that outlives a screen. It holds a recording too, until the member keeps it.
//
// Nothing here presses an act, or fills in anything.
//
// canon:mrj45g — Wizards are on the main roads and never gates; leaving one at any step is a non-event
// canon:skfwwy — A wizard never says or submits anything for a member; the member alone presses an act's button

import type { RecordedStep, ScriptInUse } from "@civicsmith/slice-wizard-scripts";
import { type About, type GuideDesk, look, type Reading, type ScreenDesk } from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { OWN, offeredTo, ofTeam, type Step, type Wizard } from "./parts.ts";

/** What a thing's id begins with, for each kind that a step's screen can be about. */
const PREFIXES = {
  action: "ACTN-",
  document: "INFO-",
  matter: "ESCL-",
  outcome: "DETR-",
  plan: "PLAN-",
  project: "PROJ-",
  question: "INQ-",
  subject: "ENT-",
} as const;
export type Kind = keyof typeof PREFIXES | "account" | "option";
const kindOf = (id: string): Kind | null =>
  (Object.keys(PREFIXES) as (keyof typeof PREFIXES)[]).find((kind) => id.startsWith(PREFIXES[kind])) ?? null;

/** The screens that show nothing unless they are opened on something: which kinds serve, the likeliest first, and which of
 *  them the member is asked for where they have had none open. */
const NEEDS: Readonly<Record<string, { readonly any: readonly Kind[]; readonly asks: Kind }>> = {
  action: { any: ["action"], asks: "action" },
  case: { any: ["project"], asks: "project" },
  "connect-ai": { any: [], asks: "account" },
  document: { any: ["document"], asks: "document" },
  matter: { any: ["matter", "outcome"], asks: "matter" },
  plan: { any: ["plan", "project"], asks: "project" },
  project: { any: ["project"], asks: "project" },
  publish: { any: ["project"], asks: "project" },
  question: { any: ["question"], asks: "question" },
  // An option that wasn't started has no action yet: its plan leads there.
  send: { any: ["action"], asks: "option" },
  timeline: { any: ["subject"], asks: "subject" },
};

/** The screens with one form of address, so that the draft of a case open at one is opened at the other. */
const LIKE: Readonly<Record<string, string>> = { case: "publish", publish: "case" };

const NOWHERE: About = { subject: null, within: null };
/** What the member last had open in this walk: at each screen, and of each kind. */
type Held = {
  readonly screens: Readonly<Record<string, About>>;
  readonly kinds: Readonly<Partial<Record<Kind, string>>>;
};
const NOTHING: Held = { screens: {}, kinds: {} };
const holding = (held: Held, screen: string, about: About): Held => {
  // `/app/matter/new/<id>` is no matter yet.
  if (about.subject === null || about.subject === "new") return held;
  const kinds: Partial<Record<Kind, string>> = { ...held.kinds };
  for (const id of [about.within, about.subject]) {
    const kind = id === null ? null : kindOf(id);
    if (kind !== null && id !== null) kinds[kind] = id;
  }
  const like = kindOf(about.subject) === "project" ? LIKE[screen] : undefined;
  return { screens: { ...held.screens, [screen]: about, ...(like !== undefined && { [like]: about }) }, kinds };
};

/** A walk: the wizard; the step it is at, from 0; the steps whose act was answered; and the walk it is a side trip of. */
export type Walk = {
  readonly wizard: Wizard;
  readonly at: number;
  readonly done: ReadonlySet<number>;
  readonly from: Walk | null;
};
/** A recording under way: its number, which tells the name typed for it from another's; the script it is a new version of,
 *  with its name, or `null` for a new one; and each step, with a number that tells it from its neighbors. A step is a page
 *  that was opened or an act that was answered there: what the page was about, and what was typed, chosen or shown, the
 *  guide isn't told or leaves out. */
// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
export type Recording = {
  readonly n: number;
  readonly onto: { readonly script: string; readonly name: string } | null;
  readonly steps: readonly (RecordedStep & { readonly n: number })[];
};
/** Everything the guide knows. `offered` is the screen whose wizards are listed to choose from; `here`, the screen before
 *  the member; `isAway`, that they asked for the step's button and it wasn't on the page; `team`, the team's own wizards
 *  that are offered, and `times`, how often each wizard was finished, as far as either was read. */
export type Memory = {
  readonly walk: Walk | null;
  readonly recording: Recording | null;
  readonly offered: string | null;
  readonly here: { readonly screen: string; readonly about: About } | null;
  readonly held: Held;
  readonly isAway: boolean;
  readonly team: readonly Wizard[];
  readonly times: ReadonlyMap<string, number>;
};
export const BLANK: Memory = {
  walk: null,
  recording: null,
  offered: null,
  here: null,
  held: NOTHING,
  isAway: false,
  team: [],
  times: new Map(),
};

export const stepOf = ({ wizard, at }: Walk): Step => wizard.steps[at] as Step;
/** Whether an act that was answered, by its op and the key its screen gave it, is what makes a step done. */
const isDoneBy = (one: Step["rings"][number], op: string, key: string | undefined): boolean =>
  one.leads !== true && one.op === op && (one.key === undefined || one.key === key);
/** What has to be chosen before the step's page can be opened, or `null` where it can be. */
export function lacksOf({ walk, held }: Pick<Memory, "walk" | "held">): Kind | null {
  if (walk === null) return null;
  const { screen } = stepOf(walk);
  const needs = NEEDS[screen];
  if (needs === undefined || held.screens[screen] !== undefined) return null;
  return needs.any.some((kind) => held.kinds[kind] !== undefined) ? null : needs.asks;
}

/** The acts after which the team's own wizards, or the counts, may read otherwise. */
const CHANGES_WIZARDS = /_wizard(_|$)/;
/** The acts pressed in the guide itself, which are no step of what is recorded. */
const GUIDES: readonly string[] = [OPS.finishWizard.name, OPS.recordScript.name];
const PAGE = 50;

export class Walker {
  #desk: GuideDesk | null = null;
  #panel: ScreenDesk<Memory> | null = null;
  #now: Memory = BLANK;
  #count = 0;
  #reads = 0;

  // ---- what it is told ----

  begin(desk: GuideDesk): void {
    this.#desk = desk;
    desk.onScreen((screen, about) => {
      const { walk, held, offered } = this.#now;
      const here = { screen, about };
      // What starts here is listed for as long as the member is here.
      if (offered !== null && offered !== screen) this.close();
      // What a colleague put in use since is startable where the page lists it.
      if (screen === "wizards") void this.#read();
      this.#records({ screen, act: null });
      if (walk === null) return this.#set({ here });
      this.#set({ here, held: holding(held, screen, about), isAway: false });
      this.#ring();
    });
    desk.onAct((op, answered, key) => {
      if (!answered) return;
      if (CHANGES_WIZARDS.test(op)) void this.#read();
      const { walk, here } = this.#now;
      if (here !== null && !GUIDES.includes(op)) this.#records({ screen: here.screen, act: op });
      if (walk !== null && stepOf(walk).rings.some((one) => isDoneBy(one, op, key)))
        this.#set({ walk: { ...walk, done: new Set([...walk.done, walk.at]) }, isAway: false });
    });
  }
  /** The panel is there for as long as one member is signed in, and what it knew ends with it. */
  panel(panel: ScreenDesk<Memory>): () => void {
    this.#panel = panel;
    // A page opened at once stands before the member already, and whoever signs in finds no walk of somebody else's.
    this.#set({ ...BLANK, here: this.#now.here });
    void this.#read();
    return () => {
      if (this.#panel !== panel) return;
      this.#panel = null;
      this.#now = { ...BLANK, here: this.#now.here };
    };
  }

  // ---- what a member may do ----

  get now(): Memory {
    return this.#now;
  }
  /** Every wizard that can be started by whoever is signed in, as they stand now. */
  #offered(): readonly Wizard[] {
    const me = this.#desk?.me() ?? null;
    return [...OWN, ...this.#now.team].filter((one) => one.begins !== null && offeredTo(me, one));
  }
  /** The wizard of an id that can be started, or `null`. */
  find(wizard: string): Wizard | null {
    return this.#offered().find((one) => one.wizard === wizard) ?? null;
  }
  /** Those that start at a screen. */
  // canon:p6cndm — Wherever wizards begin, a standard mark in a standard place: hover shows them and how often members finish them; a click starts or records one
  through(screen: string): readonly Wizard[] {
    return this.#offered().filter((one) => one.starts === screen);
  }
  /** Lists those that start at a screen, to start one of or record another from there. */
  offer(screen: string): void {
    this.#set({ offered: screen });
    this.#desk?.show(true);
    // A colleague may have put one in use, or retired one, since.
    void this.#read();
  }
  /** Closes that list; a walk or a recording that was under way stands behind it. */
  close(): void {
    this.#set({ offered: null });
    this.#hide();
  }
  /** Begins a recording: at a screen, or at the next that is opened, where none is given. One that is under way already
   *  is only shown, since beginning another would lose it. */
  record(screen: string | null, onto: Recording["onto"] = null): void {
    if (this.#now.recording === null) {
      this.#count += 1;
      const steps = screen === null ? [] : [{ screen, act: null, n: 0 }];
      this.#set({ recording: { n: this.#count, onto, steps } });
    }
    this.#set({ offered: null });
    this.#desk?.show(true);
  }
  /** Takes a step out of the recording. */
  takeOut(n: number): void {
    const { recording } = this.#now;
    if (recording !== null)
      this.#set({ recording: { ...recording, steps: recording.steps.filter((step) => step.n !== n) } });
  }
  /** Ends the recording: it was kept, or the member lets it go. */
  drop(): void {
    this.#set({ recording: null });
    this.#hide();
  }
  /** Opens the page of a script that was kept, at the version that was. */
  opens(script: string, version: number): void {
    this.#desk?.open("wizards", { subject: script, within: String(version) });
  }
  start(wizard: string): void {
    const found = this.find(wizard);
    if (found === null) return;
    const { here } = this.#now;
    const held = here === null ? NOTHING : holding(NOTHING, here.screen, here.about);
    this.#set({ offered: null, held });
    this.#arrive({ wizard: found, at: (found.begins ?? 1) - 1, done: new Set(), from: null });
    this.#desk?.show(true);
  }
  /** Goes to the step after, or the one before; what was done stays marked. */
  to(at: number): void {
    const { walk } = this.#now;
    if (walk?.wizard.steps[at] !== undefined) this.#arrive({ ...walk, at });
  }
  /** Goes through the wizard that the step names, to come back to the step. */
  // canon:2t76ny — A wizard step may start another wizard and return to the step it left
  trip(): void {
    const { walk } = this.#now;
    const found = walk === null ? null : this.tripOf(walk);
    if (found !== null) this.#arrive({ wizard: found, at: (found.begins ?? 1) - 1, done: new Set(), from: walk });
  }
  /** The wizard a step can take the member through: none that they are in already, since it would never come back. */
  tripOf(walk: Walk): Wizard | null {
    const { trip } = stepOf(walk);
    for (let one: Walk | null = walk; one !== null; one = one.from) if (one.wizard.wizard === trip) return null;
    return trip === null ? null : this.find(trip);
  }
  /** Ends the walk, or a side trip, which goes back to the step it was taken from; `finished`, that it was walked to its
   *  end, by which that step is done. Nothing is told to anybody. */
  leave(finished = false): void {
    const from = this.#now.walk?.from ?? null;
    if (from !== null) return this.#arrive(finished ? { ...from, done: new Set([...from.done, from.at]) } : from);
    this.#set({ walk: null, offered: null, held: NOTHING, isAway: false });
    this.#desk?.ring(null);
    this.#hide();
  }
  /** Opens the page of the step: where the member last had it, or on what they last had open of a kind that it takes. */
  go(): void {
    const { walk, held, here } = this.#now;
    if (walk === null || lacksOf(this.#now) !== null) return;
    const { screen } = stepOf(walk);
    if (here?.screen === screen) return this.#ring();
    const kind = NEEDS[screen]?.any.find((one) => held.kinds[one] !== undefined);
    const subject = kind === undefined ? null : (held.kinds[kind] ?? null);
    this.#desk?.open(screen, held.screens[screen] ?? { ...NOWHERE, subject });
  }
  /** Opens the page of the step on the one the member has chosen. */
  choose(subject: string): void {
    const { walk } = this.#now;
    if (walk !== null) this.#desk?.open(stepOf(walk).screen, { ...NOWHERE, subject });
  }
  /** Brings the member to the step's button, and says so where it isn't there. */
  // canon:00kyqw — The wizard's guide rings the real control, and a labeled draft has a dashed edge
  show(): void {
    const { walk } = this.#now;
    const rings = walk === null ? [] : stepOf(walk).rings;
    if (rings.length > 0) this.#set({ isAway: this.#desk?.ring(rings, true) === false });
  }

  // ---- its own ----

  /** Closes the dock where nothing is under way: what is recorded goes on in sight. */
  #hide(): void {
    if (this.#now.walk === null && this.#now.recording === null) this.#desk?.show(false);
  }
  /** Adds a step to the recording. An act takes the place of the page it is on, since a step is both; a page opened again,
   *  as on something else of its kind, is no step more. */
  #records({ screen, act }: RecordedStep): void {
    const { recording } = this.#now;
    if (recording === null) return;
    const last = recording.steps.at(-1);
    const isThere = last?.screen === screen;
    if (act === null && isThere) return;
    const before = isThere && last.act === null ? recording.steps.slice(0, -1) : recording.steps;
    const n = Math.max(-1, ...recording.steps.map((step) => step.n)) + 1;
    this.#set({ recording: { ...recording, steps: [...before, { screen, act, n }] } });
  }

  #set(some: Partial<Memory>): void {
    this.#now = { ...this.#now, ...some };
    this.#panel?.remember(this.#now);
  }
  #arrive(walk: Walk): void {
    this.#set({ walk, isAway: false });
    this.#desk?.ring(null);
    this.go();
  }
  /** Rings the step's button once, by itself, where the member is on its page and hasn't pressed it yet. */
  #ring(): void {
    const { walk, here } = this.#now;
    if (walk === null || this.tripOf(walk) !== null) return;
    const { screen, rings } = stepOf(walk);
    if (here?.screen === screen && rings.length > 0 && !walk.done.has(walk.at)) this.#desk?.ring(rings);
  }

  /** Reads the team's own wizards, and how often each of all was finished. What can't be read leaves what was known: the
   *  marks and the walks are there without either. */
  // canon:3n3ar6 — A wizard runs from a wizard script for every team, with no AI and no key
  async #read(): Promise<void> {
    const panel = this.#panel;
    if (panel === null) return;
    this.#reads += 1;
    const reads = this.#reads;
    // A later read knows better, whichever is answered first.
    const isOver = (): boolean => this.#panel !== panel || this.#reads !== reads;
    const own = OWN.map(({ wizard }) => wizard);
    const counts = await panel.ask(look(OPS.timesFinished, { wizards: own }));
    if (isOver()) return;
    if (counts.is === "read") {
      const times = new Map(this.#now.times);
      for (const [at, count] of counts.value.finished.entries())
        if (count !== null) times.set(own[at] as string, count);
      this.#set({ times });
    }
    const all: ScriptInUse[] = [];
    let after: string | null = null;
    do {
      const page: Reading<Answer<"scriptsInUse">> = await panel.ask(
        look(OPS.scriptsInUse, { screen: null, after, limit: PAGE }),
      );
      if (isOver() || page.is !== "read") return;
      all.push(...page.value.items);
      after = page.value.next;
    } while (after !== null);
    const times = new Map(this.#now.times);
    for (const { script, finished } of all) times.set(script, finished);
    this.#set({ times, team: all.map(({ script, body, tripsGone }) => ofTeam(script, body, tripsGone)) });
  }
}

/** The one there is. */
export const walker = new Walker();
