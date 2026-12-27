import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { contentOf, documentsNaming, stateReading } from "../../contract.ts";
import { MINUTE, SECOND, TIPS, world } from "./world.ts";

const agenda = (...items: readonly (readonly [string, string])[]) =>
  [
    "CITY COUNCIL",
    "Meeting Agenda",
    ...items.flatMap(([subject, number]) => [`Subject: ${subject}`, "Recommendation: Receive", number]),
  ].join("\n");
const APPEAL = agenda(
  ["Appeal by Jane Doe, 1234 Elm Street, call (510) 555-1234", "25-0456"],
  ["Street paving", "25-0457"],
  ["Jane Doe 510 555 0199 1234 Elm Street", "25-0458"],
  ["Jane Doe 510-555-0199 1234 Elm Street", "25-0459"],
);
const DIRECTORY = [
  "Staff Directory",
  ..."Doe Lee Young Marsh Holt"
    .split(" ")
    .map((name) => `Jane ${name}, 1234 Elm Street, (510) 555-1234, ${name}@oaklandca.gov`),
].join("\n");
const PLAIN = "Nothing in particular is written here.";
/** A court's case page as its portal lays one out, with a field that it calls "Phone". */
const CASE = `<html><body><div class="case-summary"><h2>Case Summary</h2><dl class="case-details"><dt>Case Number:</dt><dd>24CV000123</dd><dt>Case Title:</dt><dd>Harbor Trust vs. Harbor Commission</dd><dt>Case Status:</dt><dd>Active</dd><dt>Phone:</dt><dd>612 345 678</dd><dt>Bond:</dt><dd>700 345 678</dd></dl></div>
<h3>Register of Actions</h3><table class="register-of-actions"><thead><tr><th>Date</th><th>Description</th><th>Document</th></tr></thead><tbody><tr><td>03/04/2024</td><td>Petition filed by Harbor Trust.</td><td></td></tr></tbody></table></body></html>`;
type Told = { readonly items: readonly { readonly key: string | null }[]; readonly next: string | null };
const first = { after: null, limit: 9 } as const;

export const Cases = casesObject({
  // canon:mjz0md — An entity in a reading carries a key stable across fetches, a kind, a label and named facts
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "what a document names is told with its places, without telephone numbers, and with streets in an agenda alone":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const list = await w.bring(APPEAL);
      await w.read(list, "text", APPEAL);
      const told = await w.done("ann", contentOf, { document: list, ...first });
      assert.deepEqual(
        [told.type, told.why, told.ofPart, told.factsMachineRead],
        ["meeting_agenda", null, false, false],
      );
      const [appeal, paving, ...parted] = told.items;
      assert.deepEqual([appeal?.key, appeal?.machineRead], ["25-0456", false]);
      assert.match(String(appeal?.label), /Jane Doe, 1234 Elm Street/);
      assert.deepEqual(appeal?.facts.leftOut, ["phone"]);
      assert.equal(appeal?.places[0]?.kind, "doc-para");
      assert.equal(paving?.facts.leftOut, undefined);
      // A street that follows a number with nothing between them is told apart from it.
      assert.deepEqual(
        parted.map(({ label, facts }) => [label, facts.leftOut]),
        parted.map(() => ["Jane Doe 1234 Elm Street", ["phone"]]),
      );
      const people = await w.bring(DIRECTORY);
      await w.read(people, "text", DIRECTORY);
      const staff = await w.done("ann", contentOf, { document: people, ...first });
      assert.equal(staff.type, "staff_directory");
      assert.equal(staff.items.length, 5);
      assert.doesNotMatch(JSON.stringify([told, staff]), /555-1234/);
      assert.doesNotMatch(JSON.stringify(staff), /Elm/);
      for (const one of [{ facts: staff.facts }, ...staff.items])
        assert.deepEqual(one.facts.leftOut, ["phone", "street_address"]);
      const posts = [", 1234 Elm Street, (510) 555-1234", "", "", "", ""];
      const roster = ["Staff Roster", ...posts.map((more, n) => `Jane ${"ABCDE"[n]}oe, City Clerk${more}`)].join("\n");
      const post = await w.bring(roster);
      await w.read(post, "text", roster);
      const listed = await w.done("ann", contentOf, { document: post, ...first });
      assert.equal(listed.type, "staff_roster");
      assert.deepEqual(
        [listed, ...listed.items].map(({ facts }) => facts.leftOut),
        [["phone", "street_address"], ["phone", "street_address"], undefined, undefined, undefined, undefined],
      );
    },
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a telephone number that only the document's own name beside it tells is left out, and a figure stays": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const page = await w.bring(CASE);
    await w.read(page, "html", ["Case Summary", "Bond:", "700 345 678", "Phone:", "Edit", "612 345 678"]);
    const told = await w.done("ann", contentOf, { document: page, ...first });
    assert.deepEqual([told.type, told.why], ["ecourt_roa", null]);
    assert.deepEqual(told.facts.leftOut, ["phone"]);
    assert.match(JSON.stringify(told.facts), /700 345 678/);
    assert.doesNotMatch(JSON.stringify(told), /612/);
    // What a member states of it is judged by the same names, though the page puts a line between one and its number.
    const stating = (label: string, para: number) => {
      const place = { kind: "doc-para", ref: `¶${para + 1}`, para };
      const name = { kind: "place", key: null, label, place, quote: label, facts: {} };
      return w.ask("ann", stateReading, { document: page, names: [name], justification: "The clerk said so." });
    };
    const refused = await stating("612 345 678", 5);
    assert.equal(refused.ok ? null : refused.code, "phone_in_text");
    assert.equal((await stating("700 345 678", 2)).ok, true);
    // The heading of a table's column names what a reader keeps of its rows, of an agenda here, without the heading.
    const rows = ["Speaker\tPhone\tRoom", "Jane Doe\t612 345 678\t700 345 678", "25-0460"];
    const list = await w.bring("a list of speakers");
    await w.read(list, "text", [APPEAL, ...rows, "Adjournment"].join("\n"));
    const last = (await w.done("ann", contentOf, { document: list, ...first })).items.at(-1);
    assert.deepEqual([last?.key, last?.label, last?.facts.leftOut], ["25-0460", "Jane Doe 700 345 678", ["phone"]]);
    // An extension that a heading tells is no piece of a contract's number.
    const short = await w.bring("a list with an extension");
    const extended = ["Speaker\tPhone\tRoom", "Jane Doe\t8-3301\t214", "Contract 25-83301", "25-0463"];
    await w.read(short, "text", [APPEAL, ...extended, "Adjournment"].join("\n"));
    assert.equal(
      (await w.done("ann", contentOf, { document: short, ...first })).items.at(-1)?.label,
      "Contract 25-83301",
    );
    // A page of a PDF doesn't tell its columns, so any heading above a number may be its own.
    const paged = await w.bring("a list on a page");
    const lines = ["Speaker Phone Room", "Bo Lee 612 345 678", "25-0461", "Jane Doe 700 345 678", "25-0462"];
    await w.read(paged, "pdf", [[APPEAL, ...lines, "Adjournment"].join("\n")]);
    const { items } = await w.done("ann", contentOf, { document: paged, ...first });
    assert.deepEqual(
      items.slice(-2).map(({ key, label }) => [key, label]),
      [
        ["25-0461", "Bo Lee"],
        ["25-0462", "Jane Doe"],
      ],
    );
    // What parts its digits, or a comma its cell, hides none; and a piece of a name heads no column.
    const under = async (heading: string, line: string, key: string) => {
      const one = await w.bring(`${heading}: ${line}`);
      await w.read(one, "pdf", [[APPEAL, heading, line, key, "Adjournment"].join("\n")]);
      const last = (await w.done("ann", contentOf, { document: one, ...first })).items.at(-1);
      return [last?.key, last?.label];
    };
    for (const [heading, line, left] of [
      ["Name Phone 1 Phone 2025", "Bo Lee 612\u2011345\u2011678", "Bo Lee"],
      ["Name,Phone,Ext", "Bo Lee,612 345 678,214", "Bo Lee,214"],
      ["Mobile Home Rent Board", "Fund 700 100 200", "Fund 700 100 200"],
      ["Telephone or Zoom", "Fund 700 100 200", "Fund 700 100 200"],
      ["Name Phone Fund", "Grand total 9200300", "Grand total 9200300"],
      ["Name Phone Email", "Per Olsen 5550142x12", "Per Olsen x12"],
      ["Name Phone Term of Office", "Bo Lee 612 345 678", "Bo Lee"],
      ["Phone Number", "Bo Lee 612 345 678", "Bo Lee"],
      ["Oakland Mobile Crisis Team", "Fund 1234567", "Fund 1234567"],
      // Its own word says what a figure is, whatever stands above, and of all in its list.
      ["Name Phone", "Permits 1354690, 1354691 and 1354692", "Permits 1354690, 1354691 and 1354692"],
      ["Contact", "Case File 1354679", "Case File 1354679"],
      ["Name Phone", "Ann Permit 1354679 5550142", "Ann Permit 1354679"],
    ] as const)
      assert.deepEqual(await under(heading, line, "25-0464"), ["25-0464", left], heading);
  },
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "a thing named in the publisher's own text is not told as a machine's for a scanned page beside it": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const staff = "Doe Lee Young Marsh Holt"
      .split(" ")
      .map((name) => `Jane ${name}, City Clerk, ${name}@oaklandca.gov`);
    const pages = [["Staff Directory", ...staff].join("\n"), "Jane Roe, City Clerk, Roe@oaklandca.gov"];
    const document = await w.bring("two pages");
    await w.read(document, "pdf", pages, { machine: [1] });
    const { items } = await w.done("ann", contentOf, { document, ...first });
    assert.deepEqual(
      items.map(({ machineRead }) => machineRead),
      [false, false, false, false, false, true],
    );
  },
  // canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
  "a document says why nothing was read of it, waits until it is read, and is not told to who may not see it": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const document = await w.bring(PLAIN, { limitedTo: [TIPS] });
    const ask = async (who: "ann" | "cy") => w.ask(who, contentOf, { document, ...first });
    assert.deepEqual(await ask("ann"), { ok: false, code: "text_waiting" });
    await w.read(document, "text", PLAIN);
    const told = await w.done("ann", contentOf, { document, ...first });
    assert.deepEqual([told.type, told.why, told.items, told.next], [null, "no_reader", [], null]);
    assert.deepEqual(await ask("cy"), { ok: false, code: "document_unknown" });
  },
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a document out of use tells nothing, and says why it is held": async (state, env) => {
    const w = await world(state, env, { text: true });
    w.threats.set(sha256(APPEAL), ["Win.Test.EICAR_HDB-1"]);
    const document = await w.bring(APPEAL);
    const refused = await w.ask("ann", contentOf, { document, ...first });
    assert.deepEqual(refused, { ok: false, code: "document_not_in_use", items: [document], heldFor: "scan_hold" });
  },
  // canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
  "the assistant is given a part at a time, and a position holds for the reading it was given in": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const long = agenda(
      ...Array.from({ length: 60 }, (_, n) => [`${"Paving of a street ".repeat(40)}${n}`, `25-${1000 + n}`] as const),
    );
    const document = await w.bring(long);
    await w.read(document, "text", long);
    const met: (string | null)[] = [];
    let after: string | null = null;
    let pages = 0;
    do {
      const page: Told = await w.done("assistant", contentOf, { document, after, limit: 50 });
      assert.ok(JSON.stringify(page.items).length <= 30_000 && page.items.length > 0);
      met.push(...page.items.map((one) => one.key));
      after = page.next;
      pages += 1;
    } while (after !== null);
    assert.ok(pages > 1);
    assert.deepEqual([met.length, new Set(met).size], [60, 60]);
    const member = await w.done("ann", contentOf, { document, after: null, limit: 20 });
    const on = await w.done("ann", contentOf, { document, after: member.next, limit: 1 });
    assert.equal(on.items[0]?.key, "25-1020");
    const code = async (position: string | null) => {
      const answer = await w.ask("ann", contentOf, { document, after: position, limit: 1 });
      return answer.ok ? null : answer.code;
    };
    assert.equal(await code("20"), "position_malformed");
    w.clock.advance(SECOND);
    await w.read(document, "text", long);
    assert.equal(await code(member.next), "position_malformed");
  },
  // canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
  "the assistant is told which facts are too long for one answer, and a member is given them": async (state, env) => {
    const w = await world(state, env, { text: true });
    const policy = [
      "CITY OF OAKLAND\nADMINISTRATIVE INSTRUCTION\nSUBJECT: Paving\nNUMBER: 123",
      ...Array.from(
        { length: 300 },
        (_, n) => `${n + 1}. DEFINITIONS\n"Term${n}" means a thing defined at some length here.`,
      ),
    ].join("\n");
    const document = await w.bring(policy);
    await w.read(document, "text", policy);
    const { facts } = await w.done("assistant", contentOf, { document, ...first });
    assert.deepEqual([facts.notShown, "definitions" in facts, "sections" in facts], [["definitions"], false, true]);
    const whole = await w.done("ann", contentOf, { document, ...first });
    assert.deepEqual([(whole.facts.definitions as unknown[]).length, "notShown" in whole.facts], [300, false]);
  },
  // canon:9h9mg8 — From readings to entities
  "documents are found by a key and by a name's words, newest first, and never by words left out": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const later = agenda(["Paving of the Embarcadero", "25-0457"], ["Street lights", "25-0500"]);
    const documents = [];
    for (const words of [APPEAL, later]) {
      const document = await w.bring(words);
      await w.read(document, "text", words);
      documents.push(document);
      w.clock.advance(MINUTE);
    }
    const [older, newer] = documents;
    const naming = async (
      names: { readonly key: string } | { readonly label: string },
      limit = 9,
      after: string | null = null,
    ) => w.done("ann", documentsNaming, { names, after, limit });
    const who = async (names: Parameters<typeof naming>[0]) =>
      (await naming(names)).items.map(({ document }) => document);
    assert.deepEqual(await who({ key: "25-0457" }), [newer, older]);
    assert.deepEqual(await who({ key: "0457" }), []);
    assert.deepEqual(await who({ label: "paving STREET" }), [older]);
    assert.deepEqual(await who({ label: "lights paving" }), []);
    assert.deepEqual(await who({ label: "Jane Doe" }), [older]);
    assert.deepEqual(await who({ label: "555 1234" }), []);
    const page = await naming({ label: "street" }, 1);
    assert.deepEqual(
      page.items.map(({ document, complete, resolved, stated, named }) => [
        document,
        complete,
        resolved,
        stated,
        named.key,
      ]),
      [[newer, "whole", false, null, "25-0500"]],
    );
    assert.deepEqual(
      (await naming({ label: "street" }, 1, page.next)).items.map(({ document }) => document),
      [older],
    );
    const other = await w.ask("ann", documentsNaming, { names: { label: "paving" }, after: page.next, limit: 1 });
    assert.deepEqual(other, { ok: false, code: "position_malformed" });
    const nothing = await w.ask("ann", documentsNaming, { names: { label: " - " }, after: null, limit: 1 });
    assert.deepEqual(nothing, { ok: false, code: "arguments_malformed" });
  },
  // canon:m3nb22 — A count is a disclosure
  "a document the call may not see is not among those that name something, nor does a place to read on tell of it":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const open = await w.bring(APPEAL);
      await w.read(open, "text", APPEAL);
      w.clock.advance(MINUTE);
      const hidden = `${APPEAL}\n`;
      const limited = await w.bring(hidden, { limitedTo: [TIPS] });
      await w.read(limited, "text", hidden);
      const asked = { names: { key: "25-0456" }, after: null, limit: 9 } as const;
      const seen = async (who: "bo" | "cy") => w.done(who, documentsNaming, asked);
      assert.deepEqual(
        (await seen("bo")).items.map(({ document }) => document),
        [limited, open],
      );
      const others = await seen("cy");
      assert.deepEqual([others.items.map(({ document }) => document), others.next], [[open], null]);
    },
  // canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
  "what a member stated is found beside what was read, as theirs, with whether its words still stand": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const document = await w.bring(PLAIN);
    await w.read(document, "text", PLAIN);
    const quote = "Nothing in particular";
    const place = { kind: "doc-para", ref: "¶1", para: 0 };
    const name = { kind: "place", key: null, label: "The Particular", place, quote, facts: {} };
    const stated = await w.done("ann", stateReading, { document, names: [name], justification: "The clerk said so." });
    const asked = { names: { label: "particular" }, after: null, limit: 9 } as const;
    const [found, ...more] = (await w.done("bo", documentsNaming, asked)).items;
    assert.deepEqual([found?.document, more.length, found?.stated?.reading], [document, 0, stated.stated]);
    assert.deepEqual([found?.stated?.by, found?.stated?.fromMachine, found?.stated?.still], ["ann", false, true]);
    assert.equal(found?.place?.kind, "doc-para");
    await w.read(document, "text", "Other words.");
    const [again] = (await w.done("bo", documentsNaming, asked)).items;
    assert.equal(again?.stated?.still, false);
  },
});
