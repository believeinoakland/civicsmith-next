// The three renderings in FollowTheMoney: events, people and money, each a list of its entities.
import type { Entity } from "@civicsmith/substrate-entities";
import type { MoneyFact } from "@civicsmith/substrate-money";
import type { Line } from "@civicsmith/substrate-organisations";
import type { Event } from "@civicsmith/substrate-time";
import { amountOf, factTold, isPaid, periodOf, sideOf, whoOf } from "./render-money.ts";
import {
  type Gathered,
  gather,
  gatheredCitation,
  isOfPeople,
  isOfStructure,
  lineTold,
  titleOf,
} from "./render-people.ts";
import {
  datesOf,
  entityCitation,
  eventCitation,
  type Format,
  factCitation,
  from,
  held,
  identifiersOf,
  type Json,
  type Loose,
  lineCitation,
  type Source,
  validOf,
} from "./render-source.ts";

// A property's value is a list of texts; one with none is left out.
const properties = (fields: { readonly [name: string]: string | null | readonly string[] }): Json =>
  held(Object.fromEntries(Object.entries(fields).map(([name, given]) => [name, given === null ? [] : [given].flat()])));

const SCHEMAS: Readonly<Record<Entity["kind"], string>> = {
  person: "Person",
  institution: "Organization",
  body: "Organization",
  movement: "Organization",
  office: "Position",
  contract: "Contract",
  proceeding: "CourtCase",
  ordinance: "Document",
  source: "Document",
  fund: "LegalEntity",
  parcel: "RealEstate",
};

function entityItem(source: Source, entity: Entity, { facts, within }: Gathered = NOTHING): Json {
  const own = facts.get(entity.id) ?? [];
  const placed = within.get(entity.id) ?? [];
  const said = (kind: string): readonly string[] => own.filter((fact) => fact.kind === kind).map((fact) => fact.value);
  const inside = placed
    .map((line) => source.refer(line.id, line.to.entity))
    .filter((id): id is typeof id & string => id !== null);
  const names = new Set([...entity.aliases, ...said("name")]);
  names.delete(entity.label);
  return {
    id: entity.id,
    schema: SCHEMAS[entity.kind],
    properties: properties({
      name: entity.label,
      alias: [...names],
      birthDate: said("birth"),
      deathDate: said("death"),
      ...(entity.kind === "office" ? { organization: inside } : { parent: inside }),
    }),
    ...from(entity.id, [...entityCitation(entity), ...gatheredCitation(own, placed)], {
      kind: entity.kind,
      identifiers: identifiersOf(entity),
    }),
  };
}

const NOTHING: Gathered = { facts: new Map(), within: new Map() };

const listOf = (items: readonly Json[]) => ({ items: items.length, body: { entities: items } });

// ---- events ----

/** When an event takes place, for a standard's own dates: none where it was put off, since the day it still holds is
 *  not its day and the new one is not known. */
export const dayOf = ({ when, putOff }: Event): Event["when"] => (putOff ? null : when);

function eventItem(source: Source, event: Event): Json {
  const { on, from: start, to } = datesOf(dayOf(event));
  const took = event.participants.flatMap(({ entity, role, vote }) => {
    const id = source.refer(event.id, entity);
    return id === null ? [] : [{ entity: id, role, vote }];
  });
  const by = (isOrganizer: boolean) =>
    took.filter(({ role }) => (role === "organizer") === isOrganizer).map(({ entity }) => entity);
  return {
    id: event.id,
    schema: "Event",
    properties: properties({
      summary: event.kind,
      date: on,
      startDate: start,
      endDate: to,
      organizer: by(true),
      involved: [...new Set(by(false))],
    }),
    ...from(event.id, eventCitation(event), eventTold(source, event, took.map(held))),
  };
}

type EventTold = Loose & {
  readonly putOff: boolean;
  readonly where: string | null;
  readonly concerns: readonly string[];
};

/** An event as an item states it beside its standard's fields. A place held only in a document's words is withheld. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function eventTold(source: Source, event: Event, participants: readonly Json[]): EventTold {
  if (event.where !== null && "stated" in event.where) source.withhold(event.id, "place_in_words");
  const where = event.where !== null && "entity" in event.where ? source.refer(event.id, event.where.entity) : null;
  return {
    kind: event.kind,
    status: event.status,
    when: event.when,
    putOff: event.putOff,
    where,
    participants,
    concerns: source.concerned(event.id, event.concerns),
    within: event.within,
  };
}

export const FTM_EVENTS: Format = {
  lists: ["events"],
  takes: () => true,
  body: (source, { events }) => {
    const items = events.map((event) => eventItem(source, event));
    return listOf([...items, ...source.referred().map((entity) => entityItem(source, entity))]);
  },
};

// ---- people ----

/** The schema a line is, with its ends' properties and the one that says in what role. A line of a kind with no schema
 *  of its own is a link that says its kind. */
type Shape = { readonly schema: string; readonly from: string; readonly to: string; readonly role?: string };
const LINK: Shape = { schema: "UnknownLink", from: "subject", to: "object", role: "role" };
const SHAPES: Readonly<Partial<Record<Line["kind"], Shape>>> = {
  belongs_to: { schema: "Membership", from: "member", to: "organization", role: "role" },
  owns_interest_in: { schema: "Ownership", from: "owner", to: "asset", role: "role" },
  related_to: { schema: "Family", from: "person", to: "relative", role: "relationship" },
  associate_of: { schema: "Associate", from: "person", to: "associate", role: "relationship" },
  successor_of: { schema: "Succession", from: "successor", to: "predecessor", role: "role" },
  acts_for: { schema: "Representation", from: "agent", to: "client", role: "role" },
  party_to: { schema: "CourtCaseParty", from: "party", to: "case", role: "role" },
};
const POST: Shape = { schema: "Occupancy", from: "holder", to: "post" };
const EMPLOYED: Shape = { schema: "Membership", from: "member", to: "organization", role: "role" };

function shapeFor(source: Source, line: Line): Shape {
  if (line.kind === "holds") return source.entity(line.to.entity)?.kind === "office" ? POST : EMPLOYED;
  return SHAPES[line.kind] ?? LINK;
}

function lineItem(source: Source, line: Line): Json {
  const shape = shapeFor(source, line);
  const valid = validOf(line.valid);
  // How two people are related is held as the line's title, in the document's words.
  const isKin = shape.role === "relationship";
  const title = titleOf(source, line);
  const role = isKin ? title : (line.role ?? line.capacity ?? (shape === LINK ? line.kind : null));
  return {
    id: line.id,
    schema: shape.schema,
    properties: properties({
      [shape.from]: "entity" in line.from ? source.refer(line.id, line.from.entity) : null,
      [shape.to]: source.refer(line.id, line.to.entity),
      ...(shape.role === undefined ? {} : { [shape.role]: role }),
      summary: isKin ? null : title,
      startDate: valid.from,
      endDate: valid.to,
    }),
    ...from(line.id, lineCitation(line), lineTold(source, line)),
  };
}

// canon:7bexns — Structure and people are exported in Popolo and in FollowTheMoney
export const FTM_PEOPLE: Format = {
  lists: ["entities", "lines"],
  takes: (record, list) => (list === "entities" ? isOfPeople(record as Entity) : !isOfStructure(record as Line)),
  body: (source, { entities, lines }) => {
    const gathered = gather(source, entities);
    const items = [
      ...entities.map((entity) => entityItem(source, entity, gathered)),
      ...lines.map((line) => lineItem(source, line)),
    ];
    // People, organisations and offices are items of their own parts; what else a line names is rendered beside it.
    const others = source.referred().filter((entity) => !isOfPeople(entity));
    return listOf([...items, ...others.map((entity) => entityItem(source, entity))]);
  },
};

// ---- money ----

function paymentItem(source: Source, fact: MoneyFact): Json {
  const payer = sideOf(source, fact.id, fact.payer);
  const payee = sideOf(source, fact.id, fact.payee);
  const concerns = source.concerned(fact.id, fact.concerns);
  const { on, from: start, to } = periodOf(fact);
  return {
    id: fact.id,
    schema: "Payment",
    properties: properties({
      amount: amountOf(fact),
      currency: fact.figure.currency ?? null,
      payer: whoOf(payer),
      beneficiary: whoOf(payee),
      contract: concerns.filter((id) => source.entity(id)?.kind === "contract"),
      purpose: fact.kind,
      date: on,
      startDate: start,
      endDate: to,
    }),
    ...from(fact.id, factCitation(fact), factTold(fact, payer, payee, concerns)),
  };
}

export const FTM_MONEY: Format = {
  lists: ["facts"],
  takes: () => true,
  body: (source, { facts }) => {
    source.unplaced.push(...facts.filter((fact) => !isPaid(fact)).map((fact) => fact.id));
    const items = facts.filter(isPaid).map((fact) => paymentItem(source, fact));
    return listOf([...items, ...source.referred().map((entity) => entityItem(source, entity))]);
  },
};
