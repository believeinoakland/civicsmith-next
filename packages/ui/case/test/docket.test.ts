// Docket from given readings: what it shows and offers to an owner and to any other member, by how each thing stands.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { docket } from "../src/docket.ts";
import { finished, pickedIn } from "../src/docket-seen.ts";
import { beginsAs, beginsKept } from "../src/docket-stating.ts";
import { formOf } from "../src/parts.ts";
import { refused } from "./a-draft.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

const [CASE, PROJECT, QUESTION, SHA] = ["CASE-2026-0001", "PROJ-1", "INQ-2026-0007", "a".repeat(64)];
const standing = { newest: 2, withdrawn: false, stamps: [] };
const editions = [1, 2].map((edition) => ({ edition, document: SHA, publishedAt: AT, standing }));
const facts = {
  ...{ title: "The lease", chain: [{ inquiry: QUESTION, question: "Was the rent paid?" }] },
  materials: [{ sha256: SHA, document: "DOC-1", title: "The lease itself" }],
};
const page = (position: string, laterMissing: object | null = null) =>
  yes({
    given: {
      ...{ editions, laterMissing },
      edition: { case: CASE, edition: 2, project: PROJECT, document: { text: `words\n${JSON.stringify(facts)}` } },
    },
    each: [yes({ name: "The Coliseum lease", position })],
  });
const states = {
  ...{ case: CASE, edition: 2, kind: "response", inPlaceOf: null, homeDetails: "none", received: "2026-10-01" },
  ...{ from: { who: "subject", name: "The mayor" }, origin: null, contests: true, namesPrivatePerson: false },
  ...{ where: { on: "public" }, reason: "It came by letter." },
};
const filing = (some: object = {}) => ({
  ...{ filing: "DFIL-1", kind: "response", case: CASE, edition: 2, states, removed: null, kept: null, lookWith: [] },
  ...{ document: "DOC-1", item: null, grade: "B" },
  ...{
    archived: null,
    found: "member",
    by: "dev",
    at: AT,
    stands: { is: "to_place" },
    bars: [],
    contacts: null,
    withdrawn: null,
  },
  ...{
    senderUntold: false,
    withdrawnOnce: false,
    owed: true,
    pressure: null,
    project: PROJECT,
    seen: "s",
    history: [],
  },
  ...some,
});
const entry = (n: number, kind: string, body: object) => ({
  ...{ entry: n, date: "2026-10-02", kind, takenBack: null, copyDeleted: null, publishedAt: AT },
  says: { entry: { edition: 2, body: { kind, shelf: "listed", ...body } } },
});
const list = (items: readonly object[], more: object = {}) => yes({ items, next: null, ...more });
const sent = (item: string, as: string, document: string | null = null) => ({
  ...{ item, edition: 2, as, name: "Somebody", received: AT, document, fileStayed: false, messages: [] },
});
const roster = yes([{ key: "ssh-ed25519 AAAA", kind: "personal", accepted: true, status: "approved", why: null }]);
const court = yes({ tell: true, told: [] });

const whole = (position: string, readings: object = {}, memory: object = {}) =>
  drawn(docket, {
    subject: CASE,
    memory,
    readings: { page: page(position), court, roster, claims: list([]), placed: list([]), ...readings },
  });
const one = (position: string, some: object = {}, memory: object = {}, me: object = MEMBER) =>
  drawn(docket, {
    ...{ subject: "DFIL-1", memory, me },
    readings: {
      ...{ court, roster, filing: yes({ given: filing(some), each: [] }) },
      filingStanding: yes({ given: filing(some), each: [yes({ name: "The Coliseum lease", position })] }),
      filingCase: yes({ given: filing(some), each: [page(position)] }),
    },
  });

// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
test("an owner is told what the docket owes and how to do it, and nobody else is", () => {
  const owes = list(
    [
      { case: CASE, since: AT, owes: "new_edition", newer: 2, mayBeListedAs: [], notAllNamed: false },
      {
        ...{ case: CASE, since: AT, owes: "contradiction", edition: 2, finding: QUESTION, candidate: null },
        ...{ standing: "unseen", otherLimited: false, readInPart: false, mayBeDisclosed: false },
      },
    ],
    { untold: [] },
  );
  const owner = whole("owner", { owes });
  assert.ok(owner.says("screen.docket.say-newer"));
  assert.ok(owner.says("screen.docket.other-side-hidden"));
  assert.ok(owner.says("screen.docket.withdraw-begin"));
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // The warning stands in the form in which they write of it, once that is open.
  const writing = whole("owner", { owes }, { open: `disclose-${QUESTION}-null` });
  assert.ok(writing.says("screen.docket.record-not-shown") && !writing.says("screen.docket.told-other-limited"));
  const member = whole("joined", { owes });
  for (const key of ["owes", "say-newer", "withdraw", "delete", "standing-give"])
    assert.ok(!member.says(`screen.docket.${key}`), key);
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("what is not known is never told as nothing", () => {
  const untold = whole("owner", {
    owes: list([], { untold: ["contradictions"] }),
    sent: yes({ items: [], next: "more" }),
  });
  assert.ok(!untold.says("screen.docket.owes-none"));
  assert.ok(!untold.says("screen.docket.sent-none"));
  const known = whole("owner", { owes: list([], { untold: [] }), sent: list([]) });
  assert.ok(known.says("screen.docket.owes-none"));
  assert.ok(known.says("screen.docket.sent-none"));
  // On a page turned to, that nothing waits any more says nothing of the pages before it.
  assert.ok(!whole("owner", { sent: list([]) }, { sentOn: ["more"] }).says("screen.docket.sent-none"));
});

// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
test("what was sent to this case is filed by any member, and a claim set aside by an owner alone", () => {
  const readings = { sent: list([sent("K-1", "subject")]) };
  const member = whole("joined", readings, { opened: "sent-K-1" });
  assert.ok(member.acts.includes("file_submission"));
  assert.ok(member.says("screen.docket.tell-them"));
  assert.ok(!member.says("screen.docket.claim-aside"));
  assert.ok(whole("owner", readings).says("screen.docket.claim-aside"));
  const other = (document: string | null) => whole("joined", { sent: list([sent("K-2", "other", document)]) });
  assert.ok(other(null).acts.includes("discard_items"));
  assert.ok(!other("DOC-1").acts.includes("discard_items"), "it is a document already");
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a response suggested and set aside stands apart and can still be filed, and one filed since can't", () => {
  const from = { who: "other", name: "The Port" };
  const its = { document: "DOC-1", kind: "reaction", from, why: "It names the case.", summary: null };
  const of = (id: string, about: string, more: object = {}) => ({
    ...{ id, request: null, proposal: { case: about, edition: 2, ...its }, by: "agent", machine: true, at: AT },
    ...{ aside: { by: "dev", at: AT, reason: "It is about another lease." }, ...more },
  });
  const read = (...given: readonly object[]) => yes({ given, each: [] });
  const apart = (project: Reading<never>, every = read()) => ({
    ...{ suggested: read(), suggestedAside: yes({ given: {}, each: [project, every] }) },
  });
  const mine = apart(read(of("W-1", CASE)));
  const shown = whole("joined", mine);
  assert.ok(shown.says("screen.shell.aside-count") && shown.says("screen.docket.take-up"));
  assert.ok(!shown.acts.includes("set_response_aside"));
  assert.ok(whole("joined", mine, { opened: "take-W-1" }).acts.includes("take_up_response"));
  const taken = whole("joined", apart(read(of("W-1", CASE, { taken: { by: "ana", at: AT } }))));
  assert.ok(taken.says("screen.shell.aside-taken") && !taken.says("screen.docket.take-up"));
  assert.ok(!whole("joined", apart(read(of("W-1", "CASE-2026-0002")))).says("screen.shell.aside-count"));
  assert.ok(whole("joined", apart(refused("failed"))).says("screen.case.aside-unread"));
  // Whoever may not see the project is shown what was set aside of its public case all the same.
  const { value } = page("none") as unknown as { value: object };
  const outside = {
    page: yes({ ...value, each: [refused("project_absent")] }),
    ...apart(read(), read(of("W-1", CASE))),
  };
  assert.ok(whole("none", outside).says("screen.shell.aside-count"));
});

// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
test("an entry is offered to be taken back only where one can be", () => {
  const listed = (...entries: readonly object[]) =>
    whole("owner", { docket: yes({ given: { title: "The lease", editions, entries, next: null }, each: [] }) });
  const disclosure = entry(1, "disclosure", { says: "Words", captured: null });
  assert.ok(listed(disclosure).says("screen.docket.take-back"));
  assert.ok(!listed(entry(2, "withdrawal", { reason: "Wrong" })).says("screen.docket.take-back"));
  assert.ok(!listed({ ...disclosure, takenBack: { by: 3, date: "2026-10-03" } }).says("screen.docket.take-back"));
});

// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
test("a filing is listed whole, as received, or as withdrawn, as it stands", () => {
  assert.ok(one("owner").says("screen.docket.prepare"));
  assert.ok(!one("joined").says("screen.docket.publish"));
  const named = one("owner", { bars: ["names_private_person"] });
  assert.ok(named.says("screen.docket.receipt") && !named.says("screen.docket.prepare"));
  const held = one("owner", { bars: ["names_private_person", "document_limited"] });
  assert.ok(!held.says("screen.docket.receipt") && held.says("screen.docket.publish-not-yet"));
  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  const withdrawn = one("owner", { bars: ["sender_withdrew"], withdrawn: "2026-10-03" });
  assert.ok(withdrawn.says("screen.docket.say-withdrawn"));
  assert.ok(!withdrawn.says("screen.docket.decline"));
});

test("a filing changed while it is stated anew says so before it is saved over", () => {
  // canon:343836 — A write over a stale base is never silently applied
  const restating = (seen: string) =>
    one("owner", {}, { restating: { form: "restate-s", begins: beginsAs(states as never), edition: 2, seen } });
  assert.ok(restating("before").says("screen.docket.filing-moved"));
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  const printed = { is: "public", where: { office: "The clerk" }, home: "covered" };
  const begins = beginsAs({ kind: "disclosure", says: "One of us.", origin: null, printed } as never);
  assert.deepEqual([begins.chosen.printed, begins.starts.office], ["public", "The clerk"]);
  assert.equal(begins.chosen.printedHome, "covered");
  assert.ok(restating("s").says("screen.docket.restate-why") && !restating("s").says("screen.docket.filing-moved"));
});

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("what is done in one form empties that form alone, and its document is chosen in no other", () => {
  const documents = { new: { id: "DOC-1", name: "A letter" }, "disclose-disclosed": null };
  const memory = { ...docket.memory, documents, stating: { new: { kind: "response" }, "sent-K-1": { who: "other" } } };
  const after = { ...memory, ...finished({ memory } as never, "sent-K-1") };
  assert.deepEqual([after.stating, after.documents], [{ new: { kind: "response" } }, documents]);
  assert.deepEqual([formOf({ memory: after }, "new"), formOf({ memory: after }, "sent-K-1")], ["new-0", "sent-K-1-1"]);
  assert.equal(pickedIn({ memory: after } as never, "disclose-disclosed"), null);
});

// canon:yw3b6b — A hidden project answers as an id that names nothing
test("whoever may not see the case's project is told nothing of that", () => {
  const { value } = page("none") as unknown as { value: object };
  const { says } = whole("none", { page: yes({ ...value, each: [refused("project_absent")] }) });
  assert.ok(says("screen.docket.file") && !says("refusal.project_absent.says"));
});

// canon:d5kpaf — An expunging leaves a tombstone, never the content
test("a filing whose words are gone says what is kept of it, and is stated anew or declined on its own page", () => {
  const kept = { who: "subject", received: "2026-10-01", goes: "public", contests: true };
  const some = { states: null, removed: { by: "dev", at: AT, ground: { ground: "confidential" } }, kept };
  const gone = one("owner", some);
  for (const key of ["gone-say", "decline", "restate", "contests", "received"])
    assert.ok(gone.says(`screen.docket.${key}`), key);
  const begins = beginsKept({ kept } as never);
  const restating = { form: "restate-s", begins, edition: 2, seen: "s" };
  const anew = one("owner", some, { restating });
  assert.ok(anew.acts.includes("restate_filing") && !anew.says("screen.docket.copy-wanted"));
  // Where a purge took the copy it was said on, it is said again on another.
  const purged = { states: null, document: null, bars: ["document_gone"] };
  const again = one("owner", purged, { restating });
  assert.ok(again.says("screen.docket.copy-gone") && again.says("screen.docket.copy-wanted"));
});

test("what is owed is taken back by an owner alone, and nothing is changed while it is being published", () => {
  const mine = { ...MEMBER, member: "dev" };
  assert.ok(!one("joined", {}, {}, mine).says("screen.docket.take-back-filing"));
  assert.ok(one("joined", { owed: false }, {}, mine).says("screen.docket.take-back-filing"));
  const placing = one("owner", { stands: { is: "placing", placing: "DPLC-1" } });
  assert.ok(placing.says("screen.docket.placing-say") && !placing.says("screen.docket.restate"));
});

const told = {
  ...{ stamps: [], final: true, lacksTarget: false, otherLimited: false, senderUntold: false, withdrawnOnce: false },
  ...{ mayBeListedAs: [], notAllNamed: false, before: null, persons: [], truncated: false, copy: null },
  ...{ pointsToOriginal: false },
  ...{ contacts: { found: [], readsStreets: true }, otherForms: [], messages: [] },
};
/** A prepared entry, whose text states it. */
const text = JSON.stringify({
  ...{ format: "civicsmith-docket/1", team: "t", case: CASE, entry: 3, previous: null, date: "2026-10-05" },
  ...{ edition: 2, body: { kind: "withdrawal", shelf: "listed", reason: "Wrong" } },
});
const prepared = yes({ text, sha256: SHA, statement: "s", told });

// canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
test("a prepared entry is shown whole, says what is final, and is signed by its own act", () => {
  const asked = { place: "withdrawal", case: CASE, editions: 2, reason: "Wrong" };
  const shown = whole("owner", { prepared }, { doing: { at: "withdraw", asked } });
  for (const key of ["entry-text", "entry-signs", "told-final", "last-withdrawal"])
    assert.ok(shown.says(`screen.docket.${key}`), key);
  assert.ok(shown.acts.includes("withdraw_editions") && !shown.acts.includes("place_entry"));
});

// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
test("a deletion is signed only once what it does and doesn't reach is told", () => {
  const what = { material: SHA, from: 2 };
  const asked = { place: "deletion", case: CASE, what, ground: { is: "unlawful_to_hold" }, reason: "Unlawful" };
  const memory = { doing: { at: "delete", asked } };
  assert.ok(!whole("owner", { prepared }, memory).acts.includes("delete_for_cause"));
  const deletion = yes({
    document: {
      from: [{ edition: 2, material: SHA, findings: [QUESTION], rules: [], ownWords: "readable", titled: true }],
      ...{ otherForms: [], neverWhole: true },
    },
    ...{ goes: 1, stays: [], held: ["DOC-1"], elsewhere: true, host: true, seen: "seen" },
  });
  const shown = whole("owner", { prepared, deletion }, memory);
  assert.ok(shown.acts.includes("delete_for_cause"));
  for (const key of ["delete-never-whole", "delete-held", "delete-locked", "delete-elsewhere", "delete-host"])
    assert.ok(shown.says(`screen.docket.${key}`), key);
});

// canon:krb8v7 — A published case is revised only as a new edition
test("in a copy put back an owner says what was published last", () => {
  const later = { page: page("owner", { numbers: "to_compare", since: AT }), numbers: list([]) };
  assert.ok(whole("owner", later).acts.includes("settle_case_numbers"));
  assert.ok(!whole("owner", { numbers: list([]) }).acts.includes("settle_case_numbers"));
});
