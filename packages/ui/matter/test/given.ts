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
export const norm = (outcome: string, change: object = {}) => ({
  norm: "STD-1",
  portion: "7.2",
  outcome,
  determined: outcome,
  inForce: { answer: "in_force", reason: covered, version: "STD-1" },
  binds: { answer: "binds", restsOn: [{ issued: true }] },
  rows: [
    {
      requires: RULE,
      did: { piece: LETTER },
      reading: outcome === "compliant" ? "aligns" : "diverges",
      note: said("n1", "The minutes of 2024 record no vote."),
    },
  ],
  disagrees: false,
  questions: outcome === "unclear" ? ["INQ-2"] : [],
  changed: false,
  ...change,
});
export const determination = (change: object = {}) => ({
  determination: "DETR-1",
  project: "PROJ-1",
  act: {
    event: "EVT-1",
    office: "ENT-1",
    shownBy: [LETTER],
    actors: [{ entity: "ENT-2", role: "signatory" }],
  },
  rests: [
    { from: "published", at: { case: "CASE-1", edition: 2 }, finding: "INQ-1", checkedAt: null },
    { from: "held", preparation: "PREP-1", as: {}, finding: "INQ-3", version: "v", role: "primary", checkedAt: AT },
  ],
  norms: [norm("noncompliant")],
  cause: null,
  comparison: null,
  standing: { is: "live" },
  supersedes: null,
  lookedAgain: [],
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
const question = (id: string, words: string) => ({ question: id, words, state: "open", askedIn: "PROJ-1" });
/** What each op answers of a thing by its id. */
export const THINGS: Readonly<Record<string, (args: Readonly<Record<string, unknown>>) => unknown>> = {
  labels_of: ({ ids }) =>
    (ids as readonly string[]).map((id) => ({
      id,
      label: { "ENT-1": "City of Oakland", "ENT-2": "Edward Reiskin" }[id] ?? null,
      kind: "office",
    })),
  names_of_norms: ({ ids }) =>
    (ids as readonly string[]).map((id) => ({
      id,
      name: { kind: "commitment", citation: "Coliseum lease", superseded: false },
    })),
  read_event: ({ event }) => ({
    id: event,
    kind: "signing",
    when: { value: "2024-03-12", precision: "day" },
    putOff: false,
    status: "held",
  }),
  read_norm: ({ norm: id }) => ({
    norm: { id, citation: "Coliseum lease", held: { state: "text", text: [{ document: "INFO-1" }] } },
    portions: [{ id: "NRF-1", path: "7.2" }],
    forces: [],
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
    question(
      String(id),
      { "INQ-1": "Were the 2024 rent adjustments made without the vote the lease requires?" }[String(id)] ??
        "Was the shortfall reported to the council?",
    ),
};
export const NO_HARM = { parts: [], totals: [], undetermined: 0, unproven: 0, addressed: "none_recorded" };
export const OWN = [
  { project: "PROJ-1", name: "The Coliseum lease", position: "owner", administrator: false, sight: null, active: true },
];
