// What one call sees of what dates name: the actions, their entries, and the things a basis cites. Each is asked once
// for a call, so one is made for each call, and another within a transaction, which sees what that has written.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import { type ActionHeld, actionOf, type EntryShown, entriesOf, placeOf, sightOf } from "@civicsmith/slice-action";
import { tellsOfSource, thingsSeen } from "@civicsmith/slice-project-stances";
import type { NormId } from "@civicsmith/substrate-norms";
import { dutiesEnded, normEnded } from "@civicsmith/substrate-obligations";
import { knownBy } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { SENT } from "./ended.ts";
import { type HeldClock, type Slot, wordsIn } from "./held.ts";
import { isUnfound } from "./stands.ts";
import type { State } from "./state.ts";

/** The action that something is of, and that one's project. */
type On = Pick<HeldClock, "action" | "project">;
type Written = C.ClockShown["says"];

/** Whether the call may be told of a proposal, or that one was removed, by the project in whose run the assistant made
 *  it: its words may tell of that project. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const isToldOf = ({ sight }: CallContext, { project }: Row): boolean =>
  project === null || sight.projects === "all" || (sight.projects as readonly string[]).includes(String(project));

export class Eyes {
  readonly state: State;
  readonly ctx: CallContext;
  readonly #known = new Map<string, unknown>();
  constructor(state: State, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }
  #once<T>(key: string, ask: () => T): T {
    if (!this.#known.has(key)) this.#known.set(key, ask());
    return this.#known.get(key) as T;
  }

  /** An action as the call sees it, or `null` where it may not. */
  action(id: string): ActionHeld | null {
    return this.#once(`action ${id}`, () => {
      const one = actionOf(this.state.given.actions, this.ctx, id);
      return one.ok ? one.value : null;
    });
  }
  sight(action: string): "sees" | "opened" | null {
    return this.#once(`sight ${action}`, () => sightOf(this.state.given.actions, this.ctx, action));
  }
  /** An entry, one taken back too, or `null` where the call may not see its action. */
  entry(id: string): EntryShown | null {
    const place = placeOf(this.state.given.actions, id as Id<string>);
    return place === null || place.action === (id as string)
      ? null
      : (this.entries(place.action).find((one) => one.entry === id) ?? null);
  }
  entries(action: string): readonly EntryShown[] {
    return this.#once(`entries ${action}`, () => {
      const all = entriesOf(this.state.given.actions, this.ctx, action);
      return all.ok ? all.value : [];
    });
  }

  /** That a norm had ended before a day, and has by today, as the call sees the norm; `null` where it hadn't, or that can't
   *  be told. One that hasn't ended by today is asked once, for whatever day. */
  ended(norm: NormId, due: string): C.DateSourceEnded | null {
    const today = this.state.today();
    if (due !== today && this.ended(norm, today) === null) return null;
    return this.#once(`ended ${norm} ${due}`, () => {
      const { given } = this.state;
      const ended = normEnded(given.obligations, this.ctx, norm, due, today);
      return ended === null ? null : { norm, ...ended };
    });
  }
  /** The adopted duties set running by what the team sent of which the source has ended. */
  dutiesEnded(): readonly Id<string>[] {
    const { state, ctx } = this;
    return this.#once("duties ended", () => dutiesEnded(state.given.obligations, ctx, SENT, state.today()));
  }

  /** Whether the call may see a thing the record holds. */
  sees(id: Id<string>): boolean {
    return this.#once(`thing ${id}`, () => {
      const [stands] = thingsSeen(this.state.given.stances, this.ctx, [id]);
      return stands === "seen" || stands === "gone";
    });
  }
  /** Whether a call that a published case let in would be told of a source by this, an act's words or a thing. */
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  #tells(at: On, what: string): boolean {
    const { project } = at;
    if (project === null || this.sight(at.action) !== "opened") return false;
    return this.#once(`tells ${what}`, () => tellsOfSource(this.state.given.stances, project, what, []));
  }
  /** Whether a thing that a date names is kept from the call. */
  hides(at: On, id: Id<string> | null): boolean {
    return id !== null && (!this.sees(id) || this.#tells(at, id));
  }
  /** Whether the event by which a date is counted is kept from the call: it doesn't see it, or didn't know it by the id that
   *  the date names it by when that was stated, before another was joined to it or by then. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  hidesEvent(date: HeldClock): boolean {
    const { event, at } = date;
    if (event === null || this.hides(date, event)) return event !== null;
    return !this.#once(`knew ${event} ${at}`, () => knownBy(this.state.given.time, this.ctx, event, at).length > 0);
  }
  /** Whether the day of a date was found missing from the words cited for it (`isUnfound`). */
  unfound({ clock, basis, dayMissing }: HeldClock): boolean {
    return this.#once(`unfound ${clock}`, () => isUnfound(this.state, this.ctx, basis, dayMissing));
  }
  /** What a member wrote of a date, `null` once it is expunged or where the call may not read it. */
  written(at: On, slot: Slot): { readonly written: Written; readonly hidden: boolean } {
    const hidden = this.#tells(at, slot.act);
    const held = hidden ? null : wordsIn(this.state, slot);
    const act = slot.act as Written["act"];
    return { written: { act, words: held?.words ?? null, drafted: held?.drafted ?? null }, hidden };
  }
}
