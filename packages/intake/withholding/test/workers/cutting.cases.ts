import assert from "node:assert/strict";
import {
  addressServings,
  armCapture,
  arrivalsOf,
  documentFacts,
  documentsSeen,
  transportOf,
  weighDocument,
} from "@civicsmith/intake-capture";
import { fileOnItsOwn } from "@civicsmith/intake-gathering";
import { corroborateCopy, corroborationOf, releaseDocuments, setAsideDocuments } from "@civicsmith/intake-review";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { bundleHistory } from "@civicsmith/kernel-record";
import { askHold } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  approveRedaction,
  cutPaidAddress,
  expungeDocument,
  flagForRedaction,
  limitToProjects,
  openToTeam,
  type Removal,
  redactDocument,
  redactionsOf,
} from "../../contract.ts";
import { redactorOf } from "./redactor.ts";
import { bytesOf, codeOf, TIPS, value, type Who, type World, world } from "./world.ts";

const SEARCH = "https://records.example.com/people/search?name=J+Doe&page=2";
const PATH = "https://records.example.com/people/search";

/** Cuts back the address of a member's own arrival, by default their last, as the package that keeps the marks does. */
async function cut(w: World, who: Who, document: Id<string>, keep: string | null = null, at?: number) {
  const arrived = arrivalsOf(w.capturing, document)
    .filter((one) => one.by === who)
    .at(at ?? -1)?.at;
  const ctx = await w.as(who);
  const done = await askHold(w.readings.store, { form: "whole" }, (hold) =>
    w.inTurn(ctx, (tx) => cutPaidAddress(w.withholding, tx, hold, ctx, document, arrived ?? assert.fail("none"), keep)),
  );
  if (done.ok) await armCapture(w.capturing);
  return done;
}
const addressOf = (w: World, document: Id<string>) => documentFacts(w.capturing, [document])[0]?.address;
const keptAt = (w: World, document: Id<string>) =>
  addressServings(w.captureHold, { document }).map((one) => one.address);

export const Cases = casesObject({
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "what follows the path goes from every place that kept it, and a further cut goes further": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", SEARCH, "what was found");
    assert.ok(w.finds("Doe") > 0);
    assert.deepEqual(value(await cut(w, "ann", document)), { address: PATH, wholeElsewhere: false });
    assert.equal(addressOf(w, document), PATH);
    assert.equal(w.finds("Doe"), 0);
    const [transport] = value(transportOf(w.capturing, await w.as("bo"), document));
    assert.equal(transport?.servedFrom, PATH);
    // Nothing is left to cut, and nothing brings it back.
    assert.deepEqual(value(await cut(w, "ann", document)), { address: PATH, wholeElsewhere: false });
    const shorter = "records.example.com/people";
    assert.deepEqual(value(await cut(w, "ann", document, shorter)), {
      address: `https://${shorter}`,
      wholeElsewhere: false,
    });
    assert.equal(addressOf(w, document), `https://${shorter}`);
    assert.equal(w.finds("people/search"), 0);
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
    const others = [SEARCH.replace("J+Doe", "J%20Doe"), "https://records.example.com/people/search/?page=2&name=J+Doe"];
    const removals = [SEARCH, ` ${SEARCH.replace("https://", "")} `, ...others, `Found at ${SEARCH}`].map(
      (reason, page): Removal => ({ place: { at: "page", page }, class: "other", reason }),
    );
    await w.done("ann", flagForRedaction, { document, removals });
    const file = `%PDF-1.7\nwhat was found\n%%EOF`;
    const chars = [file.indexOf("found"), file.indexOf("found") + 5] as const;
    const covered: Removal = { place: { at: "extent", extent: {}, chars }, class: "other", reason: SEARCH };
    const copy = { made: "here", shownElsewhere: "refuse" } as const;
    const { redaction } = await w.done("ann", redactDocument, { document, removals: [covered], copy });
    const { approved } = await w.done("ann", approveRedaction, { redaction, copyTo: "team", reason: SEARCH });
    value(await cut(w, "ann", document));
    // The copy, which is a document of its own, says so of itself, in its receipt too.
    const [said] = documentsSeen(w.captureHold, await w.as("bo"), [approved?.document ?? assert.fail("no copy")]);
    assert.deepEqual(
      said?.redacted?.withheld.map((one) => one.reason),
      [PATH],
    );
    const receipts = JSON.stringify(
      receiptsOf(w.provenance, await w.as("bo"), said?.capture ?? assert.fail("no copy")),
    );
    assert.deepEqual([receipts.includes("Doe"), receipts.includes(PATH)], [false, true]);
    const { candidates, redactions } = await w.done("ann", redactionsOf, { document });
    assert.deepEqual(
      candidates.map((one) => one.reason),
      [PATH, PATH, PATH, PATH, `Found at ${SEARCH}`],
    );
    assert.deepEqual(redactions[0]?.removals, [{ ...covered, reason: PATH }]);
    assert.equal(w.rows("approval")[0]?.reason, PATH);
  },

  "another member's public capture of the address keeps it whole, and the one who cuts is told": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", SEARCH, "what was found");
    const theirs = await w.fetched("bo", SEARCH, "what was found later");
    assert.deepEqual(value(await cut(w, "ann", document)), { address: PATH, wholeElsewhere: true });
    assert.deepEqual([addressOf(w, document), addressOf(w, theirs)], [PATH, SEARCH]);
  },

  "of several addresses a document came at, the one of the arrival named is cut": async (state, env) => {
    const w = await world(state, env);
    const other = "https://records.example.com/print?of=J+Doe";
    const document = await w.fetched("ann", SEARCH, "the same words");
    for (const address of [other, SEARCH]) assert.equal(await w.fetched("ann", address, "the same words"), document);
    assert.deepEqual(value(await cut(w, "ann", document, null, 1)), {
      address: "https://records.example.com/print",
      wholeElsewhere: false,
    });
    assert.deepEqual([...new Set(keptAt(w, document))].sort(), ["https://records.example.com/print", SEARCH].sort());
    // The last arrival, at an address it had come at before the other.
    assert.equal(value(await cut(w, "ann", document)).address, PATH);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
  "a match's reason that is the address is cut in a document its cutter doesn't see, and stays another's match": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const search = `${PATH}?q=Doe`;
    const posted = await w.fetched("cy", search, "what was found");
    const listed = await w.fetched("ann", "https://records.example.com/list", "a list");
    const held = await w.bring("bo", "in hand", { limitedTo: [TIPS] });
    const typed = await w.bring("ann", "in hand too", { limitedTo: [TIPS] });
    await w.done("bo", corroborateCopy, { held, posted, reason: search });
    await w.done("ann", corroborateCopy, { held: typed, posted, reason: search.replace("https://", "") });
    await w.done("ann", corroborateCopy, { held, posted: listed, reason: "Page by page." });
    const made = async () =>
      value(bundleHistory(w.readings.record, await w.as("bo"), held, 0, 9)).revisions.map((one) => [
        one.version,
        one.by,
      ]);
    const before = await made();
    assert.equal(codeOf(corroborationOf(w.reviewing, await w.as("cy"), held)), "document_unknown");
    value(await cut(w, "cy", posted));
    const reasons = async (document: Id<string>) =>
      value(corroborationOf(w.reviewing, await w.as("bo"), document)).map(({ edge }) => edge.note);
    assert.deepEqual((await reasons(held)).sort(), ["Page by page.", PATH]);
    assert.deepEqual(await reasons(typed), [PATH.replace("https://", "")]);
    assert.deepEqual(await made(), before);
    assert.equal(w.finds("Doe"), 0);
    // No later cut would reach the longer address, given again, with words after it or without.
    const again = { held: typed, posted, reason: `${search}+J` };
    assert.equal(await w.refused("ann", corroborateCopy, again), "words_malformed");
    const sentence = { ...again, reason: `${search} shows the seal.` };
    assert.equal(await w.refused("ann", corroborateCopy, sentence), "words_malformed");
    const flag = { place: { at: "page", page: 1 }, class: "other", reason: search } as const;
    assert.equal(await w.refused("ann", flagForRedaction, { document: posted, removals: [flag] }), "words_malformed");
    assert.equal(await w.refused("ann", setAsideDocuments, { documents: [posted], reason: search }), "words_malformed");
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "words given with one document that are another's address are cut with that one, but where it stands whole elsewhere":
    async (state, env) => {
      const w = await world(state, env);
      const paid = await w.fetched("ann", SEARCH, "what was found");
      const listed = await w.fetched("bo", "https://records.example.com/list", "a list");
      const held = await w.bring("bo", "in hand", { limitedTo: [TIPS] });
      await w.done("bo", setAsideDocuments, {
        documents: [held],
        reason: "records.example.com/people/search?name=J Doe&page=2",
      });
      await w.done("bo", setAsideDocuments, { documents: [listed], reason: `See ${SEARCH}` });
      // The reason of a match is found by its two documents alone, so an address that is neither's own is refused.
      const match = { held, posted: listed, reason: SEARCH };
      assert.equal(await w.refused("bo", corroborateCopy, match), "words_malformed");
      assert.equal(
        await w.refused("bo", corroborateCopy, { ...match, reason: "elsewhere.example.com/x" }),
        "words_malformed",
      );
      const theirs = await w.fetched("bo", SEARCH, "what was found later");
      assert.equal(value(await cut(w, "ann", paid)).wholeElsewhere, true);
      assert.ok(w.asideReasons().includes("records.example.com/people/search?name=J Doe&page=2"));
      value(await cut(w, "bo", theirs));
      assert.deepEqual(w.asideReasons().sort(), [PATH, `See ${SEARCH}`].sort());
      // What is left of an address cut back is its document's own still.
      await w.done("bo", corroborateCopy, { ...match, posted: paid, reason: PATH });
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a reason that no cut reaches is never the document's own address, a space typed in it included": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", SEARCH, "what was found");
    const documents = [document];
    const reason = SEARCH.replace("J+Doe", "J Doe");
    const weighing = { classification: "fact", criticality: "supporting" } as const;
    const ground = { ground: "unlawful_to_hold" } as const;
    const released = { documents: [{ document, seen: null }], reason, alike: null };
    for (const refused of [
      w.refused("ann", weighDocument, { document, weighing, reason }),
      w.refused("ann", releaseDocuments, released),
      w.refused("ann", limitToProjects, { documents, projects: [TIPS], reason }),
      w.refused("ann", openToTeam, { documents, reason }),
      w.refused("ann", expungeDocument, { document, ground, reason }),
    ])
      assert.equal(await refused, "words_malformed");
    const sentence = "J Doe is named at https://records.example.com/list";
    await w.done("ann", weighDocument, { document, weighing, reason: sentence });
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address typed with spaces among the words searched for is an address: refused where no cut reaches, cut in a match":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", SEARCH, "what was found");
      const other = await w.fetched("ann", "https://records.example.com/find/J%20Doe", "found by its path");
      const held = await w.bring("bo", "in hand", { limitedTo: [TIPS] });
      const weighing = { classification: "fact", criticality: "supporting" } as const;
      const weigh = (reason: string) => w.refused("ann", weighDocument, { document, weighing, reason });
      for (const kept of [
        "https://db.example.com/find/J Doe",
        "https://db. example.com/?q=Doe Inc.",
        "db.example.com /?q=Doe",
      ])
        assert.equal(await weigh(kept), "words_malformed");
      for (const spelled of ["https://records.example.com/find/J Doe", "records.example.com/find/J  Doe/"])
        assert.equal(await weigh(spelled), "words_malformed");
      await w.done("bo", corroborateCopy, { held, posted: document, reason: `${PATH} ?name=J  Doe& page=2` });
      value(await cut(w, "ann", document));
      const [match] = value(corroborationOf(w.reviewing, await w.as("bo"), held));
      assert.equal(match?.edge.note, PATH);
      for (const past of [`${PATH}?name=J Doe`, `${PATH} ?name=J  Doe& page=2`])
        assert.equal(await weigh(past), "words_malformed");
      await w.done("ann", weighDocument, { document: other, weighing, reason: `J Doe is named at ${PATH}?page=2` });
      value(await cut(w, "ann", other, "https://records.example.com/find"));
      const again = { document: other, weighing, reason: "https://records.example.com/find/J Doe" };
      assert.equal(await w.refused("ann", weighDocument, again), "words_malformed");
      // One typed without its scheme keeps its own spelling as far as the shorter address goes, a space in it included.
      const spaced = await w.fetched("ann", "https://records.example.com/of/J%20Doe?q=1", "found by both");
      const typed = await w.bring("bo", "in hand too", { limitedTo: [TIPS] });
      await w.done("bo", corroborateCopy, { held: typed, posted: spaced, reason: "records.example.com/of/J Doe?q=1" });
      value(await cut(w, "ann", spaced));
      const [kept] = value(corroborationOf(w.reviewing, await w.as("bo"), typed));
      assert.equal(kept?.edge.note, "records.example.com/of/J Doe");
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "what a match's reason says after `#` is more than its document's address, since no cut reaches it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const app = "https://records.example.com/app";
    const search = `${app}#/search?q=Doe`;
    const held = await w.bring("ann", "in hand", {
      arrival: { came: "given", from: "a clerk", where: { address: search } },
    });
    const posted = await w.fetched("ann", app, "what is posted");
    assert.deepEqual([addressOf(w, held), addressOf(w, posted)], [app, app]);
    assert.equal(await w.refused("ann", corroborateCopy, { held, posted, reason: search }), "words_malformed");
    await w.done("ann", corroborateCopy, { held, posted, reason: app });
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "once an address was cut back, no other spelling of the longer is taken with its document": async (state, env) => {
    const w = await world(state, env);
    const site = "https://records.example.com";
    const aside = (document: Id<string>, reason: string) =>
      w.refused("ann", setAsideDocuments, { documents: [document], reason });
    const closed = await w.fetched("ann", `${site}/people/search/?q=Doe`, "found at a path that a slash closes");
    value(await cut(w, "ann", closed));
    const spaced = await w.fetched("ann", `${site}/of/J%20Smith?q=Doe`, "found at a path with a space");
    value(await cut(w, "ann", spaced));
    for (const past of ["/people/search?q=Doe", "/%70eople/search/?q=Doe", "/people/ search?q=Doe"])
      assert.equal(await aside(closed, site + past), "words_malformed", past);
    for (const past of ["/of/J+Smith?q=Doe", "/of/J  Smith?q=Doe", "/of/JSmith? q=Doe"])
      assert.equal(await aside(spaced, site + past), "words_malformed", past);
    // What only begins with the same letters is another address.
    await w.done("ann", setAsideDocuments, { documents: [closed], reason: `${site}/people/searching` });
  },

  "an address a member stated and that of a page's part are cut as a captured one is": async (state, env) => {
    const w = await world(state, env);
    const stated = await w.bring("ann", "a letter", {
      arrival: { came: "given", from: "a clerk", where: { address: SEARCH } },
    });
    assert.deepEqual(value(await cut(w, "ann", stated)), { address: PATH, wholeElsewhere: false });
    assert.equal(addressOf(w, stated), PATH);

    const style = "https://records.example.com/style.css?for=J+Doe";
    const body = bytesOf("p { color: black }");
    w.pages.set(style, { type: "text/css", body });
    const markup = '<link rel="stylesheet" href="/style.css?for=J+Doe"><p>Minutes</p>';
    const page = await w.fetched("ann", "https://records.example.com/minutes", markup);
    await w.settle();
    const weighing = { classification: "fact", criticality: "supporting" } as const;
    const { document } = await w.done("ann", fileOnItsOwn, { page, part: sha256(body), weighing });
    assert.equal(value(await cut(w, "ann", document)).address, "https://records.example.com/style.css");
  },

  "one not the caller's, an address that is no cut of the captured one, and any litigation hold are refused": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", SEARCH, "what was found");
    const given = await w.bring("ann", "a letter", { limitedTo: [TIPS] });
    const codes = async (...asked: Parameters<typeof cut>) => {
      const done = await cut(...asked);
      return done.ok ? null : done.code;
    };
    const ctx = await w.as("bo");
    const [arrival] = arrivalsOf(w.capturing, document);
    const byBo = (of: Id<string>, at = arrival?.at ?? assert.fail("none")) =>
      askHold(w.readings.store, { form: "whole" }, (hold) =>
        w.inTurn(ctx, (tx) => cutPaidAddress(w.withholding, tx, hold, ctx, of, at, null)),
      );
    assert.equal((await byBo(document)).ok, false);
    assert.deepEqual(await byBo(document), { ok: false, code: "not_the_capturer" });
    const cy = await w.as("cy");
    assert.deepEqual(
      await askHold(w.readings.store, { form: "whole" }, (hold) =>
        w.inTurn(cy, (tx) => cutPaidAddress(w.withholding, tx, hold, cy, given, arrival?.at ?? assert.fail(), null)),
      ),
      { ok: false, code: "document_unknown" },
    );
    for (const keep of ["https://other.example.com/people", `${PATH}/more`, `${PATH}?name=J`, SEARCH])
      assert.equal(await codes(w, "ann", document, keep), "address_not_cut", keep);
    assert.equal(await codes(w, "ann", given, PATH), "address_not_cut");
    assert.deepEqual(value(await cut(w, "ann", given)), { address: null, wholeElsewhere: false });
    // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
    w.litigation.stands = true;
    assert.equal(await codes(w, "ann", document), "hold_in_place");
    w.litigation.stands = null;
    assert.equal(await codes(w, "ann", document), "hold_unknown");
    assert.equal(addressOf(w, document), SEARCH);
  },
});
