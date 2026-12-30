// What an AI said of a draft or suggested for a docket with no reason that the reader is told: each page says so in the same
// words, whether it gave none or it isn't told. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { ceremony } from "../src/ceremony.ts";
import { docket } from "../src/docket.ts";
import { at, beside, checked, copy, DRAFT, draft, fault, PROJECT, page, part, sentence, standing } from "./a-draft.ts";
import { AT, drawn, yes } from "./drawn.ts";

const NONE = "screen.shell.no-explanation";
const HELD = { request: null, by: "agent", machine: true, at: AT };
const aside = { by: "dev", at: AT, reason: "It is borne out." };

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("a sentence said not to be borne out, with no reason to show, says that no explanation is shown", () => {
  const says = (why: string, isAside: boolean) => {
    const proposal = { project: PROJECT, draft: DRAFT, is: "flags", over: "s1", flags: [{ sentence: 0, why }] };
    const one = { ...HELD, id: "PR-1", proposal, ...(isAside && { aside }) };
    const page = at({
      draft: yes(draft({ account: part([sentence("It was leased.")]) })),
      suggested: yes(isAside ? [] : [one]),
      suggestedAside: yes(isAside ? [one] : []),
    });
    assert.ok(page.says(isAside ? "screen.shell.aside-count" : "screen.case.not-borne-out"));
    return page.says(NONE);
  };
  for (const isAside of [false, true])
    assert.deepEqual([says("", isAside), says("Its cite says less.", isAside)], [true, false]);
});

test("whoever publishes is told of a flag with no reason in the same words", () => {
  const says = (why: string) => {
    const place = { ...fault("words_not_shown"), part: "account", sentence: 0 };
    const flag = { ...place, notice: "flag_open", says: why, machine: true };
    const { says: has } = drawn(ceremony, {
      ...{ subject: PROJECT, within: DRAFT, memory: { kept: { is: "read", held: null } } },
      readings: {
        ...{ standing: standing("owner"), draft: yes(draft()), copy: copy(), drafts: yes(page([])) },
        ...{ court: yes({ tell: false, told: [] }), roster: yes([]), people: yes([]), signings: yes(page([])) },
        ...{ check: beside(checked({ notices: [flag], replaces: null, over: "o" })), prepared: beside(page([])) },
      },
    });
    assert.ok(has("screen.publish.notices"));
    return has(NONE);
  };
  assert.deepEqual([says(""), says("Its cite says less.")], [true, false]);
});

// canon:5sn82d — The assistant never writes a member's reason, and tells why it thought there was one only to a member who may see what that rests on
test("a response suggested with no reason to show says the same", () => {
  const [CASE, SHA] = ["CASE-2026-0001", "a".repeat(64)];
  const standing = { newest: 1, withdrawn: false, stamps: [] };
  const facts = { title: "The lease", chain: [], materials: [{ sha256: SHA, document: "DOC-1", title: "The lease" }] };
  const page = yes({
    given: {
      ...{ editions: [{ edition: 1, document: SHA, publishedAt: AT, standing }], laterMissing: null },
      edition: { case: CASE, edition: 1, project: PROJECT, document: { text: `words\n${JSON.stringify(facts)}` } },
    },
    each: [yes({ name: "The lease", position: "joined" })],
  });
  const says = (why: string) => {
    const from = { who: "other", name: "The Port" };
    const proposal = { case: CASE, edition: 1, document: "DOC-1", kind: "reaction", from, why, summary: "" };
    const list = yes({ items: [], next: null });
    const { says: has } = drawn(docket, {
      subject: CASE,
      readings: {
        ...{ page, court: yes({ tell: true, told: [] }), claims: list, placed: list },
        suggested: yes({ given: [{ ...HELD, id: "W-1", proposal }], each: [] }),
      },
    });
    assert.ok(has("screen.docket.suggested-why"));
    return has(NONE);
  };
  assert.deepEqual([says(""), says("It names the case.")], [true, false]);
});
