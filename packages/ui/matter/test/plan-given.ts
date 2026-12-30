// A plan and what it names, as the ops answer them, from which the plan screen is drawn. Each is held to its op's own type,
// its ids as plain text.
import type { Arguments, Reading } from "@civicsmith/ui-shell";
import type { Answer } from "../src/ops.ts";
import type { Plan } from "../src/plan-seen.ts";

const AT = "2026-10-08T16:12:00.000Z";
export const read = <T>(value: Arguments<T>): Reading<T> => ({ is: "read", value: value as T });
const says = (act: string, words: string) => ({ act, words, gone: null, drafted: null });
type Given = Arguments<Plan>;

const DAY = { value: "2026-10-30", precision: "day", zone: "America/Los_Angeles" } as const;
const DUE: Given["options"][number]["dates"][number]["due"] = {
  basisKind: "commitment",
  lawSet: false,
  statedBy: "body",
  due: DAY,
  trace: { basisKind: "commitment", statedBy: "body", date: DAY, runtime: { tz: "2026a", icu: "78" } },
};

const option = (
  id: string,
  summary: string,
  change: Partial<Given["options"][number]> = {},
): Given["options"][number] => ({
  option: id,
  summary: says(`w-${id}`, summary),
  detail: null,
  category: "other",
  serves: ["MATTER-1"],
  to: null,
  dates: [],
  tier: null,
  lobbies: null,
  takesUp: null,
  support: "hypothetical",
  disposition: "open",
  decided: null,
  origin: { from: "member", adopted: null },
  action: null,
  marks: [],
  preparation: [],
  by: "dev",
  at: AT,
  withheld: false,
  ...change,
});
const decided = (by: string, why: string | null) => ({ by, at: AT, why: why === null ? null : says(`d-${why}`, why) });

export const PLAN: Given = {
  plan: "PLAN-1",
  project: "PROJ-1",
  title: says("t", "Repairs: closed is not repaired"),
  state: "open",
  matters: 2,
  suspectedAlone: false,
  closed: null,
  by: "dev",
  at: "2026-10-03T16:12:00.000Z",
  kindsOfWork: ["fixing"],
  about: [
    {
      matter: "MATTER-1",
      about: { question: "INQ-1", state: "open", concluded: false, determinedSince: ["DETR-1"] },
      support: "hypothetical",
      infraction: true,
      live: true,
      wants: says("w", "The city repairs a pothole before it closes the report."),
      stands: "nothing_yet",
      offers: [{ offer: "document" }, { offer: "chance_to_fix", after: null }],
      escalation: null,
      arose: null,
      by: "dev",
      at: AT,
    },
    {
      matter: "MATTER-2",
      about: {
        determination: "DETR-1",
        norm: "NORM-1",
        portion: null,
        reads: "not_followed",
        part: null,
        withheld: false,
        standing: { is: "live" },
        was: null,
      },
      support: "established",
      infraction: true,
      live: true,
      wants: null,
      stands: "acting",
      offers: [{ offer: "document" }, { offer: "chance_to_fix", after: AT }],
      escalation: { escalation: "ESCL-1", stage: "notification", state: "open", ended: null },
      arose: null,
      by: "ana",
      at: AT,
    },
  ],
  options: [
    option("OPTION-1", "Records request: inspection logs", {
      category: "legal",
      tier: "file_with_caution",
      to: { is: "office", office: "ENT-1", heldBy: null },
      disposition: "chosen",
      decided: decided("dev", "First, to see what closed means."),
      action: "ACT-1",
    }),
    option("OPTION-2", "Story with a reporter", {
      category: "awareness",
      to: { is: "press", role: says("r", "City hall reporter"), outlet: "ENT-2", name: null },
      origin: {
        from: "assistant",
        proposal: "WPROP-1",
        run: "RUN-7",
        instructions: ["plan-options 3"],
        uptake: "edited",
        adoptedBy: "ana",
        adoptedAt: AT,
      },
    }),
    option("OPTION-3", "Complaint to the city auditor", {
      category: "legal",
      disposition: "declined",
      decided: decided("ana", "Too early, without the logs."),
    }),
    option("OPTION-4", "Public comment on the draft repair standard", {
      category: "legal",
      to: { is: "office", office: "ENT-1", heldBy: null },
      disposition: "chosen",
      decided: decided("dev", null),
      serves: ["MATTER-1", "MATTER-2"],
      support: "hypothetical",
      dates: [
        {
          date: "D-1",
          says: says("s", "Comments close"),
          basis: null,
          due: DUE,
          onClock: null,
          sourceEnded: null,
          reminder: null,
        },
      ],
      preparation: [
        {
          item: "P-1",
          option: "OPTION-4",
          says: says("p", "Photos of ten closed reports"),
          with: { member: "mai", by: "2026-10-20" },
          stands: "wanted",
          by: "dev",
          at: AT,
        },
      ],
    }),
  ],
  scenarios: [],
  checks: [{ check: "outward_on_suspected", option: "OPTION-4", stands: "holds" }],
  marks: [],
  paused: null,
  rhythm: null,
  closing: null,
  removed: [],
  withheld: false,
  seen: "seen-1",
};
export type PlanGiven = Given;
export const LEGAL: Arguments<Answer<"legalBeside">> = {
  legal: {
    venues: [
      {
        kind: "public_comment",
        bodies: null,
        citation: "Gov. Code § 54954.3",
        basis: "2026-09-01 City Clerk's page",
        name: "City Council",
        how: "In writing, or in person at the meeting.",
      },
    ],
    organizations: [
      {
        name: "East Bay Community Law Center",
        evaluates: ["housing", "public records"],
        defends: null,
        contacts: [{ how: "Telephone", value: "510 555 0100" }],
        basis: "2026-09-01 its own page",
      },
    ],
  },
};

const DUTY = "DUT-1";
/** A scenario of three phases: one started whose checkpoint's day came, one that waits on its answer, and one that waits for a
 *  duty; and one set aside. */
export const SCENARIOS: Given["scenarios"] = [
  {
    scenario: "SCEN-1",
    name: says("sn", "Records first"),
    phases: [
      {
        key: "one",
        name: says("s1", "Ask for the logs"),
        options: ["OPTION-1"],
        starts: { on: "start" },
        started: true,
        on: "2026-10-01",
        sourceEnded: null,
        checkpoint: {
          afterDays: 7,
          condition: says("c1", "The logs show the days of inspection."),
          day: "2026-10-08",
          with: "dev",
          judged: null,
        },
        answersHostile: false,
      },
      {
        key: "two",
        name: says("s2", "Speak at the council"),
        options: ["OPTION-4"],
        starts: { on: "judged", phase: "one", met: true },
        started: false,
        on: null,
        sourceEnded: null,
        checkpoint: {
          afterDays: 30,
          condition: says("c2", "The draft standard names inspections."),
          day: null,
          with: null,
          judged: null,
        },
        answersHostile: false,
      },
      {
        key: "three",
        name: says("s3", "If they refuse"),
        options: [],
        starts: { on: "occurrence", obligation: DUTY, occurrence: null, state: "overdue" },
        started: "undetermined",
        on: null,
        sourceEnded: null,
        checkpoint: null,
        answersHostile: true,
      },
    ],
    aside: null,
    by: "dev",
    at: AT,
    withheld: false,
  },
  {
    scenario: "SCEN-2",
    name: says("sm", "Go public"),
    phases: [
      {
        key: "one",
        name: says("s4", "The story"),
        options: ["OPTION-2"],
        starts: { on: "start" },
        started: true,
        on: "2026-10-01",
        sourceEnded: null,
        checkpoint: {
          afterDays: 1,
          condition: says("c3", "The story ran."),
          day: "2026-10-02",
          with: "dev",
          judged: null,
        },
        answersHostile: false,
      },
    ],
    aside: { by: "ana", at: AT, why: says("sa", "The logs come first.") },
    by: "dev",
    at: AT,
    withheld: false,
  },
];

type SuggestedGiven = Arguments<Answer<"optionProposals">>;
const suggested = (
  proposal: string,
  summary: string,
  change: Partial<SuggestedGiven["proposals"][number]> = {},
): SuggestedGiven["proposals"][number] => ({
  proposal,
  states: {
    plan: "PLAN-1",
    states: {
      summary,
      detail: null,
      category: "grassroots",
      serves: ["MATTER-1"],
      to: { is: "undetermined" },
      dates: [
        {
          says: "Before the committee meets",
          basis: { basis: "dependency", precedes: "EVT-1", lead: 14, why: "The committee reads it first." },
        },
        { says: "Our own day", basis: { basis: "window", date: DAY } },
      ],
      tier: null,
      lobbies: null,
      takesUp: null,
    },
    why: "The committee sees the repair standard before the council does.",
    from: ["INQ-1", "PLAN-0"],
  },
  run: "RUN-7",
  instructions: ["plan-options 3"],
  machine: true,
  by: "ana",
  at: AT,
  became: null,
  ...change,
});
/** What was proposed: by the assistant, one held and one set aside; and one by a member that was taken up. */
export const SUGGESTED: SuggestedGiven = {
  proposals: [
    suggested("WPROP-2", "Ask the public works committee to put repairs on its agenda"),
    suggested("WPROP-3", "Collect photos from every district", {
      became: "set_aside",
      aside: { by: "dev", at: AT, reason: "We have enough photos." },
    }),
    suggested("WPROP-4", "Records request: inspection logs", {
      ...{ machine: false, run: null, instructions: null, by: "mai" },
      became: { option: "OPTION-1" },
      taken: { by: "dev", at: AT },
    }),
  ],
  runs: [
    { run: "RUN-7", at: AT },
    { run: "RUN-5", at: "2026-10-04T16:12:00.000Z" },
  ],
  withheld: false,
};
export const NOTES: Arguments<Answer<"planNotes">> = {
  items: [
    {
      is: "comment",
      on: "OPTION-4",
      says: says("n1", "The clerk takes comments by mail too."),
      by: "mai",
      at: AT,
      historyAt: null,
    },
    { is: "comment", on: null, says: says("n2", "Let us look at this on Friday."), by: "dev", at: AT, historyAt: null },
  ],
  next: null,
  withheld: false,
};
