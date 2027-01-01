// What a member is offered to do with the evidence of a question, in each state it can be in, drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Reading } from "@civicsmith/ui-shell";
import { setsOf } from "../src/grouping.ts";
import { AT, asked, drawn, leg, naming, read, toldAllBut, UNREAD, WAITING, worth, yes } from "./given.ts";

const DOING = { leg: "1", version: null, document: "INFO-1", address: "a" } as const;
const place = { kind: "doc-para", ref: "paragraph 4", para: 3 };

// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
test("what the answers say of each thing cited comes to the sets of reasons that bear them out, or is asked again", () => {
  const falls = (key: string) => ({ leg: key, holds: null });
  const holds = (key: string, ...by: readonly string[]) => ({ leg: key, holds: by });
  assert.deepEqual(setsOf([falls("1"), falls("2")]), []);
  // The second and third stand together, and either they or the fourth is enough beside the first.
  assert.deepEqual(setsOf([falls("1"), holds("2", "4"), holds("3", "4", "1"), holds("4", "2", "3")]), [
    ["2", "3"],
    ["4"],
  ]);
  assert.deepEqual(setsOf([holds("1"), holds("2", "1")]), { missing: "screen.question.sets-none-hold" });
  assert.deepEqual(setsOf([holds("1", "3"), holds("2", "1", "3"), holds("3", "1", "2")]), {
    missing: "screen.question.sets-unfit",
  });
});

// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
test("while nobody has said how it belongs together each thing is asked about, and nothing is kept before it is read back", () => {
  const readings = read({}, undefined, worth({ structure: "not_stated" }));
  const asks = drawn({ readings });
  assert.ok(asks.says("screen.question.still-holds") && !asks.acts.includes("group_legs"));
  const back = drawn({ readings, memory: { sets: [] } });
  assert.ok(back.says("screen.question.read-back") && back.acts.includes("group_legs"));
  // Once it was said, it is asked anew only where a member wants to change it.
  const said = drawn({ readings: read() });
  assert.ok(said.says("screen.question.regroup") && !said.says("screen.question.still-holds"));
});

// canon:rc826r — Narrowing is a member's act that writes a new version of the basis, one leg narrower
test("the question as it stands now is changed in place, a reading that was written only by another beside it", () => {
  const parts = {
    parts: [{ place, words: "seven days", because: "mention", readInPart: false, wordsWider: true, useLimit: null }],
    truncated: false,
    textRead: true,
  };
  const live = drawn({ readings: { ...read(), inside: yes(parts) }, memory: { doing: { ...DOING, what: "inside" } } });
  for (const name of ["withdraw_leg", "change_leg", "narrow_leg"]) assert.ok(live.acts.includes(name), name);
  assert.ok(live.says("screen.document.words-wider") && !live.says("screen.question.beside-name"));

  const version = "The audit alone";
  const account = {
    name: version,
    description: "Only the audit.",
    claim: null,
    by: { by: "member", member: "dev" },
    at: AT,
    state: "considering",
    regrouped: null,
    accuses: [],
    legLeftBehind: false,
    basis: { legs: [leg("1")], grounds: [], withheld: false },
  };
  const written = drawn({
    readings: { ...read(), chosen: naming(account), chosenStrength: yes(worth()), inside: yes(parts) },
    memory: { reading: { version }, doing: { ...DOING, version, what: "inside" } },
  });
  assert.ok(written.acts.includes("narrow_leg") && written.says("screen.question.beside-name"));
  assert.ok(!written.acts.includes("withdraw_leg") && !written.acts.includes("change_leg"));
});

// canon:vcecev — Question
test("nothing of a divided question is worked on", () => {
  const { acts } = drawn({ readings: read({ state: "divided", dividedInto: ["INQ-2", "INQ-3"] }) });
  for (const name of ["withdraw_leg", "change_leg", "group_legs", "set_wait"]) assert.ok(!acts.includes(name), name);
});

// canon:crekvg — Clearing a hunch means the case still holds without it
// canon:2t8z0b — A standing "Hunches to clear" list sits where the work lives
test("a hunch is listed to be cleared and is cleared where it is cited, and what wasn't looked through is said", () => {
  const legs = [leg("1", { hunch: true })];
  const held = { question: "INQ-1", version: null, leg: "1", by: { by: "member", member: "dev" }, at: AT, note: null };
  const shown = drawn({
    readings: { ...read({}, legs), leaning: yes({ hunches: [held], whole: false }) },
  });
  assert.ok(shown.acts.includes("clear_hunch") && shown.says("screen.question.hunches-to-clear"));
  assert.ok(shown.says("screen.question.hunches-not-whole"));
  assert.ok(!drawn({ readings: read() }).acts.includes("clear_hunch"));
});

// canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
// canon:mvv1h5 — The relation between a cited passage and a newer capture is graded A, B, C, not found or undetermined
test("a newer copy that holds the passage can be taken, one that doesn't can't, and only one that was noticed is kept off", () => {
  const newer = (survives: object, noticed: readonly object[] = []) =>
    drawn({
      readings: {
        ...read(),
        newer: naming({ historyRead: true, more: false, newer: [{ document: "INFO-9", survives }] }, [WAITING]),
        noticed: naming(
          noticed,
          noticed.map(() => WAITING),
        ),
      },
      memory: { doing: { ...DOING, what: "newer" } },
    });
  const moved = newer({ grade: "B", at: place }, [{ document: "INFO-9", survives: null }]);
  assert.ok(moved.acts.includes("adopt_newer_copy") && moved.acts.includes("keep_cited"));
  // The document cited may itself have been read again, which is among no newer copies.
  const own = newer({ grade: "not_found" }, [{ document: "INFO-1", survives: { grade: "B", at: place } }]);
  assert.ok(own.says("screen.question.own-read-again"));
  assert.ok(own.acts.includes("adopt_newer_copy") && own.acts.includes("keep_cited"));
  const gone = newer({ grade: "not_found" });
  assert.ok(gone.says(codeWord("content", "not_found")) && gone.says("screen.question.find-in-copy"));
  assert.ok(!gone.acts.includes("adopt_newer_copy") && !gone.acts.includes("keep_cited"));
  const untold = newer({ grade: "undetermined", why: "there_unread" });
  assert.ok(untold.says("mark.gap.undetermined.name") && untold.says(codeWord("content", "there_unread")));
});

// canon:rjh0x2 — How the lens meets evaluation
test("that it can't be told whether a statement bears on a thing cited is said, and never taken for none", () => {
  const bears = (bearing: unknown) =>
    drawn({ readings: { ...read(), bearing: yes({ fingerprint: "f", legs: [{ leg: "1", bearing }] }) } });
  assert.ok(bears(null).says("screen.question.bias-untold"));
  assert.ok(!bears([]).says("screen.question.bias-untold"));
  assert.ok(drawn({ readings: { ...read(), bearing: UNREAD } }).says("screen.question.bias-unread"));
  const statement = { id: "S1", set: "BIAS-1", kind: "scrutiny", effect: null, level: "team", text: "Ask for more." };
  const one = (over: object) =>
    bears([{ subject: "ENT-1", statement: { ...statement, ...over }, through: null, yieldsTo: [] }]);
  assert.ok(one({}).acts.includes("apply_statement"));
  // A statement of one project's lens is applied by that project to its own reading.
  const theirs = one({ level: "project" });
  assert.ok(theirs.says("screen.question.bias-project") && !theirs.acts.includes("apply_statement"));
});

// canon:46dfe4 — A capture for one member's question set aside by another is never silent
test("a document set aside that the question needs is a line that waits, and can be restored", () => {
  const documentsAside = [{ document: "INFO-2", act: "set_aside", by: "ben", at: AT, reason: "Wrong year." }];
  const { says, acts } = drawn({ readings: read({ documentsAside }) });
  assert.ok(says("screen.question.waits-aside") && acts.includes("restore_documents"));
});

// canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
test("a wait that is due is answered, and one that is over only read", () => {
  const wait = {
    wait: "W1",
    what: "the reply",
    from: null,
    by: "2026-11-01",
    state: "due",
    setBy: "ana",
    setIn: null,
    looked: null,
    ended: null,
    reminder: null,
  };
  const shown = (over: object = {}) => drawn({ readings: read({ waits: [{ ...wait, ...over }] }) });
  const due = shown();
  assert.ok(due.says(codeWord("inquiry", "due")) && due.says("screen.question.wait-from-nobody"));
  assert.ok(due.acts.includes("answer_wait") && due.acts.includes("remind_me_of_wait"));
  const over = shown({ state: "ended", ended: AT });
  assert.ok(over.says("screen.question.waits-over") && !over.acts.includes("answer_wait"));
});

// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
test("what a machine suggests of held material is labeled its work, with its reason, and is the member's to answer", () => {
  const one = { suggestion: "SUG-1", document: "INFO-3", question: "INQ-1", reason: "It counts repairs.", at: AT };
  const { says, acts } = drawn({ readings: { ...read(), suggestions: naming([one], [WAITING]) } });
  assert.ok(says("mark.origin.machine.name") && says("screen.question.suggested-why"));
  assert.ok(acts.includes("answer_suggestion"));
});

const TARGET = { kind: "imported_finding", imported: "IMPE-1", edition: 2, finding: "q1" };
const finding = (stands: string) => ({
  ref: TARGET,
  claim: "Revenue fell short.",
  acceptance: { by: "mai", at: AT, stands: { is: stands } },
});
const CASES = {
  items: [{ imported: "IMPT-1", displayName: "West Oakland Neighbors", case: "CASE-9", newest: null }],
  next: null,
};

// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
test("another team's finding that is cited is shown with its team's name and who accepted it, and one that is held no more is said to be missing", () => {
  const legs = [leg("1", { target: TARGET })];
  const shown = (named: Reading<never>) =>
    drawn({
      readings: {
        ...read({}, legs),
        question: naming(asked({}, legs), [named]),
      },
    });
  const named = { displayName: "West Oakland Neighbors", finding: finding("in_force") };
  const held = shown(yes({ of: "imported", named }));
  assert.ok(held.says("screen.question.accepted-by") && !held.says("screen.question.edition-not-found"));
  assert.ok(held.says("screen.question.take-back"));
  const refused = { is: "refused", refusal: { code: "edition_expunged" }, op: null } as unknown as Reading<never>;
  assert.ok(shown(refused).says("screen.question.edition-not-found"));
});

// canon:av8x9c — Accept
test("only a finding whose acceptance is in force is offered to be cited", () => {
  const offered = (stands: string) =>
    drawn({
      readings: {
        ...read(),
        cases: yes(CASES),
        editions: yes({ items: [{ id: "IMPE-1", edition: 2 }], next: null }),
        findings: yes({ items: [finding(stands)], next: null }),
      },
      memory: { imported: { case: "IMPT-1", edition: 2 } },
    });
  assert.ok(offered("in_force").says("screen.question.imported-finding"));
  assert.ok(offered("suspended").says("screen.question.imported-none"));
});

// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
test("words found to be cited say before and after they are picked that they are no print of the document's own", () => {
  const hit = {
    key: "k",
    document: "INFO-1",
    place,
    excerpt: { text: "seven days", matches: [] },
    says: "envelope",
    hidden: false,
    machineRead: true,
  };
  const lane = { of: "passages", searched: true, looked: "whole", next: null, hits: [hit] };
  const looked = drawn({
    readings: { ...read(), found: yes({ documents: [], lanes: [lane] }) },
    memory: { citing: { words: "days", picked: null } },
  });
  assert.ok(looked.says("screen.document.beside-the-text") && looked.says("screen.document.machine-read"));
  const of = { ...hit, envelope: true, typed: false, wordsWider: false, readInPart: false, released: false };
  const picked = { is: "passage", document: "INFO-1", place, name: "", words: "seven days", of } as const;
  const { says } = drawn({
    readings: read(),
    memory: { citing: { words: "days", picked: { ...picked, of: { ...of, useLimit: null } } } },
  });
  assert.ok(says("screen.document.beside-the-text") && says("screen.document.machine-read"));
});

// canon:xpbt1b — What would fall due after its source ended is no longer owed
test("of a time that a duty falls due no more, the list of its times says that what it rests on ended, and on what day", () => {
  const time = (key: string, derivation: object) => ({
    ...{ key, trigger: { label: key, ref: key }, state: "discharged", reason: null, derivation },
    ...{ triggerRemoved: [], matchRemoved: [] },
  });
  const listed = (derivation: object) =>
    drawn({
      readings: { ...read(), times: yes({ occurrences: [time("k1", derivation)], undated: [], removed: [] }) },
      memory: { citing: { words: "report", picked: { is: "duty", id: "OBLG-1", name: "The report", at: AT } } },
    }).keys.filter((key) => key.startsWith("screen.subject.source-ended"));
  assert.deepEqual(
    [{}, ...[true, false].map((exact) => ({ sourceEnded: { lastDay: "2026-06-30", exact } }))].map(listed),
    [[], ["screen.subject.source-ended"], ["screen.subject.source-ended-latest"]],
  );
});

// canon:hf5a4g — Every reference points at content, in one target vocabulary
test("something limited is said to be cited knowingly only once the act was refused for it", () => {
  const citing = {
    words: "seven days",
    picked: { is: "calculation", id: "CALC-1", name: "Closed in time", at: AT },
  } as const;
  const first = drawn({ readings: read(), memory: { citing } });
  assert.ok(first.acts.includes("cite_leg") && !first.says("screen.question.limited-cite"));
  assert.ok(drawn({ readings: read(), memory: { citing, limited: ["cite"] } }).says("screen.question.limited-cite"));
});

// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
test("what a court can reach is said before a member's first act of a kind, where the team tells it", () => {
  const says = (court: object) => drawn({ readings: { ...read(), court: yes(court) } }).says("screen.setup.court-says");
  assert.ok(says({ tell: true, told: [] }));
  assert.ok(!says({ tell: false, told: [] }));
  // Each act that is marked as told has the notice over it.
  const documentsAside = [{ document: "INFO-2", act: "set_aside", by: "ben", at: AT, reason: "Wrong year." }];
  const wait = { wait: "W1", what: "w", from: null, by: "2026-11-01", state: "due", setBy: "ana", setIn: null };
  const waits = [{ ...wait, looked: null, ended: null, reminder: null }];
  const suggestion = { suggestion: "SUG-1", document: "INFO-3", question: "INQ-1", reason: "r", at: AT };
  const statement = { id: "S1", set: "BIAS-1", kind: "scrutiny", effect: null, level: "team", text: "Ask for more." };
  const bearing = [{ subject: "ENT-1", statement, through: null, yieldsTo: [] }];
  const gone = { did: "leg_withdrawn", leg: "9", target: leg("9").target, by: "dev", at: AT, reason: null };
  const past = { ...gone, removed: false, words: null, ground: null, version: null, document: null };
  const readings = {
    ...read({ documentsAside, waits }),
    suggestions: naming([suggestion], [WAITING]),
    bearing: yes({ fingerprint: "f", legs: [{ leg: "1", bearing }] }),
    history: yes({ items: [past], next: null }),
    removed: naming({ items: [past], next: null }),
  };
  for (const act of ["restore_documents", "answer_wait", "answer_suggestion", "apply_statement", "restore_leg"]) {
    const shown = drawn({ readings: { ...readings, court: toldAllBut(act) }, memory: { removed: true } });
    assert.ok(shown.acts.includes(act) && shown.says("screen.setup.court-says"), act);
  }
});
