// Documents' text, from the file a member brings to a passage found and cited.
import assert from "node:assert/strict";
import {
  createVocabulary,
  parseQuery,
  type QueryLeaf,
  type Tree,
  type Words,
  wordsMatch,
} from "@civicsmith/found-query";
import { type UnitNumber, unitsHeld } from "@civicsmith/intake-text";
import { type Transaction, transact } from "@civicsmith/kernel-store";
import { cite } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import { checkIndex, countMatches } from "../../contract.ts";
import { FindState } from "../../src/state.ts";
import { textIndex } from "../../src/text-index.ts";
import { asked, everyPage, hitsOf, idsOf, laneOf, searched, sorted } from "./asks.ts";
import { container, docx, PNG, pdf, SCAN, tracked } from "./made.ts";
import { actor, bytesOf, everyRow, fakeOcr, pkg, sha256Of, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:88715r — The index is maintained in the same write that changes what it indexes
  // canon:rg6180 — Content comes into being on the first reference to it; searching creates none
  // canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
  "a file a member brought is read, a passage of it is found by its words, and that passage is cited": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("The council met.\n\nIt approved the sewer contract with Harbor Paving.\n");
    const answer = await searched(w, "sewer contract");
    const [hit, ...more] = hitsOf(answer, "passages");
    assert.deepEqual(more, []);
    assert.ok(hit !== undefined);
    assert.equal(hit.document, document);
    assert.equal(hit.excerpt.text, "It approved the sewer contract with Harbor Paving.");
    assert.deepEqual(
      hit.excerpt.matches.map(({ from, to }) => hit.excerpt.text.slice(from, to)),
      ["sewer", "contract"],
    );
    assert.deepEqual([hit.part, hit.says, hit.hidden, hit.machineRead], ["body", "document", false, false]);
    assert.deepEqual(idsOf(answer, "content"), []);
    const lane = laneOf(answer, "passages");
    assert.deepEqual(lane.searched && [lane.looked, lane.order, lane.next], ["whole", { by: "relevance" }, null]);
    assert.deepEqual(
      answer.documents.map((one) => [one.document, one.text.text, one.name]),
      [[document, "read", "minutes.txt"]],
    );
    const cited = value(await cite(w.contents, await w.as("ann"), document as never, hit.place as never));
    assert.equal(cited.document, document);
  },

  // canon:pbn3q9 — A bare string of several words means all of them
  // canon:k8nvg1 — When all the words find nothing, the any-of-them reading is run and the answer says so
  "words side by side are all wanted; where that finds nothing anywhere any of them is, and the answer says so": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const both = await w.read("The sewer budget was approved.\n", { name: "a.txt" });
    const one = await w.read("The sewer was mended.\n", { name: "b.txt" });
    const all = await searched(w, "sewer budget");
    assert.deepEqual([idsOf(all, "passages"), all.joined, all.allFoundNone], [[both], "all", null]);
    const any = await searched(w, "mended budget");
    assert.deepEqual([[...idsOf(any, "passages")].sort(), any.joined], [sorted(both, one), "any"]);
    assert.deepEqual(any.allFoundNone, { cut: [] });
    const strict = await searched(w, "mended budget", { join: "all" });
    assert.deepEqual([idsOf(strict, "passages"), strict.joined, strict.allFoundNone], [[], "all", null]);
    assert.deepEqual(
      strict.levels.map(({ level, found }) => [level, found]),
      [
        ["meaning", "none"],
        ["content", "none"],
        ["documents", "none"],
        ["internet", "not_looked"],
      ],
    );
    // What is left out stays left out by the wider reading, and one the ask names outright is no widening.
    const without = await searched(w, "mended budget -approved");
    assert.deepEqual([idsOf(without, "passages"), without.allFoundNone], [[one], { cut: [] }]);
    const outright = await searched(w, "mended budget", { join: "any" });
    assert.deepEqual([outright.joined, outright.allFoundNone], ["any", null]);
    const counts = await w.done("ann", countMatches, { ask: asked("mended budget") });
    assert.deepEqual(
      counts.lanes.find(({ lane }) => lane === "passages"),
      { lane: "passages", searched: true, n: 2, undetermined: 0, looked: "whole" },
    );
    assert.equal(counts.joined, "any");
  },

  // canon:qvabwp — Phrases, a prefix marker, proximity, nested and/or/not and field-limited terms are always available
  // canon:xympyj — One grammar, and one compiler that turns it into every statement a search runs
  "the engine finds the passages the one judge of words matches, in any script and by every form of a term": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const texts = [
      "Café owners paid the résumé fee",
      "Cafe owners were heard, and the Fee was waived",
      "The well-known O'Brien Trust paid nothing",
      "Заявление о бюджете города",
      "市議会 予算 の 報告",
      "Budgets grow; a budget_line shrinks (no. 12-B)",
      "one two three four five six seven eight nine ten eleven twelve",
      "naïve Straße STRASSE ﬁnance",
      "x² and ½ of ²³",
      "İstanbul ihalesi",
    ];
    const held = new Map<string, string>();
    for (const [n, text] of texts.entries()) held.set(await w.read(`${text}\n`, { name: `${n}.txt` }), text);
    const queries = [
      "cafe",
      "CAFÉ owners",
      '"owners paid"',
      "bud*",
      "budget",
      "NEAR(one five, 3)",
      "NEAR(one five, 2)",
      "NEAR(one five, 4)",
      'NEAR("two three" ten*, 6)',
      "fee -resume",
      "(trust OR бюджете) -nothing",
      "бюдж*",
      "予算",
      "o'brien",
      "12-b",
      "budget_line",
      "strasse",
      "straße",
      "istanbul",
      "x2",
      "½",
      "cafe OR nothing",
      "fee AND (paid OR waived)",
    ];
    const vocabulary = createVocabulary({ fields: [], arms: [] });
    assert.ok(vocabulary.ok);
    for (const query of queries) {
      const { tree } = parseQuery(query, vocabulary.vocabulary);
      const expected = [...held].flatMap(([document, text]) =>
        tree !== null && wordsMatch(wordsIn(tree), [text]) ? [document] : [],
      );
      const { ids } = await everyPage(w, query, "passages", { join: "all" });
      assert.deepEqual([...ids].sort(), expected.sort(), query);
    }
  },

  // canon:gtsnmp — The default order is relevance
  // canon:ne30sk — Relevance is published as an order, never as a score
  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  "passages come by relevance, a page at a time, each once, and a position tells nothing": async (state, env) => {
    const w = await world(state, env);
    const lines = Array.from({ length: 23 }, (_, n) => `Levy ${"levy ".repeat(n % 5)}notice number ${n}.`);
    const often = await w.read(`${lines.join("\n\n")}\n`);
    const rare = await w.read("A levy, a levy, a levy, a levy, a levy, a levy.\n", { name: "b.txt" });
    const whole = hitsOf(await searched(w, "levy", { lanes: ["passages"] }), "passages");
    assert.equal(whole.length, 24);
    assert.equal(whole[0]?.document, rare);
    const seen: string[] = [];
    let after: string | null = null;
    do {
      const answer = await searched(w, "levy", { lanes: ["passages"] }, "ann", after, 5);
      assert.equal(answer.limit, 5);
      seen.push(...hitsOf(answer, "passages").map(({ key }) => key));
      const lane = laneOf(answer, "passages");
      after = lane.searched ? lane.next : null;
      if (after !== null) assert.match(after, /^[0-9a-f]+$/);
    } while (after !== null);
    assert.deepEqual(
      seen,
      whole.map(({ key }) => key),
    );
    assert.equal(new Set(seen).size, 24);
    // Where no words are asked, by document and place.
    const own = hitsOf(await searched(w, "passage:part=body", { lanes: ["passages"] }), "passages");
    const ofOften = own.filter(({ document }) => document === often).map(({ unit }) => unit);
    assert.deepEqual(
      ofOften,
      [...ofOften].sort((a, b) => a - b),
    );
  },

  // canon:13fwm1 — The tally is bounded and publishes its bound
  // canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
  "a look that a bound cut says so, and the pages after it go through all the rest": async (state, env) => {
    const w = await world(state, env);
    const lines = Array.from({ length: 6_500 }, (_, n) => `Permit ${n}`);
    await w.read(`${lines.join("\n\n")}\n`);
    const first = laneOf(await searched(w, "permit", { lanes: ["passages"] }, "ann", null, 200), "passages");
    assert.ok(first.searched && first.looked === "bounded");
    assert.deepEqual(first.cuts, [{ by: "own_bound" }]);
    const { ids } = await everyPage(w, "permit", "passages", {}, 200);
    assert.equal(ids.length, 6_500);
    // One found far past the first look is reached by the pages, and none before them claims there is none.
    const last = await everyPage(w, "permit passage:part=body -6499 -6498 NOT 6497", "passages", {}, 200);
    assert.equal(last.ids.length, 6_497);
    const { lanes } = await w.done("ann", countMatches, { ask: asked("permit", { lanes: ["passages"] }) });
    assert.deepEqual(lanes, [{ lane: "passages", searched: true, n: 6_500, undetermined: 0, looked: "whole" }]);
  },

  // canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
  // canon:pzyr5w — Text from the envelope is never presented as the document's own text
  // canon:vsw90h — Arm
  "every kind of part is searched and named, and a query may leave one out": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(docx(["The levy stands."], [], null, "png", "A reviewer doubts the levy"), {
      name: "a.docx",
    });
    const all = hitsOf(await searched(w, "levy"), "passages");
    assert.deepEqual(all.map(({ part, says }) => `${part} ${says}`).sort(), ["body document", "header document"]);
    const parts = async (query: string) =>
      hitsOf(await searched(w, query, { lanes: ["passages"] }), "passages").map(({ part }) => part);
    assert.deepEqual(await parts("levy passage:header"), ["header"]);
    assert.deepEqual(await parts("levy -passage:part=header"), ["body"]);
    assert.deepEqual(await parts("levy AND passage:hidden=yes"), []);
    assert.deepEqual(await parts("passage:header OR passage:part=footnote"), ["header"]);
    assert.deepEqual(await parts('passage:words="reviewer doubts"'), ["header"]);
    assert.equal(all[0]?.document, document);
    const struck = await w.read(tracked(), { name: "tracked.docx" });
    const [deleted, ...rest] = hitsOf(await searched(w, "40", { lanes: ["passages"] }), "passages");
    assert.deepEqual(
      [rest, deleted?.document, deleted?.part, deleted?.says],
      [[], struck, "tracked-deletion", "envelope"],
    );
    assert.deepEqual(await parts("40 AND passage:says=document"), []);
    // The key is of the document and the place, whatever the words asked.
    const [header] = all.filter(({ part }) => part === "header");
    assert.equal(hitsOf(await searched(w, "reviewer"), "passages")[0]?.key, header?.key);
  },

  // canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
  "a passage cut in two is found by a phrase over the cut, and not by words that stand before it alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const filler = "filler ".repeat(18_600);
    await w.read(`${filler}ordinance alpha beta gamma ${"after ".repeat(3_000)}\n`);
    const units = hitsOf(await searched(w, "after", { lanes: ["passages"] }), "passages");
    assert.ok(units.length >= 1);
    const found = async (query: string) =>
      hitsOf(await searched(w, query, { lanes: ["passages"], join: "all" }), "passages").length;
    assert.equal(await found('"alpha beta gamma after"'), 1);
    assert.equal(await found("ordinance"), 1, "the words before a seam are the other unit's");
  },

  // canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
  // canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
  // canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
  // canon:gvmfpz — The tally is taken over what the other arms put in scope, never over what the text search matched
  "an answer about passages counts how the text in scope stands, over what is asked of the documents alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const read = await w.read("A first page.\n", { name: "read.txt" });
    await w.read(new Uint8Array([1, 2, 3, 4, 5]), { name: "blob.bin" });
    await w.read(pdf([{ text: ["Read."] }, { pictures: [[0, 0, 600, 800]] }]), { name: "scan.pdf" });
    const waiting = await w.bring("ann", "Not scanned yet.\n", { name: "waiting.txt" });
    const { tally } = await searched(w, "nowhere");
    assert.ok(tally !== null);
    assert.deepEqual([tally.inScope, tally.counted, tally.cuts, tally.whole], [4, 4, [], 1]);
    assert.deepEqual(tally.held, [{ why: "awaiting_scan", documents: 1 }]);
    assert.deepEqual(
      tally.none.map(({ documents }) => documents),
      [1],
    );
    assert.deepEqual(tally.part, [{ why: "unread", documents: 1 }]);
    assert.deepEqual([tally.notYet, tally.underway, tally.uncaptured, tally.undetermined], [0, 0, 0, 0]);
    // What is asked of a passage takes no document out of scope; what is asked of a document does.
    const hidden = await searched(w, "nowhere passage:hidden=yes");
    assert.equal(hidden.tally?.inScope, 4);
    const named = await searched(w, "nowhere name:read", { join: "all" });
    assert.deepEqual([named.tally?.inScope, named.tally?.whole], [1, 1]);
    assert.deepEqual(idsOf(await searched(w, "scanned"), "passages"), [], "nothing is read before its verdict");
    // Found by what the record holds of it, and told as held.
    const byName = await searched(w, "waiting.txt");
    assert.deepEqual(idsOf(byName, "documents"), [waiting]);
    assert.equal(byName.documents[0]?.text.text, "held");
    assert.equal((await searched(w, "waiting.txt", { lanes: ["documents"] })).tally, null);
    await w.settle();
    assert.deepEqual(idsOf(await searched(w, "scanned"), "passages"), [waiting]);
    assert.notEqual(read, waiting);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a document put out of use is found by its name and by none of its words, and by them again once it is in use":
    async (state, env) => {
      const w = await world(state, env);
      const text = "The tannery leaked.\n";
      const document = await w.read(text, { name: "tannery.txt" });
      assert.deepEqual(idsOf(await searched(w, "leaked"), "passages"), [document]);
      await w.hold(sha256Of(bytesOf(text)));
      const answer = await searched(w, "leaked OR tannery");
      assert.deepEqual([idsOf(answer, "passages"), idsOf(answer, "documents")], [[], [document]]);
      assert.equal(answer.documents[0]?.heldFrom !== null, true);
      assert.equal(everyRow(w).includes("leaked"), false);
    },

  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  // canon:bjba2f — The index holds the text of the capture's current chain only
  "a document read again is searched by its new reading, each passage once and under the same key": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read("The toll rose.\n\nThe toll fell.\n");
    const before = hitsOf(await searched(w, "toll"), "passages").map(({ key }) => key);
    await w.again(document);
    const after = hitsOf(await searched(w, "toll"), "passages").map(({ key }) => key);
    assert.equal(before.length, 2);
    assert.deepEqual([...after].sort(), [...before].sort());
    assert.deepEqual((await w.done("operator", checkIndex, { after: null, limit: 50 })).faults, []);
  },

  // canon:88715r — The index is maintained in the same write that changes what it indexes
  // canon:bjba2f — The index holds the text of the capture's current chain only
  "where a page alone is read again and the index is given its words alone, those of the others stay found throughout":
    async (state, env) => {
      const ocr = fakeOcr();
      ocr.say("page 1", ["The pier stands."]);
      const w = await world(state, env, { ocr });
      const document = await w.read(pdf([{ text: ["The mole stands."] }, SCAN]), { name: "piers.pdf" });
      const held = () => value(unitsHeld(w.start.text, document, null, 10));
      const before = held();
      ocr.say("page 1", ["The quay stands."]);
      ocr.state.engine = { ...ocr.state.engine, version: "9.9.9" };
      await w.again(document, [1]);
      const after = held();
      const isIn = ({ units }: typeof before, unit: UnitNumber) => units.some((one) => one.unit === unit);
      const [gone, come] = [
        before.units.filter(({ unit }) => !isIn(after, unit)),
        after.units.filter(({ unit }) => !isIn(before, unit)),
      ];
      assert.deepEqual([gone.length, come.length, after.units.length], [1, 1, 2]);
      assert.notEqual(after.reading, before.reading);
      // `intake/acquisition` gives the units that stand again. So the index is put back as it was before, and is told
      // as `intake/text` will tell it: what came, what went, and which reading is current.
      const index = textIndex(FindState.of(w.finding));
      const by = { producedBy: { component: pkg("slice-above"), version: "1.0.0" }, actor: actor("ann") };
      const told = (work: (tx: Transaction) => void) =>
        value(transact(w.aboveStore, by, (tx) => (work(tx), { ok: true as const, value: true })));
      told((tx) => {
        index.drop(
          tx,
          document,
          [...before.units, ...after.units].map(({ unit }) => unit),
        );
        index.take(tx, document, before.reading, before.units);
        index.current(tx, document, before.reading);
      });
      told((tx) => {
        index.take(tx, document, after.reading, come);
        index.current(tx, document, after.reading);
        index.drop(
          tx,
          document,
          gone.map(({ unit }) => unit),
        );
      });
      for (const _ of ["at once", "settled"]) {
        const answer = await searched(w, "stands");
        assert.equal(hitsOf(answer, "passages").length, 2);
        assert.deepEqual(answer.tally?.none, []);
        assert.deepEqual(idsOf(await searched(w, "pier"), "passages"), []);
        assert.deepEqual((await w.done("operator", checkIndex, { after: null, limit: 50 })).faults, []);
        await w.settle();
      }
    },

  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "words an engine read in a page or in a picture beside the text are found and labeled": async (state, env) => {
    const ocr = fakeOcr();
    ocr.say(`part ${sha256Of(PNG)}`, ["ORG CHART OF THE CLERK"]);
    const w = await world(state, env, { ocr });
    const document = await w.read(docx(["The clerk's office."], [], PNG), { name: "chart.docx" });
    assert.deepEqual(idsOf(await searched(w, "chart AND passage:hidden=no"), "passages"), []);
    await w.again(document, "pictures");
    const [hit] = hitsOf(await searched(w, "org chart"), "passages");
    assert.deepEqual([hit?.document, hit?.part, hit?.machineRead], [document, "picture-words", true]);
    assert.deepEqual(idsOf(await searched(w, "org passage:part=picture-words"), "passages"), [document]);
  },

  // canon:3zr26w — "Unextractable" is a property of the document, "not extracted" a limit of a run, and they are never merged
  // canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
  "each document whose text is not searched is counted under why, and each that could be read better": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.read(pdf([{}]), { name: "blank.pdf" });
    await w.read("{\\rtf1 A letter.}", { name: "letter.rtf", mediaType: "application/rtf" });
    await w.read(container({ "a.txt": "one" }), { name: "a.zip", mediaType: "application/zip" });
    await w.read(pdf(Array.from({ length: 5_001 }, () => ({}))), { name: "long.pdf" });
    await w.read(bytesOf("%PDF-1.7\nnothing of a file"), { name: "torn.pdf" });
    const locked = new TextDecoder("latin1")
      .decode(pdf([{ text: ["Secret."] }], "locked"))
      .replace(
        "trailer\n<<",
        `trailer\n<< /Encrypt << /Filter /Standard /V 1 /R 2 /O <${"00".repeat(32)}> /U <${"00".repeat(32)}> /P -4 >>`,
      );
    await w.read(
      Uint8Array.from(locked, (one) => one.charCodeAt(0)),
      { name: "locked.pdf" },
    );
    const { tally } = await searched(w, "nowhere");
    assert.deepEqual(tally?.none.map(({ why, documents }) => `${why} ${documents}`).sort(), [
      "archive 1",
      "damaged 1",
      "encrypted 1",
      "no-reader 1",
      "no_text 1",
      "over_limit 1",
    ]);
    // The file in the archive is a document of its own.
    assert.deepEqual([tally?.inScope, tally?.whole, tally?.readBetter], [7, 1, []]);
    // The copy gains an engine that reads pictures of pages, and the same storage is started over.
    const scan = await w.read(pdf([{ text: ["Read."] }, { pictures: [[0, 0, 600, 800]] }]), { name: "scan.pdf" });
    const later = await world(state, env, { ocr: fakeOcr() });
    const better = await searched(later, "nowhere");
    assert.deepEqual(better.tally?.readBetter, [{ why: "pages_now_readable", documents: 1 }]);
    assert.deepEqual(idsOf(await searched(later, "repair:pages_now_readable"), "documents"), [scan]);
  },
});

/** A query's words, of one that holds nothing else. */
function wordsIn(tree: Tree<QueryLeaf>): Words {
  switch (tree.op) {
    case "and":
    case "or":
      return { op: tree.op, of: tree.of.map(wordsIn) };
    case "not":
      return { op: "not", of: wordsIn(tree.of) };
    case "words":
      return tree.match;
    default:
      return assert.fail("the query asks more than words");
  }
}
