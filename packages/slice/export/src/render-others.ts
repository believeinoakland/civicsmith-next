// The renderings outside FollowTheMoney: an object-centric event log, Popolo, open contracting releases and a fiscal
// data package.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { Entity } from "@civicsmith/substrate-entities";
import type { MoneyFact } from "@civicsmith/substrate-money";
import type { Line } from "@civicsmith/substrate-organisations";
import type { Event } from "@civicsmith/substrate-time";
import { dayOf, eventTold } from "./render-ftm.ts";
import {
  amountOf,
  beneathOf,
  factTold,
  inTextOf,
  isPaid,
  periodOf,
  sideOf,
  standingOf,
  whoOf,
} from "./render-money.ts";
import {
  agreed,
  type Gathered,
  gather,
  gatheredCitation,
  isOfPeople,
  isOfStructure,
  lineTold,
  ORGANISATIONS,
  titleOf,
} from "./render-people.ts";
import {
  entityCitation,
  eventCitation,
  type Format,
  factCitation,
  from,
  held,
  identifiersOf,
  type Json,
  lineCitation,
  type Source,
  validOf,
} from "./render-source.ts";

// ---- an object-centric event log ----

const attributes = (fields: { readonly [name: string]: string | null | undefined }): readonly Json[] =>
  Object.entries(fields).flatMap(([name, value]) => (value === null || value === undefined ? [] : [{ name, value }]));

const typed = (names: readonly string[], fields: readonly string[]): readonly Json[] =>
  [...new Set(names)]
    .sort()
    .map((name) => ({ name, attributes: fields.map((one) => ({ name: one, type: "string" })) }));

const EVENT_FIELDS = ["status", "when", "precision", "zone"];

// An event's time is given only where the record holds a day or finer, as it holds it: never as the midnight of a day.
function loggedEvent(source: Source, event: Event): Json {
  const { when } = event;
  const day = dayOf(event);
  const told = eventTold(source, event, []);
  const took = event.participants.flatMap(({ entity, role }) => {
    const objectId = source.refer(event.id, entity);
    return objectId === null ? [] : [{ objectId, qualifier: role as string }];
  });
  const concerned = told.concerns.filter((id) => source.entity(id) !== null);
  return held({
    id: event.id,
    type: event.kind,
    time: day === null || day.precision === "edtf" ? null : day.value,
    attributes: attributes({ status: event.status, when: when?.value, precision: when?.precision, zone: when?.zone }),
    relationships: [
      ...took,
      ...(told.where === null ? [] : [{ objectId: told.where, qualifier: "where" }]),
      ...concerned.map((objectId) => ({ objectId, qualifier: "concerns" })),
    ],
    ...from(event.id, eventCitation(event), {
      putOff: told.putOff,
      concerns: told.concerns,
      within: event.within,
    }),
  });
}

export const OCEL: Format = {
  lists: ["events"],
  takes: () => true,
  body: (source, { events: given }) => {
    const events = given.map((event) => loggedEvent(source, event));
    const named = source.referred();
    const objects = named.map((entity) => ({
      id: entity.id,
      type: entity.kind,
      attributes: attributes({ label: entity.label }),
      ...from(entity.id, entityCitation(entity)),
    }));
    return {
      items: events.length + objects.length,
      body: {
        eventTypes: typed(
          given.map((event) => event.kind),
          EVENT_FIELDS,
        ),
        objectTypes: typed(
          named.map((entity) => entity.kind),
          ["label"],
        ),
        events,
        objects,
      },
    };
  },
};

// ---- Popolo ----

function person(entity: Entity, { facts }: Gathered): Json {
  const own = facts.get(entity.id) ?? [];
  const said = (kind: string) => own.filter((fact) => fact.kind === kind);
  const stated = (kind: string) => said(kind).map((fact) => fact.value);
  const names: readonly Json[] = [
    ...entity.aliases.filter((name) => name !== entity.label).map((name) => ({ name })),
    ...said("name").map((fact) => {
      const valid = validOf(fact.valid);
      return held({ name: fact.value, start_date: valid.from, end_date: valid.to });
    }),
  ];
  return held({
    id: entity.id,
    name: entity.label,
    other_names: names,
    birth_date: agreed(stated("birth")),
    death_date: agreed(stated("death")),
    identifiers: identifiersOf(entity),
    ...from(entity.id, [...entityCitation(entity), ...gatheredCitation(own, [])], {
      births: stated("birth"),
      deaths: stated("death"),
    }),
  });
}

function placed(source: Source, entity: Entity, { within }: Gathered): Json {
  const lines = within.get(entity.id) ?? [];
  const inside = lines.map((line) => source.refer(line.id, line.to.entity));
  const isOffice = entity.kind === "office";
  return held({
    id: entity.id,
    [isOffice ? "label" : "name"]: entity.label,
    [isOffice ? "organization_id" : "parent_id"]: agreed(inside),
    other_names: isOffice ? null : entity.aliases.filter((name) => name !== entity.label).map((name) => ({ name })),
    identifiers: isOffice ? null : identifiersOf(entity),
    ...from(entity.id, [...entityCitation(entity), ...gatheredCitation([], lines)], {
      kind: entity.kind,
      within: lines.map((line, i) => held({ record: line.id, organization: inside[i], valid: line.valid.valid })),
    }),
  });
}

const kindOf = (source: Source, id: string) => source.entity(id)?.kind ?? null;

/** Whether a line is a membership as Popolo has it: a person's, in a post or an organisation. */
function isMembership(source: Source, line: Line): boolean {
  if (line.kind !== "holds" && line.kind !== "belongs_to") return false;
  if (!("entity" in line.from) || kindOf(source, line.from.entity) !== "person") return false;
  const to = kindOf(source, line.to.entity);
  return to === "office" || (to !== null && ORGANISATIONS.has(to));
}

function membership(source: Source, line: Line): Json {
  const valid = validOf(line.valid);
  const isPost = kindOf(source, line.to.entity) === "office";
  return held({
    id: line.id,
    label: titleOf(source, line),
    role: line.role ?? line.capacity,
    person_id: "entity" in line.from ? line.from.entity : null,
    [isPost ? "post_id" : "organization_id"]: line.to.entity,
    start_date: valid.from,
    end_date: valid.to,
    ...from(line.id, lineCitation(line), lineTold(source, line)),
  });
}

// canon:7bexns — Structure and people are exported in Popolo and in FollowTheMoney
export const POPOLO: Format = {
  lists: ["entities", "lines"],
  takes: (record, list) => (list === "entities" ? isOfPeople(record as Entity) : !isOfStructure(record as Line)),
  body: (source, { entities, lines }) => {
    const gathered = gather(source, entities);
    const of = (is: (entity: Entity) => boolean) => entities.filter(is);
    const persons = of(({ kind }) => kind === "person").map((entity) => person(entity, gathered));
    const organizations = of(({ kind }) => ORGANISATIONS.has(kind)).map((entity) => placed(source, entity, gathered));
    const posts = of(({ kind }) => kind === "office").map((entity) => placed(source, entity, gathered));
    const memberships = lines.filter((line) => isMembership(source, line)).map((line) => membership(source, line));
    source.unplaced.push(...lines.filter((line) => !isMembership(source, line)).map((line) => line.id));
    return {
      items: persons.length + organizations.length + posts.length + memberships.length,
      body: { persons, organizations, posts, memberships },
    };
  },
};

// ---- open contracting releases ----

const contractOf = (source: Source, fact: MoneyFact): Entity | null =>
  fact.concerns.map((id) => source.entity(id)).find((entity) => entity?.kind === "contract") ?? null;

/** Whether a fact is of a contracting process: it concerns a contract, and is planned money or money paid. */
const isRelease = (source: Source, fact: MoneyFact): boolean =>
  contractOf(source, fact) !== null && (fact.phase !== "actual" || isPaid(fact));

// The standard's amount is a number: given only where a number says the digits held exactly.
// canon:qfmd7w — An amount is an exact decimal with a currency; no floating-point arithmetic on money
function valueOf(fact: MoneyFact): Json | null {
  const digits = amountOf(fact);
  const amount = Number(digits);
  const plain = (digits ?? "").replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  const isExact = digits !== null && String(amount) === plain;
  return isExact ? held({ amount, currency: fact.figure.currency ?? null }) : null;
}

function release(source: Source, fact: MoneyFact): Json {
  const contract = contractOf(source, fact) as Entity;
  const payer = sideOf(source, fact.id, fact.payer);
  const payee = sideOf(source, fact.id, fact.payee);
  const concerns = source.concerned(fact.id, fact.concerns);
  const named = (id: string | null): Json | null => {
    const entity = id === null ? null : source.entity(id);
    return entity === null ? null : { id: entity.id, name: entity.label };
  };
  const paidBy = named(whoOf(payer));
  const paidTo = named(whoOf(payee));
  const parties = [
    ...(paidBy === null ? [] : [{ ...paidBy, roles: ["payer"] }]),
    ...(paidTo === null ? [] : [{ ...paidTo, roles: ["payee"] }]),
  ];
  const value = valueOf(fact);
  const isPlanned = fact.phase !== "actual";
  const budget = { budget: held({ description: fact.phase, amount: value }) };
  const transaction = held({ id: fact.id, value, payer: paidBy, payee: paidTo });
  return held({
    ocid: `civicsmith-${contract.id}`,
    id: fact.id,
    date: fact.at,
    tag: [isPlanned ? "planning" : "implementation"],
    parties,
    planning: isPlanned ? budget : null,
    contracts: isPlanned
      ? null
      : [{ id: contract.id, title: contract.label, implementation: { transactions: [transaction] } }],
    ...from(
      fact.id,
      [...factCitation(fact), ...entityCitation(contract)],
      factTold(source, fact, payer, payee, concerns),
    ),
  });
}

export const OCDS: Format = {
  lists: ["facts"],
  takes: () => true,
  body: (source, { facts }, { now, team, part }) => {
    source.unplaced.push(...facts.filter((fact) => !isRelease(source, fact)).map((fact) => fact.id));
    const releases = facts.filter((fact) => isRelease(source, fact)).map((fact) => release(source, fact));
    return {
      items: releases.length,
      body: {
        ...held({
          version: "1.1",
          uri: `urn:civicsmith:${source.export}:ocds:${part}`,
          publishedDate: now,
          publisher: team === null ? null : { name: team },
        }),
        releases,
      },
    };
  },
};

// ---- a fiscal data package ----

const FIELDS: Readonly<Record<string, string>> = {
  id: "string",
  amount: "number",
  amount_low: "number",
  amount_high: "number",
  precision: "string",
  currency: "string",
  standing: "string",
  standing_why: "string",
  standing_words: "string",
  standing_passage: "string",
  amount_in_text: "string",
  period_in_text: "string",
  beneath_amount_in_text: "string",
  beneath_period_in_text: "string",
  kind: "string",
  phase: "string",
  stage: "string",
  basis: "string",
  period: "string",
  period_from: "string",
  period_to: "string",
  fiscal_year: "string",
  debt_part: "string",
  balance_class: "string",
  adjusts: "string",
  payer: "string",
  payer_name: "string",
  payee: "string",
  payee_name: "string",
  concerns: "string",
  record: "string",
  citation: "string",
};

function moneyRow(source: Source, fact: MoneyFact): Json {
  const payer = whoOf(sideOf(source, fact.id, fact.payer));
  const payee = whoOf(sideOf(source, fact.id, fact.payee));
  const { figure } = fact;
  const { standing, why, words, passage } = standingOf(source, fact);
  const { on, from: start, to } = periodOf(fact);
  const [found, beneath] = [inTextOf(fact), beneathOf(fact)];
  const range = figure.precision === "range" ? figure : null;
  const nameOf = (id: string | null) => (id === null ? null : (source.entity(id)?.label ?? null));
  return held({
    id: fact.id,
    amount: amountOf(fact),
    amount_low: range?.low ?? null,
    amount_high: range?.high ?? null,
    precision: figure.precision,
    currency: figure.currency ?? null,
    standing,
    standing_why: why,
    standing_words: words,
    standing_passage: passage === null ? null : JSON.stringify(passage),
    amount_in_text: found?.amount ?? null,
    period_in_text: found?.period ?? null,
    beneath_amount_in_text: beneath?.amount ?? null,
    beneath_period_in_text: beneath?.period ?? null,
    kind: fact.kind,
    phase: fact.phase,
    stage: fact.stage,
    basis: fact.basis,
    period: fact.period.period?.value ?? null,
    period_from: start ?? on,
    period_to: to ?? on,
    fiscal_year: fact.period.fiscal?.label ?? null,
    debt_part: fact.debtPart,
    balance_class: fact.balanceClass,
    adjusts: fact.adjusts,
    payer,
    payer_name: nameOf(payer),
    payee,
    payee_name: nameOf(payee),
    concerns: source.concerned(fact.id, fact.concerns).join(" ") || null,
    record: fact.id,
    citation: JSON.stringify(factCitation(fact)),
  });
}

// A dimension of one column.
const dimension = (column: string, more: Json = {}): JsonValue => ({
  attributes: { [column]: { source: column } },
  primaryKey: column,
  ...more,
});

// A measure has one currency, so each currency's facts are a resource and a measure of their own; facts whose source
// states no currency are a resource no measure reads.
export const FISCAL_DATA_PACKAGE: Format = {
  lists: ["facts"],
  takes: () => true,
  body: (source, { facts }) => {
    const byCurrency = new Map<string | null, Json[]>([]);
    for (const fact of facts) {
      const currency = fact.figure.currency ?? null;
      const rows = byCurrency.get(currency) ?? [];
      byCurrency.set(currency, rows);
      rows.push(moneyRow(source, fact));
    }
    const nameOf = (currency: string | null) => `money-${currency?.toLowerCase() ?? "no-currency"}`;
    const measures = [...byCurrency.keys()].flatMap((currency) =>
      currency === null
        ? []
        : [[`amount_${currency.toLowerCase()}`, { source: "amount", resource: nameOf(currency), currency }]],
    );
    return {
      items: facts.length,
      body: {
        profile: "fiscal-data-package",
        name: "money",
        resources: [...byCurrency].map(([currency, data]) => ({
          name: nameOf(currency),
          profile: "tabular-data-resource",
          data,
          schema: { fields: Object.entries(FIELDS).map(([name, type]) => ({ name, type })), primaryKey: ["id"] },
        })),
        model: {
          measures: Object.fromEntries(measures) as Json,
          dimensions: {
            kind: dimension("kind"),
            phase: dimension("phase"),
            period: dimension("period_from", { dimensionType: "datetime" }),
            payer: dimension("payer", { dimensionType: "entity" }),
            payee: dimension("payee", { dimensionType: "entity" }),
          },
        },
      },
    };
  },
};
