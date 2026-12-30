// What a view says and holds, before anything draws it: these need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { say } from "@civicsmith/edge-words";
import { type createProject, type memberFacts, ownFacts, roster } from "@civicsmith/kernel-authority";
import { membersByHandle } from "@civicsmith/kernel-members";
import { expungeFromAssistant } from "@civicsmith/slice-assistant";
import { ASSETS } from "@civicsmith/ui-assets";
import {
  type AskedSays,
  askedOfThing,
  expungeAskedWords,
  forwardAsked,
  letGoAsked,
  markItemsDone,
  startAssistantOn,
  takeAsked,
} from "@civicsmith/ui-feed";
import {
  type AskedMemory,
  type AskedView,
  act,
  activity,
  actsIn,
  askedHere,
  called,
  cannotWait,
  changed,
  defineScreen,
  due,
  field,
  fileAddress,
  gap,
  grade,
  graph,
  hint,
  hunch,
  itemClass,
  keysIn,
  ladder,
  look,
  machineWork,
  meter,
  misnamed,
  NOTHING_ASKED,
  nextSteps,
  opRef,
  origin,
  type ProgramCode,
  pageHtml,
  part,
  people,
  type Reading,
  reading,
  recreated,
  refusal,
  removedSaid,
  said,
  screenAddress,
  setAside,
  state,
  storyInBrief,
  strength,
  strip,
  table,
  tension,
  together,
  undetermined,
  wait,
  written,
} from "../contract.ts";
import { ASKED_OPS } from "../src/asked-work.ts";
import { daysBetween } from "../src/days.ts";
import { draw, wordsAlone } from "../src/drawn.ts";
import { readTold } from "../src/reach.ts";
import { contentOf } from "../src/view.ts";

// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
test("an age counts the days of the team's zone, and not spans of 24 hours", () => {
  const morning = Date.parse("2026-10-06T15:00:00Z"); // 8 AM in Los Angeles
  const old = (at: string) => daysBetween(at, morning, "America/Los_Angeles");
  assert.deepEqual(["2026-10-06T06:00:00Z", "2026-10-06T07:00:00Z", "2026-10-03T12:00:00Z"].map(old), [1, 0, 3]);
});

// canon:k5yf9r — "Undetermined" never appears without its reason, a mandatory "because…" line
test("undetermined is never said without its reason", () => {
  const nothing = [
    null,
    [],
    [null, [null]],
    together(),
    written(""),
    written(" "),
    [together(written("")), called("")],
  ];
  for (const none of nothing) assert.throws(() => undetermined(none));
  const keys = keysIn(undetermined(said("screen.shell.no-answer")));
  assert.ok(keys.includes("mark.gap.undetermined.name"));
  assert.ok(keys.includes("screen.shell.no-answer"));
});

// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
test("each gap is named by its own term", () => {
  const names = (["withheld", "unrated", "nobody"] as const).map((one) => keysIn(gap(one))[0]);
  assert.deepEqual(names, ["mark.gap.withheld.name", "mark.gap.unrated.name", "mark.gap.nobody.name"]);
});

// canon:b19vyf — Every grade, bar step and mark opens its meaning on hover, focus or tap
test("a grade names its scale and what its letter means, and a strength says its weakest part", () => {
  const one = grade({ scale: "connection", letter: "C", because: said("screen.shell.no-answer") });
  for (const key of ["mark.scale.connection.name", "mark.scale.connection.means", "mark.grade.C.means"])
    assert.ok((keysIn(one) as readonly string[]).includes(key), key);
  // canon:a3z71f — Clicking a reached ladder step shows how it was reached; clicking a grade opens its scale's full ladder
  const [c, here, d] = ["screen.shell.connection-c", "screen.shell.grade-here", "screen.shell.connection-d"].map(
    (key) => (keysIn(one) as readonly string[]).indexOf(key),
  );
  assert.ok(keysIn(one).includes("screen.shell.connection-a") && keysIn(one).includes("screen.shell.connection-b"));
  assert.deepEqual([here, d], [Number(c) + 1, Number(c) + 2]);
  const whole = strength({ grades: [one], phrase: said("screen.shell.met"), weakest: said("screen.shell.no-answer") });
  assert.ok(keysIn(whole).includes("mark.strength.means"));
  assert.ok(keysIn(whole).includes("screen.shell.no-answer"));
});

// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
test("what can't wait is said in four readings at most, none of them at zero", () => {
  const some = (many: number, count: number) =>
    Array.from({ length: many }, () => ({ count, words: said("screen.shell.overdue"), to: "/app" }));
  assert.throws(() => cannotWait(some(5, 1), "/app/queue"));
  assert.deepEqual(keysIn(cannotWait(some(5, 0), "/app/queue")), []);
  const shown = keysIn(cannotWait([...some(4, 1), ...some(1, 0)], "/app/queue"));
  assert.equal(shown.filter((key) => key === "screen.shell.overdue").length, 4);
});

// canon:rv0aqz — What reads at a glance on a dashboard
test("a limit is close from four fifths of it, and in words too", () => {
  const near = (used: number, limit: number | null) =>
    keysIn(meter({ says: null, used, limit })).includes("screen.shell.meter-near");
  assert.deepEqual([near(7.96, 10), near(8, 10), near(9.96, 10), near(80, null)], [false, true, true, false]);
  const reached = (used: number, limit: number) =>
    keysIn(meter({ says: null, used, limit })).includes("screen.shell.meter-reached");
  assert.deepEqual([reached(9.96, 10), reached(10, 10), reached(12, 10), reached(1, 0)], [false, true, true, true]);
});

test("a graph's center, and what was its center, are among its things", () => {
  const things = [{ key: "here", name: "Here", is: "person", card: [] }] as const;
  const drawn = (...trail: [string, ...string[]]) => graph({ trail, things, steps: [], choose: () => {} });
  assert.ok(drawn("here"));
  assert.throws(() => drawn("gone"));
  assert.throws(() => drawn("gone", "here"));
});

test("a thing the record has no name for is drawn in a graph, and said to have none", () => {
  const things = [{ key: "here", name: null, is: "event", card: [] }] as const;
  const view = graph({ trail: ["here"], things, steps: [], choose: () => {} });
  assert.ok(keysIn(view).includes("screen.shell.graph-unnamed"));
});

// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
for (const [language, spoken] of [
  ["in English", (word: Parameters<typeof say>[0]) => say(word)],
  ["in a language of longer words", (word: Parameters<typeof say>[0]) => `${say(word)} ${say(word)}`],
] as const)
  test(`however much a graph joins, no thing, line, word or grade is drawn on another, but for a line across a line, ${language}`, () => {
    const joined = "screen.shell.graph-mention" as const;
    const near = Array.from({ length: 6 }, (_, at) => `near ${at}`);
    const far = near.flatMap((one, at) => Array.from({ length: at === 1 ? 12 : 3 }, (_, nth) => `${one} far ${nth}`));
    const joins = (from: string, to: string) =>
      ({ key: `${from} to ${to}`, from, to, kind: "part", word: said(joined), grade: "B", card: [] }) as const;
    const view = graph({
      trail: ["center"],
      things: ["center", ...near, ...far].map((key) => ({ key, name: key, is: "document", card: [] })),
      steps: [
        ...near.map((one) => joins("center", one)),
        ...far.map((one) => joins(one.slice(0, 6), one)),
        // Straight through the center, past those beside it, and one more between two that are joined already.
        ...[0, 1, 2].map((at) => joins(`near ${at}`, `near ${at + 3}`)),
        joins("near 0 far 0", "near 3 far 1"),
        joins("near 2", "center"),
      ],
      choose: () => {},
    });
    const drawn = draw(contentOf(view), wordsAlone(spoken));
    const stand = [...JSON.stringify(drawn).matchAll(/"node[^"]*","transform":"translate\((\S+) (\S+)\)"/g)].map(
      ([, x, y]) => [Number(x), Number(y)] as const,
    );
    assert.equal(stand.length, 1 + near.length + far.length);
    // Each shape is 44 pixels wide and tall, with two lines of words under it.
    for (const [at, [x, y]] of stand.entries())
      for (const [u, v] of stand.slice(at + 1)) assert.ok(Math.abs(x - u) > 90 || Math.abs(y - v) > 70);

    type Box = readonly [left: number, top: number, right: number, bottom: number];
    const steps = JSON.stringify(drawn).split('"class":"edge"').slice(1);
    assert.equal(steps.length, near.length + far.length + 5);
    const numbers = (found: RegExpMatchArray | null): number[] => {
      assert.ok(found);
      return found.slice(1).map(Number);
    };
    const lines = steps.map((step) => {
      const [ax = 0, ay = 0, bx = 0, by = 0, cx = 0, cy = 0] = numbers(
        step.match(/"d":"M([-\d.]+) ([-\d.]+) Q([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/),
      );
      return Array.from({ length: 101 }, (_, nth): readonly [number, number] => {
        const part = nth / 100;
        const [a, b, c] = [(1 - part) ** 2, 2 * part * (1 - part), part ** 2];
        return [a * ax + b * bx + c * cx, a * ay + b * by + c * cy];
      });
    });
    // A letter is at least 5.6 pixels wide on the whole, and stands on its line; a grade is 18 by 16.
    const half = (key: Parameters<typeof say>[0]): number => 2.8 * spoken(key).length;
    const words = steps.map((step): Box => {
      const [x = 0, y = 0] = numbers(step.match(/"class":"w","x":"([-\d.]+)","y":"([-\d.]+)"/));
      return [x - half(joined), y - 11, x + half(joined), y + 4];
    });
    const grades = steps.map((step): Box => {
      const [x = 0, y = 0] = numbers(step.match(/"class":"gchip","transform":"translate\(([-\d.]+) ([-\d.]+)\)"/));
      return [x - 9, y - 8, x + 9, y + 8];
    });
    const things = stand.flatMap(([x, y]): Box[] => [
      [x - 22, y - 18, x + 22, y + 18],
      [x - half("screen.shell.graph-document"), y + 28, x + half("screen.shell.graph-document"), y + 55],
    ]);
    const through = (line: readonly (readonly [number, number])[], [left, top, right, bottom]: Box): boolean =>
      line.some(([x, y]) => x > left && x < right && y > top && y < bottom);
    for (const [at, line] of lines.entries()) {
      for (const box of [...things, ...words]) assert.equal(through(line, box), false);
      for (const [of, box] of grades.entries()) assert.ok(of === at || !through(line, box));
    }
    const small = [...words, ...grades];
    for (const [at, [left, top, right, bottom]] of small.entries())
      for (const other of [...things, ...small.slice(at + 1)])
        assert.ok(left >= other[2] || right <= other[0] || top >= other[3] || bottom <= other[1]);
  });

// canon:4y3mhy — Machine work has a dotted edge and another team's work a double rule, and the words always say it too
test("who made something is said in words", () => {
  assert.ok(keysIn(origin({ by: "machine" })).includes("mark.origin.machine.name"));
  assert.ok(
    keysIn(origin({ by: "elsewhere", team: called("Bay Records, edition 2") })).includes("mark.origin.elsewhere.means"),
  );
});

// canon:9v552n — Each ladder has its own color family and texture, and every step is named, reached or not
// canon:1j31gn — An abandoned project never reads as a finished one
test("every step of a ladder is named, with whether it was reached", () => {
  const word = "screen.shell.path";
  const steps = [
    { word, state: "reached", how: said("screen.shell.met") },
    ...(["ahead", "unjudged", "closed"] as const).map((state) => ({ word, state }) as const),
  ] as const;
  assert.deepEqual(keysIn(ladder("stage", steps)), [
    "screen.shell.path",
    "screen.shell.step-reached",
    "screen.shell.met",
    "screen.shell.path",
    "screen.shell.step-ahead",
    "screen.shell.step-ahead-means",
    "screen.shell.path",
    "mark.origin.unevaluated.name",
    "mark.origin.unevaluated.means",
    "screen.shell.path",
    "screen.shell.step-closed",
    "screen.shell.step-closed-means",
  ]);
  // canon:a3z71f — Clicking a reached ladder step shows how it was reached; clicking a grade opens its scale's full ladder
  assert.throws(() => ladder("stage", [{ word, state: "reached", how: written("") }]));
});

test("a date that has passed is said to be overdue, and only that one", () => {
  const says = (state: "ahead" | "near" | "overdue" | "met"): boolean =>
    keysIn(due({ day: "2026-03-04" }, state)).includes("screen.shell.overdue");
  assert.deepEqual((["ahead", "near", "overdue", "met"] as const).map(says), [false, false, true, false]);
});

// canon:922p09 — Every wait names what is awaited, from whom, and the expected or legal date, or that none is set
test("a wait with no date says that none is set", () => {
  const given = { what: called("A reply"), from: called("the City Clerk") };
  assert.ok(keysIn(wait({ ...given, by: null })).includes("screen.shell.waiting-undated"));
  assert.ok(!keysIn(wait({ ...given, by: called("Friday") })).includes("screen.shell.waiting-undated"));
});

// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
test("a strip leaves out what is at zero, and holds at most four", () => {
  const one = (value: number) => ({ label: "screen.shell.met", value }) as const;
  assert.equal(keysIn(strip([one(0), one(2)])).length, 1);
  assert.deepEqual(keysIn(strip([one(0)])), []);
  assert.throws(() => strip([1, 2, 3, 4, 5].map(one)));
  assert.equal(keysIn(reading(one(0))).length, 1);
});

// canon:2g6e7b — The ordinary states share one vocabulary on every screen
test("what was asked is drawn in one of the ordinary states, its own only once it is read", () => {
  const drawn = (one: Reading<number>) =>
    keysIn(state(one, () => said("screen.shell.met"), { none: (value) => value === 0 }));
  assert.deepEqual(drawn({ is: "waiting" }), ["screen.shell.loading"]);
  assert.deepEqual(drawn({ is: "read", value: 0 }), ["screen.shell.nothing-here"]);
  assert.deepEqual(drawn({ is: "read", value: 1 }), ["screen.shell.met"]);
  assert.equal(drawn({ is: "unreached" })[0], "screen.shell.could-not-read");
  assert.equal(
    drawn({ is: "refused", refusal: { code: "capability_missing" }, op: null })[0],
    "screen.shell.could-not-read",
  );
});

// canon:bectt8 — A refusal reads as the standard sentence for its condition, then the act's own recommendation of what to do next or instead
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("a refusal says its condition, then what to do next, tells its facts and names its items; the program's own codes have words too", () => {
  const facts = [
    { name: "size", value: 12 },
    { name: "reason", code: "present" },
  ];
  const why = {
    code: "capability_missing",
    items: ["a"],
    heldFor: "scan_hold",
    outside: { code: "extent_outside", field: "page", value: 9, figure: 4 },
    browser: "stopped",
    askAgain: "2026-12-21T10:30:00Z",
  };
  const misshapen = [{ name: "size" }, { name: "reason", code: "a", owner: 5 }];
  const came = readTold({ ok: false, ...why, facts: [...facts, ...misshapen] });
  assert.ok(came.is === "refused");
  assert.deepEqual(came.refusal, { ...why, facts });
  const keys = keysIn(
    refusal({
      refusal: came.refusal,
      act: true,
      names: () => said("screen.shell.pick"),
    }),
  );
  const at = [
    "refusal.capability_missing.says",
    "file-safety.scan_hold",
    "passages.extent_outside",
    "fetch.browser-fault.stopped",
    "refusal.fact.size",
    "screen.shell.pick",
    "refusal.capability_missing.next",
    "screen.shell.ask-again-from",
    "refusal.nothing-written",
  ].map((key) => (keys as readonly string[]).indexOf(key));
  assert.deepEqual(
    [...at].sort((a, b) => a - b),
    at,
  );
  assert.ok(!at.includes(-1));
  const own: Readonly<Record<ProgramCode, true>> = {
    request_malformed: true,
    request_too_large: true,
    origin_refused: true,
    path_unknown: true,
    page_undrawn: true,
    being_put_back: true,
    not_started: true,
    failed: true,
  };
  for (const code of Object.keys(own)) {
    const said = keysIn(refusal({ refusal: { code }, act: true })) as readonly string[];
    assert.ok(said.includes(`screen.shell.${code.replaceAll("_", "-")}`), code);
    assert.ok(!said.includes("refusal.nothing-written"), code);
  }
});

test("a reference is checked against the op it is of", () => {
  const refs = { ownFacts: opRef<typeof ownFacts>("own_facts"), roster: opRef<typeof roster>("rooster") };
  assert.deepEqual(misnamed(refs, { ownFacts, roster }), ["roster"]);
  const asked = {
    askedOfThing,
    expungeAskedWords,
    expungeFromAssistant,
    forwardAsked,
    letGoAsked,
    markItemsDone,
    membersByHandle,
    startAssistantOn,
    takeAsked,
  } as unknown as Parameters<typeof misnamed>[1];
  assert.deepEqual(misnamed(ASKED_OPS, asked), []);
});

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:8q441g — Work a member asks for stands in the queue of whoever has it until they mark it done
// canon:yw3b6b — A hidden project answers as an id that names nothing
test("work asked for says at its button who has it and how it stands, and offers what is the reader's to do", () => {
  const plain = {
    ...{ item: "feed-10:r", request: "r", by: "ann", at: "2026-12-29T15:12:00Z", says: "hypotheses", over: null },
    ...{ words: null, case: null, taken: false, with: "ann", handed: false, run: null },
    ...{ mayTake: false, mayStart: false, mayPassOn: false, mayLetGo: false },
  };
  const drawn = (
    one: object | null,
    { me = "ann", gone = null, shows = ["hypotheses"] }: { me?: string; gone?: object | null; shows?: string[] } = {},
  ) => {
    const asked = one === null ? [] : [{ ...plain, ...one }];
    const view = askedHere(
      {
        me: { member: me } as unknown as AskedView["me"],
        readings: { askedWork: { is: "read", value: { given: { asked: asked as never }, each: [] } } },
        memory: { askedWork: { ...NOTHING_ASKED, gone: gone as AskedMemory["gone"] } },
        remember: () => {},
      },
      shows as readonly AskedSays[],
    );
    if (view === null) return null;
    const said = keysIn(view).filter((key) => /^(item\.|screen\.shell\.)/.test(key));
    return [said.map((key) => key.replace(/^(item\.work_asked|screen\.shell)\./, "")), actsIn(view)];
  };
  const mine = ["says.hypotheses", "asked-yours"];
  const [run, removes, done] = ["the run", "expunge_asked_words", "mark_items_done"];
  const panel = ["open-assistant", "open-assistant-means"];
  const states: readonly (readonly [string, ReturnType<typeof drawn>, unknown])[] = [
    ["none", drawn(null), null],
    ["another's button asks for it", drawn({}, { shows: ["versions"] }), null],
    [
      "open, the asker's",
      drawn({ mayStart: true, mayTake: true, mayPassOn: true }),
      [
        [...mine, "asked-remove"],
        [done, "start_assistant_on", "take_asked", "forward_asked", removes],
      ],
    ],
    [
      "the same, to another who may take it",
      drawn({ mayTake: true }, { me: "bo" }),
      [["says.by_hypotheses", "asked-until"], ["take_asked"]],
    ],
    ["the same, where it concerns no project", drawn({}, { me: "bo" }), [["says.by_hypotheses", "asked-theirs"], []]],
    [
      "taken by the reader",
      drawn({ taken: true, with: "bo", mayLetGo: true }, { me: "bo" }),
      [
        ["says.by_hypotheses", "asked-yours"],
        [done, "let_go_asked"],
      ],
    ],
    [
      "taken by another, who gave it to the assistant",
      drawn({ taken: true, with: "bo", handed: true }),
      [["says.hypotheses", "asked-theirs", "asked-handed", "asked-remove"], [removes]],
    ],
    [
      "taken by one the reader may not know of",
      drawn({ taken: true, with: null }),
      [["says.hypotheses", "asked-anothers", "asked-remove"], [removes]],
    ],
    [
      "with nobody, the asker gone",
      drawn({ with: null, mayTake: true }, { me: "bo" }),
      [["says.by_hypotheses", "asked-nobodys"], ["take_asked"]],
    ],
    [
      "out of date",
      drawn({ over: "question_divided" }),
      [
        [...mine, "says.question_divided", "asked-remove"],
        [done, removes],
      ],
    ],
    [
      "the assistant at work",
      drawn({ handed: true, run: { run, stands: "works", says: null } }),
      [[...mine, "asked-works", ...panel, "asked-remove"], [removes]],
    ],
    [
      "the assistant waits",
      drawn({ handed: true, run: { run, stands: "waits", says: "run_estimate" } }),
      [
        [...mine, "says.run_estimate", ...panel, "asked-remove"],
        [done, removes],
      ],
    ],
    [
      "its run ended",
      drawn({ handed: true, mayStart: true, run: { run, stands: "ended", says: "run_finished", proposed: 2 } }),
      [
        [...mine, "says.run_finished", ...panel, "asked-remove"],
        [done, "start_assistant_on", removes],
      ],
    ],
    [
      "removed, with copies left",
      drawn(null, { gone: { says: "hypotheses", run, others: ["bo"] } }),
      [["asked-gone", "asked-copy", "asked-copy-others", "asked-copies"], ["expunge_from_assistant"]],
    ],
    [
      "removed, with no copy that the reader is told of",
      drawn(null, { gone: { says: "hypotheses", run: null, others: [] } }),
      [["asked-gone", "asked-copy-others"], []],
    ],
  ];
  for (const [state, came, expected] of states) assert.deepEqual(came, expected, state);
});

test("an op is asked and pressed with its own arguments, and only an op that writes nothing is read", () => {
  const create = opRef<typeof createProject>("create_project");
  // @ts-expect-error — an act is not something a screen reads
  look(create, { title: "x" });
  // @ts-expect-error — a member is named by text
  look(opRef<typeof memberFacts>("member_facts"), { member: 3 });
  // @ts-expect-error — no sentence can be written into a view
  said("Something a screen wrote");
  // @ts-expect-error — nor text passed off as a view
  assert.ok(undetermined("because"));
});

test("a table's words and acts are found in its panels and its hold too", () => {
  const press = opRef<typeof createProject>("create_project");
  const one = act(press, { args: () => ({ missing: "screen.shell.pick" }) });
  const view = table({
    name: "all",
    rows: [1, 2],
    key: String,
    columns: [{ heading: "screen.shell.path", cell: (row) => called(String(row)) }],
    panel: () => [field({ name: "f", label: "screen.shell.reason", takes: "line" }), one],
    hold: { acts: () => one },
  });
  assert.deepEqual(actsIn(view), ["create_project", "create_project", "create_project"]);
  assert.deepEqual(keysIn(view), ["screen.shell.path", "screen.shell.reason", "screen.shell.reason"]);
});

test("an address keeps an id whole, and leaves out what it is not given from there on", () => {
  const at = ["app", "question", ":subject", ":within"];
  assert.equal(screenAddress(at, { subject: "a/b c", within: "p" }), "/app/question/a%2Fb%20c/p");
  assert.equal(screenAddress(at, { subject: "a" }), "/app/question/a");
  assert.equal(screenAddress(at, { within: "p" }), "/app/question");
  assert.equal(screenAddress([]), "/");
});

// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
test("the page brings no script or style of its own, and names nothing outside the team's Civicsmith", () => {
  const page = pageHtml('/a"b.js');
  assert.doesNotMatch(page, /<style|style=|<script(?![^>]*\bsrc=)|https?:|\son\w+=/);
  assert.match(page, /src="\/a&quot;b\.js"/);
  for (const { address, type } of ASSETS) if (type === "text/css") assert.ok(page.includes(address));
});

test("a screen is held as it was given", () => {
  const screen = defineScreen({
    id: "one",
    at: ["app"],
    frame: "working",
    title: "screen.shell.path",
    memory: {},
    asks: () => ({}),
    draw: () => written("x"),
  });
  assert.equal(screen.id, "one");
});

// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
test("each state of recreating a finding has a word of its own", () => {
  const words = (["unchecked", "recreated", "in_part", "not_recreated"] as const).map(
    (one) => keysIn(recreated(one))[0],
  );
  assert.deepEqual(words, [
    "screen.shell.recreated-unchecked",
    "screen.shell.recreated",
    "screen.shell.recreated-in-part",
    "screen.shell.recreated-not",
  ]);
});

// canon:0rsab6 — Every chart and badge has a text equivalent a screen reader can speak
test("each mark says its word, and what its caller gave to explain it", () => {
  const why = said("screen.shell.no-answer");
  const marks = [
    [hint(why), "mark.hint.name"],
    [hunch(why), "mark.hunch.name"],
    [tension(why), "screen.shell.tension"],
    [changed("screen.shell.met", why), "screen.shell.met"],
    [machineWork(why), "mark.origin.machine.name"],
  ] as const;
  for (const [mark, name] of marks) {
    assert.equal(keysIn(mark)[0], name);
    assert.ok(keysIn(mark).includes("screen.shell.no-answer"), name);
  }
  assert.deepEqual(
    (["to_do", "noticed", "status"] as const).map((one) => keysIn(itemClass(one))[0]),
    ["mark.kind.to_do.name", "mark.kind.noticed.name", "mark.kind.status.name"],
  );
  assert.ok(keysIn(activity([1, 2], "screen.shell.met")).includes("screen.shell.met"));
  assert.deepEqual(keysIn(people(["ana"])), ["screen.shell.people"]);
});

// canon:ex0thw — Long tasks are drawn in numbered parts that open and close
test("a part of a long task says its title, what it is for and whether it is needed, then what it holds", () => {
  const states = { needed: "part-needed", done: "part-done", optional: "part-optional" } as const;
  for (const [state, word] of Object.entries(states))
    assert.deepEqual(
      keysIn(part(1, "screen.shell.path", "screen.shell.met", state as keyof typeof states, said("screen.shell.pick"))),
      ["screen.shell.path", "screen.shell.met", `screen.shell.${word}`, "screen.shell.pick"],
    );
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("what was set aside is one line that counts what nobody took up since, each with its act, and no number where more may be", () => {
  const at = "2026-03-03T09:00:00.000Z";
  const press = act(opRef<typeof createProject>("create_project"), { args: () => ({ missing: "screen.shell.pick" }) });
  const one = { key: "1", words: called("One"), by: { who: called("ana"), at }, reason: "not the bridge", act: press };
  const all = [one, { ...one, key: "2", by: null, reason: null, taken: { by: called("dev"), at } }];
  assert.equal(setAside("x", []), null);
  const shown = setAside("x", all);
  assert.ok(shown !== null);
  assert.deepEqual(actsIn(shown), ["create_project"]);
  assert.match(JSON.stringify(shown), /"screen.shell.aside-count","values":\{"count":1\}/);
  assert.deepEqual(keysIn(shown).slice(1), [
    ...["screen.shell.aside-says", "screen.shell.aside-by"],
    ...["screen.shell.aside-no-reason", "screen.shell.aside-taken"],
  ]);
  const cut = setAside("x", all, { rest: said("screen.shell.aside-more") });
  assert.ok(cut !== null && !keysIn(cut).includes("screen.shell.aside-count"));
});

test("a story keeps the order and the words of its events, and a path the acts of its steps", () => {
  const events = (["they", "we"] as const).map(
    (did, at) =>
      ({ day: "2026-03-04", did, words: said(at === 0 ? "screen.shell.met" : "screen.shell.pick") }) as const,
  );
  assert.deepEqual(keysIn(storyInBrief(events)), ["screen.shell.met", "screen.shell.pick"]);
  const press = act(opRef<typeof createProject>("create_project"), { args: () => ({ missing: "screen.shell.pick" }) });
  assert.deepEqual(actsIn(nextSteps([{ words: said("screen.shell.met"), act: press, now: true }])), ["create_project"]);
});

test("a file's address carries all that is asked of it", () => {
  const address = new URL(fileAddress("safe view", { document: "a/b&c", file: null }), "https://here.example");
  assert.equal(address.pathname, "/api/files/safe%20view");
  assert.deepEqual(JSON.parse(address.searchParams.get("asked") ?? ""), { document: "a/b&c", file: null });
});

// canon:tnxf4b — The removal of cited material is never silent
test("what went is told once a letter, with the last of its days, and leads to the letter unless it is the page's own; of documents that are gone one line leads nowhere", () => {
  const on = (document: string, day: string, went: "passage" | "document" = "passage") => ({ went, document, on: day });
  const all = [on("INFO-1", "2026-12-20"), on("INFO-2", "2026-12-01"), on("INFO-1", "2026-12-24")];
  const gone = [on("INFO-3", "2026-12-22", "document"), on("INFO-4", "2026-12-21", "document")];
  const said = removedSaid(
    [...all, ...gone],
    (letter) => (letter === "INFO-2" ? null : `/app/document/${letter}`),
    "en",
  );
  const drawn = JSON.stringify(said);
  assert.deepEqual(
    [
      ...["December 24, 2026", "December 1, 2026", "December 20, 2026", "/app/document/INFO-1", "/app/document/INFO-2"],
      ...["December 22, 2026", "December 21, 2026", "INFO-3", "INFO-4"],
    ].map((part) => drawn.split(part).length - 1),
    [1, 1, 0, 1, 0, 1, 0, 0, 0],
  );
  assert.equal(
    removedSaid([], () => null, "en"),
    null,
  );
});
