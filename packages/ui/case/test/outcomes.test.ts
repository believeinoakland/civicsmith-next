// The outcomes that wait for a next edition on the page of its draft, a fault in one, and what papers are called there.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { at, beside, checked, copy, determined, draft, evidence, fault, standing } from "./a-draft.ts";
import { AT, yes } from "./drawn.ts";

const NEXT = { stands: { as: "next_edition", case: "CASE-2026-0001", edition: 3 } };
const CANCELED = "The office canceled the contract itself.";
const carried = (id: string, words: string) => ({
  ...{ carried: id, determination: "DETR-1", holds: true, out: null, withheld: false },
  says: { act: id, words, gone: null, drafted: null },
});
const waiting = (...all: readonly object[]) => beside(draft({}, NEXT), [{ carried: all, past: [] }]);
const OWNER = { standing: standing("owner"), draft: yes(draft({}, NEXT)) };
const text = ({ view }: ReturnType<typeof at>): string => JSON.stringify(view);

// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
test("an outcome that waits is told by its words, and to an owner that the edition leaves it out, with why", () => {
  const left = { determination: "DETR-1", why: "breach_not_stated", paper: null, cannotGo: null };
  const notices = [{ notice: "outcome_left_out", carried: "A-1", ...left }];
  const [out, why] = ["screen.case.outcome-left-out", codeWord("case-checks", "breach_not_stated")];
  const outcomes = waiting(carried("A-1", CANCELED));
  const owner = at({ ...OWNER, outcomes, check: beside(checked({ notices })) });
  assert.ok(text(owner).includes(CANCELED) && owner.says(out) && owner.says(why));
  assert.ok(owner.says("screen.case.needs-nothing-stops") && !owner.says("screen.case.needs-nothing"));
  const member = at({ draft: OWNER.draft, outcomes });
  assert.ok(text(member).includes(CANCELED) && !member.says(out) && !member.says(why));
  assert.ok(!member.says("screen.case.needs-outcome-out"));
  const none = at({ ...OWNER, outcomes: waiting(), check: beside(checked()) });
  assert.ok(!none.says("screen.case.outcomes") && none.says("screen.case.needs-nothing"));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("that the outcomes couldn't be read is said", () => {
  const unread = at({ ...OWNER, outcomes: yes({ given: {}, each: [{ is: "unreached" }] }) });
  assert.ok(unread.says("screen.case.outcomes"));
});

// canon:36t8tj — The checks before signing
test("a fault in an outcome's words names it, with the way to its act, unless the draft's copy may be of others", () => {
  const breach = { determination: 0, norm: 0 };
  const outcomes = [{ is: "cure", on: "2026-04-07", says: CANCELED, breach, curedBy: breach }];
  const facts = evidence({ outcomes, determinations: determined({ none: "held_back" }) });
  const faults = [
    fault("sentence_fact_not_cited", { told: "joined", unmade: false, name: null, about: null, outcome: 0 }),
  ];
  const shown = (...all: readonly object[]) =>
    at({
      ...{ ...OWNER, outcomes: waiting(...all), check: beside(checked({ ready: false, faults })) },
      copy: copy({ copy: { evidence: { facts, undrawn: [] } } }),
    });
  const way = "screen.case.rule-to-act";
  const named = shown(carried("A-1", CANCELED));
  assert.ok(named.says("screen.case.outcome-mend") && named.says(way));
  const since = shown(carried("A-1", CANCELED), carried("A-2", "The fee was paid back."));
  assert.ok(since.says("screen.case.outcome-mend") && !since.says(way));
});

// canon:9xr2xx — Choose how I am named for my observation in a case
test("a member is told which paper they are asked about again, and only its own member that they are", () => {
  const address = "https://port.example.gov/notice";
  const paper = {
    ...{ document: "INFO-9", sha256: "a".repeat(64), title: null, is: "document", travels: { as: "whole" } },
    ...{ source: null, origin: address, custody: [{ who: "unrecorded", did: "took it in", at: AT }] },
  };
  const facts = evidence({ materials: [paper] });
  const credit = (mine: boolean) => ({
    ...{ for: { attested: "INFO-9" }, mine, last: null, asked: null },
    chosen: { level: "team", name: null, at: AT, kept: 2 },
  });
  const shown = (...items: readonly object[]) =>
    at({
      draft: OWNER.draft,
      copy: copy({ copy: { evidence: { facts, undrawn: [] } } }),
      credits: yes({ credits: { items, next: null }, withheld: false }),
    });
  const count = (one: ReturnType<typeof at>): number => text(one).split(address).length - 1;
  const [yours, theirs] = [shown(credit(true)), shown(credit(false))];
  assert.ok(count(shown()) > 0 && count(theirs) > count(shown()));
  const [asked, kept] = ["screen.case.credit-kept-yours", "screen.case.credit-kept"];
  assert.ok(yours.says(asked) && !yours.says(kept));
  assert.ok(theirs.says(kept) && !theirs.says(asked));
});
