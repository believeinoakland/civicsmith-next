// One reading of a project: whose eyes read it, and what was read of it already, for as long as one call lasts.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { Bar, LegTarget } from "@civicsmith/slice-basis";
import { type Question, questionOf } from "@civicsmith/slice-inquiry";
import { type Chain, type ChainTold, chainTold } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { barActs } from "./bar.ts";
import { type ActKept, barKept, stanceRead, stancesHeld } from "./documents.ts";
import type { Eyes } from "./gate.ts";
import { openToAll, questionSeen, thingsSeen } from "./seen.ts";
import { type Stance, versionTold } from "./stance-table.ts";
import type { State } from "./state.ts";
import { accept } from "./values.ts";

/** The version a project stands on, by the question, for every one where it stands on one. A name expunged here is told
 *  as its digest, which names no version, so that a reading over it can't be made and says so. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export const versionsTaken = (stances: readonly Stance[]): ReadonlyMap<Id<string>, string> =>
  new Map(
    stances.flatMap(({ question, stands }) => (stands === null ? [] : [[question, versionTold(stands).version]])),
  );

/** The things that a leg's target names, by which a published case may withhold a source. */
export function thingsNamed(target: LegTarget): readonly Id<string>[] {
  switch (target.kind) {
    case "content":
      return [target.document];
    case "inquiry":
      return [target.inquiry];
    case "published_case":
      return [target.case];
    case "imported_finding":
      return [target.imported];
    case "standard":
      return [target.norm];
    case "calculation":
      return [target.calculation];
    case "occurrence":
      return [target.obligation];
    case "derived_connection":
      return [target.from, target.to];
  }
}

export class Reader {
  readonly state: State;
  readonly eyes: Eyes;
  #stances: readonly Stance[] | null = null;
  #bar: { readonly bar: Bar | null } | null = null;
  readonly #chains = new Map<string, Promise<Outcome<ChainTold, string>>>();
  constructor(state: State, eyes: Eyes) {
    this.state = state;
    this.eyes = eyes;
  }

  /** Every stance the project ever had, in the order drawn. */
  stances(): readonly Stance[] {
    this.#stances ??= stancesHeld(this.state, this.eyes.project).map((held) =>
      stanceRead(this.state, this.eyes.project, held),
    );
    return this.#stances;
  }
  /** The project's bar as declared, never the team's default. */
  bar(): Bar | null {
    this.#bar ??= { bar: barActs(barKept(this.state, this.eyes.project)).at(-1)?.bar ?? null };
    return this.#bar.bar;
  }
  /** A question that the reader may be told of, or by what it is kept from them. One that is gone has no words left to
   *  list it by, so it is left out too. */
  question(named: unknown): { readonly told: Question } | { readonly told: null; readonly by: "withheld" | "source" } {
    const id = (typeof named === "string" ? named : "") as Id<string>;
    const seenAs = questionSeen(this.state, this.eyes, id);
    if (seenAs === "source") return { told: null, by: "source" };
    const read = seenAs === "seen" ? questionOf(this.state.given.inquiries, this.eyes.ctx, id) : null;
    return read?.ok === true ? { told: read.value } : { told: null, by: "withheld" };
  }
  /** Whether what a leg names is kept from this reader because it would tell of a source. */
  tellsOf(target: LegTarget): boolean {
    return thingsNamed(target).some((thing) => this.eyes.tells(thing));
  }
  /** Of what this reader's call is told went, all but what is told of a document kept from them for a source's sake. */
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  notesTold(notes: readonly RemovedNote[]): readonly RemovedNote[] {
    return notes.filter(({ document }) => !this.eyes.tells(document));
  }
  /** By what an act on a stance is kept from this reader, `null` where it isn't: its own words, or what the leg names that a
   *  statement was applied to. What the leg names is asked of `thingsSeen`, whatever version has the leg now. */
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  keeps(act: ActKept): "withheld" | "source" | null {
    return this.keepsNames(act.did === "applied" ? act.names : [], act.act);
  }
  /** By what any of these things is kept from this reader, `null` where none is, nor the words of the act given. */
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  keepsNames(names: readonly Id<string>[], act: C.ActId | null = null): "withheld" | "source" | null {
    const handle = this.state as unknown as C.ProjectStances;
    const seen = thingsSeen(handle, this.eyes.ctx, names);
    if (seen.some((one) => one === "withheld" || one === "untold")) return "withheld";
    if ((act !== null && this.eyes.tells(act)) || names.some((one) => this.eyes.tells(one))) return "source";
    return this.eyes.everybodys && !names.every((one) => openToAll(handle, one)) ? "withheld" : null;
  }
  /** What a question rests on at a version of it, or on its live basis, with the project's own stance taken on each
   *  question beneath. */
  async chain(question: Id<string>, version: string | null): Promise<Outcome<Chain, string>> {
    const read = await this.#read(question, version);
    return read.ok ? accept(read.value.chain) : read;
  }
  /** What this reader is told went of all that such a reading is made through; nothing where it can't be read. */
  // canon:tnxf4b — The removal of cited material is never silent
  async removed(question: Id<string>, version: string | null): Promise<readonly RemovedNote[]> {
    // The scheduler's own reading is kept, and a note is told to one call alone.
    if (this.eyes.ctx.class === "scheduler") return [];
    const read = await this.#read(question, version);
    return read.ok ? this.notesTold(await read.value.removed((target) => this.tellsOf(target))) : [];
  }
  #read(question: Id<string>, version: string | null): Promise<Outcome<ChainTold, string>> {
    const key = JSON.stringify([question, version]);
    const known = this.#chains.get(key);
    if (known !== undefined) return known;
    const read = chainTold(this.state.given.reading, this.eyes.ctx, {
      question,
      version,
      stands: versionsTaken(this.stances()),
      audience: "team",
      credits: [],
    });
    this.#chains.set(key, read);
    return read;
  }
}
