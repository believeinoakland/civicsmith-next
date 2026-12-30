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
