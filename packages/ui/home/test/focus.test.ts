// What "What happened?" offers of what the team says it looks into, and what the heading says of it.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, type View } from "@civicsmith/ui-shell";
import { home } from "../src/home.ts";
import type { HomeView, Memory } from "../src/home-seen.ts";
import type { Answer } from "../src/ops.ts";

type Said = NonNullable<Answer<"teamDescription">["description"]>;
const WAITING = { is: "waiting" } as const;
const FOCI = ["The harbor", "Pier 7"];
const said = (focus: readonly string[], purpose: string | null = null): Said => ({
  kinds: ["community"],
  ownKind: null,
  focus,
  purpose,
  seenBy: "members",
});

/** Every choice the page offers, by what it holds, whether it stands open, and its press. */
type Door = { readonly holds: string; readonly open: boolean; readonly press: () => void };
type Part = {
  readonly attributes?: { readonly class?: unknown; readonly "aria-expanded"?: unknown };
  readonly on?: { readonly click?: () => void };
};
function doorsIn(part: unknown): readonly Door[] {
  if (typeof part !== "object" || part === null) return [];
  const { attributes, on }: Part = part;
  const press = on?.click;
  return attributes?.class === "mk-door" && press !== undefined
    ? [{ holds: JSON.stringify(part), open: attributes["aria-expanded"] === "true", press }]
    : Object.values(part).flatMap(doorsIn);
}

/** The home of a member who may add to the record and start a project, before anything else it asks was answered. */
function drawn(description: Reading<Answer<"teamDescription">>, memory: Partial<Memory> = {}) {
  const remembered: Partial<Memory>[] = [];
  const view: HomeView = {
    address: { subject: null, within: null, secret: null },
    beside: null,
    me: {
      member: "ana" as NonNullable<HomeView["me"]>["member"],
      active: true,
      administrator: false,
      founder: false,
      capabilities: ["contribute", "create_projects"],
      expertise: [],
      cover: null,
    },
    readings: {
      ...{ feed: WAITING, identity: WAITING, own: WAITING, takingPart: WAITING, listed: WAITING, documents: WAITING },
      ...{ cases: WAITING, actions: WAITING, ai: WAITING, court: WAITING, held: WAITING },
      description,
    },
    memory: { ...home.memory, ...memory },
    remember: (some) => void remembered.push(some),
    offers: () => true,
    go: () => {},
    print: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    choose: () => {},
    device: { own: false, left: null },
    team: null,
    now: () => Date.parse("2026-10-04T16:12:00.000Z"),
  };
  const shown: View = home.draw(view);
  const text = JSON.stringify(shown);
  const keys = keysIn(shown);
  return {
    doors: doorsIn(shown),
    remembered,
    holds: (part: object) => text.includes(JSON.stringify(part).slice(1, -1)),
    says: (key: (typeof keys)[number]) => keys.includes(key),
  };
}
const read = (description: Said | null) => drawn({ is: "read", value: { description } });

const FIVE = ["problem", "person", "payment", "read", "tip"];
const areTheFive = (doors: readonly Door[]): void =>
  assert.deepEqual(
    doors.map(({ holds }) => FIVE.find((one) => holds.includes(`"screen.home.${one}"`))),
    FIVE,
  );

// canon:3dnkaw — Where a team has said what kind it is, the welcome offers its focus first, and nothing is locked or hidden by it
test("what the team looks into is offered first, in its order, and the five others stand after it as they were", () => {
  const { doors, says } = read(said(FOCI));
  assert.deepEqual(
    doors.slice(0, 2).map(({ holds }) => FOCI.filter((focus) => holds.includes(focus))),
    [["The harbor"], ["Pier 7"]],
  );
  areTheFive(doors.slice(2));
  assert.ok(doors.every(({ open }) => !open) && !says("screen.home.you-decide"));

  for (const { doors: usual } of [read(said([])), read(null), drawn(WAITING), drawn({ is: "unreached" })])
    areTheFive(usual);
});

// canon:3dnkaw — Where a team has said what kind it is, the welcome offers its focus first, and nothing is locked or hidden by it
test("one that is chosen leads where a problem does and starts a project's name, and any other choice takes its place", () => {
  const { doors, remembered, holds, says } = drawn(
    { is: "read", value: { description: said(FOCI) } },
    { focused: "Pier 7" },
  );
  assert.deepEqual(
    doors.map(({ open }) => open),
    [false, true, false, false, false, false, false],
  );
  assert.ok(says("screen.home.you-decide") && says("screen.home.way-watch"));
  assert.ok(holds({ name: "project-name-1" }) && holds({ starts: "Pier 7" }) && !holds({ name: "project-name" }));
  for (const at of [0, 1, 2]) doors[at]?.press();
  assert.deepEqual(remembered, [
    { happened: null, focused: "The harbor" },
    { happened: null, focused: null },
    { happened: "problem", focused: null },
  ]);

  // The team has taken it away since.
  const gone = drawn({ is: "read", value: { description: said(["The harbor"]) } }, { focused: "Pier 7" });
  assert.ok(gone.doors.every(({ open }) => !open) && gone.holds({ name: "project-name" }));
});

test("the heading says why the team exists, and what it looks into beside it", () => {
  const both = read(said(FOCI, "Nobody watched the lease."));
  assert.ok(both.holds({ text: "Nobody watched the lease." }) && both.holds({ text: "The harbor" }));
  assert.ok(read(said(FOCI)).holds({ text: "The harbor" }));
});
