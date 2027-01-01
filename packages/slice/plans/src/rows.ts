// What is held of one plan, as it was written: no call's sight is applied here, and nothing of another package is asked.
// `PlanRows` reads each table once, when first asked, so one of them is a view of one moment: whoever waited, or wrote,
// takes a new one (`rowsOf`).
import type { PortionPath } from "@civicsmith/found-passages";
import { type Id, type Instant, type JsonValue, parseId } from "@civicsmith/kernel-grammar";
import type { RunId } from "@civicsmith/kernel-ops";
import { type Actor, type ExpungeGround, type Row, sql } from "@civicsmith/kernel-store";
import type { DraftMark, WorkProposalId } from "@civicsmith/kernel-work";
import type { ClockBasis } from "@civicsmith/slice-action-dates";
import type * as C from "../contract.ts";
import { PLAN_ID } from "./declare.ts";
import { type Did, orNothing, PLAN_MOVES, type PlanMove, type State } from "./state.ts";
import {
  ACT,
  CLOSING,
  DAY_READ,
  JUDGMENT,
  LAYOUT,
  MARK,
  MATTER,
  NOTE,
  OPTION,
  OPTION_VERSION,
  PLAN,
  PREPARATION,
  PROMISES_MET,
  SCENARIO,
  TAKEN,
  WORDS,
} from "./tables.ts";
import type { AboutHeld } from "./values.ts";

/** Where words stand: the act that wrote them, and which of its slots. It is what every table holds of a text. */
export type WordsAt = { readonly act: C.PlanActId; readonly slot: string };

/** Something a call must see to be given what turned on it. `findings` are all that a determination rests on, by its id:
 *  seen by a call from which nothing of it is withheld, as how well it is borne out is told to no other. `answers` are how
 *  the norm of a matter reads (`matterKey`), seen by a call from which nothing of that is withheld. A `cure` is what put a
 *  matter right, by its own id: where the call may not see it, nothing tells of what turned on it. An
 *  `escalation` is always named beside the matter whose breach it pursues; a `change` is one of an occurrence's state, by
 *  its duty, its key, the state and the instant that was derived as of. */
export type Named = {
  readonly kind:
    | "matter"
    | "question"
    | "determination"
    | "findings"
    | "answers"
    | "cure"
    | "reply"
    | "action"
    | "escalation"
    | "change"
    | "norm"
    | "entity"
    | "event"
    | "duty"
    | "document";
  readonly id: string;
};

/** What an act says beside words, by what it did. A thing it names is told only to a call that sees it. */
export type Said = {
  opened: { readonly title: WordsAt };
  title: { readonly title: WordsAt };
  matter_added: { readonly about: AboutHeld };
  matter_determined: { readonly was: AboutHeld; readonly is: AboutHeld };
  matter_suspected: { readonly was: AboutHeld; readonly is: AboutHeld };
  matter_removed: Record<string, never>;
  infraction: { readonly infraction: boolean };
  wants: { readonly wants: WordsAt | null };
  /** `null` where the rhythm was taken off. */
  rhythm: { readonly rhythm: { readonly rule: string; readonly from: string } | null };
  paused: { readonly lookAgain: string | null };
  resumed: Record<string, never>;
  option_written: { readonly version: number };
  option_adopted: { readonly version: number };
  option_decided: { readonly as: C.Disposition };
  option_started: { readonly option: string };
  scenario_laid_out: { readonly version: number };
  scenario_aside: Record<string, never>;
  scenario_restored: Record<string, never>;
  checkpoint_judged: { readonly phase: string; readonly met: boolean };
  preparation: { readonly item: string; readonly stands: C.Preparation["stands"] };
  taken_up: { readonly thing: string };
  marked: { readonly reply: string; readonly marks: C.PlanMark["marks"]; readonly which: string };
  reviewed: Record<string, never>;
  closed: Record<string, never>;
  /** Whose words went, on which ground, and what the litigation hold's check answered of the plan. */
  expunged: {
    readonly act: string;
    readonly ground: ExpungeGround;
    readonly hold: "in_place" | "unknown" | null;
  };
  commented: Record<string, never>;
  reported: Record<string, never>;
};

/** An act as it is held. `n` is its place in the order written; `wrote`, by slot, the mark of the draft each text began
 *  as. */
export type ActHeld<D extends Did = Did> = {
  [K in D]: {
    readonly act: C.PlanActId;
    readonly n: number;
    readonly plan: C.PlanId;
    readonly did: K;
    readonly on: string | null;
    readonly said: Said[K];
    readonly wrote: Readonly<Record<string, DraftMark | null>>;
    readonly why: WordsAt | null;
    readonly by: Actor | null;
    readonly at: Instant;
  };
}[D];

/** A matter as it is held. `was` is the question it was suspected by, once a determination took its place. */
export type MatterHeld = {
  readonly matter: C.MatterId;
  readonly plan: C.PlanId;
  readonly about: AboutHeld;
  readonly was: string | null;
  readonly infraction: boolean;
  readonly wants: WordsAt | null;
  readonly arose: string | null;
  readonly act: C.PlanActId;
  readonly takenOff: C.PlanActId | null;
};

/** What an option states, held: its texts by where they stand, and everything else as its judges answered it. */
export type StatesHeld = {
  readonly summary: WordsAt;
  readonly detail: WordsAt | null;
  readonly category: C.OptionCategory;
  readonly serves: readonly string[];
  readonly to: ToHeld | null;
  readonly dates: readonly DateHeld[];
  readonly tier: C.OptionShown["tier"];
  readonly lobbies: { readonly restores: string } | null;
  readonly takesUp: C.StandingOffer["offer"] | null;
};
/** `AddresseeAsked` of `slice/action`, with each text by where it stands. */
export type ToHeld =
  | { readonly is: "office"; readonly office: string }
  | { readonly is: "press"; readonly role: WordsAt; readonly outlet: string; readonly name: WordsAt | null }
  | { readonly is: "organization" | "civic_team"; readonly role: WordsAt; readonly of: string }
  | { readonly is: "audience"; readonly described: WordsAt }
  | { readonly is: "undetermined"; readonly why: WordsAt };
/** A date an option hangs on. The words inside a dependency's basis stand by themselves (`why`), and `basis` holds none
 *  in their place. `dayMissing`: the passage its basis cites was found not to give its day, as that was
 *  written or, in an option's latest version, at a round since (`DAY_READ`). `stated`: the act that gave its basis, where
 *  one gave it once the date was there. */
export type DateHeld = {
  readonly date: string;
  readonly says: WordsAt;
  readonly basis: ClockBasis;
  readonly why: WordsAt | null;
  readonly dayMissing?: true;
  readonly stated?: C.PlanActId;
};
/** Where an option came from. Of a proposal, its text stands in the slot `proposed` of the act that adopted it. One adopted
 *  before `at` and `left` were kept has neither: it was proposed by when it was adopted, and nothing in it counts as left
 *  as it was. */
export type OriginHeld =
  | { readonly from: "member" }
  | {
      readonly from: "proposal";
      readonly proposal: WorkProposalId;
      readonly machine: boolean;
      readonly run: RunId | null;
      readonly instructions: readonly string[] | null;
      readonly uptake: C.OptionUptake;
      readonly at?: Instant;
      readonly left?: readonly string[];
    };
export type OptionHeld = {
  readonly option: C.OptionId;
  readonly plan: C.PlanId;
  readonly version: number;
  /** The act that wrote the latest version, and the one that wrote the first. */
  readonly written: C.PlanActId;
  readonly act: C.PlanActId;
  readonly states: StatesHeld;
  readonly decided: C.PlanActId | null;
  readonly started: C.PlanActId | null;
  readonly origin: OriginHeld;
};

/** A phase as it is laid out. Since when it has its start is told by the layouts themselves (`laidOf` of `phases.ts`). */
export type PhaseHeld = {
  readonly key: string;
  readonly name: WordsAt;
  readonly options: readonly string[];
  readonly starts: C.PhaseStart;
  readonly checkpoint: { readonly afterDays: number; readonly condition: WordsAt } | null;
  readonly answersHostile: boolean;
};
export type ScenarioHeld = {
  readonly scenario: C.ScenarioId;
  readonly plan: C.PlanId;
  readonly version: number;
  readonly written: C.PlanActId;
  readonly act: C.PlanActId;
  readonly name: WordsAt;
  readonly phases: readonly PhaseHeld[];
  readonly aside: C.PlanActId | null;
};
/** One layout of a scenario, by the act that made it. */
export type LayoutHeld = {
  readonly act: C.PlanActId;
  readonly name: WordsAt;
  readonly phases: readonly PhaseHeld[];
};
export type JudgmentHeld = {
  readonly act: C.PlanActId;
  readonly scenario: string;
  readonly phase: string;
  readonly met: boolean;
  readonly condition: WordsAt;
  /** What the phase had started by, to whoever judged it, as it was judged. */
  readonly turnedOn: readonly Named[];
};
export type PreparationHeld = {
  readonly item: C.PlanActId;
  readonly option: string;
  readonly stands: C.Preparation["stands"];
};
export type TakenHeld = { readonly act: C.PlanActId; readonly thing: string; readonly by: string | null };
export type NoteHeld = {
  readonly act: C.PlanActId;
  readonly n: number;
  readonly is: C.PlanNote["is"];
  readonly on: string | null;
  readonly historyAt: number | null;
};
export type MarkHeld = {
  readonly reply: string;
  readonly marks: C.PlanMark["marks"];
  readonly which: string;
  readonly act: C.PlanActId;
  readonly turnedOn: readonly Named[];
  readonly routes: readonly string[] | null;
  readonly settled: C.PlanActId | null;
};

/** The one name of a thing of the plan's that a member takes up. */
export const thingTaken = (
  item:
    | { readonly preparation: string }
    | { readonly scenario: string; readonly phase: string }
    | { readonly reviews: true }
    | { readonly lookAgain: true },
): string => {
  if ("preparation" in item) return JSON.stringify(["preparation", item.preparation]);
  if ("scenario" in item) return JSON.stringify(["checkpoint", item.scenario, item.phase]);
  return JSON.stringify(["reviews" in item ? "reviews" : "look_again"]);
};
/** The one name of a phase, by which marks and what is compared name it. */
export const phaseNamed = (scenario: string, phase: string): string => JSON.stringify([scenario, phase]);

const parsed = <T>(value: unknown): T => JSON.parse(String(value)) as T;
const actHeld = (row: Row): ActHeld =>
  ({
    act: String(row.act),
    n: Number(row.write_order),
    plan: String(row.plan),
    did: String(row.did),
    on: orNothing(row.on_id),
    said: parsed(row.detail),
    wrote: parsed(row.wrote),
    why: row.why === null ? null : parsed(row.why),
    by: orNothing(row.by_actor),
    at: String(row.at),
  }) as unknown as ActHeld;
const matterHeld = (row: Row): MatterHeld => {
  const question = orNothing(row.question);
  const determination = orNothing(row.determination);
  return {
    matter: String(row.matter) as C.MatterId,
    plan: String(row.plan) as C.PlanId,
    about:
      determination === null
        ? { question: String(question) }
        : { determination, norm: String(row.norm), portion: orNothing(row.portion) as PortionPath | null },
    was: determination === null ? null : question,
    infraction: Number(row.infraction) === 1,
    wants: row.wants === null ? null : { act: String(row.wants) as C.PlanActId, slot: "wants" },
    arose: orNothing(row.arose),
    act: String(row.act) as C.PlanActId,
    takenOff: orNothing(row.taken_off) as C.PlanActId | null,
  };
};

/** One plan as it is held at the moment each part is first asked. */
export class PlanRows {
  readonly state: State;
  readonly plan: C.PlanId;
  readonly project: Id<string> | null;
  /** The plan's place in the lists. */
  readonly n: number;
  readonly title: WordsAt;
  readonly moved: C.PlanActId;
  readonly rhythm: C.PlanActId | null;
  readonly #read = new Map<string, unknown>();
  readonly #acts = new Map<string, ActHeld>();

  constructor(state: State, row: Row) {
    this.state = state;
    this.plan = String(row.plan) as C.PlanId;
    this.project = orNothing(row.project) as Id<string> | null;
    this.n = Number(row.n);
    this.title = { act: String(row.title) as C.PlanActId, slot: "title" };
    this.moved = String(row.moved) as C.PlanActId;
    this.rhythm = orNothing(row.rhythm) as C.PlanActId | null;
  }
  #once<T>(what: string, read: () => T): T {
    if (!this.#read.has(what)) this.#read.set(what, read());
    return this.#read.get(what) as T;
  }

  /** Whether the plan is open, paused or closed. */
  // canon:wv4anf — An action plan's states
  get is(): C.PlanState {
    return PLAN_MOVES[this.act(this.moved).did as PlanMove].to;
  }
  /** One act of the plan, by an id a row of it holds. */
  act(id: string): ActHeld {
    const act = this.actHeld(id);
    if (act === null) throw new TypeError(`plans: a row names an act that is not held (${id})`);
    return act;
  }
  /** The same for an id from anywhere: `null` for one that is no act of this plan. */
  actHeld(id: string): ActHeld | null {
    const known = this.#acts.get(id);
    if (known !== undefined) return known;
    const [row] = this.state.rows(sql`SELECT *, write_order FROM ${ACT} WHERE act = ${id} AND plan = ${this.plan}`);
    if (row === undefined) return null;
    const act = actHeld(row);
    this.#acts.set(id, act);
    return act;
  }
  /** The act that opened the plan. */
  get opening(): ActHeld {
    const [first] = this.actsAfter(0, 1);
    if (first === undefined) throw new TypeError("plans: a plan that no act opened");
    return first;
  }
  /** An act of a kind the caller knows it to be. */
  actThat<D extends Did>(id: string, did: D): ActHeld<D> {
    const act = this.act(id);
    if (act.did !== did) throw new TypeError(`plans: ${id} is no act that ${did} but one that ${act.did}`);
    return act as ActHeld<D>;
  }
  /** The plan's acts in the order written, after a place and at most so many. */
  actsAfter(n: number, most: number): readonly ActHeld[] {
    return this.state
      .rows(
        sql`SELECT *, write_order FROM ${ACT} WHERE plan = ${this.plan} AND write_order > ${n} ORDER BY write_order LIMIT ${most}`,
      )
      .map(actHeld);
  }
  /** All of them. */
  get everyAct(): readonly ActHeld[] {
    return this.#once("acts", () => this.actsAfter(0, Number.MAX_SAFE_INTEGER));
  }
  /** The place of the last act written. */
  get lastAct(): number {
    const [row] = this.state.rows(sql`SELECT max(write_order) AS n FROM ${ACT} WHERE plan = ${this.plan}`);
    return Number(row?.n ?? 0);
  }
  /** When the plan was last looked over, `null` where it never was. */
  get lastReview(): Instant | null {
    const [row] = this.state.rows(
      sql`SELECT at FROM ${ACT} WHERE plan = ${this.plan} AND did = 'reviewed' ORDER BY write_order DESC LIMIT 1`,
    );
    return row === undefined ? null : (String(row.at) as Instant);
  }
  get expungings(): readonly ActHeld<"expunged">[] {
    return this.#once("expungings", () =>
      this.state
        .rows(
          sql`SELECT *, write_order FROM ${ACT} WHERE plan = ${this.plan} AND did = 'expunged' ORDER BY write_order`,
        )
        .map((row) => actHeld(row) as ActHeld<"expunged">),
    );
  }

  /** Every text of the plan that is held, by `act` and then by slot. */
  get texts(): ReadonlyMap<string, ReadonlyMap<string, string>> {
    return this.#once("texts", () => {
      const held = new Map<string, Map<string, string>>();
      for (const row of this.state.rows(sql`SELECT act, slot, words FROM ${WORDS} WHERE plan = ${this.plan}`)) {
        const of = held.get(String(row.act)) ?? new Map<string, string>();
        held.set(String(row.act), of.set(String(row.slot), String(row.words)));
      }
      return held;
    });
  }

  /** Every matter the plan ever had, in the order added; `matters` those not taken off. */
  get everyMatter(): readonly MatterHeld[] {
    return this.#once("matters", () =>
      this.state.rows(sql`SELECT * FROM ${MATTER} WHERE plan = ${this.plan} ORDER BY n`).map(matterHeld),
    );
  }
  get matters(): readonly MatterHeld[] {
    return this.everyMatter.filter(({ takenOff }) => takenOff === null);
  }
  matter(id: string): MatterHeld | null {
    return this.everyMatter.find(({ matter }) => matter === id) ?? null;
  }

  get options(): readonly OptionHeld[] {
    return this.#once("options", () =>
      this.state
        .rows(
          sql`SELECT o.*, v.act AS written, v.states FROM ${OPTION} o JOIN ${OPTION_VERSION} v ON v.option = o.option AND v.version = o.version WHERE o.plan = ${this.plan} ORDER BY o.n`,
        )
        .map(
          (row) =>
            ({
              option: String(row.option),
              plan: this.plan,
              version: Number(row.version),
              written: String(row.written),
              act: String(row.act),
              states: this.#statesNow(row),
              decided: orNothing(row.decided),
              started: orNothing(row.started),
              origin: parsed(row.origin),
            }) as unknown as OptionHeld,
        ),
    );
  }
  /** What an option's latest version states, each date with what was last found of its day. */
  #statesNow({ option, version, states }: Row): StatesHeld {
    const held = parsed<StatesHeld>(states);
    const since = new Map(
      this.state
        .rows(
          sql`SELECT date, missing FROM ${DAY_READ} WHERE option = ${String(option)} AND version = ${Number(version)}`,
        )
        .map(({ date, missing }) => [String(date), Number(missing) === 1]),
    );
    const dates = held.dates.map(({ dayMissing, ...date }) =>
      (since.get(date.date) ?? dayMissing === true) ? { ...date, dayMissing: true as const } : date,
    );
    return { ...held, dates };
  }
  option(id: string): OptionHeld | null {
    return this.options.find(({ option }) => option === id) ?? null;
  }
  /** What each act that wrote an option stated, the earlier versions too, those of one in the order written. */
  get stated(): ReadonlyMap<string, StatesHeld> {
    return this.#once(
      "stated",
      () =>
        new Map(
          this.state
            .rows(sql`SELECT act, states FROM ${OPTION_VERSION} WHERE plan = ${this.plan} ORDER BY option, version`)
            .map((row) => [String(row.act), parsed<StatesHeld>(row.states)]),
        ),
    );
  }
  /** What the team does with an option, by the last act that decided it. */
  // canon:wksh9p — An option left unticked is undecided, and declining one is an act with a reason
  dispositionOf({ decided }: OptionHeld): C.Disposition {
    return decided === null ? "open" : this.actThat(decided, "option_decided").said.as;
  }
  /** The action an option started, or `null`. */
  actionOf({ started }: OptionHeld): string | null {
    return started === null ? null : this.act(started).on;
  }

  get scenarios(): readonly ScenarioHeld[] {
    return this.#once("scenarios", () =>
      this.state
        .rows(
          sql`SELECT s.*, l.act AS written, l.name, l.phases FROM ${SCENARIO} s JOIN ${LAYOUT} l ON l.scenario = s.scenario AND l.version = s.version WHERE s.plan = ${this.plan} ORDER BY s.n`,
        )
        .map(
          (row) =>
            ({
              scenario: String(row.scenario),
              plan: this.plan,
              version: Number(row.version),
              written: String(row.written),
              act: String(row.act),
              name: parsed(row.name),
              phases: parsed(row.phases),
              aside: orNothing(row.aside),
            }) as unknown as ScenarioHeld,
        ),
    );
  }
  scenario(id: string): ScenarioHeld | null {
    return this.scenarios.find(({ scenario }) => scenario === id) ?? null;
  }
  /** Every layout a scenario had, in order. */
  layoutsOf(scenario: string): readonly LayoutHeld[] {
    return this.#once(`layouts ${scenario}`, () =>
      this.state
        .rows(sql`SELECT act, name, phases FROM ${LAYOUT} WHERE scenario = ${scenario} ORDER BY version`)
        .map((row) => ({ act: String(row.act) as C.PlanActId, name: parsed(row.name), phases: parsed(row.phases) })),
    );
  }
  /** Every decision on an option, in the order made. */
  get decisions(): readonly ActHeld<"option_decided">[] {
    return this.#once("decisions", () =>
      this.state
        .rows(
          sql`SELECT *, write_order FROM ${ACT} WHERE plan = ${this.plan} AND did = 'option_decided' ORDER BY write_order`,
        )
        .map((row) => actHeld(row) as ActHeld<"option_decided">),
    );
  }
  /** Every judgment, in the order made; whether one counts is `phasesOf`'s to say (`phases.ts`). */
  get judgments(): readonly JudgmentHeld[] {
    return this.#once("judgments", () =>
      this.state.rows(sql`SELECT * FROM ${JUDGMENT} WHERE plan = ${this.plan} ORDER BY write_order`).map(
        (row) =>
          ({
            act: String(row.act),
            scenario: String(row.scenario),
            phase: String(row.phase),
            met: Number(row.met) === 1,
            condition: parsed(row.condition),
            turnedOn: parsed(row.turned_on),
          }) as unknown as JudgmentHeld,
      ),
    );
  }

  get preparation(): readonly PreparationHeld[] {
    return this.#once("preparation", () =>
      this.state.rows(sql`SELECT * FROM ${PREPARATION} WHERE plan = ${this.plan} ORDER BY n`).map((row) => {
        const stands = orNothing(row.stands);
        return {
          item: String(row.item) as C.PlanActId,
          option: String(row.option),
          stands: stands === null ? "wanted" : this.actThat(stands, "preparation").said.stands,
        };
      }),
    );
  }
  /** Who took a thing up last, with the day they set. */
  takenLast(thing: string): TakenHeld | null {
    const last = this.#once("taken", () => {
      const held = new Map<string, TakenHeld>();
      for (const row of this.state.rows(sql`SELECT * FROM ${TAKEN} WHERE plan = ${this.plan} ORDER BY write_order`))
        held.set(String(row.thing), {
          act: String(row.act) as C.PlanActId,
          thing: String(row.thing),
          by: orNothing(row.by_day),
        });
      return held;
    });
    return last.get(thing) ?? null;
  }
  /** Reviews, comments and reports before a place, newest first. */
  notesBefore(n: number): readonly NoteHeld[] {
    return this.state
      .rows(
        sql`SELECT *, write_order FROM ${NOTE} WHERE plan = ${this.plan} AND write_order < ${n} ORDER BY write_order DESC`,
      )
      .map((row) => ({
        act: String(row.act) as C.PlanActId,
        n: Number(row.write_order),
        is: String(row.kind) as C.PlanNote["is"],
        on: orNothing(row.on_id),
        historyAt: row.history_at === null ? null : Number(row.history_at),
      }));
  }

  /** Since when the promises each matter rests on have been met, as last noted (`PROMISES_MET`). */
  get promisesMet(): ReadonlyMap<string, { readonly adopted: boolean; readonly since: Instant | null }> {
    return this.#once(
      "promises met",
      () =>
        new Map(
          this.state
            .rows(sql`SELECT * FROM ${PROMISES_MET} WHERE plan = ${this.plan}`)
            .map((row) => [
              String(row.matter),
              { adopted: Number(row.adopted) === 1, since: orNothing(row.since) as Instant | null },
            ]),
        ),
    );
  }
  /** Every mark, settled ones too. Which stand for a call is `marksStanding`'s to say. */
  get marks(): readonly MarkHeld[] {
    return this.#once("marks", () =>
      this.state
        .rows(
          sql`SELECT m.* FROM ${MARK} m JOIN ${ACT} a ON a.act = m.act WHERE m.plan = ${this.plan} ORDER BY a.write_order`,
        )
        .map(
          (row) =>
            ({
              reply: String(row.reply),
              marks: String(row.marks),
              which: String(row.which),
              act: String(row.act),
              turnedOn: parsed(row.turned_on),
              routes: row.routes === null ? null : parsed(row.routes),
              settled: orNothing(row.settled),
            }) as unknown as MarkHeld,
        ),
    );
  }
  /** The act that closed the plan, and where it stood then, as its part wrote it; `null` while it isn't closed. */
  get closing(): { readonly act: C.PlanActId; readonly stood: JsonValue } | null {
    const [row] = this.state.rows(sql`SELECT * FROM ${CLOSING} WHERE plan = ${this.plan}`);
    return row === undefined ? null : { act: String(row.act) as C.PlanActId, stood: parsed(row.stood) };
  }
}

/** A plan as it is held now, by an id from anywhere, or `null`. It applies no sight: a call comes in by `doorOf`. */
export function rowsOf(state: State, id: unknown): PlanRows | null {
  const plan = parseId(PLAN_ID, id);
  if (!plan.ok) return null;
  const [row] = state.rows(sql`SELECT * FROM ${PLAN} WHERE plan = ${plan.value}`);
  return row === undefined ? null : new PlanRows(state, row);
}
/** The plan a matter is of, taken off since or not. */
export function rowsOfMatter(state: State, id: string): PlanRows | null {
  const [row] = state.rows(sql`SELECT plan FROM ${MATTER} WHERE matter = ${id}`);
  return row === undefined ? null : rowsOf(state, row.plan);
}
/** The plan an act is on. */
export function rowsOfAct(state: State, id: string): PlanRows | null {
  const [row] = state.rows(sql`SELECT plan FROM ${ACT} WHERE act = ${id}`);
  return row === undefined ? null : rowsOf(state, row.plan);
}
