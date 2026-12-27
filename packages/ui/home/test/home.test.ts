// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import * as feed from "@civicsmith/ui-feed";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { queue } from "../src/queue.ts";

const MEMBER = {
  member: "ana",
  active: true,
  administrator: false,
  founder: false,
  capabilities: ["contribute"],
  expertise: [],
  cover: null,
};
const AT = "2026-10-04T16:12:00.000Z";
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const WAITING: Reading<never> = { is: "waiting" };

type Given = { readonly memory?: object; readonly readings?: Readonly<Record<string, Reading<never>>> };
/** A screen as it stands with what is given, by the words it says and the acts it offers. */
function drawn<R, M>(screen: Screen<R, M>, { memory, readings = {} }: Given = {}) {
  const view = screen.draw({
    address: { subject: null, within: null, secret: null },
    beside: null,
    me: MEMBER,
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    now: () => Date.parse(AT),
  } as unknown as ScreenView<R, M>);
  const [keys, acts] = [keysIn(view) as readonly string[], actsIn(view) as readonly string[]];
  return { keys, acts, says: (key: string) => keys.includes(key) };
}

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  assert.deepEqual(misnamed(OPS, feed as unknown as Parameters<typeof misnamed>[1]), []);
});

// ---- the queue ----

const TIPS = { kind: "project", id: "PROJ-1", title: "Lease", state: "active", final: false, depth: 0 };
const item = (over: object) => ({
  id: "x-1:a",
  kind: "check_asked",
  class: "to_do",
  machineWork: false,
  subject: { kind: "document", id: "INFO-1", title: "Minutes" },
  instances: [],
  case: { kind: "project", id: "PROJ-1" },
  homes: { cases: [TIPS], installation: false, unknown: [] },
  summary: { code: "asked", values: { by: "bo", expertise: "law", note: "Clause 4" } },
  detail: { code: "from_owner", values: { by: "bo" } },
  basis: { rests: [{ kind: "document", id: "INFO-1" }], derivation: null },
  door: null,
  options: [],
  raised: AT,
  raisedUnknown: null,
  deadline: null,
  addressed: [{ to: "member", member: "ana" }],
  whose: "mine",
  setAside: { may: false, why: "class_not_set_aside" },
  new: false,
  snoozed: null,
  ...over,
});
const NOTICED = item({
  id: "x-2:a",
  kind: "question_surfaced",
  class: "noticed",
  machineWork: true,
  subject: { kind: "question", id: "INQ-1", title: "Who signed?" },
  homes: { cases: [TIPS], installation: false, unknown: ["out_of_sight"] },
  summary: { code: "surfaced", values: { words: "Who signed?" } },
  detail: { code: "unjudged", values: {} },
  addressed: "all_who_see",
  whose: null,
  new: true,
});
const STATUS = item({
  id: "x-3:a",
  kind: "security_level_high",
  class: "status",
  subject: { kind: "security_level", id: "now", title: null },
  case: "installation",
  homes: { cases: [], installation: true, unknown: [] },
  summary: { code: "level_high", values: {} },
  detail: { code: "above_usual", values: {} },
  addressed: [{ to: "administrators" }],
  whose: null,
});
const source = (failure: string | null) => ({
  producer: "checks",
  owner: "@civicsmith/ui-feed",
  kinds: ["check_asked"],
  failure,
});
const READ = { to_do: "read", noticed: "read", status: "read" };
const page = (over: object = {}) =>
  yes({ items: [], next: null, sources: [source(null)], classes: READ, quieted: 0, ...over });

// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
test("that nothing waits is said where every source answered, and never where one failed", () => {
  const clear = drawn(queue, { readings: { feed: page() } });
  assert.ok(clear.says("screen.queue.nothing") && !clear.says("screen.queue.not-whole"));
  const unsure = drawn(queue, {
    readings: {
      feed: page({ sources: [source("item_producer_unanswered")], classes: { ...READ, to_do: "failed" } }),
    },
  });
  assert.ok(unsure.says("screen.queue.cannot-tell") && unsure.says("screen.queue.not-whole"));
  assert.ok(!unsure.says("screen.queue.nothing"));
});

// canon:6mjkke — Your queue
test("a to-do is somebody's and can't be muted; what was noticed says how, and that nobody judged it; a status leads on", () => {
  const todo = drawn(queue, { readings: { feed: page({ items: [item({})] }) } });
  assert.ok(todo.says(codeWord("feed", "mine")) && todo.says("item.check_asked.says.asked"));
  assert.deepEqual(
    todo.acts,
    [OPS.snoozeCase, OPS.lookedAtCase].slice(0, 1).map((op) => (op as { name: string }).name),
  );
  const noticed = drawn(queue, { readings: { feed: page({ items: [NOTICED] }) } });
  for (const key of ["screen.queue.nobody-judged", "screen.queue.new", codeWord("feed", "out_of_sight")])
    assert.ok(noticed.says(key), key);
  assert.ok(["mute_item", "mute_kinds", "looked_at_case"].every((name) => noticed.acts.includes(name)));
  const status = drawn(queue, { readings: { feed: page({ items: [STATUS] }) } });
  assert.ok(status.says("screen.queue.installation") && status.says("screen.queue.open-security"));
  assert.deepEqual(status.acts, ["mute_item"]);
});

// canon:6mh4f1 — A member's own feed states what it suppresses, and a mute is undone from there
test("what the member put off is held back, and stands beneath with what they muted, each with its undo", () => {
  const { says, acts } = drawn(queue, {
    readings: {
      feed: page({ items: [item({ snoozed: "2026-10-09T07:00:00.000Z" })], quieted: 1 }),
      quieted: yes({
        quiet: [
          { quiet: "case", case: TIPS, until: "2026-10-09T07:00:00.000Z" },
          { quiet: "kind", case: TIPS, kind: "question_surfaced", since: AT, keeps: null },
        ],
      }),
    },
  });
  assert.ok(!says("item.check_asked.says.asked"));
  assert.ok(says("screen.queue.nothing") && says("screen.queue.quieted-below") && says("screen.queue.keeps-untold"));
  assert.deepEqual(acts, ["end_snooze", "end_mute"]);
});

// canon:802szw — A member can ask what they answered; their own forwards, snoozes and set-asides are listed to them alone
// canon:jgjdb8 — The feed carries a bounded list of to-dos recently resolved, each naming who and when
test("what the member answered names nobody it can't tell, and what was lately done says by whom", () => {
  const subject = { kind: "document", id: "INFO-1", title: "Minutes" };
  const { says } = drawn(queue, {
    memory: { shows: "answered" },
    readings: {
      answered: yes({ answered: [{ did: "forwarded", subject, to: null, at: AT }], next: null }),
      resolved: yes({
        resolved: [{ kind: "authority_undetermined", subject, by: "bo", at: AT, undecided: true }],
        more: false,
      }),
    },
  });
  assert.ok(says("screen.queue.to-untold") && says("screen.queue.put-aside-by"));
});
