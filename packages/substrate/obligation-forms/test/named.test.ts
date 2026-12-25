// What an obligation's fields name, held to the type of the fields: whether an obligation may be seen goes by it.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { AsJson } from "@civicsmith/substrate-entities";
import {
  type DueBasis,
  namedIn,
  type ObligationFields,
  type ObligationSource,
  type Trigger,
  type TriggerKind,
} from "../contract.ts";

type Sources = { readonly [K in ObligationSource["kind"]]: Extract<ObligationSource, { readonly kind: K }> };
type Triggers = { readonly [K in TriggerKind]: Extract<Trigger, { readonly kind: K }> };
type Dues = { readonly [K in DueBasis["basis"]]: readonly Extract<DueBasis, { readonly basis: K }>[] };

let made = 0;
const entity = () => `ENT-2026-${++made}` as never;
const norm = () => `STD-2026-${++made}` as never;
const cites = () => ({ document: `CAP-2026-${++made}`, extent: { kind: "pdf-page", ref: "page 1", page: 0 } }) as never;
const date = { value: "2026-03-02", precision: "day", zone: "America/Halifax" } as const;

const SOURCES: Sources = {
  norm: { kind: "norm", norm: norm(), path: null },
  court: { kind: "court", norm: norm(), path: null },
  recommendation: { kind: "recommendation", cites: cites(), by: entity() },
  practice: { kind: "practice", statement: "minutes come out on Mondays", cites: [cites(), cites()] },
  dependency: { kind: "dependency", why: "the vote needs it" },
  clause: { kind: "clause", clause: { instrument: "contract/1", version: 1, path: "5" } as never, contract: entity() },
};
const TRIGGERS: Triggers = {
  event: { kind: "event", eventKind: "meeting", entity: entity() },
  recurrence: { kind: "recurrence", rrule: "FREQ=MONTHLY", start: date, zone: date.zone },
  date: { kind: "date", date },
  source: { kind: "source", source: "requests" },
};
const DUES: Dues = {
  rule: [
    { basis: "rule", rule: "reply", office: entity() },
    { basis: "rule", statedBy: "law", norm: norm(), date, cites: cites() },
  ],
  commitment: [
    { basis: "commitment", date, cites: cites() },
    { basis: "commitment", statedBy: "report", date, cites: cites() },
  ],
  window: [{ basis: "window", date }],
  dependency: [{ basis: "dependency", lead: 3 as AsJson<3>, why: "the packet is read first" }],
};

/** Fields in which every part that may be left out is there, and nothing is named twice. */
const whole = (source: ObligationSource, trigger: Trigger, due: DueBasis): Required<ObligationFields> => ({
  modality: "duty",
  obligor: entity(),
  obligee: entity(),
  actingFor: entity(),
  performance: { act: "answer", moneyFacts: ["MNY-2026-1" as never], reaches: [entity(), entity()] },
  source,
  commitsTo: norm(),
  trigger,
  due,
  exceptions: [{ words: "an exempt record", cites: cites() }],
  enforcer: entity(),
  observers: [entity()],
  matter: { proceeding: entity() },
  reported: [{ status: "agrees", cites: cites() }],
  delegation: { norm: norm(), path: null },
  reviews: norm(),
  focus: "PRJ-2026-1" as never,
});

/** Everything a value names, wherever it stands: passages by their document, norms and entities by their ids. */
function namesOf(value: unknown): readonly string[] {
  if (typeof value === "string") return /^(?:ENT|STD)-/.test(value) ? [value] : [];
  if (typeof value !== "object" || value === null) return [];
  if ("document" in value && "extent" in value) return [String(value.document)];
  return Object.values(value).flatMap(namesOf);
}

// canon:0kgfp0 — An obligation holds its modality, obligor, obligee, performance, source, trigger, exceptions, enforcer, observers, matter and reported statuses
test("every passage, norm and entity that the fields hold is answered as named, but the source's own norm and the matter", () => {
  for (const source of Object.values(SOURCES))
    for (const trigger of Object.values(TRIGGERS))
      for (const due of Object.values(DUES).flat()) {
        const fields = whole(source, trigger, due);
        const { passages, normsBeside, entities } = namedIn(fields);
        assert.deepEqual(
          [...passages.map((one) => one.document), ...normsBeside, ...entities].sort(),
          [...namesOf({ ...fields, matter: null, source: "norm" in source ? null : source })].sort(),
          `${source.kind}, ${trigger.kind}, ${due.basis}`,
        );
      }
});
