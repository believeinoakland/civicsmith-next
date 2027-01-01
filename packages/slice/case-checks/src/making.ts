// One case being composed: what every part of it goes by, and what it gathers. A part states what it can, wants what
// it can't yet say, and names itself unread where something of it could not be read; it never fills a gap by a guess.

import type { ContentAddress, Extent } from "@civicsmith/found-passages";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { Actor } from "@civicsmith/kernel-store";
import type { CaseWant, RestsOnLeft, Wanted } from "@civicsmith/slice-case-check-forms";
import type { Cite, MachineDraft } from "@civicsmith/slice-case-document";
import type { DraftCite, Unseen } from "@civicsmith/slice-case-drafts";
import {
  type CaseReach,
  type ContributionIn,
  type CreditHeld,
  creditOf,
  type FileBehind,
  type MaterialHere,
  type materialOf,
  momentOf,
} from "@civicsmith/slice-case-evidence";
import type { AcceptedWork, CaseMoment, Credit, TimelineItem, Travels } from "@civicsmith/slice-case-facts";
import type { SideShown } from "@civicsmith/slice-contradiction";
import { eventLost } from "@civicsmith/slice-norm-answers";
import type { EvidencePart, MissingToldTo } from "@civicsmith/slice-review-copies";
import type { EntityId } from "@civicsmith/substrate-entities";
import { officeReadAs } from "@civicsmith/substrate-organisations";
import { eventListed } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { EndApart, EndedDuty, LawApart } from "./ended.ts";
import type { MaterialPin, Pins } from "./pins.ts";
import { readsAs } from "./quoted.ts";
import type { MeasuredLeg } from "./rule-apart.ts";
import { opensOf, ownSightOfRules } from "./seen.ts";
import type { Judgement } from "./settling.ts";
import type { Thing } from "./standing.ts";
import type { How, State } from "./state.ts";
import { Telling } from "./told-as.ts";

/** A document the case can state: one read, that the call may see. */
export type Stated = Exclude<MaterialHere, { readonly is: "unseen" | "gone" | "unread" }>;
/** Who may be told that each thing is wanted. */
// canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
export const TOLD_WANT: Readonly<Record<Wanted["want"], MissingToldTo>> = {
  credit: "members",
  credit_asked: "members",
  photo_check: "readers",
  home_details_check: "readers",
  sold_text_check: "members",
  cover: "readers",
  copy: "readers",
  other_material: "readers",
  conflict_acknowledged: "owners",
  self_attested_acknowledged: "owners",
  how_they_know: "owners",
  knows_source: "owners",
  genuine_stated: "owners",
  own_matter_stated: "owners",
  person_facts_said: "owners",
  marking_confirmed: "owners",
  act_told_apart: "owners",
  acceptance_words: "readers",
  in_your_sight: "owners",
  readable: "readers",
  falsifier_stated: "readers",
  cited_again: "readers",
  calculation_stated: "readers",
  factual_only: "readers",
  team_address: "readers",
};
const keyOf = (of: ContributionIn): string => JSON.stringify(of);

/** Where words that a case quotes stand: a piece of content, or a place that nobody cited. */
export type Quoted = { readonly document: Id<string> } & (
  | { readonly address: ContentAddress }
  | { readonly extent: Extent }
);

/** The same with the mark of how the words read as they were quoted (`readsAs`). */
export type QuotedAs = { readonly from: Quoted; readonly stood: Sha256Hex | null };

type ActsRead = NonNullable<Awaited<ReturnType<C.DeterminationsForCases["read"]>>>["acts"];
type Resting = Pick<
  Pins,
  | "sides"
  | "conflicts"
  | "acknowledged"
  | "calculations"
  | "derived"
  | "offices"
  | "measured"
  | "rulesStood"
  | "actsStood"
  | "eventsStood"
  | "norms"
  | "sets"
  | "rows"
  | "imported"
  | "editions"
  | "people"
  | "comments"
  | "grants"
>;
type Gathering = { -readonly [K in keyof Resting]: Resting[K][number][] } & {
  texts: Pins["texts"];
  readonly leftOut: { events: number; readonly looks: string[] };
};
/** The mark of a machine's draft, as a text that began as one carries it. */
type Began = { readonly edited: boolean } | null;
/** A document of the record as a search is asked of it. */
export type Held = { readonly own: Sha256Hex; readonly address: string | null; readonly entered: Instant };

/** Another team's work that a leg of the case rests on, and whether its publisher's identity or stake was expunged. */
export type TeamsWork = {
  readonly question: string;
  readonly leg: number;
  readonly work: AcceptedWork;
  readonly publisherRemoved: boolean;
};
/** An event of what they did that a document of the case dates: by its id, as the timeline tells it, and by its kind
 *  alone; the first finding put forward whose question is about whom it concerns, `null` where only one beneath is; whether
 *  it is told as the project's own papers have it, and not by one of the case that is limited to other projects; whether
 *  its owners left it out; each place of a document of the case by which it is held; and the documents
 *  that give its day, its kind, how it stands and whom it concerns. */
export type EventHere = {
  readonly id: Id<string>;
  readonly item: TimelineItem & { readonly source: { readonly material: Sha256Hex } };
  readonly plain: string;
  readonly finding: string | null;
  readonly isOwn: boolean;
  readonly isOut: boolean;
  readonly from: readonly { readonly document: string; readonly capture: Sha256Hex; readonly extent: Extent }[];
  readonly saidBy: readonly Sha256Hex[];
};
/** One thing an owner may acknowledge, as it stands; and of a document whether what confirms it was asked for again. */
export type Acknowledgeable = How & { readonly asked: boolean };
export const thingKey = ({ kind, thing, finding }: Thing): string => JSON.stringify([kind, thing, finding]);

export class Making {
  readonly wants: CaseWant[] = [];
  readonly undrawn = new Set<EvidencePart>();
  /** What the parts rest on, each put here as it is composed. */
  readonly rests: Gathering = {
    sides: [],
    conflicts: [],
    acknowledged: [],
    calculations: [],
    derived: [],
    offices: [],
    measured: [],
    rulesStood: [],
    actsStood: [],
    eventsStood: [],
    norms: [],
    sets: [],
    rows: [],
    imported: [],
    editions: [],
    people: [],
    comments: [],
    grants: [],
    texts: null,
    leftOut: { events: 0, looks: [] },
  };
  /** The other side of each conflict not resolved that a finding of the case stands in, one only explained among them. */
  readonly standing: { readonly finding: string; readonly other: SideShown }[] = [];
  /** The documents the case states, put here with each: the address it was served from, where the case may tell it. */
  readonly held = new Map<string, Held>();
  /** What an owner may acknowledge of the case, whether or not one has, by `thingKey`. */
  readonly acknowledgeable = new Map<string, Acknowledgeable>();
  /** Another team's work it rests on, and the legs whose acceptance is in force no more. */
  readonly teams: TeamsWork[] = [];
  readonly unaccepted: { readonly question: string; readonly leg: number }[] = [];
  /** The names in a register's rows that may be a person's, and the documents fetched signed in, by the document. */
  readonly rowNames = new Map<string, readonly string[]>();
  readonly signedIn = new Set<string>();
  /** The documents whose copy waits for a member to vouch for it, and may be vouched for now. */
  readonly unvouched = new Set<string>();
  /** What this call is told went of what the case rests on, for the owner alone: neither the case nor a pin has it. */
  readonly left = new Map<string, { readonly what: RestsOnLeft; readonly removed: readonly RemovedNote[] }>();
  readonly #drafted = new Map<string, MachineDraft>();
  /** The files the case would carry, each put here with the part that states it. */
  readonly files: FileBehind[] = [];
  /** The method notes the case would publish, each with who wrote it. */
  readonly notes: C.CaseComposed["notes"][number][] = [];
  /** How each document or observation travels, put here as it is stated; one that isn't here waits for something. */
  readonly travelling = new Map<string, Travels>();
  /** The places the parts give what a sentence may cite, by what the draft calls it (`citeKey`). */
  readonly places = new Map<string, Cite>();
  /** The pieces that legs cite of each document, by their address in the record, each with its place there. */
  readonly cited = new Map<string, Map<ContentAddress, { readonly address: ContentAddress; readonly place: Extent }>>();
  /** What the case quotes: each piece, or place in a document, whose words it gives, by which a copy of a draft is known
   *  to quote what reads otherwise since (`copied.ts`). */
  readonly quoted = new Map<string, QuotedAs>();
  /** The documents that hold the text of a standard not free to publish which a leg, or a duty that one names, rests on,
   *  and how each travels. */
  // canon:5xvd8y — Where relied-on material cannot travel whole, the team finds a presentable copy, stops relying on it, or moves the finding to supporting
  readonly standards = new Map<string, Extract<Travels, { readonly as: "passages_only" }>>();
  /** What of each document goes along, what the files in it are held as, and the archive that would travel with it, with
   *  the same (`pins.ts`). */
  readonly archives = new Map<string, Pick<MaterialPin, "inside" | "archive" | "opened" | "goes">>();
  /** The documents whose words the searches stated give (`searched.ts`), and those that the case doesn't state whose words
   *  a rule gives though they were free. */
  readonly lookedIn = new Set<string>();
  /** The documents in which the details told of each act were read, beside its kind and day, by its determination. */
  readonly actsFrom = new Map<string, ReadonlySet<string>>();
  /** Each number told of each act that was read in a document, with that document, by its determination. */
  readonly numbered = new Map<string, ActsRead[number]["numbered"]>();
  /** What each cited duty whose law or order ended rests on for that (`ended.ts`). */
  readonly ended: EndedDuty[] = [];
  /** Each cited duty of which something that not all the project may see tells otherwise whether, or when, it was owed
   *  (`ended.ts`), and each connection of which it does so of the event (`event-apart.ts`). */
  readonly endsApart: EndApart[] = [];
  /** Each leg on a standard as it was measured, and each rule, or act judged by one, of which something that not all the
   *  project may see tells otherwise how it stood, or when it was (`rule-apart.ts`). */
  readonly measuredLegs: MeasuredLeg[] = [];
  readonly rulesApart: LawApart[] = [];
  /** The events of what they did, those left out among them, in the order of their days; and each event that a cited duty
   *  or connection rests on. */
  readonly events: EventHere[] = [];
  readonly eventsBehind = new Set<string>();
  /** The id an event has now, that it was merged into another since included. */
  eventNow = (id: string): string => eventListed(this.state.given.time, this.ctx, id as Id<string>)?.id ?? id;
  /** Whether the project had no paper left of the event that it knew by this id, as somebody who sees more joined that to one
   *  that the case may tell of: what the draft says of it is of no event then. */
  isEventLost = (id: string): boolean =>
    eventLost(this.state.given.answers, ownSightOfRules(this.state, this.project), id);
  readonly #credits = new Map<string, { readonly of: ContributionIn; readonly held: CreditHeld | null }>();
  readonly project: Id<string>;
  readonly state: State;
  readonly ctx: CallContext;
  readonly asked: C.CaseAsked;
  readonly reach: CaseReach;
  /** What the case rests on as it was prepared, where one already prepared is read anew; else `null`. */
  readonly prepared: Pins | null;
  /** What the rounds found of what its rules and its standards rest on; `null` where nothing was settled, when none of
   *  that may go. */
  judged: Judgement | null = null;
  readonly told: Awaited<ReturnType<typeof materialOf>>;
  readonly materials: ReadonlyMap<string, MaterialHere>;
  /** How the case tells of the persons its draft lists. */
  readonly telling: Telling;
  constructor(
    state: State,
    ctx: CallContext,
    asked: C.CaseAsked,
    reach: CaseReach,
    told: Awaited<ReturnType<typeof materialOf>>,
    prepared: Pins | null = null,
  ) {
    this.prepared = prepared;
    [this.state, this.ctx, this.asked, this.reach] = [state, ctx, asked, reach];
    this.project = asked.draft.project;
    this.telling = new Telling(state, asked.draft.parts.people.words);
    this.told = told;
    this.materials = new Map(told.materials.map((one) => [one.material, one]));
  }

  /** Every instant the case states goes through this. */
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  moment = (at: Instant): CaseMoment => momentOf(this.told.days, at);
  /** Whether a document may show something of a standard that a leg names, though the case doesn't carry it. */
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  mayGo = (document: Id<string>): boolean => this.judged?.mayGo(document, null) === true;
  /** Something the case needs, once. A word for a document tells that it came off the record: to owners alone. */
  want(wanted: Wanted, told: MissingToldTo = TOLD_WANT[wanted.want]): void {
    const same = JSON.stringify(wanted);
    if (!this.wants.some(({ told: _, ...one }) => JSON.stringify(one) === same)) this.wants.push({ ...wanted, told });
  }
  /** A part of which something could not be read: it is wanted, and none of it is stated. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  unread(part: EvidencePart): null {
    this.undrawn.add(part);
    this.want({ want: "readable", part });
    return null;
  }
  /** Runs a part, whose throw is that it could not be read. */
  async part<T>(part: EvidencePart, compose: () => T | null | Promise<T | null>): Promise<T | null> {
    try {
      const made = await compose();
      return made ?? this.unread(part);
    } catch {
      return this.unread(part);
    }
  }
  /** Keeps for the owner what a package beneath tells this call went of a thing: one note for each letter, by its id, with
   *  the last day. */
  // canon:tnxf4b — The removal of cited material is never silent
  restsOnLeft(what: RestsOnLeft, notes: readonly RemovedNote[]): void {
    if (notes.length === 0) return;
    const key = JSON.stringify(what);
    const last = new Map<string, RemovedNote>();
    for (const note of [...(this.left.get(key)?.removed ?? []), ...notes])
      if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
    this.left.set(key, { what, removed: [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1)) });
  }
  /** Notes a place whose words are quoted, in the turn that read them: what is composed waits, and they may read otherwise
   *  by its end. */
  quote(from: Quoted): void {
    const key = JSON.stringify(from);
    if (!this.quoted.has(key)) this.quoted.set(key, { from, stood: readsAs(this.state, this.project, from) });
  }
  /** A document or an observation the case can state, or `null`. */
  stated(id: string): Stated | null {
    const one = this.materials.get(id);
    return one === undefined || one.is === "unseen" || one.is === "gone" || one.is === "unread"
      ? null
      : (one as Stated);
  }

  /** An entity to name or to go by in the place of one that the record names: an office that was corrected is read as
   *  the one it really is. Which was read is kept, so that a correction made since is found. */
  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  readAs(named: string): EntityId {
    const read = officeReadAs(this.state.given.organisations, named as EntityId);
    if (!this.rests.offices.some((one) => one.named === named)) this.rests.offices.push({ named, read });
    return read;
  }

  /** What the case calls something the record holds: a person as its owners chose to tell of them, and else by the
   *  record's own name. Every name of the record that the program writes into a case goes through this. */
  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  calls = ({ id, label }: { readonly id: string; readonly label: string }): string => this.telling.as(id) ?? label;

  /** How a member is credited for something. Where no level is in force it is wanted, and the team is credited, which
   *  names nobody. */
  // canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
  // canon:9xr2xx — Choose how I am named for my observation in a case
  credit(of: ContributionIn): Credit {
    const key = keyOf(of);
    let one = this.#credits.get(key);
    if (one === undefined) {
      const [held] = creditOf(this.state.given.evidencing, this.asked.draft, [of]).credits;
      one = { of, held: held ?? null };
      this.#credits.set(key, one);
      if (!("everythingElse" in of)) {
        const named = "publishing" in of ? "publishing" : of;
        const told = "attested" in of ? "owners" : "members";
        if (held?.credit == null) this.want({ want: "credit", for: named }, told);
        else if (named !== "publishing" && held.kept !== null && held.asked === null)
          this.want({ want: "credit_asked", for: named }, told);
      }
    }
    return one.held?.credit ?? { level: "team" };
  }
  /** Anything else a member did that the case shows. */
  creditOf = (member: string): Credit => this.credit({ everythingElse: member as Actor });
  /** Every contribution credited, for the pins; and how many members are credited to the team for having chosen
   *  nothing. */
  credited(): { readonly of: readonly ContributionIn[]; readonly toTheTeam: number } {
    const all = [...this.#credits.values()];
    return {
      of: all.map(({ of }) => of),
      toTheTeam: all.filter(({ of, held }) => "everythingElse" in of && held?.chosen !== true).length,
    };
  }

  /** Notes that some words of a part began as a machine's draft, by the mark each of them carries, `null` for none. */
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  began(part: MachineDraft["part"], ...marks: readonly (Began | undefined)[]): void {
    for (const mark of marks) if (mark) this.draftedPart({ part, then: mark.edited ? "revised" : "adopted" });
  }
  /** Notes a part once: `revised` where any text of it was. */
  draftedPart(one: MachineDraft): void {
    const key = JSON.stringify(one.part);
    if (this.#drafted.get(key)?.then !== "revised") this.#drafted.set(key, one);
  }
  drafted = (): readonly MachineDraft[] => [...this.#drafted.values()];

  /** The documents that the case carries, by id: those of its pins. */
  carried = (): ReadonlySet<string> => new Set<string>(this.reach.materials.map(({ material }) => material));
  /** The documents the case reaches, by which it is judged whether a change bears on it. */
  materialPins(): readonly MaterialPin[] {
    return this.reach.materials.map(({ material, behind }) => ({
      material,
      behind,
      opens: opensOf(this.state, this.ctx, material),
      ...(this.archives.get(material) ?? { inside: [], archive: null, opened: [], goes: null }),
      tells: this.stated(material)?.source.sources.length !== 0,
    }));
  }

  /** The places in the case of all that a text of the draft cites, without one that resolves to nothing. Two events that
   *  were joined since are one place, named once. */
  placesOf(cites: readonly (DraftCite | Unseen)[]): readonly Cite[] {
    const all = cites.flatMap((cite) => ("to" in cite ? (this.cite(cite) ?? []) : []));
    const events = all.map((one) => (one.to === "timeline" ? `${one.lane} ${one.item}` : null));
    return all.filter((_, at) => events[at] === null || events.indexOf(events[at] ?? null) === at);
  }
  cite(cite: DraftCite): Cite | null {
    switch (cite.to) {
      case "level":
        return cite;
      case "previous_edition":
        return this.asked.as === null || this.asked.as.edition === 1 ? null : cite;
      case "exclusion":
      case "lens":
      case "determination":
      case "outcome":
      case "action":
      case "look":
      case "contradiction":
      case "calculation":
      case "finding":
      case "leg":
        return this.places.get(citeKey(cite)) ?? null;
      // By the one id that two events have that were joined since the sentence was written.
      case "timeline": {
        if (this.isEventLost(cite.occurrence)) return null;
        const occurrence = this.eventNow(cite.occurrence) as typeof cite.occurrence;
        return this.places.get(citeKey({ ...cite, occurrence })) ?? null;
      }
      case "material": {
        const one = this.stated(cite.document);
        // A cite of another capture than the case states is of nothing in it.
        return one === null || (cite.capture !== null && cite.capture !== one.own)
          ? null
          : { to: "material", material: one.stated };
      }
    }
  }
}
/** What a draft calls something, one spelling for each, whatever the order in which the fields of its cite stand. */
export function citeKey(cite: Exclude<DraftCite, { readonly to: "material" | "level" | "previous_edition" }>): string {
  if (cite.to === "leg") return JSON.stringify([cite.to, cite.question, cite.leg]);
  if (cite.to === "lens") {
    const { set, statement } = cite.statement;
    return JSON.stringify([cite.to, { set, statement }]);
  }
  const { to, ...named } = cite;
  return JSON.stringify([to, ...Object.values(named)]);
}
