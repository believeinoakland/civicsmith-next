// Another team's case from given readings: how each finding is told by how it recreated, what is said of a docket, and what
// is offered to whom.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { importedCase } from "../src/imported.ts";
import { isAsShown } from "../src/imported-seen.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

const [CASE, SHA] = ["IMPT-1", "a".repeat(64)];
const publisher = {
  ...{ lists: "this_text", newer: null, unverified: null, withdrawn: null, listed: null, taken: null },
  ...{ laterMissing: null, readAt: AT },
};
const edition = {
  ...{ id: "IMPE-1", imported: CASE, edition: 2, shown: "shown", title: "Port lease revenue", document: SHA },
  ...{ manifest: SHA, broughtBy: "dev", broughtAt: AT, from: "https://theirs.example/public/cases/CASE-2026-0004" },
  ...{ marks: { recreated: 1, recreated_in_part: 1, did_not_recreate: 1, findings: 3 }, accepted: false },
  ...{ flagged: false, publisher, says: null, sourceBar: { capture: "B", connection: "C" }, flags: [] },
  check: {
    ...{ at: AT, notJudged: [], keys: { none: "publisher_unread" } },
    lists: { signatures: 0, differs: 0, missing: 0, otherCopies: 0, restsOn: 0 },
  },
  ...{ sourceLens: { sets: [], statements: [] }, checking: false, limit: "recreating_is_not_endorsing", seen: "s" },
};
const held = {
  ...{ imported: CASE, team: "theirs", displayName: "West Oakland Neighbors", case: "CASE-2026-0004" },
  ...{ newest: edition, editions: 1, expunged: [], watched: false, disagreesWith: [] },
};
const graded = { state: "graded", letter: "B", sourceWithheld: false };
const strength = { capture: graded, connection: graded, testimony: { state: "unrated", letter: null } };
const checked = (some: object = {}) => ({
  ...{ bar: { stands: "meets" }, differs: [], missing: [], unconfirmed: [], beneath: [] },
  ...some,
});
const finding = (n: number, mark: string, some: object = {}) => ({
  ref: { imported: CASE, edition: 2, finding: `INQ-${n}` },
  ...{ key: `f${n}`, role: "relied_on", claim: `Claim ${n}`, published: strength, mark, shown: "shown" },
  ...{ check: checked(), gaps: { all: 0, first: [] }, acceptance: null, flags: [], taken: [], ...some },
});
const gap = {
  gap: "g1",
  is: { code: "file_missing", part: 1, cause: { why: "not_sent" }, files: 1, first: ["a.pdf"] },
};
const list = (items: readonly object[], more: object = {}) => yes({ items, next: null, ...more });
const accepted = {
  ...{ acceptance: "A-1", by: "mai", at: AT, reason: "We checked it.", checked: "The totals.", gaps: [], unstated: [] },
  ...{ credit: "team", stands: { is: "in_force" }, raised: [], kept: [] },
};

type Some = { readonly findings?: readonly object[]; readonly readings?: object; readonly one?: object };
const at = ({ findings = [], readings = {}, one = {} }: Some = {}, memory: object = {}, me: object = MEMBER) =>
  drawn(importedCase, {
    ...{ subject: CASE, memory, me },
    readings: {
      ...{ court: yes({ tell: false, told: [] }), own: yes([]), case: yes(held), history: list([]) },
      edition: yes({
        given: { ...edition, ...one },
        each: [
          list(findings),
          yes({ given: { items: [gap], next: null }, each: [] }),
          yes({ ownBar: { bar: null }, against: [], own: null }),
          ...[list([]), list([]), list([])],
        ],
      }),
      ...{ watch: yes({ watch: null }), entries: list([], { last: null }), ...readings },
    },
  });

// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
test("a finding that recreated, one that did in part and one that didn't are each told by their own mark, with why", () => {
  const whole = at({ findings: [finding(1, "recreated")] });
  assert.ok(whole.says("screen.shell.recreated"));
  for (const key of ["screen.shell.recreated-in-part", "screen.shell.recreated-not", "screen.imported-case.lacks"])
    assert.ok(!whole.says(key), key);
  const part = at({ findings: [finding(2, "recreated_in_part", { gaps: { all: 1, first: [gap] } })] });
  assert.ok(part.says("screen.shell.recreated-in-part") && !part.says("screen.shell.recreated-not"));
  assert.ok(part.says("screen.imported-case.lacks") && part.says("screen.imported-case.files-missing"));
  const differs = [{ code: "file_altered", path: "a.pdf", wanted: SHA }];
  const not = at({ findings: [finding(3, "did_not_recreate", { check: checked({ differs }) })] });
  assert.ok(not.says("screen.shell.recreated-not") && !not.says("screen.shell.recreated-in-part"));
  assert.ok(not.says(codeWord("case-checker.difference", "file_altered")));
  // Nothing of it can be accepted, so no way to that stands.
  assert.ok(!not.says("screen.imported-case.accept"));
});

// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
test("accepting asks what follows from each gap, and lists what didn't recreate as what can't be accepted", () => {
  const findings = [finding(1, "recreated"), finding(3, "did_not_recreate")];
  const open = at({ findings }, { open: "accept" });
  assert.equal(open.acts.filter((op) => op === "accept_imported").length, 2);
  assert.ok(open.says("screen.imported-case.gap-says") && open.says("screen.imported-case.accept-not"));
  const reader = at({ findings }, { open: "accept" }, { ...MEMBER, capabilities: [] });
  assert.deepEqual(reader.acts, []);
});

// canon:343836 — A write over a stale base is never silently applied
test("an acceptance is given only over what the member was shown, and the rest of many gaps can be read", async () => {
  const findings = [finding(1, "recreated")];
  const open = (accepting: string) => at({ findings }, { open: "accept", accepting });
  assert.ok(open("before").says("screen.imported-case.moved") && !open("s").says("screen.imported-case.moved"));
  const readings = {
    edition: yes({ given: edition, each: [list(findings), yes({ given: { items: [gap], next: "g2" }, each: [] })] }),
  };
  assert.ok(at({ readings }, { open: "accept", accepting: "s" }).says("screen.imported-case.gaps-more"));
  const view = { memory: importedCase.memory, readings: { edition: yes({ given: edition, each: [list(findings)] }) } };
  const shown = (now: readonly object[]) =>
    isAsShown(
      view as never,
      { imported: CASE, edition: 2 },
      (async () => ({ items: now, next: null })) as never,
      false,
    );
  assert.ok(await shown([finding(1, "recreated")]));
  assert.ok(!(await shown([finding(1, "did_not_recreate")])));
});

// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
test("an acceptance is kept or withdrawn once its publisher moved, and a withdrawal only listed is told as that", () => {
  const move = {
    ...{ entry: 4, key: "listed", seenAt: AT, happened: "new_edition", edition: 3, whatChanged: null },
    ...{ takenBack: null, verifiedBy: "entry", held: false },
  };
  const quiet = at({ findings: [finding(1, "recreated", { acceptance: accepted })] });
  assert.ok(!quiet.acts.includes("keep_acceptance") && quiet.says("screen.imported-case.withdraw"));
  const moved = at({
    findings: [finding(1, "recreated", { acceptance: { ...accepted, raised: [move] } })],
    one: { publisher: { ...publisher, newer: move, listed: { entry: 5, reason: "It was wrong." } } },
  });
  assert.ok(moved.acts.includes("keep_acceptance") && moved.acts.includes("import_from_address"));
  assert.ok(moved.says("screen.project.rerun-listed") && !moved.says("screen.project.rerun-withdrawn"));
});

// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
test("a docket that nobody read, or that couldn't be read, is never told as one with nothing on it", () => {
  const never = at({ one: { publisher: { ...publisher, readAt: null } } });
  assert.ok(never.says("screen.imported-case.docket-never"));
  const last = { at: AT, outcome: "unread", why: "source_failed", next: null };
  const unread = at({ readings: { entries: list([], { last }) } });
  assert.ok(unread.says("screen.imported-case.unread"));
  for (const one of [never, unread]) assert.ok(!one.says("screen.imported-case.entries-none"));
  const read = at({
    readings: { entries: list([], { last: { at: AT, outcome: "read", newEntries: 0, unverified: null } }) },
  });
  assert.ok(read.says("screen.imported-case.entries-none"));
});

// canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
test("a case that didn't fit is brought in apart, and only its member sends the files of one that waits for them", () => {
  const bringing = {
    ...{ bringing: "BRING-1", by: "ana", at: AT, what: "edition", from: "https://theirs.example/x", case: null },
    ...{ files: [], come: { bytes: 0, of: null } },
  };
  const all = (some: object, me: object = MEMBER) =>
    drawn(importedCase, { me, readings: { cases: list([]), bringings: list([{ ...bringing, ...some }]) } });
  const failed = { state: "failed", why: "case_disagrees", opening: null, held: null, given: null, fits: [] };
  assert.ok(all(failed).says("screen.imported-case.apart") && all(failed).says("screen.imported-case.none"));
  const waiting = { state: "taking_files", until: AT, from: null };
  assert.ok(all(waiting).acts.includes("put_piece"));
  assert.ok(!all(waiting, { ...MEMBER, member: "dev" }).acts.includes("put_piece"));
});

// canon:nzqapm — Import, recreation and acceptance
// canon:tnxf4b — The removal of cited material is never silent
test("what a finding rests on is told once it is opened, each as its publisher's, with a document removed here said", () => {
  const leg = { role: "supports", ground: null, facts: {} };
  const quoting = {
    ...{ ...leg, target: { kind: "content" }, version: { capture: SHA } },
    passages: [{ capture: SHA, quoted: "The port shall charge rent." }],
  };
  const reason = (n: number, states: object, more: object = {}) => ({
    ...{ leg: n, states, finding: null, calculates: null, materials: { all: 0, first: [] }, taken: [], ...more },
  });
  const removed = { sha256: SHA, title: "Lease", held: { state: "removed", expunged: null, stillFiled: null } };
  const reasons = list([
    reason(0, quoting, { materials: { all: 1, first: [removed] }, taken: [{ material: SHA, by: "entry" }] }),
    reason(1, { ...leg, target: { kind: "inquiry" } }, { finding: { ref: {}, key: "f2", claim: "Claim 2" } }),
  ]);
  const findings = [finding(1, "recreated")];
  assert.ok(!at({ findings, readings: { reasons } }).says("screen.imported-case.reason"));
  const open = (edition: number) =>
    at({ findings, readings: { reasons } }, { rests: { at: { imported: CASE, edition }, finding: "INQ-1" } });
  const shown = open(2);
  assert.equal(shown.keys.filter((key) => key === "screen.imported-case.reason").length, 2);
  assert.ok(shown.says("screen.imported-case.reasons-says") && shown.says("screen.imported-case.taken"));
  assert.ok(shown.says(codeWord("import-keeping.imported-material.held", "removed")));
  // The finding of another edition that has the same name stays closed.
  assert.ok(!open(1).says("screen.imported-case.reason"));
});

// canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
test("an edition laid out says whose it is and how it was checked, and never that all agrees where it does not", () => {
  const laid = (some: Some = {}) => at(some, { laid: true });
  const whole = laid({ one: { marks: { ...edition.marks, did_not_recreate: 0 } } });
  for (const key of ["laid-says", "laid-checked", "laid-as-said"])
    assert.ok(whole.says(`screen.imported-case.${key}`), key);
  assert.ok(whole.says(codeWord("import-keeping", "shown")));
  const not = laid();
  assert.ok(not.says("screen.imported-case.laid-differs") && !not.says("screen.imported-case.laid-as-said"));
  // Of the documents one page is read: what stands on another is not passed over.
  const [part, unlooked] = [yes({ items: [], next: "m2" }), "screen.imported-case.laid-removed-unlooked"];
  const readings = {
    edition: yes({
      given: edition,
      each: [
        list([]),
        yes({ given: { items: [], next: null } }),
        yes({ ownBar: { bar: null }, against: [], own: null }),
        part,
      ],
    }),
  };
  assert.ok(laid({ readings }).says(unlooked) && !whole.says(unlooked));
  const unchecked = laid({ one: { check: null } });
  assert.ok(unchecked.says("screen.imported-case.check-none") && !unchecked.says("screen.imported-case.laid-checked"));
});
