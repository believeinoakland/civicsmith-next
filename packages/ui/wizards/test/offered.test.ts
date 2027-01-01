// To whom a wizard is offered that leads to what administrators alone can do.
import assert from "node:assert/strict";
import test from "node:test";
import type { MemberFacts } from "@civicsmith/kernel-authority";
import { actsIn, keysIn } from "@civicsmith/ui-shell";
import { BLANK, type WizardsView } from "../src/seen.ts";
import { wizards } from "../src/wizards.ts";
import { walking } from "./desk.ts";

const MEMBER: MemberFacts = {
  member: "ana" as MemberFacts["member"],
  active: true,
  administrator: false,
  founder: false,
  capabilities: ["contribute"],
  expertise: [],
  cover: null,
};
const ADMINISTRATOR: MemberFacts = { ...MEMBER, administrator: true };
const READER: MemberFacts = { ...MEMBER, capabilities: [] };

/** The page, or one wizard of it, before anything it asks was answered. */
function drawn(me: MemberFacts, subject: string | null) {
  const readings = {
    ...{ times: { is: "waiting" }, team: { is: "waiting" }, script: { is: "waiting" } },
    ...{ versions: { is: "waiting" }, history: { is: "waiting" } },
  } as const satisfies WizardsView["readings"];
  const view = wizards.draw({
    address: { subject, within: null, secret: null },
    beside: null,
    me,
    readings,
    memory: BLANK,
    remember: () => {},
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
    team: null,
    now: () => 0,
  });
  const keys = keysIn(view);
  return { acts: actsIn(view), times: (key: (typeof keys)[number]) => keys.filter((one) => one === key).length };
}
const [START, DOES] = ["screen.wizards.start", "screen.wizards.administrator-does"] as const;

// canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
test("only an administrator is offered to say who the team is or to invite, and anybody else reads whose it is", () => {
  const [member, administrator] = [drawn(MEMBER, null), drawn(ADMINISTRATOR, null)];
  assert.deepEqual([member.times(DOES), administrator.times(DOES)], [2, 0]);
  assert.equal(administrator.times(START) - member.times(START), 2);

  // Its steps are read by everybody, and a copy is the team's own.
  const whole = [MEMBER, READER, ADMINISTRATOR].map((me) => drawn(me, "team-identity"));
  assert.deepEqual(
    whole.map(({ acts, times }) => [times(START), times(DOES), times("screen.wizards.team-identity-4-what"), acts]),
    [
      [0, 1, 1, ["copy_wizard_script"]],
      [0, 1, 1, []],
      [1, 0, 1, ["copy_wizard_script"]],
    ],
  );
});

test("the guide starts it for an administrator alone, and marks its page for nobody else", () => {
  const offered = (me: MemberFacts | null) => {
    const { walker, signsIn } = walking();
    signsIn(me);
    walker.start("team-identity");
    return [walker.through("identity").length, walker.now.walk?.wizard.wizard ?? null];
  };
  assert.deepEqual(
    [offered(MEMBER), offered(null), offered(ADMINISTRATOR)],
    [
      [0, null],
      [0, null],
      [1, "team-identity"],
    ],
  );

  // Whoever is made an administrator, or is one no longer, needs no page opened again for it.
  const { walker, signsIn, becomes } = walking();
  signsIn(MEMBER);
  becomes(ADMINISTRATOR);
  assert.notEqual(walker.find("team-identity"), null);
  becomes(MEMBER);
  assert.equal(walker.find("team-identity"), null);
});
