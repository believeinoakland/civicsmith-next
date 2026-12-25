// A captured document reviewed, released and retired, and who did what to it.
import assert from "node:assert/strict";
import { setDocumentEdge } from "@civicsmith/intake-capture";
import { readBundle } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  corroborateCopy,
  documentStanding,
  heldDocument,
  type ReleaseCode,
  registerContested,
  releaseDocuments,
  retireDocument,
  reviewForRelease,
  setAsideDocuments,
} from "../../contract.ts";
import { codeOf, DUES, type Who, type World, world } from "./world.ts";

const PLAN = "https://city.example.org/plan.pdf";
const CRUCIAL = { weighing: { classification: "fact", criticality: "crucial" } } as const;
const reviewOf = (w: World, document: string, who: Who = "ann") => w.done(who, reviewForRelease, { document });
/** Releases documents, answering each one's code, or `null` for one released. */
async function released(w: World, who: Who, documents: readonly string[], alike: string | null = null) {
  const asked = await Promise.all(
    documents.map(async (document) => ({ document, seen: (await reviewOf(w, document, who)).seen })),
  );
  const outcomes = await w.done(who, releaseDocuments, { documents: asked, reason: "I read it whole.", alike });
  return outcomes.map(({ outcome }): ReleaseCode | null => (outcome.ok ? null : outcome.code));
}

export const Cases = casesObject({
  // canon:1h6m8e — Release a captured document: vouch for it
  // canon:p8n46s — Verifying a captured item is a named member's act
  // canon:jxh2ye — Documents alike in trustworthiness may be released as a batch, each with its own release
  "documents are released each by itself, and one that may not be says why": async (state, env) => {
    const w = await world(state, env);
    const [a, b, aside, out, low, limited] = [
      await w.bring("ann", "a"),
      await w.bring("ann", "b"),
      await w.bring("ann", "aside"),
      await w.bring("ann", "out"),
      await w.bring("ann", "low", { letter: "C" }),
      await w.bring("ann", "limited", { limitedTo: [DUES] }),
    ];
    await w.done("ann", setAsideDocuments, { documents: [aside], reason: "Later." });
    w.heldFor.set(out, "not_scanned");
    assert.deepEqual((await reviewOf(w, out)).refusals, ["document_not_in_use"]);
    const asked = [a, b, aside, out, low, limited].map((document) => ({ document, seen: null }));
    const args = { documents: asked, reason: "I read each.", alike: "All minutes; I checked two against the site." };
    assert.equal(await w.refused("dee", releaseDocuments, args), "capability_missing");
    assert.equal(await w.refused("assistant", releaseDocuments, args), "assistant_fenced");
    assert.equal(await w.refused("bo", releaseDocuments, { ...args, alike: null }), "batch_unacknowledged");
    assert.equal(await w.refused("bo", releaseDocuments, { ...args, reason: "Two\nlines" }), "words_malformed");
    const bare = { ...args, reason: "db.example.com/?q=jane+doe" };
    assert.equal(await w.refused("bo", releaseDocuments, bare), "words_malformed");
    const outcomes = await w.done("bo", releaseDocuments, args);
    assert.deepEqual(
      outcomes.map(({ item, outcome }) => [item, outcome.ok ? [outcome.value.by, outcome.value.batch] : outcome.code]),
      [
        [a, ["bo", args.alike]],
        [b, ["bo", args.alike]],
        [aside, "aside_already"],
        [out, "document_not_in_use"],
        [low, "grade_too_low"],
        [limited, "document_unknown"],
      ],
    );
    assert.equal((await w.done("bo", heldDocument, { document: a })).state, "verified");
    assert.deepEqual((await reviewOf(w, a)).refusals, ["not_collected"]);
    assert.deepEqual(await released(w, "bo", [a]), ["not_collected"]);
  },

  // canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
  // canon:e74h97 — Releasing crucial or contested material requires the reviewer to verify its co-attestations first
  "what is crucial or contested is released alone, by whoever was shown its attestations as they stand": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [crucial, contested, plain] = [
      await w.bring("ann", "crucial", CRUCIAL),
      await w.bring("ann", "contested"),
      await w.bring("ann", "plain"),
    ];
    w.contested.documents.add(contested);
    assert.deepEqual((await reviewOf(w, contested)).notInABatch, ["contested"]);
    const together = await released(w, "bo", [crucial, contested, plain], "Alike.");
    assert.deepEqual(together, ["never_in_a_batch", "never_in_a_batch", null]);

    // The reviewer is shown each asking of a service as it came out; one that came since asks for another look.
    const early = await reviewOf(w, crucial, "bo");
    assert.deepEqual(early.attestations, []);
    w.stamping.answers = true;
    await w.settle();
    const { seen, attestations } = await reviewOf(w, crucial, "bo");
    assert.deepEqual(attestations, [{ kind: "timestamp", held: true }]);
    assert.notEqual(seen, early.seen);
    const release = async (who: Who, given: typeof seen | null) => {
      const args = { documents: [{ document: crucial, seen: given }], reason: "I read it whole.", alike: null };
      return codeOf((await w.done(who, releaseDocuments, args))[0]?.outcome ?? { ok: false });
    };
    assert.equal(await release("bo", null), "attestations_unverified");
    assert.equal(await release("ann", seen), "attestations_unverified", "it is what bo was shown");
    // What stands beside the document has changed since bo was shown it.
    const posted = await w.fetched("ann", PLAN, "plain");
    await w.done("ann", corroborateCopy, { held: crucial, posted, reason: "Page by page." });
    assert.equal(await release("bo", seen), "attestations_unverified");
    assert.equal(await release("bo", (await reviewOf(w, crucial, "bo")).seen), undefined);

    w.contested.told = false;
    const other = await w.bring("ann", "other");
    assert.deepEqual((await reviewOf(w, other)).notInABatch, ["contested_unread"]);
    assert.equal(codeOf(registerContested(w.reviewing, () => true)), "contested_reader_registered");
  },

  // canon:0jnrsm — A release says exactly what the capture is and no more
  // canon:61jach — A rendered capture's completeness is stated apart from its grade
  "a reviewer is told what a document lacks, and what stands beside it": async (state, env) => {
    const w = await world(state, env);
    const held = await w.bring("ann", "in hand");
    const posted = await w.fetched("bo", PLAN, "as posted");
    const review = await reviewOf(w, held);
    assert.deepEqual([review.cautions, review.matched], [["neither_co_attested_nor_corroborated"], []]);
    await w.done("bo", corroborateCopy, { held, posted, reason: "Page by page." });
    const matched = await reviewOf(w, held);
    assert.deepEqual([matched.cautions, matched.matched], [[], [posted]]);

    const shell = `<div id="root"></div>${"<div></div>".repeat(500)}<script>window.__INITIAL_STATE__={}</script><script src="/static/js/main.4f3a2b1c.js"></script>`;
    const page = await w.bring("ann", `<!doctype html><title>t</title>${shell}`, {
      name: "page.html",
      mediaType: "text/html",
    });
    assert.deepEqual((await reviewOf(w, page)).cautions, [
      "neither_co_attested_nor_corroborated",
      "page_incomplete",
      "shell",
    ]);
    assert.equal(await w.refused("assistant", reviewForRelease, { document: held }), "class_refused");
    assert.equal(await w.refused("dee", reviewForRelease, { document: "INFO-2026-0001-x-y" }), "document_unknown");
  },

  // canon:gse9ge — Retirement is refused while a live edge cites the item
  // canon:d44hbf — An information item's states
  "a released document is retired once nothing cites it, and a page's link to it goes first": async (state, env) => {
    const w = await world(state, env);
    const [document, cited, page] = [
      await w.bring("ann", "one"),
      await w.bring("ann", "two"),
      await w.fetched("ann", "https://city.example.org/page", "<p>a page</p>"),
    ];
    const args = { document, reason: "It was replaced." };
    assert.equal(await w.refused("ann", retireDocument, args), "not_verified");
    assert.deepEqual(await released(w, "ann", [document, cited], "Alike."), [null, null]);
    for (const to of [document, cited])
      await w.inOne("ann", (tx, ctx) => {
        setDocumentEdge(w.hold, tx, ctx, page, w.linksTo, to, true, null);
        return { ok: true, value: true } as const;
      });
    const links = async () => {
      const read = readBundle(w.record, await w.as("ann"), page);
      return read.ok ? read.value.edges.filter((edge) => edge.status !== "severed").map((edge) => edge.target) : null;
    };
    const reading = await w.citing(cited);
    const refused = await w.ask("ann", retireDocument, { ...args, document: cited });
    assert.deepEqual(refused, { ok: false, code: "retirement_cited", items: [reading] });
    assert.deepEqual(await links(), [document, cited], "the refusal undid the link's withdrawal");
    w.wait(1000);
    assert.deepEqual(await w.done("bo", retireDocument, args), { document, state: "retired" });
    assert.deepEqual(await links(), [cited]);
    const [course] = await w.done("dee", documentStanding, { documents: [document, "INFO-2026-0001-x-y"] });
    assert.deepEqual(
      course?.map((entry) => [entry.did, entry.by, "reason" in entry ? entry.reason : null]),
      [
        ["captured", "ann", null],
        ["released", "ann", "I read it whole."],
        ["retired", "bo", "It was replaced."],
      ],
    );
  },
});
