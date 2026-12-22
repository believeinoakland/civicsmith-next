// One item: what the feed reads of it, and each promise a producer's answer is held to.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp } from "@civicsmith/kernel-ops";
import { declareItemKind, judgeSetAside } from "../contract.ts";
import {
  ANSWER,
  caller,
  DECLINE,
  HIDDEN,
  INVITED,
  id,
  instant,
  item,
  LOOK,
  NOTICED,
  noticedSpec,
  op,
  PROJECT,
  page,
  read,
  readingOf,
  readOne,
  refusedWith,
  STATUS,
  TO_DO,
  toDoSpec,
  value,
} from "./support.ts";

const BROKEN = "items_nonconforming";

// canon:mx7hf5 — Every item carries a kind, class, subject, case, summary, detail, basis, options, when raised and any deadline
test("an item is read whole, under an id that stays its own, with its class taken from its kind", async () => {
  const { key, kind, ...given } = item(NOTICED, {
    options: [{ op: LOOK, on: null }],
    deadline: { day: "2026-12-31" },
    instances: [{ kind: "document", id: "DOC-1", title: null }],
    addressed: [
      { to: "member", member: "ada" },
      { to: "owners", project: PROJECT },
    ],
  });
  assert.deepEqual(await readOne(NOTICED, { ...given, class: "status" }), {
    ...given,
    id: `action-2:${key}`,
    kind: kind.description,
    options: [{ op: describeOp(LOOK), on: null }],
  });
});

// canon:mx7hf5 — Every item carries a kind, class, subject, case, summary, detail, basis, options, when raised and any deadline
test("an item with any part left out is withheld, never read as having none", async () => {
  const parts = Object.keys(item(NOTICED)).filter((part) => part !== "kind");
  assert.equal(parts.length, 12);
  for (const part of parts) assert.equal(await read(NOTICED, { [part]: undefined }), BROKEN, part);
});

test("a malformed part withholds the item", async () => {
  const subject = { kind: "action", id: "ACT-1", title: "A title" };
  const malformed: readonly (readonly [string, object])[] = [
    ["an empty key", { key: " " }],
    ["a key too long", { key: "k".repeat(301) }],
    ["a control character in a key", { key: "a\nb" }],
    ["a subject's kind", { subject: { ...subject, kind: "An action" } }],
    ["a subject with no id", { subject: { ...subject, id: "" } }],
    ["a subject whose title is not stated", { subject: { kind: "action", id: "ACT-1" } }],
    ["an instance", { instances: [{ kind: "document" }] }],
    ["a case of another kind", { case: { kind: "document", id: "DOC-1" } }],
    ["a value that is no plain value", { summary: { code: "said", values: { list: [1] } } }],
    ["a value that is no number", { summary: { code: "said", values: { count: Number.NaN } } }],
    ["values that are no plain object", { summary: { code: "said", values: new Map([["count", 1]]) } }],
    ["a basis with a hole", { basis: { rests: new Array(1), derivation: null } }],
    ["a door with a hole", { door: new Array(1) }],
    ["an instant", { raised: { at: "yesterday" } }],
    ["a day that does not exist", { deadline: { day: "2026-02-30" } }],
    ["a deadline both ways", { deadline: { day: "2026-12-31", at: instant("2026-12-31T00:00:00Z") } }],
    ["an act that is no op", { options: [{ op: { description: describeOp(LOOK) }, on: null }] }],
    ["an act on something not stated", { options: [{ op: LOOK }] }],
  ];
  for (const [label, changed] of malformed) assert.equal(await read(NOTICED, changed), BROKEN, label);
});

test("a key's length is counted in characters, whatever their size", async () => {
  const key = "\u{1f4c4}".repeat(300);
  assert.equal((await readOne(NOTICED, { key })).id, `action-2:${key}`);
  assert.equal(await read(NOTICED, { key: `${key}k` }), BROKEN);
});

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("an item says only codes its kind lists", async () => {
  for (const part of ["summary", "detail"])
    assert.equal(await read(NOTICED, { [part]: { code: "The reply is late.", values: {} } }), BROKEN, part);
  assert.equal(await read(NOTICED, { raised: { at: null, why: "unlisted" } }), BROKEN);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("when an item was raised may be undetermined, with its reason", async () => {
  const { raised } = await readOne(NOTICED, { raised: { at: null, why: "why" } });
  assert.deepEqual(raised, { at: null, why: "why" });
  assert.equal(await read(NOTICED, { raised: { at: null } }), BROKEN);
});

test("a deadline may be an instant", async () => {
  const deadline = { at: instant("2026-12-31T17:00:00Z") };
  assert.deepEqual((await readOne(NOTICED, { deadline })).deadline, deadline);
});

// canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
test("an item rests on something, and one about a public body shows its derivation or says it cannot", async () => {
  const rests = [{ kind: "document", id: "DOC-1" }];
  assert.equal(await read(NOTICED, { basis: { rests: [], derivation: null } }), BROKEN);
  const aboutBody = value(declareItemKind(noticedSpec({ aboutBody: true })));
  assert.equal(await read(aboutBody, { basis: { rests, derivation: null } }), BROKEN);
  for (const derivation of [
    { shown: true, how: { code: "how", values: { days: 10 } } },
    { shown: false, why: "why" },
  ])
    assert.deepEqual((await readOne(aboutBody, { basis: { rests, derivation } })).basis, { rests, derivation });
  assert.equal(await read(aboutBody, { basis: { rests, derivation: { shown: false } } }), BROKEN);
});

// canon:z23afj — An item's door belongs to its producer
// canon:aaf77f — A surface never infers a To-do's resolving act from its class
test("a to-do's door is its producer's, else its kind's acts on its subject, else the general resolve", async () => {
  const on = { kind: "action", id: "ACT-2026-0001" };
  const declared = { op: DECLINE, on: { kind: "entry", id: "3" } };
  assert.deepEqual((await readOne(TO_DO, { door: [declared] })).door, [{ ...declared, op: describeOp(DECLINE) }]);
  assert.deepEqual((await readOne(TO_DO)).door, [
    { op: describeOp(ANSWER), on },
    { op: describeOp(DECLINE), on },
  ]);
  const general = value(declareItemKind(toDoSpec({ resolves: "general_resolve" })));
  assert.equal((await readOne(general, { addressed: "nobody_yet" })).door, "general_resolve");
  assert.equal((await readOne(NOTICED)).door, null);
});

// canon:mfwwz0 — The options on an item come from the part of the system that raised it, never from the screen
test("an item's acts are ones a member may take, and a to-do's door one a member may author", async () => {
  const operators = { op: op("rescue", "authored", ["operator"]), on: null };
  assert.equal(await read(NOTICED, { options: [operators] }), BROKEN);
  assert.equal(await read(NOTICED, { door: [operators] }), BROKEN);
  assert.equal(await read(TO_DO, { door: [{ op: LOOK, on: null }] }), BROKEN);
  const shared = { op: op("shared", "authored", ["interface", "scheduler"]), on: null };
  assert.equal(await read(TO_DO, { door: [shared] }), BROKEN, "a machine could resolve it");
  assert.equal(await read(TO_DO, { door: [] }), BROKEN);
});

// canon:z23afj — An item's door belongs to its producer
// canon:aaf77f — A surface never infers a To-do's resolving act from its class
test("an act is on the kind of thing its op acts on, whether the item names the act or its kind does", async () => {
  const answer = op("reminder_answer", "authored", ["interface"], "reminder");
  const reminder = { kind: "reminder", id: "RMD-1" };
  const acts = { op: describeOp(answer), on: reminder };
  for (const part of ["door", "options"] as const) {
    assert.deepEqual((await readOne(NOTICED, { [part]: [{ op: answer, on: reminder }] }))[part], [acts]);
    for (const on of [null, { kind: "document", id: "DOC-1" }])
      assert.equal(await read(NOTICED, { [part]: [{ op: answer, on }] }), BROKEN, part);
  }
  const kind = value(declareItemKind(toDoSpec({ resolves: [answer] })));
  const toAda = { addressed: [{ to: "member", member: "ada" }] };
  assert.deepEqual((await readOne(kind, { ...toAda, subject: { ...reminder, title: null } })).door, [acts]);
  assert.equal(await read(kind, toAda), BROKEN, "the kind's act is not one on this subject");
  assert.deepEqual((await readOne(kind, { ...toAda, door: [{ op: answer, on: reminder }] })).door, [acts]);
});

// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
test("a status item with nothing a member can do is no item", async () => {
  const act = { op: LOOK, on: null };
  assert.equal(await read(STATUS, { door: null, options: [] }), BROKEN);
  await readOne(STATUS, { door: [act], options: [] });
  await readOne(STATUS, { door: null, options: [act] });
});

// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
// canon:9thqks — A task addressed by expertise closes for the others, saying who took it
test("an item is addressed to a member, owners, administrators, an expertise or several of them", async () => {
  const everyone = [
    { to: "member", member: "ada" },
    { to: "owners", project: PROJECT },
    { to: "administrators" },
    { to: "expertise", label: "Municipal finance" },
  ];
  for (const addressed of [...everyone.map((each) => [each]), everyone])
    assert.deepEqual((await readOne(TO_DO, { addressed })).addressed, addressed);
  const nobodies = [[], [{ to: "member", member: "" }], [{ to: "expertise" }], [{ to: "everyone" }]];
  for (const addressed of nobodies) assert.equal(await read(TO_DO, { addressed }), BROKEN, JSON.stringify(addressed));
});

// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
test("only a to-do is with nobody yet, and only another item is told to all who see it", async () => {
  assert.equal((await readOne(TO_DO, { addressed: "nobody_yet" })).addressed, "nobody_yet");
  assert.equal(await read(TO_DO, { addressed: "all_who_see" }), BROKEN);
  for (const kind of [NOTICED, STATUS]) {
    assert.equal((await readOne(kind, { addressed: "all_who_see" })).addressed, "all_who_see");
    assert.equal(await read(kind, { addressed: "nobody_yet" }), BROKEN);
  }
});

// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
test("an item naming a project out of the caller's sight never reaches them", async () => {
  const hidden = { kind: "project", id: HIDDEN };
  const toOwners = (project: string) => [{ to: "owners", project }];
  assert.equal(await read(NOTICED, { case: hidden }), BROKEN);
  assert.equal(await read(NOTICED, { addressed: toOwners(HIDDEN) }), BROKEN);
  const all = await caller("root", { projects: "all", skeleton: [], administers: true });
  assert.deepEqual((await readOne(NOTICED, { case: hidden, addressed: toOwners(HIDDEN) }, all)).case, hidden);

  const naming: readonly (readonly [string, (project: string) => object])[] = [
    ["subject", (id) => ({ case: null, subject: { kind: "project", id, title: "A title" } })],
    ["instance", (id) => ({ instances: [{ kind: "project", id, title: "A title" }] })],
    ["basis", (id) => ({ basis: { rests: [{ kind: "project", id }], derivation: null } })],
    ["door", (id) => ({ door: [{ op: LOOK, on: { kind: "project", id } }] })],
    ["option", (id) => ({ options: [{ op: LOOK, on: { kind: "project", id } }] })],
  ];
  for (const [part, changed] of naming) {
    assert.equal(await read(NOTICED, changed(HIDDEN)), BROKEN, part);
    await readOne(NOTICED, changed(PROJECT));
  }
});

// canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
test("a project out of an administrator's sight is named to them by an item about that project alone", async () => {
  const administrator = await caller("root", { projects: [PROJECT], skeleton: [], administers: true });
  const subject = { kind: "project", id: HIDDEN, title: "A title" };
  const about = { subject, case: { kind: "project", id: HIDDEN } };
  assert.deepEqual((await readOne(NOTICED, about, administrator)).subject, subject);
  assert.equal(await read(NOTICED, about), BROKEN);
  assert.equal(await read(NOTICED, { case: about.case }, administrator), BROKEN);
});

// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
test("a project the caller is only invited to is named by an item about that project alone", async () => {
  const invited = { case: { kind: "project", id: INVITED } };
  assert.equal(await read(TO_DO, invited), BROKEN);
  const subject = { kind: "project", id: INVITED, title: null };
  assert.deepEqual((await readOne(TO_DO, { ...invited, subject })).case, invited.case);
});

// canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
test("an item bears on a question, on the team's installation, or on no case, each said apart", async () => {
  for (const bears of [{ kind: "question", id: "INQ-2026-0001" }, "installation", null])
    assert.deepEqual((await readOne(STATUS, { case: bears })).case, bears);
});

test("what the feed reads is a copy that the producer cannot change afterwards", async () => {
  const instances = [{ kind: "document", id: "DOC-1", title: "One" }];
  const given = item(NOTICED, { instances });
  const reading = await readingOf(NOTICED, page([given]));
  instances.push({ kind: "document", id: "DOC-2", title: "Two" });
  assert.ok(reading.answered);
  assert.equal(reading.items[0]?.instances.length, 1);
});

// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
test("an item is set aside only for a project that is its home, and otherwise says why not", async () => {
  const homes = [id(PROJECT)];
  assert.deepEqual(judgeSetAside(await readOne(NOTICED), homes), { ok: true, value: true });
  refusedWith(judgeSetAside(await readOne(NOTICED), []), "no_project_home");
  const ada = { to: "member", member: "ada" };
  refusedWith(judgeSetAside(await readOne(NOTICED, { addressed: [ada] }), homes), "told_to_one_member");
  const twice = await readOne(NOTICED, { addressed: [ada, ada] });
  refusedWith(judgeSetAside(twice, homes), "told_to_one_member", "one member named twice");
  const two = await readOne(NOTICED, { addressed: [ada, { to: "member", member: "ben" }] });
  assert.deepEqual(judgeSetAside(two, homes), { ok: true, value: true });
  const both = await readOne(NOTICED, { addressed: [ada, { to: "administrators" }] });
  assert.deepEqual(judgeSetAside(both, homes), { ok: true, value: true });
  const left = value(declareItemKind(noticedSpec({ setAside: false })));
  refusedWith(judgeSetAside(await readOne(left), homes), "kind_not_set_aside");
  for (const kind of [TO_DO, STATUS]) refusedWith(judgeSetAside(await readOne(kind), homes), "class_not_set_aside");
});
