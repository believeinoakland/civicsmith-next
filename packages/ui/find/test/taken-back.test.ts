// What Find says of what it found beside its words: that a member took back what they had said they saw, in whichever
// part it is found; what tells two of one name apart; and from a contract that only money concerns, that it does.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading, together } from "@civicsmith/ui-shell";
import { explore } from "../src/explore.ts";
import { hitsOf } from "../src/find-results.ts";
import type { Found, FoundNamed, Searched } from "../src/find-seen.ts";
import { OPS } from "../src/ops.ts";
import { withNames } from "../src/records-said.ts";

const AT = "2027-01-01T00:47:00.000Z";
const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
type Held = {
  readonly each: {
    readonly then: (
      answer: unknown,
    ) => readonly { readonly request: { readonly op: string; readonly args: unknown } }[];
    readonly through: readonly ((read: unknown) => unknown)[];
  };
};
const held = (ask: unknown): Held => ask as Held;

const LANE = { lane: "team", searched: true, order: { by: "relevance" }, next: null, looked: "whole" };
const SEEN = {
  ...{ key: "k", item: "OBS-1", type: "observation", title: null, state: "recorded", project: null, changed: AT },
  ...{ excerpt: null, undetermined: [] },
};
const TEAM = { ...LANE, of: "team", hits: [SEEN, { ...SEEN, key: "q", item: "INQ-1", type: "inquiry" }] };
const PIECE = {
  ...{ document: "OBS-1", place: { kind: "whole", ref: "all of it" }, readInPart: false, wordsWider: false },
  ...{ useLimit: null, hidden: false, machineRead: false },
};
const CONTENT = {
  ...{ ...LANE, lane: "content", of: "content" },
  hits: [{ key: "c", piece: PIECE, excerpt: null, undetermined: [] }],
};
const ACCOUNT = { observation: "OBS-1", by: "ann", withdrawn: null };
const BACK = { ...ACCOUNT, withdrawn: { at: AT, reason: "It was 4471, not 4417." } };
/** What is said of the first thing found in a part. */
function saidOf(lane: object, observations: readonly object[]) {
  const answer = { documents: [], observations } as unknown as Found;
  const [hit] = hitsOf(answer, lane as unknown as Searched, new Map());
  const view = together(hit?.row.beneath ?? null);
  return { keys: keysIn(view) as readonly string[], text: JSON.stringify(view) };
}

// canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
test("what a member took back is told as taken back wherever its words are found, and that this isn't read is told too", () => {
  for (const lane of [TEAM, CONTENT]) {
    const back = saidOf(lane, [BACK]);
    assert.ok(back.keys.includes("screen.find.account-back") && back.text.includes("It was 4471, not 4417."));
    const stands = saidOf(lane, [ACCOUNT]).keys;
    assert.ok(!stands.includes("screen.find.account-back") && !stands.includes("screen.find.account-unread"));
  }
  assert.ok(saidOf(TEAM, []).keys.includes("screen.find.account-unread"));

  // The search tells only of those cited, so each other is read at its owner and stands among them.
  const { each } = held(withNames({ request: {}, through: [], live: false } as never));
  const asked = each.then({ lanes: [TEAM, CONTENT] }).map(({ request }) => request);
  assert.deepEqual(asked, [{ to: "op", op: OPS.readObservation.name, args: { observation: "OBS-1" } }]);
  const [join] = each.through;
  const came = join?.({
    given: { observations: [] },
    each: [yes({ account: BACK }), yes({ labels: [] }), { is: "unreached" }],
  }) as FoundNamed;
  assert.deepEqual(came, { given: { observations: [BACK] }, each: [yes([])] });
});

// canon:b2hfhj — There is one entity per person across every role and every source
test("two subjects of one name are each told by their number and when they were added, and nobody else is", () => {
  const subject = (id: string, label: string, value?: string, aliases: readonly string[] = []) => ({
    ...{ key: id, by: label, undetermined: [] },
    subject: {
      ...{ id, label, kind: "person", aliases, registered: AT, removed: [] },
      identifiers: value === undefined ? [] : [{ space: "person", value }],
    },
  });
  const lane = (...hits: readonly object[]) => ({ ...LANE, lane: "subjects", of: "subjects", hits });
  const [one, two] = [subject("ENT-1", "Tobias Fenn", "P-77"), subject("ENT-2", "tobias fenn")];
  const alike = saidOf(lane(one, two), []);
  assert.ok(alike.keys.includes("screen.subject.added-on") && alike.text.includes("P-77"));
  const aliased = saidOf(lane(one, subject("ENT-2", "T. Fenn", undefined, ["Tobias  Fenn"])), []);
  assert.ok(aliased.keys.includes("screen.subject.added-on"));
  const alone = saidOf(lane(one, subject("ENT-2", "Ana Rao")), []);
  assert.ok(!alone.keys.includes("screen.subject.added-on") && !alone.text.includes("P-77"));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("that nothing is joined is said of a contract only where no money is recorded on it", () => {
  const WALKED = {
    ...{ paths: [], reached: null, level: null, hubs: [], truncated: null, atDepth: [], visited: 1, at: AT, depth: 2 },
    removed: [],
  };
  const around = (kinds: readonly string[], walked: object = WALKED) => {
    const memory = { ...explore.memory, today: "2027-01-01", settings: { kinds, on: null, depth: null } };
    const asked = explore.asks({ subject: "ENT-1", within: null, secret: null }, memory, null, null, () => 0);
    return held(asked.around)
      .each.then(walked)
      .map(({ request }) => request.op);
  };
  assert.deepEqual([around([]), around(["money"]), around(["positions"])], [["money_of"], ["money_of"], []]);
  assert.deepEqual(around([], { ...WALKED, truncated: { bound: "nodes", cut: [] } }), []);

  const said = (...each: readonly Reading<object>[]) => {
    const view = explore.draw({
      address: { subject: "ENT-1", within: null, secret: null },
      ...{ beside: null, me: { member: "ana" }, memory: { ...explore.memory, today: "2027-01-01" } },
      readings: { around: yes({ given: WALKED, each }) },
      ...{ remember: () => undefined, offers: () => true, go: () => undefined, liking: { language: "en" } },
      now: () => Date.parse(AT),
    } as unknown as Parameters<typeof explore.draw>[0]);
    const keys: readonly string[] = keysIn(view);
    return ["nothing-joined", "money-on-it", "money-unread"].filter((one) => keys.includes(`screen.explore.${one}`));
  };
  assert.deepEqual(said(yes({ moneyOn: true })), ["money-on-it"]);
  assert.deepEqual(said(yes({ moneyOn: false })), ["nothing-joined"]);
  assert.deepEqual(said({ is: "unreached" }), ["money-unread"]);
  assert.deepEqual(said(), ["nothing-joined"]);
});
