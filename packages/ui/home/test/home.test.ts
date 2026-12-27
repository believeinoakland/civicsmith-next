// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import * as gathering from "@civicsmith/intake-gathering";
import * as review from "@civicsmith/intake-review";
import * as authority from "@civicsmith/kernel-authority";
import * as instance from "@civicsmith/kernel-instance";
import * as members from "@civicsmith/kernel-members";
import * as provenance from "@civicsmith/kernel-provenance";
import * as actionDates from "@civicsmith/slice-action-dates";
import * as citing from "@civicsmith/slice-citing";
import * as content from "@civicsmith/slice-content";
import * as contradictionActs from "@civicsmith/slice-contradiction-acts";
import * as escalation from "@civicsmith/slice-escalation";
import * as followReadings from "@civicsmith/slice-follow-readings";
import * as following from "@civicsmith/slice-following";
import * as importArrivals from "@civicsmith/slice-import-arrivals";
import * as inquiry from "@civicsmith/slice-inquiry";
import * as operations from "@civicsmith/slice-operations";
import * as projectJournal from "@civicsmith/slice-project-journal";
import * as questionReading from "@civicsmith/slice-question-reading";
import * as registerImports from "@civicsmith/slice-register-imports";
import * as reviewCopies from "@civicsmith/slice-review-copies";
import * as standingActs from "@civicsmith/slice-standing-acts";
import * as steps from "@civicsmith/slice-steps";
import * as understanding from "@civicsmith/slice-understanding";
import * as watches from "@civicsmith/slice-watches";
import * as feed from "@civicsmith/ui-feed";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView, together } from "@civicsmith/ui-shell";
import type { Item } from "../src/item.ts";
import { OPS } from "../src/ops.ts";
import { queue } from "../src/queue.ts";
import type { QueueView } from "../src/queue-seen.ts";
import { actsOn } from "../src/queue-several.ts";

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
  assert.deepEqual(
    misnamed(OPS, {
      ...gathering,
      ...review,
      ...authority,
      ...instance,
      ...members,
      ...provenance,
      ...actionDates,
      ...citing,
      ...content,
      ...contradictionActs,
      ...escalation,
      ...followReadings,
      ...following,
      ...importArrivals,
      ...inquiry,
      ...operations,
      ...projectJournal,
      ...questionReading,
      ...registerImports,
      ...reviewCopies,
      ...standingActs,
      ...steps,
      ...understanding,
      ...watches,
      ...feed,
    } as unknown as Parameters<typeof misnamed>[1]),
    [],
  );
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
  door: [{ op: { name: "take_check" }, on: { kind: "task", id: "t-1" } }],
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
  door: [{ op: { name: "take_up_question" }, on: { kind: "question", id: "INQ-1" } }],
  addressed: "all_who_see",
  whose: null,
  setAside: { may: true, projects: ["PROJ-1"] },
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
  door: null,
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
  assert.deepEqual(todo.acts, ["take_check", "snooze_case"]);
  const noticed = drawn(queue, { readings: { feed: page({ items: [NOTICED] }) } });
  for (const key of ["screen.queue.nobody-judged", "screen.queue.new", codeWord("feed", "out_of_sight")])
    assert.ok(noticed.says(key), key);
  assert.ok(
    ["take_up_question", "set_items_aside", "mute_item", "mute_kinds", "looked_at_case"].every((name) =>
      noticed.acts.includes(name),
    ),
  );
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

// canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
test("a contradiction of the record can't be muted or set aside: it says how it is left, and leads to its page", () => {
  const duty = item({
    kind: "machine_duties",
    machineWork: true,
    subject: { kind: "contradiction", id: "CON-1", title: null },
    summary: { code: "to_resolve", values: {} },
    detail: { code: "no_member_acted", values: {} },
    door: [{ op: { name: "say_how_they_differ" }, on: { kind: "contradiction", id: "CON-1" } }],
  });
  const { acts, says } = drawn(queue, { readings: { feed: page({ items: [duty] }) } });
  assert.deepEqual(acts, ["snooze_case"]);
  assert.ok(says("screen.queue.duty-leaves") && says("screen.queue.see-to-it"));
});

// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
test("what a court can reach is said before a member's first act of a kind that takes their words, and not after", () => {
  const feed = page({ items: [item({ door: [{ op: { name: "record_check" }, on: { kind: "task", id: "t-1" } }] })] });
  const court = (told: readonly object[]) => yes({ tell: true, told });
  assert.ok(drawn(queue, { readings: { feed, court: court([]) } }).says("screen.setup.court-says"));
  assert.ok(
    !drawn(queue, { readings: { feed, court: court([{ occasion: "record_check" }]) } }).says("screen.setup.court-says"),
  );
});

// canon:cdr31y — When one act is applied to a selection, each item succeeds or stays in the list with its reason
test("several that are chosen are set aside or muted together, and tasks alone are passed on together", () => {
  const todo = item({
    options: [{ op: { name: "put_task_aside" }, on: { kind: "task", id: "t-1" } }],
  }) as unknown as Item;
  const held = [todo, NOTICED as unknown as Item];
  const chosen = (...picked: readonly string[]) => {
    const { memory } = queue as unknown as Screen<never, object>;
    const view = { memory, readings: { court: WAITING }, offers: () => true, liking: { language: "en" } };
    return actsIn(together(...actsOn(view as unknown as QueueView, held, picked))) as readonly string[];
  };
  assert.deepEqual(chosen("x-1:a"), ["put_task_aside", "forward_task"]);
  assert.deepEqual([...new Set(chosen("x-1:a", "x-2:a"))], ["mute_item", "set_items_aside"]);
});
