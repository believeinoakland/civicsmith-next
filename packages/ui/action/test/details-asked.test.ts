// What whoever approves a letter says of each address, phone number and e-mail address in it, and of an exhibit that reads
// as a list of people. It needs no browser.
//
// The answers are made up as the contract of `slice/filings` has `DetailTold` and `ListRead`, and what an act would send is
// held against its parser (`PARSE.approveText` of `src/declare.ts`): nothing is sent, so no refusal of an op is met.
import assert from "node:assert/strict";
import test from "node:test";
import { approving } from "../src/text-approve.ts";
import type { Asking } from "../src/text-seen.ts";
import { yes } from "./drawn.ts";
import { ACTION, APPROVAL, as, asks, LETTER, pressed, shown, viewOf, WHY } from "./letter.ts";

const DOCUMENT = { "document:INFO-1": yes({ name: "contests.csv", address: null, uncaptured: null }) };
const at = (asking: Asking) => pressed(approving(viewOf(LETTER, asking, DOCUMENT), ACTION, LETTER), "approve_text");
const SENT = { ...{ text: "OUTG-1", seen: "s", credit: { level: "team" } }, stays: [] };

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("each detail is asked about, with nothing chosen: one in the words only stays, one in a document's name may be taken out", () => {
  const asking = asks([], {
    details: [
      { is: "phone", words: "510-555-0100", document: null },
      { is: "street_address", words: "412 Elm Street.pdf", document: as("INFO-1") },
    ],
  });
  const page = shown(LETTER, asking, DOCUMENT);
  assert.ok(page.says("filings.phone") && page.says("filings.street_address") && page.text.includes("510-555-0100"));
  assert.ok(!page.says("screen.send.nothing-stops"));
  const { fields, sends } = at(asking);
  const [inWords = "", inName = "", ...more] = fields.filter((name) => name.startsWith("detail-"));
  assert.deepEqual(more, []);
  assert.deepEqual(sends({}), { missing: "screen.send.details-in-words-needed" });
  const ticked = { [inWords]: ["stays"] };
  assert.deepEqual(sends({}, { ticked }), { missing: "screen.send.details-in-names-needed" });
  const told = (stays: boolean) => ({
    ...SENT,
    details: [
      { words: "510-555-0100", document: null, stays: true },
      { words: "412 Elm Street.pdf", document: "INFO-1", stays },
    ],
    listsNobody: [],
  });
  assert.deepEqual(sends({}, { ticked, chosen: { [inName]: "stays" } }), told(true));
  assert.deepEqual(sends({}, { ticked, chosen: { [inName]: "out" } }), told(false));
});

const LIST = {
  ...{ document: as<Asking["lists"][number]["document"]>("INFO-1"), marked: false, maySayPublic: false },
  columns: [{ heading: "Race", first: ["Mayor", "Council"] }],
};
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
test("that an exhibit is no list of people is said with why, in the words that the program offers of it, and only where it may be", () => {
  const open = asks([], { lists: [{ ...LIST, maySay: "nobody" }] });
  const page = shown(LETTER, open, DOCUMENT);
  assert.ok(page.says("filings.nobody") && page.says("screen.send.lists-look") && page.text.includes("Council"));
  const { fields, sends } = at(open);
  const [why = "", ...more] = fields.filter((name) => name.startsWith("nobody-why-"));
  const nobody = fields.find((name) => name.startsWith("nobody-") && name !== why) ?? "";
  assert.deepEqual(more, []);
  const needed = { missing: "screen.send.lists-needed" };
  assert.deepEqual(sends({ [why]: "Each row is a contest." }), needed);
  assert.deepEqual(sends({}, { ticked: { [nobody]: ["nobody"] } }), needed);
  assert.deepEqual(sends({ [why]: "Each row is a contest." }, { ticked: { [nobody]: ["nobody"] } }), {
    ...{ ...SENT, details: [] },
    listsNobody: [{ document: "INFO-1", says: "nobody", why: { words: "Each row is a contest.", drafted: null } }],
  });

  // Nothing said of it as the one stands at the other, once the table reads otherwise.
  const figures = at(asks([], { lists: [{ ...LIST, maySay: "figures" }] }));
  assert.ok(!figures.fields.includes(nobody) && !figures.fields.includes(why));
  const [whyFigures = ""] = figures.fields.filter((name) => name.startsWith("nobody-why-"));
  const isFigures = figures.fields.find((name) => name.startsWith("nobody-") && name !== whyFigures) ?? "";
  assert.deepEqual(
    figures.sends({ [whyFigures]: "Each row is a precinct." }, { ticked: { [isFigures]: ["figures"] } }),
    {
      ...{ ...SENT, details: [] },
      listsNobody: [{ document: "INFO-1", says: "figures", why: { words: "Each row is a precinct.", drafted: null } }],
    },
  );

  const shut = shown(
    LETTER,
    asks([], {
      refusedFor: [{ code: "exhibit_lists_people", sentences: [], blanks: [], documents: [LIST.document] }],
      lists: [{ ...LIST, maySay: null }],
    }),
    DOCUMENT,
  );
  assert.ok(shut.says("refusal.exhibit_lists_people.says") && shut.text.includes("contests.csv"));
  assert.ok(!shut.says("filings.nobody") && !shut.says("filings.figures") && !shut.acts.includes("approve_text"));
});

// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
test("that anybody can get a list is said with where, by a web address or by the page of a document here, and to its writer that another says it", () => {
  const open = (maySay: "nobody" | null) => asks([], { lists: [{ ...LIST, maySay, maySayPublic: true }] });
  const { fields, sends } = at(open(null));
  const named = (from: readonly string[], start: string) => from.find((name) => name.startsWith(start)) ?? "";
  const [why, where] = [named(fields, "nobody-why-"), named(fields, "nobody-where-")];
  const word = fields.find((name) => name.startsWith("nobody-") && name !== why && name !== where) ?? "";
  const ticked = { [word]: ["public"] };
  assert.deepEqual(sends({ [why]: "They gave it out." }), { missing: "screen.send.lists-needed" });
  assert.deepEqual(sends({ [why]: "They gave it out." }, { ticked }), { missing: "screen.send.list-where-needed" });
  const told = (publicAt: object) => ({
    ...{ ...SENT, details: [] },
    listsNobody: [{ document: "INFO-1", says: { publicAt }, why: { words: "They gave it out.", drafted: null } }],
  });
  const sentAt = (place: string) => sends({ [why]: "They gave it out.", [where]: place }, { ticked });
  assert.deepEqual(sentAt("https://police.example.gov/a.csv"), told({ address: "https://police.example.gov/a.csv" }));
  assert.deepEqual(sentAt("https://team.example.org/app/document/INFO-2"), told({ document: "INFO-2" }));

  // Beside another word one of the two is chosen.
  const both = at(open("nobody"));
  const [whyBoth, whereBoth] = [named(both.fields, "nobody-why-"), named(both.fields, "nobody-where-")];
  const wordBoth =
    both.fields.find((name) => name.startsWith("nobody-") && name !== whyBoth && name !== whereBoth) ?? "";
  assert.deepEqual(both.sends({ [whyBoth]: "Contests." }, { chosen: { [wordBoth]: "nobody" } }), {
    ...{ ...SENT, details: [] },
    listsNobody: [{ document: "INFO-1", says: "nobody", why: { words: "Contests.", drafted: null } }],
  });

  const another = shown(LETTER, asks([], { lists: [{ ...LIST, maySay: "nobody" }] }), DOCUMENT);
  assert.ok(another.says("screen.send.list-another") && !another.says("screen.send.list-public"));
});

test("what an approver said of such an exhibit stands beside their approval", () => {
  const listsNobody = [{ document: LIST.document, says: "figures" as const, why: WHY }];
  const approved = {
    ...LETTER,
    approvedBy: [as<typeof APPROVAL.by>("ana")],
    approvals: [{ ...APPROVAL, listsNobody }],
  };
  const page = shown(approved, undefined, DOCUMENT);
  assert.ok(
    page.says("screen.send.listed-nobody") && page.says("filings.figures") && page.text.includes("contests.csv"),
  );
});
