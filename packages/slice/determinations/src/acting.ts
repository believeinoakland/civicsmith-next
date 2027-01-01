// Which act a determination judges, as it is told (rule: which act it is): each detail only by what shows it, and the
// other acts that the same words would fit.
import { recognize } from "@civicsmith/found-id-spaces";
import type { IdSpace } from "@civicsmith/found-jurisdictions";
import {
  type ActDetail,
  type ActNamed,
  accusingWords,
  fitsToo,
  isSameAct,
  type Numbered,
  type ThingNamed,
} from "@civicsmith/found-rule-questions";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, onceInCall } from "@civicsmith/kernel-ops";
import { type ActKind, actCalled } from "@civicsmith/slice-case-facts";
import { type ActDated, daysGiven } from "@civicsmith/slice-norm-answers";
import { type Entity, entitiesNamed, entityOf } from "@civicsmith/substrate-entities";
import {
  type Attestation,
  type AttestationId,
  datedFactOf,
  dateGiven,
  type Event,
  type EventId,
  eventDetails,
  eventListed,
  eventsConcerning,
  eventsOfDays,
  isDayUnfound,
} from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { daysCalled } from "./called.ts";
import { isOffice } from "./spelling.ts";
import { idOf, State } from "./state.ts";

type Passage = C.PassageOfAct;
type Goes = (passages: readonly Passage[]) => boolean;
type NumberFrom = C.ActTold["numbered"][number];
type Of = { readonly event: string | null; readonly office: string };
type Told = NonNullable<Parameters<typeof C.actNamed>[3]>;
/** Kinds of which nobody is told that what they concerned is missing. */
const CONCERNS_NOTHING: ReadonlySet<string> = new Set(["meeting"]);
const PARTY: ReadonlySet<string> = new Set(["party", "recipient"]);
const DOING: ReadonlySet<string> = new Set(["actor", "decider", "organizer", "implementer", "signatory", "author"]);
const BODIES: ReadonlySet<string> = new Set(["office", "body", "institution"]);
/** The most other acts of one day that are looked through, and the most that are named. */
const [LOOKED, ALIKE] = [200, 20];

/** The sight of whoever sees one project and no other's material, by which a case or a letter of it tells of an act. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const inProject = (state: State, project: string): CallContext =>
  ({
    ...state.given.whole(),
    sight: { projects: [project], skeleton: [], administers: false },
  }) as unknown as CallContext;

/** What of one event may be told, by its attestations: one that rests on documents where all its passages may go; a
 *  register's row always; a member's word only where no document attests the event, since else it may have been read in
 *  one that can't be told of. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
class Showing {
  readonly event: Event;
  readonly #ctx: CallContext;
  readonly #state: State;
  readonly #goes: Goes;
  readonly #on: ReadonlyMap<string, readonly Passage[]>;
  readonly #did = new Map<string, boolean>();
  constructor(state: State, ctx: CallContext, event: Event, goes: Goes) {
    this.#state = state;
    this.#ctx = ctx;
    this.#goes = goes;
    this.event = event;
    this.#on = new Map(event.attestations.map((one) => [one.id as string, this.#passages(one)]));
  }
  #passages({ by }: Attestation): readonly Passage[] {
    if (!("datedFact" in by)) return [];
    const fact = datedFactOf(this.#state.given.time, this.#ctx, by.datedFact);
    return [...(fact === null ? [] : [fact.passage]), ...(by.passage === null ? [] : [by.passage])];
  }
  /** Whether what an attestation states may be told; `null` for one that the event doesn't hold, which a split leaves. */
  may(id: AttestationId): boolean {
    const known = this.#did.get(id);
    if (known !== undefined) return known;
    const its = this.event.attestations.find((one) => one.id === id);
    const on = this.#on.get(id) ?? [];
    const isWord = its !== undefined && "testimony" in its.by;
    const isInPapers = this.event.attestations.some(({ by }) => "datedFact" in by);
    const may =
      its !== undefined && ("sourceRow" in its.by || (isWord ? !isInPapers : on.length > 0 && this.#goes(on)));
    this.#did.set(id, may);
    return may;
  }
  some(all: readonly AttestationId[]): boolean {
    return all.filter((one) => this.may(one)).length > 0;
  }
  documents(all: readonly AttestationId[]): readonly Id<string>[] {
    return all.flatMap((one) => (this.may(one) ? (this.#on.get(one) ?? []).map(({ document }) => document) : []));
  }
  /** The kind and the when as whoever is told nothing of the rest reads them; outside the team, no when that its passage
   *  was found not to give, but where another that may be told does. */
  told(as: As): Told {
    const { kind, kindBy, attestations } = this.event;
    const governing = attestations.find(({ governs }) => governs);
    const isKind = kindBy === null ? attestations.every(({ id }) => this.may(id)) : this.may(kindBy);
    // canon:8ghvb1 — Undetermined is a first-class answer
    const telling = attestations.filter(({ id }) => this.may(id));
    const isUnfound =
      as === "outside" &&
      isDayUnfound(this.#state.given.time, this.#ctx, { when: this.event.when, attestations: telling });
    const isWhen = governing !== undefined && this.may(governing.id) && !isUnfound;
    return { kind: isKind ? kind : null, when: isWhen ? dateGiven(this.event) : null };
  }
}

/** The details of an act that may be told, and which of those that the record holds are left out. */
type Details = {
  readonly named: ActNamed;
  readonly what: string;
  readonly lacks: readonly ActDetail[];
  readonly from: readonly Id<string>[];
  readonly numbered: readonly NumberFrom[];
};
const NONE: Told = { kind: null, when: null };

/** The most words of a name that are looked at together, and the most runs of them that the registry is asked at once. */
const [RUN, RUNS] = [6, 1000];
/** Every run of words of a name, without the marks around them and the ending of a possessive. */
function runsOf(name: string): readonly string[] {
  const words = name
    .split(/[\s/\u2013\u2014]+/u)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+/u, "").replace(/(?:['\u2019]s?)?[^\p{L}\p{N}]*$/iu, ""))
    .filter((word) => word !== "");
  const runs = words.flatMap((_, at) => words.slice(at, at + RUN).map((_, last) => words.slice(at, at + last + 1)));
  return [...new Set(runs.map((run) => run.join(" ")))].slice(0, RUNS);
}

/** For whom an act is told: the `team`, where people are named; whoever is `outside` it; or as it is `held`, to see whether
 *  what was told of another fits it: all of it, but a person as one, since that is what is told of them. */
type As = "team" | "outside" | "held";

/** One entity as it is told: by its name, unless that accuses somebody or, outside the team, names a person whom the
 *  registry knows; and each number that it was read in a passage to
 *  have, by the profile and the form that it is written in. A person outside the team by neither; and what would be left
 *  with neither otherwise isn't told, since only a person reads so. */
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
class Naming {
  readonly from: Id<string>[] = [];
  /** Each number told that was read in a passage, with the document of that. */
  readonly numbered: NumberFrom[] = [];
  /** Whether something that the record holds isn't told. */
  isCut = false;
  readonly #state: State;
  readonly #ctx: CallContext;
  readonly #goes: Goes;
  readonly #as: As;
  constructor(state: State, ctx: CallContext, goes: Goes, as: As) {
    this.#state = state;
    this.#ctx = ctx;
    this.#goes = goes;
    this.#as = as;
  }
  entity(id: string): Entity | null {
    const read = entityOf(this.#state.given.entities, this.#ctx, id);
    return read.ok ? read.value : null;
  }
  /** The office judged, by its name always. */
  office(id: string): ThingNamed {
    const held = this.entity(id);
    return held === null ? { name: null, numbers: [] } : { name: held.label, numbers: this.numbers(held) };
  }
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  thing(held: Entity): readonly ThingNamed[] {
    if (held.kind === "person" && this.#as !== "team") {
      this.isCut = true;
      return [{ name: null, numbers: [] }];
    }
    const place = this.#state.given.jurisdiction();
    const isUntold =
      (accusingWords(held.label, place) ?? []).length > 0 || (this.#as === "outside" && this.#namesPerson(held));
    if (isUntold) this.isCut = true;
    const numbers = this.numbers(held);
    return isUntold && numbers.length === 0 ? [] : [{ name: isUntold ? null : held.label, numbers }];
  }
  /** Whether a thing's name has a person's in it, as a contract's often does. */
  #namesPerson({ label }: Entity): boolean {
    const known = entitiesNamed(this.#state.given.entities, this.#ctx, runsOf(label));
    return known.some(({ kind }) => kind === "person");
  }
  numbers({ identifiers }: Entity): readonly Numbered[] {
    return identifiers.flatMap(({ space, value, basis }) => {
      const scheme = this.#scheme(space, value);
      if (scheme === null) return [];
      if (basis === null || !this.#goes([basis])) {
        this.isCut = true;
        return [];
      }
      this.from.push(basis.document);
      this.numbered.push({ scheme, value, document: basis.document });
      return [{ scheme, value }];
    });
  }
  /** Whose numbers these are: the profile that has the form, the space and the form, so that a number of one city is never
   *  taken for the same number of another. */
  #scheme(space: IdSpace, value: string): string | null {
    const place = this.#state.given.jurisdiction();
    const form = recognize(place, space, value)?.form;
    const spaces = place.view.spaces as unknown as
      | Readonly<Record<string, { forms: readonly { form: string; bases: readonly { profile: string }[] }[] }>>
      | undefined;
    const profile = spaces?.[space]?.forms.find((one) => one.form === form)?.bases[0]?.profile;
    return form === undefined || profile === undefined ? null : `${profile}/${space}/${form}`;
  }
  /** The numbers that registers give an event. A proceeding's entry is held under this copy's own id of the proceeding,
   *  which no other team has: it is told under the proceeding's published number and whose number that is, since the
   *  register's kind alone names no court, or not at all. */
  // canon:zb3s07 — An identifier carries its scheme and basis, and what teams share is keyed on scheme identifiers
  rows(event: Event): readonly Numbered[] {
    return event.attestations.flatMap(({ by }) => {
      if (!("sourceRow" in by)) return [];
      const { system, key } = by.sourceRow;
      const [, proceeding, entry] = /^(ENT-[^:]+):(.+)$/u.exec(key) ?? [];
      if (proceeding === undefined || entry === undefined) return [{ scheme: system, value: key }];
      const held = this.entity(proceeding);
      const numbers = held === null ? [] : this.numbers(held);
      return numbers.map(({ scheme, value }) => ({ scheme: `${system} ${value} (${scheme})`, value: entry }));
    });
  }
}

/** The words for an act know every kind that an event has. */
const kindCalled = (kind: Event["kind"]): ActKind => kind;
/** All days that a when may be, a doubtful one's too, by which another act is found alike. */
const daysOf = (when: Told["when"], dated: ActDated | null): ActDated["days"] =>
  dated?.days ?? (when === null ? null : daysGiven(when, dated?.zone ?? when.zone));

/** An office by its name, and by each published number of it whose paper `goes`. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const officeTold = (state: State, ctx: CallContext, office: string, goes: Goes): ThingNamed =>
  new Naming(state, ctx, goes, "team").office(office);
/** An act by what may be told of it (rule: which act it is). Told outside the team, the data
 *  gives a day only where the words do, and else the days as the record holds them; `told` for a kind and a when that the
 *  caller judged. */
export function detailsTold(
  state: State,
  ctx: CallContext,
  of: Of,
  dated: ActDated | null,
  told: Told | null,
  goes: Goes,
  as: As,
): Details {
  const { time } = state.given;
  const naming = new Naming(state, ctx, goes, as);
  const office = naming.office(of.office);
  const event = of.event === null ? null : eventListed(time, ctx, idOf(of.event));
  // That a number of the office isn't told holds nothing back of the act.
  naming.isCut = false;
  if (event === null) return finished(office, null, NONE, dated, naming, as);
  const showing = new Showing(state, ctx, event, goes);
  const { kind, when } = told ?? showing.told(as);
  const details = eventDetails(time, ctx, event.id) ?? { concerns: [], within: [] };
  const isOurs = isOffice(state, of.office);

  const concerned: ThingNamed[] = [];
  for (const { what, by } of details.concerns) {
    const held = naming.entity(what);
    // An event among them, as the award that a payment is of, has no name of its own.
    if (held === null) naming.isCut = true;
    else if (!isOurs(what)) {
      if (!showing.some(by)) naming.isCut = true;
      else {
        concerned.push(...naming.thing(held));
        naming.from.push(...showing.documents(by));
      }
    }
  }
  const taking = new Map<string, AttestationId[]>();
  for (const { entity, role, attestation } of event.participants)
    if (PARTY.has(role) && !isOurs(entity)) taking.set(entity, [...(taking.get(entity) ?? []), attestation]);
  const parties: ThingNamed[] = [];
  for (const [entity, by] of taking) {
    const held = naming.entity(entity);
    if (held === null || !showing.some(by)) naming.isCut = true;
    else {
      parties.push(...naming.thing(held));
      naming.from.push(...showing.documents(by));
    }
  }
  const larger = largerTold(state, ctx, details.within, showing, naming, goes, as);
  const act = { concerned, parties, larger, rows: naming.rows(event) };
  return finished(office, act, { kind, when }, dated, naming, as);
}
/** The larger event as it may be told, with its when. */
type Larger = Told & Pick<ActNamed, "rows">;
/** The larger event, where what states it may be told and no other is stated beside it that it isn't within itself. */
function largerTold(
  state: State,
  ctx: CallContext,
  all: readonly { readonly what: EventId; readonly by: readonly AttestationId[] }[],
  showing: Showing,
  naming: Naming,
  goes: Goes,
  as: As,
): Larger | null {
  const { time } = state.given;
  const [first] = all;
  if (first === undefined) return null;
  const around = (event: EventId): readonly EventId[] =>
    (eventDetails(time, ctx, event)?.within ?? []).map((one) => one.what);
  const isApart = all
    .slice(1)
    .some(({ what }) => !around(first.what).includes(what) && !around(what).includes(first.what));
  const event = eventListed(time, ctx, first.what);
  if (isApart || event === null || !showing.some(first.by)) {
    naming.isCut = true;
    return null;
  }
  const its = new Showing(state, ctx, event, goes);
  const { kind, when } = its.told(as);
  if (kind !== event.kind || (when === null && dateGiven(event) !== null)) naming.isCut = true;
  naming.from.push(...showing.documents(first.by), ...its.documents(event.attestations.map(({ id }) => id)));
  return { kind, when, rows: naming.rows(event) };
}
function finished(
  office: ThingNamed,
  act: (Pick<ActNamed, "concerned" | "parties" | "rows"> & { readonly larger: Larger | null }) | null,
  { kind, when }: Told,
  dated: ActDated | null,
  naming: Naming,
  as: As,
): Details {
  const { concerned, parties, larger, rows } = act ?? { concerned: [], parties: [], larger: null, rows: [] };
  /** The act by days that are told so. A larger event is told by its day in the zone of the act's. */
  const by = (daysTold: typeof daysOf): Omit<ActNamed, "settles"> => {
    const on = dated === null ? null : { zone: dated.zone, days: null };
    const within =
      larger === null
        ? null
        : {
            ...{ kind: larger.kind === null ? null : kindCalled(larger.kind), rows: larger.rows },
            days: daysTold(larger.when, on),
          };
    const its = { concerned, parties, within, rows };
    return { kind: kind === null ? null : kindCalled(kind), days: daysTold(when, dated), office, ...its };
  };
  const told = by(daysCalled);
  const lacks: readonly ActDetail[] = [
    ...(kind === null ? (["kind"] as const) : []),
    ...(told.days === null ? (["day"] as const) : []),
    ...(concerned.length === 0 && !CONCERNS_NOTHING.has(kind ?? "") ? (["concerned"] as const) : []),
    ...(concerned.some(({ numbers }) => numbers.length === 0) ? (["number"] as const) : []),
    ...(parties.length === 0 ? (["party"] as const) : []),
    ...(larger === null ? (["within"] as const) : []),
  ];
  const isShort = lacks.some((one) => one !== "party" && one !== "within" && one !== "number");
  // Of an act that these could settle for no other team nothing is said, since it would only tell that something isn't told.
  const could = { ...told, rows: [], settles: true };
  const settles = !isShort && !naming.isCut && isSameAct(could, could);
  return {
    ...{ named: { ...(as === "outside" ? told : by(daysOf)), settles }, what: actCalled({ ...told, settles }), lacks },
    from: [...new Set(naming.from)].sort(),
    numbered: naming.numbered,
  };
}

/** The days between which another act of those told is looked for: the record counts them in the team's zone, in which an
 *  evening elsewhere may be the day before or after; where the act is told in no zone, another's may be any. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
function daysLooked(state: State, { first, last }: NonNullable<ActNamed["days"]>, zone: string | null) {
  const { time_zone } = state.given.jurisdiction().view as { readonly time_zone?: { readonly value?: unknown } | null };
  const by = zone !== null && zone === time_zone?.value ? 0 : 1;
  const beside = (day: string, days: number) =>
    new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
  return { from: beside(first, -by), to: beside(last, by) };
}
/** The other acts that a project sees and that hold all that is told of one, the first of them; and whether more may be. */
function alikeTo(
  state: State,
  project: string,
  of: Of,
  named: ActNamed,
  zone: string | null,
  within: CallContext | null,
) {
  const { ops, time, entities } = state.given;
  const ctx = inProject(state, project);
  const { kind, days } = named;
  const kinds = kind === null ? null : ([kind] as Event["kind"][]);
  const window = days && daysLooked(state, days, zone);
  const isOfOffice = window === null || kinds === null;
  const key = JSON.stringify(["acts of", project, kind, window, isOfOffice ? of.office : null]);
  const found = onceInCall(ops, within, key, () => {
    const read = isOfOffice
      ? eventsConcerning(time, ctx, of.office, kinds, LOOKED, window)
      : eventsOfDays(time, ctx, kinds, window, LOOKED);
    return read.ok ? read.value : { events: [], truncated: true };
  });
  const isOurs = isOffice(state, of.office);
  /** An event that names who did it, none of them this office, is another office's. */
  const isTheirs = (event: Event): boolean => {
    const did = event.participants.filter(({ role, entity }) => {
      const its = DOING.has(role) ? entityOf(entities, ctx, entity) : null;
      return its?.ok === true && BODIES.has(its.value.kind);
    });
    return did.length > 0 && !did.some(({ entity }) => isOurs(entity));
  };
  const own = of.event === null ? null : (eventListed(time, ctx, idOf(of.event))?.id ?? null);
  // Counted in the zone of the act told, in which an evening may be another day than where it was written.
  const on = zone === null ? null : { zone, days: null };
  /** An act as it is within each larger event that its papers give, since what is told may mean any of them. */
  const withinEach = (held: ActNamed, event: EventId): readonly ActNamed[] =>
    (eventDetails(time, ctx, event)?.within ?? []).flatMap(({ what }) => {
      const its = eventListed(time, ctx, what);
      if (its === null) return [];
      const rows = new Naming(state, ctx, () => true, "held").rows(its);
      return [{ ...held, within: { kind: kindCalled(its.kind), days: daysOf(dateGiven(its), on), rows } }];
    });
  const alike = found.events.filter((one) => {
    if (one.id === own || isTheirs(one)) return false;
    const { named: held } = detailsTold(
      state,
      ctx,
      { ...of, event: one.id },
      on,
      { kind: one.kind, when: dateGiven(one) },
      () => true,
      "held",
    );
    if (named.within === null || !fitsToo({ ...named, within: null }, held)) return fitsToo(named, held);
    return withinEach(held, one.id).some((its) => fitsToo(named, its));
  });
  return { alike: alike.slice(0, ALIKE).map(({ id }) => id), isMore: found.truncated || alike.length > ALIKE };
}

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const actNamed: typeof C.actNamed = (handle, { project, ...of }, dated, told, goes, within) => {
  const state = State.of(handle);
  const details = detailsTold(state, inProject(state, project), of, dated, told, goes, "outside");
  const { alike, isMore } = alikeTo(state, project, of, details.named, dated?.zone ?? null, within ?? null);
  const settles = details.named.settles && alike.length === 0 && !isMore;
  return { ...details, named: { ...details.named, settles }, alike, mayBeMore: isMore };
};
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const actHeld: typeof C.actHeld = (handle, { project, ...of }, zone, within) => {
  const state = State.of(handle);
  const dated = zone === null ? null : { zone, days: null };
  const { named } = detailsTold(state, inProject(state, project), of, dated, null, () => true, "outside");
  return {
    named,
    fitsAnother: (told, by) => {
      const { alike, isMore } = alikeTo(state, project, of, told, by, within ?? null);
      return alike.length > 0 || isMore;
    },
  };
};
