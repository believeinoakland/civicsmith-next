// What an owner agreed to isn't told from before their own act, and each link just made stands until it has ended. It
// needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { ceremony } from "../src/ceremony.ts";
import { reviewCopy } from "../src/review.ts";
import { shared } from "../src/review-sharing.ts";
import { beside, checked, copy, DRAFT, draft, PROJECT, page, standing } from "./a-draft.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

const again = (reading: Reading<never>): Reading<never> =>
  reading.is === "read" ? { ...reading, again: true } : reading;

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
test("who has just taken back that they agree isn't told that they do, nor that every owner does", () => {
  const owners = [
    { owner: MEMBER.member, stands: "agreed", at: AT, seesAll: null },
    { owner: "cal", stands: "agreed", at: AT, seesAll: null },
  ];
  const one = {
    ...{ preparation: "PREP-1", draft: DRAFT, as: { case: "CASE-1", edition: 1 }, by: "bea", at: AT, sha256: "a" },
    ...{ findings: [], beneath: [], unseen: true, opens: "closed", draftMoved: false, state: { is: "held" }, owners },
    ...{ text: null, notices: null, documents: null, bar: null, weighed: null, objections: null },
  };
  const publishing = (prepared: Reading<never>) =>
    drawn(ceremony, {
      ...{ subject: PROJECT, within: DRAFT, memory: { kept: { is: "read", held: null } } },
      readings: {
        ...{ standing: standing("owner"), draft: yes(draft()), copy: copy(), drafts: yes(page([])) },
        ...{ court: yes({ tell: false, told: [] }), roster: yes([]), people: yes([]), signings: yes(page([])) },
        check: beside(checked({ replaces: null, over: "o" })),
        prepared,
      },
    });
  const prepared = beside(page([one]), [one]);
  const [mine, all, theirs] = [
    "screen.publish.agree-agreed",
    "screen.publish.agreement-all",
    "screen.publish.owner-agreed",
  ];
  const before = publishing(prepared);
  assert.ok(before.says(mine) && before.says(all) && before.says(theirs));
  const after = publishing(again(prepared));
  assert.ok(!after.says(mine) && !after.says(all) && after.says(theirs) && after.says("screen.shell.since-read"));
});

// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
test("a link just made stands beside the one made before it, and goes once it has ended", () => {
  const link = (grant: string) => ({
    grant,
    address: `https://a.example/${grant}`,
    recipient: "N. Iyer",
    lastDay: null,
  });
  const shown = (grants: readonly object[]): number =>
    drawn(
      { ...reviewCopy, draw: (view) => shared(view, null, null) },
      {
        ...{ subject: PROJECT, within: DRAFT, memory: { links: [link("RVG-2"), link("RVG-1")] } },
        readings: { standing: standing("owner"), grants: yes(page(grants)), others: beside(page([])) },
      },
    ).keys.filter((key) => key === "screen.review-copy.link-once").length;
  const given = { recipient: "N. Iyer", removed: null, by: "ana", at: AT, lastDay: null };
  assert.equal(shown([]), 2);
  assert.equal(shown([{ ...given, grant: "RVG-1", ended: { how: "last_day_passed", at: AT } }]), 1);
});
