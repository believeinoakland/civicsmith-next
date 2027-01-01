// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord, words } from "@civicsmith/edge-words";
import * as gathering from "@civicsmith/intake-gathering";
import * as review from "@civicsmith/intake-review";
import * as text from "@civicsmith/intake-text";
import * as authority from "@civicsmith/kernel-authority";
import * as credentials from "@civicsmith/kernel-credentials";
import * as instance from "@civicsmith/kernel-instance";
import * as members from "@civicsmith/kernel-members";
import * as provenance from "@civicsmith/kernel-provenance";
import * as action from "@civicsmith/slice-action";
import * as actionDates from "@civicsmith/slice-action-dates";
import * as aiAccounts from "@civicsmith/slice-ai-accounts";
import * as citing from "@civicsmith/slice-citing";
import * as content from "@civicsmith/slice-content";
import * as contradictionActs from "@civicsmith/slice-contradiction-acts";
import * as escalation from "@civicsmith/slice-escalation";
import * as find from "@civicsmith/slice-find";
import * as followReadings from "@civicsmith/slice-follow-readings";
import * as following from "@civicsmith/slice-following";
import * as guides from "@civicsmith/slice-guides";
import * as importArrivals from "@civicsmith/slice-import-arrivals";
import * as inquiry from "@civicsmith/slice-inquiry";
import * as operations from "@civicsmith/slice-operations";
import * as projectJournal from "@civicsmith/slice-project-journal";
import * as projects from "@civicsmith/slice-projects";
import * as publicRead from "@civicsmith/slice-public-read";
import * as questionReading from "@civicsmith/slice-question-reading";
import * as registerImports from "@civicsmith/slice-register-imports";
import * as reviewCopies from "@civicsmith/slice-review-copies";
import * as standingActs from "@civicsmith/slice-standing-acts";
import * as steps from "@civicsmith/slice-steps";
import * as understanding from "@civicsmith/slice-understanding";
import * as watches from "@civicsmith/slice-watches";
import * as obligations from "@civicsmith/substrate-obligations";
import * as feed from "@civicsmith/ui-feed";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView, together } from "@civicsmith/ui-shell";
import { elsewhere } from "../src/elsewhere.ts";
import { glossary } from "../src/glossary.ts";
import { recordsRequests } from "../src/help-records-requests.ts";
import { home } from "../src/home.ts";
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
  capabilities: ["contribute", "create_projects"],
  expertise: [],
  cover: null,
};
const AT = "2026-10-04T16:12:00.000Z";
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const WAITING: Reading<never> = { is: "waiting" };

type Given = {
  readonly me?: object;
  readonly mayStart?: boolean;
  readonly memory?: object;
  readonly readings?: Readonly<Record<string, Reading<never>>>;
};
/** A screen as it stands with what is given, by the words it says and the acts it offers. */
function drawn<R, M>(screen: Screen<R, M>, { me, mayStart = true, memory, readings = {} }: Given = {}) {
  const view = screen.draw({
    address: { subject: null, within: null, secret: null },
    beside: null,
    me: { ...MEMBER, ...me },
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (given, name: string) => given[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: ({ name }: { name: string }) => mayStart || name !== "create_project",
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
      ...text,
      ...authority,
      ...credentials,
      ...instance,
      ...members,
      ...provenance,
      ...action,
      ...actionDates,
      ...aiAccounts,
      ...citing,
      ...content,
      ...contradictionActs,
      ...escalation,
      ...find,
      ...followReadings,
      ...following,
      ...guides,
      ...importArrivals,
      ...inquiry,
      ...operations,
      ...projectJournal,
      ...projects,
      ...publicRead,
      ...questionReading,
      ...registerImports,
      ...reviewCopies,
      ...standingActs,
      ...steps,
      ...understanding,
      ...watches,
      ...obligations,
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
  detail: { code: "asked_by", values: { by: "bo" } },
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
/** A to-do that names no act of its own, and an invitation to a project. */
const TO_END = item({ id: "x-4:a b", kind: "copy_left_behind", door: "general_resolve" });
const INVITED = item({
  id: "x-5:a",
  kind: "project_invited",
  subject: { kind: "project", id: "PROJ-2", title: "Lease" },
  summary: { code: "invited", values: { by: "bo", project: "Lease" } },
  door: [{ op: { name: "join_project" }, on: { kind: "project", id: "PROJ-2" } }],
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
  // That nobody took it up is no way of finding it, and is said once.
  assert.ok(noticed.says("screen.queue.how-untold"));
  assert.equal(noticed.keys.filter((key) => key === "item.question_surfaced.says.unjudged").length, 1);
  const status = drawn(queue, { readings: { feed: page({ items: [STATUS] }) } });
  assert.ok(status.says("screen.queue.installation") && status.says("screen.queue.open-security"));
  assert.deepEqual(status.acts, ["mute_item"]);
});

// canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
// canon:yf9zdg — While a vote to remove an administrator is open, every administrator sees who began it, the reason given and who has voted
test("a vote to remove an owner or an administrator is the member's to cast, and says of a reason that was removed for good that it was", () => {
  const seen = (who: "owner" | "administrator", reason: string | null) => {
    const values = { who: "ana", by: "bo", project: "Lease", acted: 1, needed: 2, reason };
    const door = [{ op: { name: `vote_${who}_removal` }, on: { kind: "project", id: "PROJ-1" } }];
    const vote = item({ kind: "ballot_open", summary: { code: `${who}_removal`, values }, door });
    return drawn(queue, { readings: { feed: page({ items: [vote] }) } });
  };
  for (const who of ["owner", "administrator"] as const) {
    const held = seen(who, "Absent since May.");
    assert.ok(held.acts.includes(`vote_${who}_removal`) && !held.says("screen.shell.expunged"));
    assert.ok(seen(who, null).says("screen.shell.expunged"));
  }
});

// canon:xr00fe — A later administrator needs the endorsement of every existing one
test("a proposal of an administrator is agreed to on Members, which tells first what links were used on a member's account", () => {
  const seen = (kind: string) => {
    const door = [{ op: { name: "endorse_administrator" }, on: { kind, id: "The surveyor" } }];
    const subject = { kind, id: "The surveyor", title: null };
    const values = { who: "The surveyor", by: "bo", acted: 1, needed: 2 };
    const vote = item({ kind: "ballot_open", subject, summary: { code: "administrator_proposed", values }, door });
    const { acts, says } = drawn(queue, { readings: { feed: page({ items: [vote] }) } });
    return [acts.includes("endorse_administrator"), says("screen.queue.see-to-it")];
  };
  for (const kind of ["invitee", "member"]) assert.deepEqual(seen(kind), [false, true], kind);
});

// canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
test("a question nobody took up is marked so wherever an item names it", () => {
  const surfaced = { kind: "question", id: "INQ-1", title: "Who signed?", state: "surfaced", final: false, depth: 0 };
  const feed = page({ items: [item({ homes: { cases: [surfaced], installation: false, unknown: [] } })] });
  assert.ok(drawn(queue, { memory: { order: "raised" }, readings: { feed } }).says("screen.queue.not-taken-up"));
  const quiet = [{ quiet: "case", case: surfaced, until: AT }];
  assert.ok(drawn(queue, { readings: { feed: page(), quieted: yes({ quiet }) } }).says("screen.queue.not-taken-up"));
});

// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
test("an item about something without a title names it by its values, or says that it can't be told which it is", () => {
  const paused = (of: string | null) =>
    drawn(queue, {
      readings: {
        feed: page({
          items: [
            item({
              kind: "register_standing_paused",
              subject: { kind: "register_import", id: "r-1", title: null },
              summary: { code: "import", values: { of } },
              detail: { code: "member_gone", values: { of } },
              door: null,
            }),
          ],
        }),
      },
    });
  assert.ok(paused("Payments").says("screen.queue.about") && !paused("Payments").says("screen.queue.unnamed"));
  assert.ok(paused(null).says("screen.queue.unnamed"));
});

// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
test("something followed is stopped only once it is read that no other work relies on it", () => {
  const paused = item({
    kind: "follow_paused",
    subject: { kind: "follow", id: "FOL-1", title: "Port board" },
    summary: { code: "follow", values: {} },
    detail: { code: "member_gone", values: {} },
    door: [{ op: { name: "stop_follow" }, on: { kind: "follow", id: "FOL-1" } }],
  });
  const acts = (memory: object, follows?: object) =>
    drawn(queue, {
      memory,
      readings: { feed: page({ items: [paused] }), ...(follows && { follows: yes(follows) }) },
    }).acts.filter((name) => name === "stop_follow").length;
  const opened = { opened: { is: "follow", item: paused.id } };
  const read = (reliedOn: boolean) => ({ items: [{ follow: "FOL-1", reliedOn }], next: null });
  assert.deepEqual([acts({}), acts(opened, read(true)), acts(opened, read(false))], [0, 0, 1]);
});

// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
test("a paused watch is stopped only once it is read that no other work relies on it, a sweep at once", () => {
  const paused = (code: string) =>
    item({
      kind: "act_paused",
      subject: { kind: "standing_act", id: "W-1", title: "https://a.example" },
      summary: { code, values: {} },
      detail: { code: "member_gone", values: { member: "bo" } },
      door: [{ op: { name: "stop_act" }, on: { kind: "standing_act", id: "W-1" } }],
    });
  const shown = (code: string, watch?: object) =>
    drawn(queue, {
      memory: watch === undefined ? {} : { opened: { is: "watch", item: paused(code).id, watch: "W-1" } },
      readings: { feed: page({ items: [paused(code)] }), ...(watch && { watch: yes(watch) }) },
    });
  const stops = (...given: Parameters<typeof shown>) => shown(...given).acts.includes("stop_act");
  assert.deepEqual(
    [stops("sweep"), stops("watch"), stops("watch", { reliedOn: true }), stops("watch", { reliedOn: false })],
    [true, false, false, true],
  );
  assert.ok(shown("watch", { reliedOn: true }).says("screen.watched.relied-on"));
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
        resolved: [{ item: null, kind: "authority_undetermined", subject, by: "bo", at: AT, undecided: true }],
        more: false,
      }),
    },
  });
  assert.ok(says("screen.queue.to-untold") && says("screen.queue.put-aside-by"));
});

// canon:aaf77f — A surface never infers a To-do's resolving act from its class
test("a to-do is marked done where it says that it leaves so, and an invitation is answered by joining", () => {
  const { acts } = drawn(queue, { readings: { feed: page({ items: [TO_END, INVITED] }) } });
  assert.deepEqual([...new Set(acts)], ["mark_items_done", "join_project", "snooze_case"]);
  const asked = item({ id: "feed-10:w", kind: "work_asked", door: "general_resolve" });
  const start = { op: { name: "start_assistant_on" }, on: null };
  const offers = (over: object) =>
    drawn(queue, { readings: { feed: page({ items: [{ ...asked, ...over }] }) } }).acts.filter(
      (op) => op !== "snooze_case",
    );
  assert.deepEqual(
    [offers({}), offers({ options: [start] })],
    [["mark_items_done"], ["mark_items_done", start.op.name]],
  );
  // What another asked for is taken by one press; whoever has it lets it go, or passes it on.
  const [take, pass, letGo] = ["take_asked", "forward_asked", "let_go_asked"].map((name) => ({
    op: { name },
    on: null,
  }));
  assert.deepEqual(offers({ kind: "work_to_take", class: "status", door: null, whose: null, options: [take] }), [
    "take_asked",
    "mute_item",
    "mute_kinds",
  ]);
  assert.deepEqual(offers({ options: [pass, letGo] }), ["mark_items_done", "forward_asked", "let_go_asked"]);
  // What waits in the assistant's panel leads there: its own to-do about a run, and work it was given.
  const leads = (over: object) =>
    drawn(queue, { readings: { feed: page({ items: [{ ...asked, ...over }] }) } }).says("screen.shell.open-assistant");
  const answer = [{ op: { name: "answer_run_wait" }, on: null }];
  const waiting = { detail: { code: "run_estimate", values: {} } };
  assert.deepEqual([leads({ kind: "run_waits", door: answer }), leads(waiting), leads({})], [true, true, false]);
  const lately = (resolved: readonly object[], more = false) =>
    drawn(queue, { memory: { shows: "answered" }, readings: { resolved: yes({ resolved, more }) } });
  const done = { kind: "copy_left_behind", subject: TO_END.subject, by: "bo", at: AT, undecided: false };
  assert.deepEqual(lately([{ ...done, item: TO_END.id }]).acts, ["take_back_done"]);
  assert.deepEqual(lately([{ ...done, item: null }]).acts, []);
  // Where not everything could be read, it isn't said that nothing was done.
  assert.ok(lately([]).says("screen.queue.lately-none") && !lately([], true).says("screen.queue.lately-none"));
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
  // Setting aside is an act of the queue alone, so the home doesn't warn of it.
  const readings = { feed: page({ items: [NOTICED] }), court: court([]) };
  assert.ok(drawn(queue, { readings }).says("screen.setup.court-says"));
  assert.ok(!drawn(home, { mayStart: false, readings }).says("screen.setup.court-says"));
});

// canon:mx7hf5 — Every item carries a kind, class, subject, case, summary, detail, basis, options, when raised and any deadline
test("an item of which it isn't known since when it stands says so, and not again what it says", () => {
  const says = { code: "dates_of_one_who_left", values: { member: "bo", dates: 2 } };
  const left = item({
    kind: "action_dates_left",
    class: "status",
    subject: { kind: "member", id: "bo", title: "bo" },
    ...{ summary: says, detail: says, door: null, addressed: [{ to: "administrators" }], whose: null },
    ...{ raised: null, raisedUnknown: "dates_of_one_who_left" },
  });
  const { keys } = drawn(queue, { readings: { feed: page({ items: [left] }) } });
  assert.ok(keys.includes("screen.queue.since-untold"));
  assert.equal(keys.filter((key) => key === "item.action_dates_left.says.dates_of_one_who_left").length, 1);
});

// canon:cdr31y — When one act is applied to a selection, each item succeeds or stays in the list with its reason
test("several that are chosen are set aside or muted together, and tasks alone are passed on together", () => {
  const todo = item({
    options: [{ op: { name: "put_task_aside" }, on: { kind: "task", id: "t-1" } }],
  }) as unknown as Item;
  const held = [todo, NOTICED as unknown as Item, TO_END as unknown as Item];
  const chosen = (...picked: readonly string[]) => {
    const { memory } = queue as unknown as Screen<never, object>;
    const view = { memory, readings: { court: WAITING }, offers: () => true, liking: { language: "en" } };
    return actsIn(together(...actsOn(view as unknown as QueueView, held, picked))) as readonly string[];
  };
  assert.deepEqual(chosen("x-1:a"), ["put_task_aside", "forward_task"]);
  assert.deepEqual([...new Set(chosen("x-1:a", "x-2:a"))], ["mute_item", "set_items_aside"]);
  assert.deepEqual(chosen("x-1:a", "x-4:a b"), ["mark_items_done"]);
});

// ---- the home ----

const own = (position: string, project = "PROJ-1") => ({
  project,
  name: "Lease",
  position,
  administrator: false,
  sight: "hidden",
  active: true,
});
const owns = (...given: readonly object[]) => yes({ given, each: [] });
const directory = (...entries: readonly object[]) => yes({ entries, limit: 5, more: false, after: null });
const HOME = {
  feed: page(),
  identity: yes({ shown: { team: { slug: "lake", displayName: "Lakeshore" } } }),
  description: yes({ description: null }),
  own: owns(own("joined")),
  takingPart: owns(own("joined")),
  listed: directory(),
  documents: yes({ total: 12, awaitingReview: 0 }),
  cases: yes({ cases: [] }),
  actions: yes({ ours: 0, theirs: 0, replied: 0 }),
  ai: yes({ decide: ["rosa"], accounts: [] }),
};
const atHome = ({ readings, ...given }: Given = {}) => drawn(home, { ...given, readings: { ...HOME, ...readings } });

// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
test("a member with nothing waiting sees no reading at zero and no empty part of the home", () => {
  const limit = (used: number) => ({
    amount: { in: "tokens", most: 1000 },
    used: { in: "tokens", most: used },
    ...{ covers: "all", counts: "everyone", measurable: true, per: "month", unstated: null },
  });
  const ai = yes({ decide: ["rosa"], accounts: [{ name: "Team", way: "key", on: true, limits: [limit(0)] }] });
  const { says } = atHome({ readings: { ai } });
  assert.ok(says("screen.home.documents") && says("screen.projects.title") && says("screen.home.happened"));
  for (const key of [
    "screen.home.needs-you",
    "screen.home.needs-team",
    "screen.home.news",
    "screen.home.documents-unlooked",
    "screen.home.area-action",
    "screen.home.area-members",
    "screen.home.area-administration",
    "screen.home.welcome",
    "screen.projects.listed",
  ])
    assert.ok(!says(key), key);
});

// canon:8mank3 — Your team's home
test("what waits stands in one place each, with its act, and what can't wait above it", () => {
  const items = [item({ deadline: { day: "2026-10-05" } }), NOTICED, { ...STATUS, new: true }, INVITED];
  const { says, acts } = atHome({
    readings: { feed: page({ items }), own: owns(own("joined"), own("invited", "PROJ-2")) },
  });
  for (const key of [
    "screen.home.due-soon",
    "screen.home.needs-you",
    "screen.home.needs-team",
    "screen.home.news",
    "screen.home.need-you",
  ])
    assert.ok(says(key), key);
  assert.deepEqual(
    ["join_project", "take_check", "take_up_question"].map((name) => acts.filter((one) => one === name).length),
    [1, 1, 1],
  );
});

// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
test("what waits for somebody stands under what needs the team, with whose move it is, though a member is told by name", () => {
  const values = { milestone: "File", day: "2026-10-01" };
  const overdue = item({
    kind: "milestone_overdue",
    class: "status",
    subject: { kind: "milestone", id: "m-1", title: "File" },
    summary: { code: "overdue", values },
    detail: { code: "overdue", values },
    door: null,
    whose: null,
  });
  const key = item({
    kind: "key_pending",
    class: "status",
    subject: { kind: "signing_key", id: "k-1", title: null },
    summary: { code: "pending", values: { member: "bo" } },
    detail: { code: "from_member", values: { member: "bo" } },
    door: null,
    addressed: [{ to: "administrators" }],
    whose: null,
  });
  for (const [one, move] of [
    [overdue, "screen.queue.our-move"],
    [key, "screen.queue.move-administrators"],
  ] as const) {
    const { says } = atHome({ readings: { feed: page({ items: [one] }) } });
    assert.ok(says("screen.home.needs-team") && says(move), move);
  }
  // What was noticed is given to all who may see it, and is this member's only where it names them.
  const passed = (member: string) => {
    const said = { code: "date_passed", values: { day: "2026-10-01" } };
    const one = item({
      kind: "action_date_passed",
      class: "noticed",
      subject: { kind: "action", id: "ACT-1", title: "Ask" },
      ...{ summary: said, detail: said, door: null, addressed: [{ to: "member", member }], whose: null },
      options: [{ op: { name: "settle_clock" }, on: { kind: "action_date", id: "d-1" } }],
    });
    return atHome({ readings: { feed: page({ items: [one] }) } }).says;
  };
  assert.ok(passed("ana")("screen.home.needs-you") && passed("ana")(codeWord("feed", "mine")));
  assert.ok(passed("bo")("screen.home.needs-team") && passed("bo")("screen.queue.move-member"));
  assert.ok(!passed("bo")("screen.home.needs-you") && !passed("bo")(codeWord("feed", "mine")));
});

// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
test("an area of which a source failed stands and says so, and no other does for it", () => {
  const sources = [{ ...source("item_producer_threw"), kinds: ["action_date_reminder"] }];
  const { keys, says } = atHome({
    readings: { feed: page({ sources, classes: { ...READ, to_do: "failed" } }) },
  });
  assert.ok(says("screen.home.area-action"));
  assert.equal(keys.filter((key) => key === "screen.home.needs-untold").length, 1);
});

// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
test("where a source failed or a read was refused, the home says so, and never that nothing needs the member", () => {
  const { says } = atHome({
    readings: {
      feed: page({ sources: [source("item_producer_threw")], classes: { ...READ, to_do: "failed" } }),
      actions: { is: "unreached" },
    },
  });
  assert.ok(says("screen.queue.not-whole") && says("screen.project-dashboard.glance-unread"));
  assert.ok(!says("screen.shell.block-quiet"));
  // An invitation is told by the projects, and stands though the feed can't be read.
  const unread = atHome({
    readings: { feed: { is: "unreached" }, own: owns(own("joined"), own("invited", "PROJ-2")) },
  });
  assert.ok(unread.acts.includes("join_project"));
  // By its item, it stands where the projects can't be read, or don't draw it since its project is closed.
  for (const projects of [
    { is: "unreached" } as const,
    owns(own("joined"), { ...own("invited", "PROJ-2"), active: false }),
  ])
    assert.ok(atHome({ readings: { feed: page({ items: [INVITED] }), own: projects } }).acts.includes("join_project"));
  const held = yes({
    items: [{ held: { mediaType: "image/jpeg" } }, { held: { mediaType: "text/html" } }],
    next: null,
  });
  assert.ok(atHome({ readings: { held } }).says("screen.project-dashboard.photos"));
  const others = yes({ items: [{ held: { mediaType: "text/html" } }], next: "p-2" });
  assert.ok(atHome({ readings: { held: others } }).says("screen.home.photos-untold"));
  assert.ok(atHome({ readings: { held: { is: "unreached" } } }).says("screen.home.photos-unread"));
});

// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
test("a member in no project is welcomed and shown the ways into one, or who can help where there is none", () => {
  const readings = {
    own: owns(own("invited")),
    listed: directory(
      { project: "PROJ-2", name: "Trees", request: null },
      { project: "PROJ-3", name: "Bus", request: "open" },
    ),
  };
  const first = atHome({ readings });
  assert.ok(first.says("screen.home.welcome") && first.says("screen.home.getting-in"));
  assert.deepEqual(first.acts, ["join_project", "request_to_join", "withdraw_request", "create_project"]);
  const none = atHome({ mayStart: false, readings: { own: owns() } });
  assert.ok(none.says("screen.home.none-open") && none.says("screen.home.administrators"));
  assert.ok(none.says("screen.home.happened") && none.acts.length === 0);
  // Projects that are all closed are no table without a row, and make nobody a new member.
  const closed = atHome({ readings: { own: owns({ ...own("joined"), active: false }) } });
  assert.ok(closed.says("screen.home.getting-in") && closed.says("screen.home.all-closed"));
  assert.ok(!closed.says("screen.projects.title") && !closed.says("screen.home.welcome"));
});

// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
test("a new team's home shows only that it is ready, its first steps and what happened", () => {
  const { says } = atHome({
    me: { administrator: true },
    readings: { own: owns(), documents: yes({ total: 0, awaitingReview: 0 }) },
  });
  assert.ok(says("screen.home.ready") && says("screen.home.step-who") && says("screen.home.happened"));
  assert.ok(!says("screen.home.areas") && !says("screen.home.getting-in") && !says("screen.home.step-name"));
});

// canon:p7434p — One door, "What happened?", leads a first message to one of six places, and the member decides
test("what happened opens the places it may lead to, and starts nothing by itself", () => {
  assert.ok(!atHome().says("screen.home.you-decide"));
  const { says } = atHome({ memory: { happened: "person" } });
  assert.ok(says("screen.home.way-person") && says("screen.home.way-lead") && says("screen.home.own-situation"));
});

// ---- where else to go, the glossary and the help ----

const PLACE = "Port Ellery";
const BASES = [{ profile: "port-ellery", basis: "2026-10-02 https://law.example" }];

// canon:6efjwz — Where else to go
test("where else to go tells a team without a place from one whose place lists nobody, and lists by kind", () => {
  const shows = (places: readonly string[], turnTo: readonly object[]) =>
    drawn(elsewhere, { readings: { listed: yes({ places, turnTo }) } });
  const [none, nobody] = [shows([], []), shows([PLACE], [])];
  assert.ok(none.says("screen.elsewhere.no-place") && !none.says("screen.places.elsewhere-none"));
  assert.ok(nobody.says("screen.places.elsewhere-none") && !nobody.says("screen.elsewhere.no-place"));
  const one = {
    kind: "legalaid",
    name: "Legal aid",
    does: "Free help",
    contacts: [{ how: "phone", value: "555-0147" }],
    hours: { weekly: [{ day: "mon", open: "09:00", close: "17:00" }], bases: BASES },
    languages: ["es"],
    source: "https://aid.example/help",
    bases: BASES,
  };
  const listed = shows([PLACE], [one]);
  for (const key of [
    codeWord("instance", "legalaid"),
    "screen.places.contact-phone",
    "screen.places.hours",
    "screen.places.languages",
    "screen.elsewhere.from",
    "screen.elsewhere.read",
  ])
    assert.ok(listed.says(key), key);
  assert.ok(!listed.says(codeWord("instance", "agency")) && !listed.says("screen.elsewhere.danger"));
});

// canon:d61xqm — Glossary
// canon:4pa5z6 — A term is explained the first time a member meets it, never pushed again, and stays one tap away
test("the glossary has the meaning of every mark, by words that stand in the list", () => {
  const { keys } = drawn(glossary);
  const held = words().map(({ key }) => key as string);
  assert.deepEqual(
    keys.filter((key) => !held.includes(key)),
    [],
  );
  // The four letters have one meaning, which stands once.
  const marks = held.filter((key) => /^mark\..*\.means$/.test(key) && !/^mark\.grade\.[B-D]\./.test(key));
  assert.deepEqual(
    marks.filter((key) => !keys.includes(key)),
    [],
  );
});

const LAW = { name: "Act", level: "state", citation: "§ 1", binds: null, untold: "office_level_unknown", bases: BASES };
const ASKING = { kind: "records_request", label: null, evidenceSeeking: true, laws: [LAW] };
const RULE = {
  rule: "response",
  label: null,
  appliesTo: { what: "action_kind", kind: "records_request", label: "public records request" },
  binds: "body",
  time: { amount: 10, units: "days", count: "calendar" },
  direction: "forward",
  countedFrom: { start: "received", office: null },
  onlyOn: null,
  changes: null,
  citation: "§ 2",
  bases: BASES,
  withheld: [],
  passedOver: [],
};
// canon:kchttq — Help: How a records request works
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
test("the help on a records request tells what the places give, and says of the rest that it isn't known", () => {
  const shows = (places: readonly string[], kinds: readonly object[], rules: readonly object[], guide: object) =>
    drawn(recordsRequests, {
      readings: {
        rules: yes({ places, rules }),
        kinds: yes({ given: kinds, each: kinds.map(() => yes(guide)) }),
        help: yes({ places, help: null }),
      },
    });
  const missing = { profiles: { state: "missing" } };
  const none = shows([], [], [], missing);
  assert.ok(none.says("screen.help-records-requests.no-place") && none.says("screen.help-records-requests.unknown"));
  assert.ok(shows([PLACE], [], [], missing).says("screen.help-records-requests.nothing"));
  const bare = shows([PLACE], [ASKING], [], missing);
  assert.ok(bare.says("screen.help-records-requests.no-time") && bare.says("screen.help-records-requests.no-guide"));
  // Nothing else that it shows here was read anywhere.
  assert.ok(bare.says("screen.elsewhere.read"));
  // A kind for which the places give no law stands with what they do give.
  const lawless = shows([PLACE], [{ ...ASKING, laws: [] }], [RULE], missing);
  assert.ok(lawless.says("screen.help-records-requests.no-law") && lawless.says(codeWord("instance", "received")));
  // Where they differ, each one's word stands beneath; a rule for some weekdays alone says so.
  const said = (fact: string, says: unknown) => ({ fact, places: [{ ...BASES[0], says }] });
  const differ = { ...RULE, direction: null, withheld: [said("direction", "backward"), said("else", "§ 9")] };
  const differs = shows([PLACE], [ASKING], [differ], missing);
  for (const key of ["screen.subject.places-differ", codeWord("instance", "backward"), codeWord("instance", "else")])
    assert.ok(differs.says(key), key);
  const monday = shows([PLACE], [ASKING], [{ ...RULE, onlyOn: ["mon"] }], missing);
  assert.ok(monday.says("screen.due-date.rule-only-on") && monday.says(codeWord("instance", "mon")));
  // A time that stands under another rule's name is not a time the places don't give.
  const other = { ...RULE, appliesTo: { what: "claim" }, passedOver: [RULE] };
  const passedOver = shows([PLACE], [ASKING], [other], missing);
  assert.ok(passedOver.says("screen.help-records-requests.time-passed-over"));
  assert.ok(!passedOver.says("screen.help-records-requests.no-time"));
  const unneeded = shows([PLACE], [ASKING], [RULE], { profiles: { state: "none_needed" } });
  assert.ok(unneeded.says("screen.help-records-requests.no-procedure"));
  assert.ok(!unneeded.says("screen.help-records-requests.no-guide"));
  const says = [{ ...BASES[0], procedure: "none" }];
  const unsettled = shows([PLACE], [ASKING], [RULE], { profiles: { state: "undetermined", guides: [], says } });
  assert.ok(unsettled.says("screen.help-records-requests.follows-none"));
  const items = [{ route: "Ask", expect: "An answer", citation: "§ 3", after: ["denied"] }];
  const whole = shows([PLACE], [ASKING], [RULE], {
    profiles: {
      state: "held",
      guide: { given: true, value: { items, bases: BASES.map((one) => ({ ...one, confirmBy: null })) } },
    },
  });
  for (const key of [codeWord("instance", "received"), codeWord("guides", "expect"), "screen.elsewhere.read"])
    assert.ok(whole.says(key), key);
  assert.ok(!whole.says("screen.help-records-requests.no-time"));
});

// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
test("what else the office must do stands with its law, each place's own where they differ, and what no place gives isn't known", () => {
  const same = (says: unknown) => ({ differs: false, says, bases: BASES });
  const given = {
    law: same("Records Act"),
    answer: same({ days: 10, citation: "§ 2" }),
    extension: same({ days: 14, citation: "§ 3" }),
    reasons: same([{ reason: "many records", citation: "§ 4" }]),
    change: null,
    portal: null,
    faster: null,
    ...Object.fromEntries(
      [
        "assist",
        "segregate",
        "refuseInWriting",
        "electronic",
        "cost",
        "costElectronic",
        "inspectAndPhotograph",
        "purpose",
      ].map((duty) => [duty, same("§ 5")]),
    ),
  };
  const shows = (over: object | null) =>
    drawn(recordsRequests, {
      readings: {
        rules: yes({ places: [PLACE], rules: [] }),
        kinds: yes({ given: [ASKING], each: [yes({ profiles: { state: "missing" } })] }),
        help: yes({ places: [PLACE], help: over === null ? null : { ...given, ...over } }),
      },
    });
  const key = (part: string) => `screen.help-records-requests.${part}`;
  const [untold, bare] = [shows(null), shows({})];
  assert.ok(untold.says(key("unknown-cost")) && untold.says(key("unknown-help")) && !untold.says(key("must")));
  for (const part of ["must-assist", "must-cost", "must-purpose", "longer-most", "unknown-portal", "unknown-faster"])
    assert.ok(bare.says(key(part)), part);
  assert.ok(!bare.says(key("unknown-cost")) && !bare.says(key("portal")) && !bare.says("screen.subject.places-differ"));
  const whole = shows({
    portal: same({ name: "Records window", url: "https://records.example/" }),
    faster: same({ request: "quick look", ordinance: "Bylaw", window: "2 days", citation: "§ 6" }),
    change: same({ from: "2027-01-01", answerDays: 10, extensionDays: 14, count: "business" }),
  });
  for (const part of ["portal", "faster-says", "answer-within", "unknown-portal-shows"])
    assert.ok(whole.says(key(part)), part);
  assert.ok(!whole.says(key("unknown-portal")) && !whole.says(key("unknown-faster")));
  // Two laws that each ask a duty don't leave it undetermined; two numbers of days do.
  const each = (...says: unknown[]) => ({ differs: true, places: says.map((one) => ({ ...BASES[0], says: one })) });
  assert.ok(!shows({ assist: each("§ 5", "§ 9") }).says("screen.subject.places-differ"));
  const apart = shows({ extension: each({ days: 14, citation: "§ 3" }, { days: 21, citation: "§ 9" }) });
  assert.ok(apart.says("screen.subject.places-differ"));
});

// canon:tnxf4b — The removal of cited material is never silent
test("whoever answers an escalation's next stage is told what went of what it rests on, and of what the stage does", () => {
  const removed = [{ went: "passage", document: "INFO-9", on: "2026-12-20" }];
  const proposed = item({
    kind: "escalation_stage_proposed",
    subject: { kind: "escalation", id: "ESC-1", title: "Port board" },
    door: [{ op: { name: "answer_stage" }, on: { kind: "escalation", id: "ESC-1" } }],
  });
  const edge = { to: "clock", met: true, days: 40, proposed: true, declined: [], removed: [] };
  const told = (escalation: object) =>
    drawn(queue, {
      memory: { opened: { is: "stage", item: proposed.id, escalation: "ESC-1" } },
      readings: {
        feed: page({ items: [proposed] }),
        stage: yes({ escalation: { stage: "notification", edges: [edge], removed: [], seen: "s", ...escalation } }),
      },
    }).keys.filter((key) => key === "screen.subject.removed-from-letter").length;
  assert.deepEqual([told({}), told({ removed }), told({ edges: [{ ...edge, removed }] })], [0, 1, 1]);
});
