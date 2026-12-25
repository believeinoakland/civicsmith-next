exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-withholding/edit.py').read().split("sub('src/limiting.ts'")[0])
sub('test/workers/world.ts',[
('''    /** A reading that cites a document. */
    citing: async (document: Id<string>): Promise<Id<string>> => {''','''    /** A reading that cites a document, limited to projects or open. */
    citing: async (document: Id<string>, restrictedTo?: readonly Id<string>[]): Promise<Id<string>> => {'''),
('''          target: { create: READING.type.name, year: 2026, slug: null },''','''          target: {
            create: READING.type.name,
            year: 2026,
            slug: null,
            ...(restrictedTo === undefined ? {} : { restrictedTo }),
          },'''),
])
sub('test/workers/confiding.cases.ts',[
('''  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
''','''  "whom the caller stands for is judged of each document, and an original that is gone tells nothing of who brought it":
    async (state, env) => {
      const w = await world(state, env, { redactor: redactorOf().redactor });
      const handed = await w.bring("ann", "handed on", { limitedTo: [TIPS] });
      assert.deepEqual(codes(await hand(w, "ann", "bo", handed)), ["done"]);
      assert.deepEqual(codes(await open(w, "bo", handed)), ["done"]);
      const both = await w.bring("bo", "brought by both");
      assert.equal(await w.bring("ann", "brought by both"), both);
      const refused = { ok: false, code: "brought_by_another", items: [both] };
      assert.deepEqual(await limit(w, "bo", [both]), refused);
      assert.deepEqual(await limit(w, "bo", [handed, both]), refused);
      assert.ok((await limit(w, "bo", [handed])).ok);

      const original = await w.bring("bo", PLAN);
      const same = await w.bring("ann", PLAN.replace(NAME, "[removed]"));
      assert.equal(await covered(w, "bo", original), same);
      assert.deepEqual(await limit(w, "ann", [same]), { ok: false, code: "brought_by_another", items: [same] });
      const reason = "It may not be held.";
      await w.done("bo", expungeDocument, { document: original, ground: { ground: "unlawful_to_hold" }, reason });
      assert.deepEqual(await limit(w, "ann", [same]), { ok: false, code: "rests_elsewhere" });
    },

  "an open copy of a limited copy goes with the original, and so does a limited copy of an open one": async (
    state,
    env,
  ) => {
    const twice = `${PLAN} It is his.`;
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const copyOf = async (document: string, from: number, copyTo: "team" | "as_original") => {
      const place = { at: "extent", extent: { part: "whole" }, chars: [from, from + 3] } as const;
      const removals = [{ place, class: "other", reason: "It says too much." }] as const;
      const copy = { made: "here", shownElsewhere: "refuse" } as const;
      const { redaction } = await w.done("ann", redactDocument, { document, removals, copy });
      const done = await w.done("ann", approveRedaction, { redaction, copyTo, reason: "I looked at it." });
      return done.approved?.document ?? assert.fail("not approved");
    };
    const document = await w.bring("ann", twice, { limitedTo: [TIPS] });
    const first = await copyOf(document, 0, "as_original");
    const second = await copyOf(first, 12, "team");
    const third = await copyOf(first, 14, "as_original");
    assert.deepEqual(codes(await open(w, "ann", document)), ["done"]);
    assert.deepEqual([...value(await limit(w, "ann", [document])).limited].sort(), [document, second].sort());
    assert.deepEqual(limitedTo(w, second), [TIPS]);

    assert.deepEqual(codes(await open(w, "ann", first)), ["done"]);
    const [handed] = await hand(w, "ann", "bo", document);
    assert.ok(handed?.outcome.ok);
    assert.deepEqual([...handed.outcome.value.handed].sort(), [document, second, third].sort());
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
'''),
('''      assert.deepEqual(await rests(), [reading]);
''','''      assert.deepEqual(await rests(), [reading]);
      // One that the caller may not see is no more told of than what can't be told.
      await w.citing(byBo, [DUES]);
      assert.deepEqual(await limit(w, "bo", [byBo]), { ok: false, code: "rests_elsewhere" });
'''),
])
sub('test/workers/cutting.cases.ts',[
('''    assert.equal(w.finds("people/search"), 0);
  },
''','''    assert.equal(w.finds("people/search"), 0);
  },

  "a shorter address keeps the captured scheme, and one that removes nothing cuts nothing": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", SEARCH, "what was found");
    const plain = PATH.replace("https:", "http:");
    assert.equal(value(await cut(w, "ann", document, plain)).address, PATH);
    const whole = await w.fetched("ann", "https://records.example.com/list", "a list");
    const kept = value(await cut(w, "ann", whole, "http://records.example.com/list"));
    assert.deepEqual(kept, { address: "https://records.example.com/list", wholeElsewhere: false });
    const seen = documentsSeen(w.captureHold, await w.as("ann"), [document, whole]);
    assert.deepEqual(
      seen.map((one) => one?.addressCut),
      [true, false],
    );
  },

  "a reason kept here that is the address and nothing more is cut with it, and a sentence that holds it stays": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const document = await w.fetched("ann", SEARCH, "what was found");
    const removals = [SEARCH, ` ${SEARCH.replace("https://", "")} `, `Found at ${SEARCH}`].map(
      (reason, page): Removal => ({ place: { at: "page", page }, class: "other", reason }),
    );
    await w.done("ann", flagForRedaction, { document, removals });
    const file = `%PDF-1.7\\nwhat was found\\n%%EOF`;
    const chars = [file.indexOf("found"), file.indexOf("found") + 5] as const;
    const covered: Removal = { place: { at: "extent", extent: {}, chars }, class: "other", reason: SEARCH };
    const copy = { made: "here", shownElsewhere: "refuse" } as const;
    const { redaction } = await w.done("ann", redactDocument, { document, removals: [covered], copy });
    await w.done("ann", approveRedaction, { redaction, copyTo: "team", reason: SEARCH });
    value(await cut(w, "ann", document));
    const { candidates, redactions } = await w.done("ann", redactionsOf, { document });
    assert.deepEqual(
      candidates.map((one) => one.reason),
      [PATH, PATH, `Found at ${SEARCH}`],
    );
    assert.deepEqual(redactions[0]?.removals, [{ ...covered, reason: PATH }]);
    assert.equal(w.rows("approval")[0]?.reason, PATH);
  },
'''),
('import { addressServings, armCapture, arrivalsOf, documentFacts, transportOf } from "@civicsmith/intake-capture";','''import {
  addressServings,
  armCapture,
  arrivalsOf,
  documentFacts,
  documentsSeen,
  transportOf,
} from "@civicsmith/intake-capture";'''),
('import { cutPaidAddress } from "../../contract.ts";','''import {
  approveRedaction,
  cutPaidAddress,
  flagForRedaction,
  type Removal,
  redactDocument,
  redactionsOf,
} from "../../contract.ts";
import { redactorOf } from "./redactor.ts";'''),
])
sub('test/workers/redacting.cases.ts',[
('''    assert.equal((await told(w, "bo", document)).refused, null);
    next.refuses = null;
''','''    assert.equal((await told(w, "bo", document)).refused, null);
    // A later try that ends for another reason is the last one, and it is not the redactor that refused it.
    next.refuses = null;
    const nothing: Removal = { place: { at: "metadata", field: "Author" }, class: "other", reason: "It may name her." };
    const unchanged = { document, removals: [nothing], copy: HERE };
    assert.equal(await w.refused("ann", redactDocument, unchanged), "copy_unchanged");
    assert.equal((await told(w, "ann", document)).refused, null);
'''),
('''      // What is held here says what the copy holds, so it goes with the copy; the original stays.
      await remove(w, copy);
      assert.deepEqual((await told(w, "ann", document)).redactions, []);
      assert.deepEqual([w.keeps("redaction"), w.keeps("approval")], [0, 0]);
      // And with the original, the copies that wait; one that is a document stays, and says what it is.
      const second = await approved(w, "ann", (await made(w, "bo", document)).redaction);
      await made(w, "bo", document);
      await remove(w, document);
      assert.deepEqual([w.keeps("redaction"), w.keeps("approval")], [0, 0]);
''','''      // What is held here says what the copy held, so that goes with the copy. The original stays, and with it that it
      // was redacted, where, why and by whom, of which a hold on the copy says nothing.
      await remove(w, copy);
      assert.deepEqual((await told(w, "ann", document)).redactions, []);
      assert.deepEqual([w.keeps("redaction"), w.keeps("approval")], [1, 0]);
      const [log] = w.rows("redaction");
      assert.deepEqual([log?.state, log?.copy, log?.bytes, log?.told], ["gone", null, null, null]);
      assert.deepEqual([log?.removals, log?.by_actor], [JSON.stringify([nameIn(WORDS)]), "bo"]);
      assert.deepEqual(names(), []);
      // With the original go the copies that wait; one that is a document stays with its approval, and says what it is.
      const second = await approved(w, "ann", (await made(w, "bo", document)).redaction);
      await made(w, "bo", document);
      await remove(w, document);
      assert.equal(w.keeps("redaction"), 0);
      assert.deepEqual(
        w.rows("approval").map((one) => one.document),
        [second],
      );
'''),
('''  "a member's own copy is taken from an upload''','''  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "as many removals as an act takes make a copy and its document, and more than can be kept are refused": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const document = await w.bring("ann", WORDS);
    const asked = (letters: number) => {
      const more = Array.from({ length: 999 }, () => ({ ...others, reason: "\\u00e9".repeat(letters) }));
      return { document, removals: [nameIn(WORDS), ...more], copy: HERE };
    };
    assert.equal(await w.refused("ann", redactDocument, asked(2000)), "arguments_malformed");
    const { redaction } = await w.done("ann", redactDocument, asked(210));
    const copy = await approved(w, "ann", redaction);
    assert.equal((await seen(w, "bo", copy))?.redacted?.withheld.length, 1000);
  },

  "a member's own copy is taken from an upload'''),
('''  "a redaction is not told to who may no longer see its copy"''','''  // canon:rwrmga — A submission is classified as fact, analysis or opinion, and as crucial, supporting or minor
  "a copy of limited material that no member weighed says that none did": async (state, env) => {
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const archive = await w.bring("ann", zip({ "plan.txt": WORDS }), { name: "a.zip", limitedTo: [TIPS] });
    await w.settle();
    const [file] = madeFrom(w.capturing, archive);
    const { redaction } = await made(w, "bo", file?.document ?? assert.fail("no file"));
    const copy = await approved(w, "bo", redaction, "as_original");
    assert.equal((await seen(w, "bo", copy))?.weighing.by, null);
  },

  "a redaction is not told to who may no longer see its copy"'''),
('import { addressServings, documentFacts, documentsSeen, holdingOf } from','import { addressServings, documentFacts, documentsSeen, holdingOf, madeFrom } from'),
('import { NAME, nameIn, redactorOf } from "./redactor.ts";','import { zip } from "./archive.ts";\nimport { NAME, nameIn, redactorOf } from "./redactor.ts";'),
])
