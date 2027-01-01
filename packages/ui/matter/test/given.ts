// A determination and what it names, as the ops answer them, from which each test draws a state.
import type { Reading } from "@civicsmith/ui-shell";

export const AT = "2026-10-08T16:12:00.000Z";
export const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
export const NO = (code: string): Reading<never> => ({ is: "refused", refusal: { code }, op: null });

const said = (act: string, words: string) => ({ act, words, gone: null, drafted: null });
const RULE = { document: "INFO-1", address: "c1" };
const LETTER = { document: "INFO-2", address: "c2" };
const covered = {
  covered: { start: { stated: true, date: { value: "2004-07-01", precision: "day" } }, end: { stated: false } },
};
/** What Civicsmith says of the rule, as the program hands it over ready: the screen draws it and words none of it. */
export const SAYS = "THE STATEMENT, WHOLE, AS GIVEN.";
const BY = { list: "list-1", version: 1, sha256: "d" };
export const FORM = {
  of: ["kept"],
  takes: "figure",
  quotes: [{ of: "rule", words: "Any adjustment of the rent requires a vote of the City Council." }],
  kinds: [
    { document: "minutes", calls: "the approved minutes", holds: [], fromBody: true, alone: true, gives: "day" },
    { document: "notice", calls: "the notice", holds: [], fromBody: false, alone: false, gives: "day" },
  ],
  lookedFor: ["approved"],
  day: true,
  votes: null,
  record: null,
  ways: [],
};
const FIGURE = { value: "72000", sign: "+", currency: "USD", precision: "exact" };
export const laid = (id: string, change: object = {}) => ({
  laid: id,
  is: "stands",
  lays: "passage",
  documents: [{ document: "INFO-2", as: "notice" }],
  pieces: [LETTER],
  reads: null,
  asLaid: {
    lays: "passage",
    of: { document: "INFO-2", as: "notice", marks: [], dated: null },
    shows: LETTER,
    day: null,
    votes: null,
  },
  by: "dev",
  at: AT,
  drafted: null,
  brought: null,
  handed: null,
  ...change,
});
/** A search of a record that was laid: the list of its days, one paper, and the words for one term. */
export const look = (id: string) => {
  const paper = (document: string, as: string) => ({ document, as, marks: [], dated: null });
  return laid(id, {
    lays: "look",
    documents: [
      { document: "INFO-1", as: "calendar" },
      { document: "INFO-2", as: "minutes" },
    ],
    asLaid: {
      lays: "look",
      listed: [paper("INFO-1", "calendar")],
      held: [{ day: "2024-03-05", of: paper("INFO-2", "minutes") }],
      terms: [{ term: "name", piece: LETTER }],
    },
  });
};
/** What was read of a question, and the question with what was laid before it. */
export const read = (reads: string, change: object = {}) => ({
  question: "amount",
  reads,
  shown:
    reads === "not_known"
      ? []
      : [{ reads, value: { figure: FIGURE }, day: null, against: { limit: FIGURE }, by: { laid: ["L-1"] } }],
  why: reads === "not_known" ? ["held_unread"] : [],
  missing: [],
  gave: [],
  outranked: [],
  brought: [],
  handed: [],
  ...change,
});
export const question = (reads: string | null, change: object = {}) => ({
  question: "amount",
  asks: "Was the rent adjusted by a vote of the council?",
  form: FORM,
  reads: reads === null ? null : read(reads),
  laid: [laid("L-1")],
  leftOut: [],
  unread: ["INFO-1"],
  sums: [],
  removed: null,
  withheld: false,
  ...change,
});
/** The part of a rule that its list asks about. */
export const PART = { key: "vote", speaksOf: "the vote on the lease", notLookedAt: ["who signed it", "its price"] };
/** An outcome that a rule had before. */
export const HAD_ONCE = {
  outcome: "not_followed",
  list: null,
  part: PART,
  from: AT,
  until: AT,
  moved: "answer",
  by: [],
};
/** What was worked out of a rule by its list. */
export const shows = (is: string, states: object = {}) => ({
  by: BY,
  part: PART,
  worked: {
    states: {
      is,
      restsOn: [],
      bothWays: [],
      compares: null,
      ...(is === "asked_nothing" && { because: ["not_covered"] }),
      ...(is === "no_measure" && { judgments: [] }),
      ...(is === "undetermined" && {
        missing: [
          { needs: { question: "amount" }, why: ["held_unread"], days: ["2024-03-19"], calls: ["the minutes"] },
        ],
      }),
      ...states,
    },
    reads: [],
  },
  sayings: [],
  reaches: [{ record: "The council's minutes", to: "2024-12-31" }],
  stillPartOf: [],
  aboutOthers: 0,
});
/** A rule as it reads by its list. */
export const norm = (reads: string, change: object = {}) => ({
  norm: "STD-1",
  portion: "7.2",
  reads,
  shows: shows(reads),
  dated: { zone: "America/Los_Angeles", days: { first: "2024-03-12", last: "2024-03-12" } },
  says: SAYS,
  had: [],
  answers: [question(reads === "undetermined" ? "not_known" : "yes")],
  asked: [],
  removedSince: 0,
  list: { title: "The Coliseum lease", citation: "Section 7.2", basis: "read on 1 December 2026", laws: [] },
  withheld: false,
  inForce: { answer: "in_force", reason: covered, version: "STD-1" },
  binds: { answer: "binds", restsOn: [{ issued: true }], removed: [] },
  rows: [],
  changed: false,
  ...change,
});
/** A rule of which no outcome is stated, by its code. */
export const none = (code: string, change: object = {}) =>
  norm("undetermined", {
    reads: null,
    shows: { none: code },
    says: null,
    ...(code === "no_list" && { list: null, dated: null, answers: [], rows: ROWS }),
    ...change,
  });
const ROWS = [
  {
    requires: RULE,
    did: { piece: LETTER },
    note: said("n1", "The minutes of 2024 record no vote."),
    removed: [],
    reading: "open",
  },
];
export const determination = (change: object = {}) => ({
  determination: "DETR-1",
  project: "PROJ-1",
  act: {
    event: "EVT-1",
    office: "ENT-1",
    shownBy: [LETTER],
    actors: [{ entity: "ENT-2", role: "signatory" }],
    removed: [],
  },
  rests: [
    { from: "published", at: { case: "CASE-1", edition: 2 }, finding: "INQ-1", checkedAt: null },
    { from: "held", preparation: "PREP-1", as: {}, finding: "INQ-3", version: "v", role: "primary", checkedAt: AT },
  ],
  norms: [norm("not_followed")],
  cause: null,
  causesSaid: [],
  comparison: null,
  standing: { is: "live" },
  supersedes: null,
  lookedAgain: [],
  fell: [],
  curedBy: [],
  cures: [],
  stirred: [],
  seen: "seen-1",
  withheld: false,
  by: "dev",
  at: AT,
  ...change,
});

const content = (document: string, address: string, words: string) => ({
  address,
  document,
  place: { kind: "pages", ref: "page 4", page: 3 },
  hidden: false,
  readInPart: false,
  wordsWider: false,
  machineRead: false,
  typed: false,
  stale: false,
  current: true,
  useLimit: null,
  heldFrom: null,
  text: { words, stretches: [], digest: "d", whole: true },
  attestations: [],
  releases: [],
});
const asked = (id: string, words: string) => ({ question: id, words, state: "open", askedIn: "PROJ-1" });
/** What each op answers of a thing by its id. */
export const THINGS: Readonly<Record<string, (args: Readonly<Record<string, unknown>>) => unknown>> = {
  labels_of: ({ ids }) =>
    (ids as readonly string[]).map((id) => ({
      id,
      label:
        { "ENT-1": "City of Oakland", "ENT-2": "Edward Reiskin", "ENT-3": "Coliseum lease", "ENT-4": "Coliseum lease" }[
          id
        ] ?? null,
      kind: "office",
    })),
  read_entity: ({ entity: id }) => ({
    id,
    identifiers: ["ENT-3", "ENT-4"].includes(String(id))
      ? [{ space: "contract", value: id === "ENT-3" ? "2024-17" : "2024-18" }]
      : [],
  }),
  read_text: () => ({
    items: [
      {
        text: "Any adjustment of the rent requires a vote of the City Council.",
        place: { kind: "pages", ref: "page 4" },
        machineRead: false,
      },
    ],
  }),
  names_of_norms: ({ ids }) =>
    (ids as readonly string[]).map((id) => ({
      id,
      name: { kind: "commitment", citation: "Coliseum lease", superseded: false },
    })),
  read_event: ({ event }) => ({
    id: event,
    kind: "signing",
    when:
      event === "EVT-2"
        ? null
        : event === "EVT-3"
          ? { value: "2024-03-13T02:00", precision: "minute", zone: "UTC" }
          : {
              value: event === "EVT-9" ? "2024-03-11" : event === "EVT-5" ? "2024-05" : "2024-03-12",
              precision: "day",
              zone: "America/Los_Angeles",
            },
    putOff: false,
    status: event === "EVT-4" ? "canceled" : "held",
    concerns: ["ENT-1", "ENT-3"],
    participants: [],
    within: null,
    attestations: [{ id: "a1", by: { datedFact: "DF-1", passage: null } }],
  }),
  read_norm: ({ norm: id }) => ({
    norm: {
      ...{ id, citation: "Coliseum lease", held: { state: "text", text: [{ document: "INFO-1" }] } },
      ...{ basis: null, period: { start: { stated: false }, end: { stated: false } } },
    },
    portions: [{ id: "NRF-1", path: "7.2", passage: { document: "INFO-1", extent: { kind: "pages", ref: "page 4" } } }],
    forces: [],
    whom: { adoptions: [], benchmarks: [{ id: "NBF-1", by: "dev", at: AT }] },
    knownThrough: [],
  }),
  read_content: ({ document, address }) =>
    document === "INFO-1"
      ? content("INFO-1", String(address), "Any adjustment of the rent requires a vote of the City Council.")
      : content(
          "INFO-2",
          String(address),
          "The rent is adjusted as of April 1, 2024. Signed, for the City Administrator.",
        ),
  held_document: ({ document }) => ({
    document,
    name: document === "INFO-1" ? "Coliseum lease, 2004" : "Rent adjustment notice, March 12, 2024",
    address: null,
    uncaptured: null,
  }),
  read_question: ({ question: id }) =>
    asked(
      String(id),
      { "INQ-1": "Were the 2024 rent adjustments made without the vote the lease requires?" }[String(id)] ??
        "Was the shortfall reported to the council?",
    ),
};
export const NO_HARM = { parts: [], totals: [], undetermined: 0, unproven: 0, addressed: "none_recorded" };
export const OWN = [
  { project: "PROJ-1", name: "The Coliseum lease", position: "owner", administrator: false, sight: null, active: true },
];

/** A part of what came of the act, as a member assessed it. */
export const part = (change: object = {}) => ({
  consequence: "HARM-1",
  determination: "DETR-1",
  norm: "STD-1",
  portion: "7.2",
  breachReads: "not_followed",
  part: PART,
  affected: { is: "class", says: said("a-who", "Tenants of the ten buildings"), entity: null },
  measure: { in: "money", currency: "USD" },
  extent: {
    state: "assessed",
    least: "38000",
    most: "41000",
    how: said("a-how", "Rent above the schedule"),
    restsOn: [{ piece: LETTER }],
  },
  period: { from: "2026-04-06", to: null },
  follows: { is: "unproven", question: null },
  addressed: [],
  replaces: null,
  replacedBy: null,
  stirred: [],
  withheld: false,
  by: "dev",
  at: AT,
  ...change,
});
export const harm = (parts: readonly object[], change: object = {}) => ({
  parts,
  totals: [],
  undetermined: 0,
  unproven: parts.length,
  addressed: parts.length === 0 ? "none_recorded" : "not_addressed",
  ...change,
});
export const cure = (by: object, change: object = {}) => ({
  cure: "cure-1",
  breach: "DETR-1",
  norm: "STD-1",
  portion: "7.2",
  part: PART,
  by,
  linkedBy: "dev",
  at: AT,
  why: null,
  ended: null,
  stands: true,
  because: null,
  withheld: false,
  ...change,
});
export const UNDONE = { undone: LETTER, on: "2026-04-20" };
export const pursuedNorm = (now: string, settled: object | null = null) => ({
  norm: "STD-1",
  portion: "7.2",
  now,
  part: PART,
  settled,
});
export const edge = (change: object = {}) => ({
  to: "notification",
  met: true,
  by: [{ determination: "DETR-1" }],
  lacks: [],
  since: "2026-10-01",
  days: 7,
  proposed: true,
  declined: [],
  removed: [],
  ...change,
});
export const escalation = (change: object = {}) => ({
  escalation: "ESCL-1",
  project: "PROJ-1",
  determination: "DETR-1",
  breach: "live",
  pursues: [{ norm: "STD-1", portion: "7.2" }],
  stage: "documentation",
  state: "open",
  reached: [
    { is: "open", at: AT },
    { is: "documentation", at: AT },
  ],
  ended: null,
  endedBy: null,
  with: "dev",
  by: "dev",
  at: AT,
  why: said("e-why", "Ten families pay it each month."),
  stageSince: AT,
  edges: [edge()],
  attached: [],
  evaluations: [],
  unjudged: [],
  exit: { norms: [pursuedNorm("not_followed")], consequences: "none_recorded", mayEnd: null },
  context: [],
  removed: [],
  withheld: false,
  seen: "e-seen",
  ...change,
});
export const facts = {
  act: { event: "EVT-1", office: "ENT-1" },
  norms: [{ norm: "STD-1", portion: "7.2" }],
  actions: [],
  consequences: [],
  cures: [],
  removed: [],
  withheld: false,
};

/** A record of what changed for the better. */
export const success = (change: object = {}) => ({
  success: "GAIN-1",
  project: "PROJ-1",
  matter: { determination: "DETR-1" },
  says: { ...said("s-says", "The rent went back to the schedule"), drafted: { draft: "DR-1", edited: false } },
  on: "2026-05-01",
  shownBy: [{ piece: LETTER }],
  figures: [
    {
      label: said("s-says", "What a tenant pays less each month"),
      from: { fact: "MNY-1", standing: "final", why: null, otherStates: "none_said" },
      value: { figure: FIGURE },
      grade: null,
      removed: [],
    },
  ],
  sequence: null,
  cause: { says: said("s-says", "The council told the office to"), shownBy: [{ question: "INQ-1" }] },
  replaces: null,
  replacedBy: null,
  stirred: [],
  withheld: false,
  by: "dev",
  at: AT,
  ...change,
});
export const CASES = [
  { case: "CASE-1", title: "The Coliseum lease" },
  { case: "CASE-2", title: "The parking lots" },
];
export const carried = (what: object, change: object = {}) => ({
  carried: "act-1",
  case: "CASE-1",
  what,
  determination: "DETR-1",
  on: "2026-05-01",
  says: said("act-1", "The office paid the tenants back"),
  shownBy: [],
  by: "dev",
  at: AT,
  holds: true,
  out: null,
  withheld: false,
  removed: [],
  ...change,
});
/** A fact about money, as a list of them has it. */
export const moneyFact = (change: object = {}) => ({
  id: "MNY-7",
  figure: FIGURE,
  kind: "payment",
  phase: "actual",
  stage: "paid",
  period: { period: { value: "2026-04", precision: "edtf", zone: "America/Los_Angeles" }, fiscal: null },
  standing: { standing: "final", words: "Final", passage: null },
  payer: { stated: true, entity: "ENT-1", fund: null, account: null, asWritten: null, identifier: null },
  payee: { stated: false },
  source: { passage: { document: "INFO-2" } },
  otherStates: [],
  mayBeOne: { facts: [] },
  ...change,
});
