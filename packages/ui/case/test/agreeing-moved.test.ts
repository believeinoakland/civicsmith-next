// An owner who is asked to agree to a case that another prepared reads the words that were prepared, wherever the draft
// says something else by now; and nobody agrees to a case that this page couldn't show them.
import assert from "node:assert/strict";
import test from "node:test";
import { ceremony } from "../src/ceremony.ts";
import { beside, checked, copy, DRAFT, draft, PROJECT, page, part, sentence, standing, strength } from "./a-draft.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

const says = (text: string) => ({ text, cites: [], as: "opinion" });
const FACTS = {
  findings: [{ key: "two", role: "relied_on", edition: 1, sha256: "a", strength: strength("A", "B") }],
  chain: [{ key: "two", inquiry: "INQ-2", legs: [] }],
  statements: { left_out: [says("PREPARED left out")], acknowledgment: [says("PREPARED bias")] },
  exclusions: [{ what: "PREPARED exclusion", why: "It is long." }],
  people: [{ name: null, title: "PREPARED title", basis: "act", cites: [] }],
  personFacts: [{ fact: "PREPARED fact", why: "It matters.", cites: [] }],
  ...{ materials: [], calculations: [], contradictions: [], determinations: [], searched: null },
  timeline: { theyDid: [{ when: null, what: "PREPARED event" }], weDid: [] },
};
const NOW = {
  left_out: part({ sentences: [sentence("DRAFTED left out")], exclusions: [] }),
  people: part([
    { key: "p", name: "DRAFTED name", told: { is: "by_name" }, basis: "act", beside: null, cites: [] },
    { key: "q", name: "Tom Davis", told: { is: "by_title", title: "x" }, basis: "act", beside: null, cites: [] },
  ]),
  person_facts: part([{ key: "f", fact: "DRAFTED fact", why: "It matters.", cites: [] }]),
  acknowledgment: part([sentence("DRAFTED bias", [], "opinion")]),
};
const prepared = (more: object = {}) => ({
  ...{ preparation: "PREP-1", draft: DRAFT, as: { case: "CASE-1", edition: 1 }, by: "bea", at: AT, sha256: "a" },
  ...{ findings: [], beneath: [], unseen: false, opens: "closed", draftMoved: true, state: { is: "held" } },
  owners: [{ owner: MEMBER.member, stands: "asked", at: null, seesAll: true }],
  ...{ text: `one\n${JSON.stringify(FACTS)}\n`, notices: [], documents: [], bar: null, weighed: [], objections: [] },
  ...more,
});
const at = (one: ReturnType<typeof prepared>) =>
  drawn(ceremony, {
    ...{ subject: PROJECT, within: DRAFT, memory: { kept: { is: "read", held: null } } },
    readings: {
      ...{ standing: standing("owner"), draft: yes(draft(NOW)), copy: copy(), drafts: yes(page([])) },
      ...{ court: yes({ tell: false, told: [] }), roster: yes([]), people: yes([]), signings: yes(page([])) },
      ...{ check: beside(checked({ replaces: "PREP-1", over: "o" })), lens: yes({ lens: { inForce: false } }) },
      prepared: beside(page([one]), [one]),
      theirs: beside(page([one]), one.unseen ? [] : [{ given: one, each: [] }, { requests: [] }]),
    },
  });
const PREPARED = ["left out", "exclusion", "title", "fact", "event", "bias"];

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
test("where the draft has changed since, an owner who is asked reads the words that were prepared and none of the draft's", () => {
  const moved = at(prepared());
  const shown = JSON.stringify(moved.view);
  for (const one of PREPARED) assert.ok(shown.includes(`PREPARED ${one}`), one);
  assert.ok(!shown.includes("DRAFTED") && !shown.includes("Tom Davis"));
  assert.ok(moved.says("screen.publish.agree-draft-moved") && moved.acts.includes("agree_to_case"));
  // Who read the statement is told of the draft's as it stands now, so it isn't said here.
  assert.ok(!moved.says("screen.case.readers"));
});

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:yw3b6b — A hidden project answers as an id that names nothing
test("whoever may not see the case is shown nothing of the draft in its place, and nobody agrees to what isn't read", () => {
  const none = { text: null, notices: null, documents: null, bar: null, weighed: null, objections: null };
  const hidden = at(prepared({ ...none, unseen: true }));
  assert.ok(hidden.says("screen.publish.agree-unseen") && !JSON.stringify(hidden.view).includes("DRAFTED"));
  const since = { owner: MEMBER.member, stands: "agreed", at: AT, seesAll: null };
  const after = at(prepared({ ...none, unseen: true, owners: [since] }));
  assert.ok(after.says("screen.publish.agree-unseen-since") && !after.says("screen.publish.agree-unseen"));
  const unread = at(prepared({ notices: null, documents: null, weighed: null }));
  assert.ok(unread.says("screen.publish.agree-unread"));
  for (const one of [hidden, after, unread])
    assert.ok(!one.acts.includes("agree_to_case") && one.acts.includes("withhold_agreement"));
});
