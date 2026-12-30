// What the matter's page says of another team's work, and what the plan keeps of forms that are open and of earlier wordings.
import assert from "node:assert/strict";
import test from "node:test";
import type { AcceptedWorkFacts } from "@civicsmith/slice-import";
import type { Arguments } from "@civicsmith/ui-shell";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import type { Answer } from "../src/ops.ts";
import { type Memory, namedByHistory } from "../src/plan-seen.ts";
import { drawn, givenTo, whole } from "./drawn.ts";
import { AT, determination } from "./given.ts";
import { planOn } from "./plan-drawn.ts";
import { PLAN } from "./plan-given.ts";

type Work = Arguments<AcceptedWorkFacts>;
const UNRATED = { state: "unrated", letter: null } as const;
const WORK: Work = {
  manifest: "0".repeat(64),
  address: "https://harbor.example/case/CASE-7",
  strength: { capture: UNRATED, connection: UNRATED, testimony: UNRATED },
  team: "Harbor Watch",
  case: "CASE-7",
  edition: 3,
  shown: "shown",
  recreated: "recreated",
  missing: [],
  caveats: [],
  accepted: { by: "ana", credit: "team", at: AT, reason: "We read its letters too." },
  openIssues: [],
  raised: [],
  taken: [],
  says: {
    identity: {
      team: { slug: "harbor-watch", displayName: null },
      domain: null,
      logo: null,
      stake: { says: "Two of us rent at the harbor.", since: AT },
    },
    matterStake: "stake_none",
    address: "https://harbor.example",
    readAt: AT,
  },
};
const restingOn = (work: Work) => {
  const rests = [
    {
      from: "accepted",
      finding: { kind: "imported_finding", imported: "IMP-1", edition: 3, finding: "INQ-9" },
      work,
    },
  ];
  return drawn(matter, {
    subject: "DETR-1",
    readings: { judged: whole({ determination: determination({ rests }) }, namedByJudged([])) },
  });
};

// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
test("what stands by another team's case names that team, the case, its edition and the stake it declares", () => {
  const { text, says } = restingOn(WORK);
  assert.ok(text.includes("Harbor Watch"));
  assert.ok(text.includes('"values":{"case":"CASE-7","edition":3}'));
  assert.ok(says("screen.letter.their-stake"));
  assert.ok(text.includes("Two of us rent at the harbor."));
  // That nothing was found is never said as that nothing was declared.
  const unread = restingOn({ ...WORK, says: null });
  assert.ok(unread.says("screen.letter.no-stake-read"));
  assert.ok(!unread.says("screen.letter.their-no-stake"));
});

// canon:343836 — A write over a stale base is never silently applied
test("opening the form of one text leaves that of another as it is", () => {
  const kept: Partial<Memory>[] = [];
  const press = (memory: Partial<Memory>, name: string): void =>
    givenTo<{ readonly does: () => void }>(
      planOn({}, "joined", memory, (change) => void kept.push(change)).view,
      name,
    ).does();
  press({}, "reword-title");
  press(kept[0] ?? {}, `reword-wants-${PLAN.about[0]?.matter}`);
  const both = planOn({}, "joined", kept[1]).fields.map(({ name }) => name);
  assert.ok(both.includes("title-0"));
  assert.ok(both.includes("wants-MATTER-1-1"));
});

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
test("what an earlier wording names is asked for, though the plan names it no more", () => {
  const says = (words: string) => ({ act: "A-1", words, gone: null, drafted: null });
  const deed = { decision: false, by: "ana", at: AT, wrote: null };
  const history: Arguments<Answer<"planHistory">> = {
    items: [
      {
        ...{ act: "A-1", did: "option_written", on: "OPTION-1", ...deed },
        put: {
          option: {
            ...{ summary: says("Write to the board"), detail: null, category: "legal", serves: [], tier: null },
            ...{ takesUp: null, dates: [], lobbies: { restores: "STD-9" }, to: { is: "office", office: "ENT-9" } },
          },
        },
      },
      {
        ...{ act: "A-2", did: "matter_determined", on: "MATTER-2", ...deed },
        put: { about: null, was: { question: "INQ-9" } },
      },
      {
        ...{ act: "A-3", did: "scenario_laid_out", on: "SCEN-1", ...deed },
        put: {
          name: says("First layout"),
          phases: [
            {
              ...{ key: "one", name: says("If they refuse"), options: [], answersHostile: true, checkpoint: null },
              starts: { on: "occurrence", obligation: "DUT-9", occurrence: null, state: "overdue" },
            },
          ],
        },
      },
    ],
    next: null,
    withheld: false,
  };
  assert.deepEqual(namedByHistory(history as Answer<"planHistory">), {
    labels: ["ENT-9"],
    norms: ["STD-9"],
    questions: ["INQ-9"],
    duties: ["DUT-9"],
  });
});
