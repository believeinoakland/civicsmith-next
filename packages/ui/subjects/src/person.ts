// Person: one person, organization, office or other thing the record follows, with what the record holds of it.

import type { IdentifierIs } from "@civicsmith/slice-follow-readings";
import type { Entity } from "@civicsmith/substrate-entities";
import { askApart, askWho, whoSaid, whoWent } from "@civicsmith/ui-apart";
import {
  type Ask,
  called,
  fold,
  heading,
  layout,
  link,
  look,
  type Reading,
  type Screen,
  said,
  state,
  taken,
  together,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { lookForLaw, lookForSource, lookForWhom, NOWHERE } from "./choosing.ts";
import { askRules } from "./due-rules.ts";
import { askStatedOfAll } from "./edition-says.ts";
import { askPlaces } from "./from-places.ts";
import { askOrigins, originSaid } from "./office-origins.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  after,
  bundled,
  documentsOf,
  ELSEWHERE,
  endsOf,
  exploreFrom,
  inLine,
  kindWord,
  moneyAt,
  type Named,
  named,
  namedWith,
  proceedingAt,
  sortOf,
  timelineOf,
  wentIn,
} from "./parts.ts";
import { countDocuments, namedIn } from "./people-rows.ts";
import { askDuties, dutiesOn } from "./person-duties.ts";
import { askEvents, eventsOn } from "./person-events.ts";
import { factsOn, removing } from "./person-facts.ts";
import { followOn } from "./person-follow.ts";
import { askGraph, connectionsOn } from "./person-graph.ts";
import { linesOn, partIn } from "./person-lines.ts";
import { numbersOn } from "./person-numbers.ts";
import { keepsKey, ORIGINS, officesIn, officesOn, whoKey } from "./person-offices.ts";
import { askOutside, outsideOn } from "./person-outside.ts";
import type {
  LinesRead,
  Memory,
  More,
  NamingAsked,
  OfficeAsked,
  Part,
  Reads,
  SourceKey,
  WhomKey,
} from "./person-page.ts";
import { askPowers, powersOn } from "./person-powers.ts";
import { CANDIDATES, othersIn, passagesOf, sameOn } from "./person-same.ts";
import { heldKey, refsKey, saysOn } from "./person-says.ts";
import { sectorOn } from "./person-sector.ts";
import { askStatedNamed } from "./person-stated.ts";
import { addStatement, kindsFor } from "./person-stating.ts";
import { askNorm, BODIES } from "./standard-page.ts";

/** How many stand on a page of each list. Each document one names is asked for by itself, for its name. */
const LINES = 50;
/** How many statements of each of two records are looked through for what both hold: the most one read takes. */
const SHARED = 500;
const OFFICES = 25;
const DOCUMENTS = 25;
const NAMING = 10;
const REGISTERS = 200;
const FOLLOWS = 20;
const REMOVED = 25;

const askLines = (
  entity: string,
  given: {
    readonly kinds: readonly string[] | null;
    readonly direction: "from" | "to" | "both";
    readonly withdrawn: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
): Ask<Named<LinesRead>> =>
  named(look(OPS.linesOf, { entity, ...given }), ({ items }) => ({
    entities: items.flatMap(endsOf),
    documents: items.flatMap(documentsOf),
  }));

/** What one record holds, to be set beside what another does. */
const askHeld = (entity: string): Ask<Named<LinesRead>> =>
  named(
    look(OPS.linesOf, { entity, kinds: null, direction: "from", withdrawn: false, after: null, limit: SHARED }),
    ({ items }) => ({ entities: items.map(({ to }) => to.entity) }),
  );

/** The offices in an organization, with what is asked of each. */
const askOffices = (
  entity: string,
  { turned }: Memory,
  now: () => number,
): { offices: Ask<NonNullable<More["offices"]>>; officeNames: Ask<Named<LinesRead>> } => {
  const given = {
    kinds: ["post_in"],
    direction: "to",
    withdrawn: false,
    after: after(turned.offices),
    limit: OFFICES,
  } as const;
  return {
    officeNames: askLines(entity, given),
    offices: bundled(look(OPS.linesOf, { entity, ...given }), ({ items }) =>
      Object.fromEntries([
        ...(officesIn(items).length === 0
          ? []
          : [[ORIGINS, taken(askOrigins(officesIn(items)), (it): OfficeAsked => ({ origins: it }))] as const]),
        ...officesIn(items).flatMap((office): readonly (readonly [string, Ask<OfficeAsked>])[] => {
          const who = askWho({ id: office as Entity["id"], kind: "office" }, now);
          const keeps = askLines(office, {
            kinds: ["custodian_of", "responsible_for"],
            direction: "from",
            withdrawn: false,
            after: null,
            limit: LINES,
          });
          return [
            ...(who === null ? [] : [[whoKey(office), taken(who, (it): OfficeAsked => ({ who: it }))] as const]),
            [keepsKey(office), taken(keeps, (it): OfficeAsked => ({ keeps: it }))],
          ];
        }),
      ]),
    ),
  };
};

/** What is asked about somebody or something, by what they are. */
// canon:f85s4t — Every fact about a person lives with its one owner
function askMore(
  { id, kind }: Entity,
  memory: Memory,
  now: () => number,
): { readonly [K in keyof More]: Ask<More[K]> } {
  const sort = sortOf(kind);
  const who = askWho({ id, kind }, now);
  const lines = {
    kinds: null,
    direction: "both",
    withdrawn: true,
    after: after(memory.turned.lines),
    limit: LINES,
  } as const;
  return {
    lines: askLines(id, lines),
    // An act that a rule is held against is an office's or a body's, and never a person's.
    ...(sort !== "person" && {
      stated: askStatedOfAll(look(OPS.linesOf, { entity: id, ...lines }), ({ items }) => [
        id,
        ...items.flatMap((line) => partIn(line) ?? []),
      ]),
    }),
    relations: namedWith(
      look(OPS.relationsOf, { entity: id }),
      (all) => ({
        entities: all.flatMap(({ from, to }) => [from, to]),
        documents: all.flatMap(({ cites }) => (cites === null ? [] : [cites.document])),
      }),
      (all) => askStatedNamed(all.map((one) => one.id)),
    ),
    numbers: named(look(OPS.readEntity, { entity: id }), ({ identifiers }) => ({
      documents: identifiers.flatMap(({ basis }) => (basis === null ? [] : [basis.document])),
    })),
    documents: named(
      look(OPS.concerns, { entity: id, after: after(memory.turned.documents), limit: DOCUMENTS }),
      ({ items }) => ({ documents: items.map(({ document }) => document) }),
    ),
    count: countDocuments(id),
    naming: bundled(
      look(OPS.namingDocuments, { entity: id, after: after(memory.turned.naming), limit: NAMING }),
      ({ items }) =>
        Object.fromEntries(
          items.flatMap((document): readonly (readonly [string, Ask<NamingAsked>])[] => [
            [heldKey(document), taken(look(OPS.heldDocument, { document }), (held): NamingAsked => ({ held }))],
            [
              refsKey(document),
              taken(look(OPS.resolutionsFor, { document }), (references): NamingAsked => ({ references })),
            ],
          ]),
        ),
    ),
    events: askEvents(id, memory.turned.events),
    graph: askGraph(id, memory, now),
    removedLines: look(OPS.linesRemovedOf, { entity: id, after: after(memory.turned.removedLines), limit: REMOVED }),
    ...((sort === "office" || sort === "organization") && { places: askPlaces() }),
    ...(BODIES.includes(kind) && {
      outside: askOutside(id),
      powers: askPowers(id, memory.turned.powers, now),
      duties: askDuties(id, memory.turned.duties, now),
    }),
    ...(sort === "office" && { origins: askOrigins([id]) }),
    ...(who !== null && { who }),
    ...(sort === "person" && {
      removedFacts: look(OPS.removedOfPerson, { person: id, after: after(memory.turned.removedFacts), limit: REMOVED }),
      facts: named(look(OPS.personFactsOf, { person: id }), (all) => ({
        documents: all.map(({ cites }) => cites.document),
      })),
      factsWent: taken(look(OPS.personFactsRemoved, { person: id }), ({ removed }) => removed),
      identity: namedWith(
        look(OPS.identityOf, { person: id }),
        (cluster) => ({
          entities: [...("records" in cluster ? cluster.records : []), ...cluster.claims.flatMap(({ a, b }) => [a, b])],
          documents: cluster.claims.flatMap(passagesOf).map(({ document }) => document),
        }),
        (cluster) => othersIn(cluster, id).flatMap((one) => askApart(one, now)),
      ),
      claims: namedWith(
        look(OPS.claimsOfPerson, { person: id }),
        ({ standing, withdrawn }) => {
          const all = [...standing, ...withdrawn];
          return {
            entities: all.flatMap(({ a, b }) => [a, b]),
            documents: all.flatMap(passagesOf).map(({ document }) => document),
          };
        },
        (claims) => othersIn(claims, id).flatMap((one) => askApart(one, now)),
      ),
      // One more than is shown is asked for, to tell whether there are others.
      candidates: named(look(OPS.samePersonCandidates, { person: id, limit: CANDIDATES + 1 }), (all) => ({
        entities: all.map(({ person }) => person),
      })),
    }),
    ...(sort === "organization" && {
      ...askOffices(id, memory, now),
      sectors: named(look(OPS.sectorsOf, { entity: id }), (all) => ({
        documents: all.flatMap(({ basis }) => (basis === null ? [] : [basis.document])),
      })),
      sectorWent: taken(look(OPS.sectorRemoved, { entity: id }), ({ removed }) => removed),
    }),
    ...((sort === "organization" || sort === "person") && {
      follows: look(OPS.follows, {
        which: "all",
        of: null,
        project: null,
        about: id,
        after: after(memory.turned.follows),
        limit: FOLLOWS,
      }),
    }),
  };
}

const SOURCES: readonly SourceKey[] = [
  ...(["state", "tie", "claim-a", "claim-b", "outside", "duty", "names", "sector", "number"] as const),
];
const WHOM: readonly WhomKey[] = ["state", "tie", "claim", "outside"];

/** Who they are today, and in how many documents they are named. */
function underTheName({ entity, more }: Part): ViewPart {
  const { who, count } = more;
  return inLine(
    sortOf(entity.kind) === "person" ? null : kindWord(entity.kind),
    who === undefined || who.is === "waiting"
      ? null
      : who.is === "read"
        ? whoSaid(who.value)
        : said("screen.subject.who-unread"),
    namedIn(count),
  );
}

/** The other views of them that stand. */
// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
const waysOn = ({ entity }: Part): ViewPart =>
  fold(
    "follow",
    "screen.subject.follow-from-here",
    layout(
      "links",
      link(timelineOf([entity.id]), withIcon("timeline", said("screen.subject.timeline-of"))),
      entity.kind === "proceeding"
        ? link(proceedingAt(entity.id), withIcon("case", said("screen.subject.proceeding-of")))
        : null,
      link(moneyAt(entity.id), withIcon("money", said("screen.subject.money-of"))),
      link(exploreFrom(entity.id), withIcon("connection", said("screen.subject.connections-to"))),
      link(ELSEWHERE.registers, withIcon("search", said("screen.people.registers"))),
    ),
  );

// canon:27322k — Person
export const person: Screen<Reads, Memory> = {
  id: "person",
  at: AT.person,
  frame: "working",
  title: "screen.person.title",
  place: "people",
  opens: ["entity"],
  memory: {
    trail: [],
    turned: {
      lines: [],
      offices: [],
      events: [],
      documents: [],
      naming: [],
      follows: [],
      powers: [],
      duties: [],
      removedLines: [],
      removedFacts: [],
    },
    source: {
      ...{ state: NOWHERE, tie: NOWHERE, "claim-a": NOWHERE, "claim-b": NOWHERE, outside: NOWHERE, duty: NOWHERE },
      ...{ names: NOWHERE, sector: NOWHERE, number: NOWHERE },
    },
    whom: { state: NOWHERE, tie: NOWHERE, claim: NOWHERE, outside: NOWHERE },
    law: NOWHERE,
    powerLaw: NOWHERE,
    duty: { law: NOWHERE, event: "", due: "", rule: null },
    outsideOf: "",
    outsideKinds: "",
    stating: "",
    statedBy: "",
    claimBasis: "",
    sectorBy: "",
    ground: "",
    removing: "",
    removed: "",
    stated: "",
    made: {
      ...{ state: 0, tie: 0, claim: 0, alias: 0, body: 0, register: 0, remove: 0, outside: 0, names: 0, sector: 0 },
      number: 0,
    },
    unmatched: [],
    elsewhere: [],
    comparing: false,
    joined: null,
    following: null,
  },
  asks: ({ subject }, memory, _me, _beside, now) => ({
    page: bundled(look(OPS.readEntity, { entity: subject ?? "" }), (entity) => askMore(entity, memory, now)),
    registers: look(OPS.registers, { which: "all", after: null, limit: REGISTERS }),
    ...(memory.following !== null &&
      memory.following !== "incomplete" && {
        toFollow: named(
          look(OPS.identifierSubject, {
            register: memory.following.register,
            is: memory.following.is as IdentifierIs,
            value: memory.following.value,
          }),
          ({ entity }) => ({ entities: entity === null ? [] : [entity] }),
        ),
      }),
    ...(memory.law.words !== "" && memory.law.chosen === null && { law: lookForLaw(memory.law.words) }),
    ...(memory.powerLaw.words !== "" &&
      memory.powerLaw.chosen === null && { powerLaw: lookForLaw(memory.powerLaw.words) }),
    ...(memory.powerLaw.chosen !== null && { powerRule: askNorm(memory.powerLaw.chosen.id) }),
    ...(memory.duty.law.words !== "" &&
      memory.duty.law.chosen === null && { dutyLaw: lookForLaw(memory.duty.law.words) }),
    ...(memory.duty.law.chosen !== null && { dutyRule: askNorm(memory.duty.law.chosen.id) }),
    ...(memory.duty.due === "rule" && { rules: askRules() }),
    ...(memory.elsewhere.length > 0 && {
      elsewhere: look(OPS.labelsOf, { ids: [...new Set(memory.elsewhere.map(({ entity }) => entity))] }),
    }),
    ...(memory.whom.claim.chosen !== null &&
      memory.claimBasis === "corroborated" && {
        ownLines: askHeld(subject ?? ""),
        otherLines: askHeld(memory.whom.claim.chosen.id),
      }),
    ...Object.fromEntries(
      SOURCES.flatMap((key) =>
        memory.source[key].words === "" || memory.source[key].chosen !== null
          ? []
          : [[`source-${key}`, lookForSource(memory.source[key].words)]],
      ),
    ),
    ...Object.fromEntries(
      WHOM.flatMap((key) =>
        memory.whom[key].words === "" || memory.whom[key].chosen !== null
          ? []
          : [[`whom-${key}`, lookForWhom(memory.whom[key].words, kindsFor(memory, key), now)]],
      ),
    ),
  }),
  draw: (view) => {
    const page: Reading<Reads["page"]> = view.readings.page;
    if (page.is !== "read")
      return together(
        heading("screen.person.purpose", "screen.person.title"),
        state(page, () => null),
      );
    const { given: entity, more } = page.value;
    const part: Part = { entity, more, view };
    return together(
      heading(
        "screen.person.purpose",
        { thing: called(entity.label), card: [kindWord(entity.kind)] },
        underTheName(part),
      ),
      wentIn(more.who, whoWent, view.liking.language),
      sortOf(entity.kind) === "office" ? layout("note", originSaid(more.origins, entity.id, more.places)) : null,
      sectorOn(part),
      connectionsOn(part),
      waysOn(part),
      officesOn(part),
      powersOn(part),
      dutiesOn(part),
      outsideOn(part),
      linesOn(part, together(factsOn(part), addStatement(part), followOn(part))),
      numbersOn(part),
      eventsOn(part),
      saysOn(part),
      sameOn(part),
      removing(part),
    );
  },
};
