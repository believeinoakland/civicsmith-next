// What members do with a held document: vouch for it, set it aside, retire it, weigh it, say where it is from, and
// answer what a machine suggests.
import assert from "node:assert/strict";
import { captureAccountStatement, NS_RATIFY } from "@civicsmith/found-signatures";
import { registerOwnKey, setKeyStatus } from "@civicsmith/kernel-credentials";
import { sha256 } from "@civicsmith/kernel-grammar";
import { changeState, readBundle } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addCaptureAccount,
  answerSuggestion,
  asideActsOf,
  captureAccounts,
  corroborateCopy,
  corroborationOf,
  declareOrigin,
  gradeOf,
  heldCaptures,
  heldSuggestions,
  originReader,
  recordSourceStatus,
  registerContested,
  releaseDocuments,
  restoreDocuments,
  retireDocument,
  reviewForRelease,
  setAsideDocuments,
  stateContentHash,
  suggestHeldCapture,
  suggestionsAnswered,
  wantSuggestions,
  weighDocument,
} from "../../contract.ts";
import { signer } from "./signing.ts";
import { type CallerName, CRUCIAL, id, PAGE, refusedWith, TIPS, value, type World, world } from "./support.ts";

const brought = async (w: World, body: string, given = {}): Promise<string> =>
  value(await w.bring("ann", body, given)).document;
const release = async (
  w: World,
  who: CallerName,
  documents: readonly { readonly document: string; readonly seen?: unknown }[],
  alike: string | null = null,
) =>
  (
    await w.done(who, releaseDocuments, {
      documents: documents.map(({ document, seen = null }) => ({ document, seen: seen as never })),
      reason: "I read each",
      alike,
    })
  ).map(({ outcome }) => (outcome.ok ? "released" : outcome.code));
const HELD = { of: null, which: "held", after: null, limit: 50 } as const;

export const Cases = casesObject({
  // canon:p8n46s — Verifying a captured item is a named member's act
  // canon:1h6m8e — Release a captured document: vouch for it
  "a member releases a document they reviewed, and it is theirs and nobody's machine's": async (state, env) => {
    const w = await world(state, env);
    const document = await brought(w, "a letter");
    const review = await w.done("bo", reviewForRelease, { document });
    assert.deepEqual(review.refusals, []);
    assert.deepEqual(review.cautions, ["neither_co_attested_nor_corroborated"]);
    assert.deepEqual(review.notInABatch, ["contested_unread"]);
    assert.deepEqual(await release(w, "bo", [{ document }]), ["attestations_unverified"]);
    assert.deepEqual(await release(w, "bo", [{ document, seen: review.seen }]), ["released"]);
    assert.equal((await w.heldBy("ann", document)).state, "verified");
    assert.deepEqual(await release(w, "bo", [{ document }]), ["not_collected"]);
    // canon:08pw87 — Only an authenticated member releases an item, in their own signed-in session
    const given = { documents: [{ document, seen: null }], reason: "x", alike: null };
    assert.equal(await w.atDoor("run", "release_documents", given), "assistant_fenced");
    assert.equal(await w.atDoor("operator", "release_documents", given), "session_required");
    w.here.idle.add("bo");
    refusedWith(await w.ask("bo", releaseDocuments, given), "capability_missing");
  },

  // canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
  // canon:jxh2ye — Documents alike in trustworthiness may be released as a batch, each with its own release
  "several are released together only with what was sampled, and never a crucial or a contested one": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const contested = new Set<string>();
    value(registerContested(w.capturing, (_ctx, document) => contested.has(document)));
    refusedWith(
      registerContested(w.capturing, () => true),
      "contested_reader_registered",
    );
    const [a, b, c, d] = [
      await brought(w, "a"),
      await brought(w, "b"),
      await brought(w, "c", { weighing: CRUCIAL }),
      await brought(w, "d"),
    ];
    contested.add(d);
    const each = [a, b, c, d].map((document) => ({ document }));
    const given = { documents: each.map(({ document }) => ({ document, seen: null })), reason: "x", alike: null };
    refusedWith(await w.ask("bo", releaseDocuments, given), "batch_unacknowledged");
    refusedWith(await w.ask("bo", releaseDocuments, { ...given, alike: " " }), "words_malformed");
    assert.deepEqual(await release(w, "bo", each, "all from one clerk; I read a"), [
      "released",
      "released",
      "never_in_a_batch",
      "never_in_a_batch",
    ]);
    const { items } = await w.done("bo", heldCaptures, HELD);
    assert.deepEqual(
      items.map(({ notInABatch }) => notInABatch),
      [["crucial"], ["contested"]],
    );
  },

  // canon:dv0gxq — Release requires Grade B or better on every attesting document
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "what is out of use, set aside, at C or unseen is not released, by this act or any other": async (state, env) => {
    const w = await world(state, env);
    const [low, held, aside] = [
      await brought(w, "low", { letter: "C" }),
      await brought(w, "held"),
      await brought(w, "aside"),
    ];
    w.here.held.set(sha256("held"), "awaiting_scan");
    await w.done("ann", setAsideDocuments, { documents: [aside], reason: "unsure of it" });
    const refusals = async (document: string) => (await w.done("ann", reviewForRelease, { document })).refusals;
    assert.deepEqual(await refusals(low), ["grade_too_low"]);
    assert.deepEqual(await refusals(held), ["document_not_in_use"]);
    assert.deepEqual(await refusals(aside), ["aside_already"]);
    assert.deepEqual(
      await release(w, "ann", [{ document: low }, { document: held }, { document: "INFO-x" }], "alike"),
      ["grade_too_low", "document_not_in_use", "document_unknown"],
    );
    // The record itself refuses what this package would not write.
    const ctx = await w.as("ann");
    const view = value(readBundle(w.start.record, ctx, id(low)));
    const change = { bundle: view.id, base: view.version, to: "verified" as never, reason: "x" };
    refusedWith(
      w.inTx("ann", (tx) => changeState(w.start.record, tx, ctx, change)),
      "checks_failed",
    );
    const needs = await w.needs("ann", "document", held);
    const act = needs.find(({ op }) => String(op.name) === "release_documents");
    assert.deepEqual(
      act?.refusals.map(({ code }) => String(code)),
      ["document_not_in_use"],
    );
  },

  // canon:y9eaj0 — Set aside
  // canon:46dfe4 — A capture for one member's question set aside by another is never silent
  "documents are set aside and restored all or none, and the question each was for keeps every act": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = w.question();
    const one = await brought(w, "one", { purpose: { question, project: null } });
    const two = await brought(w, "two");
    const aside = (documents: readonly string[], reason = "not about this") =>
      w.ask("bo", setAsideDocuments, { documents, reason });
    refusedWith(await aside([one, "INFO-none"]), "document_unknown", { items: ["INFO-none"] });
    refusedWith(await aside([one], " "), "words_malformed");
    value(await aside([one, two]));
    refusedWith(await aside([one, two]), "aside_already", { items: [one, two] });
    assert.equal((await w.heldBy("ann", one)).setAside?.reason, "not about this");
    const list = async (which: "held" | "set_aside") =>
      (await w.done("ann", heldCaptures, { ...HELD, which })).items.map(({ held }) => held.document);
    assert.deepEqual([await list("held"), await list("set_aside")], [[], [one, two]]);
    value(await w.ask("ann", restoreDocuments, { documents: [one], reason: "it is" }));
    refusedWith(await w.ask("ann", restoreDocuments, { documents: [one], reason: "it is" }), "not_aside");
    const acts = value(asideActsOf(w.capturing, await w.as("ann"), question, null, 1));
    assert.deepEqual(
      acts.items.map(({ act, by }) => [act, by]),
      [["set_aside", "bo"]],
    );
    const rest = value(asideActsOf(w.capturing, await w.as("ann"), question, acts.next, 5));
    assert.deepEqual(
      rest.items.map(({ act, by }) => [act, by]),
      [["restored", "ann"]],
    );
    refusedWith(asideActsOf(w.capturing, await w.as("ann"), id("INQ-none"), null, 1), "purpose_unknown");
    refusedWith(asideActsOf(w.capturing, await w.as("ann"), question, "x", 1), "position_malformed");
    await w.vouch("ann", one);
    refusedWith(await aside([one]), "not_collected");
  },

  // canon:ceh9dm — A question the viewer may not see is withheld whole from the list
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "what a capture was for is told only to who sees it, each half by itself": async (state, env) => {
    const w = await world(state, env);
    const question = w.question();
    await brought(w, "a letter", { purpose: { question, project: TIPS } });
    const list = async (who: CallerName, of: object | null = null) =>
      (await w.done(who, heldCaptures, { ...HELD, of: of as never })).items.map(({ askedFor }) => askedFor);
    assert.deepEqual(await list("bo"), [[{ question, project: TIPS, asker: "ann" }]]);
    assert.deepEqual(await list("cy"), [[{ question, project: null, asker: "ann" }]]);
    assert.equal((await list("cy", { question })).length, 1);
    assert.equal((await list("cy", { member: "ann" })).length, 1);
    assert.equal((await list("cy", { member: "bo" })).length, 0);
    refusedWith(await w.ask("cy", heldCaptures, { ...HELD, of: { project: TIPS } }), "purpose_unknown");
    refusedWith(await w.ask("cy", heldCaptures, { ...HELD, of: { question: "INQ-none" } }), "purpose_unknown");
    refusedWith(await w.ask("cy", heldCaptures, { ...HELD, after: "INFO-none" }), "position_malformed");
    await brought(w, "for a project alone", { purpose: { question: null, project: TIPS } });
    assert.deepEqual(await list("cy"), [[{ question, project: null, asker: "ann" }], []]);
  },

  // canon:gse9ge — Retirement is refused while a live edge cites the item
  "a released document is retired once nothing cites it, a match with it included": async (state, env) => {
    const w = await world(state, env);
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "as posted" });
    const { document: posted } = await w.captured("ann", PAGE);
    const held = await brought(w, "as handed over");
    const retire = (reason = "superseded") => w.ask("bo", retireDocument, { document: posted, reason });
    refusedWith(await retire(), "not_verified");
    await w.vouch("ann", posted);
    refusedWith(await retire(""), "words_malformed");
    await w.done("ann", corroborateCopy, { held, posted, reason: "line by line" });
    refusedWith(await retire(), "retirement_cited", { items: [held] });
    await w.vouch("ann", held);
    refusedWith(await w.ask("bo", retireDocument, { document: "INFO-x", reason: "x" }), "document_unknown");
    assert.equal((await w.done("bo", retireDocument, { document: held, reason: "superseded" })).state, "retired");
  },

  // canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
  // canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
  "a member's match of a paper with its posted copy corroborates it, and the review says so": async (state, env) => {
    const w = await world(state, env);
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "as posted" });
    const { document: posted } = await w.captured("ann", PAGE);
    const held = await brought(w, "as handed over");
    const match = (one: string, other: string, reason = "line by line") =>
      w.ask("bo", corroborateCopy, { held: one, posted: other, reason });
    refusedWith(await match(posted, posted), "not_in_hand");
    refusedWith(await match(held, held), "not_posted");
    refusedWith(await match(held, "INFO-x"), "document_unknown");
    refusedWith(await match(held, posted, ""), "words_malformed");
    value(await match(held, posted));
    value(await match(held, posted));
    const review = await w.done("ann", reviewForRelease, { document: held });
    assert.deepEqual([review.cautions, review.matched], [[], [posted]]);
    const edges = value(corroborationOf(w.capturing, await w.as("ann"), id(posted)));
    assert.deepEqual(
      edges.map(({ record, edge }) => [record, String(edge.kind), edge.status]),
      [[held, "corroborates", "confirmed"]],
    );
    refusedWith(corroborationOf(w.capturing, await w.as("ann"), id("INFO-x")), "document_unknown");
  },

  // canon:yyjr09 — Classify material as fact, analysis or judgment
  "a document is weighed anew with a reason, and a machine's capture reads as a supporting fact until then": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await brought(w, "a letter");
    const weighing = { classification: "judgment", criticality: "crucial" } as const;
    const weigh = (reason: string) => w.ask("bo", weighDocument, { document, weighing, reason });
    refusedWith(await weigh(""), "words_malformed");
    assert.deepEqual(value(await weigh("it is an opinion")).weighing, { ...weighing, by: "bo" });
    assert.equal(
      await w.atDoor("ann", "weigh_document", { document, weighing: {}, reason: "x" }),
      "arguments_malformed",
    );
    w.here.gone.add("bo");
    refusedWith(await weigh("x"), "not_a_session");
  },

  // canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
  "a document's system is what a member declared last, else what its address names by itself": async (state, env) => {
    const w = await world(state, env, {
      systemOf: (address) => (address.includes("granicus") ? "granicus" : null),
      systemKnown: (system) => ["legistar", "granicus"].includes(system),
    });
    w.net.on("https://granicus.example.com/a", { headers: { "content-type": "text/plain" }, body: "x" });
    const { document } = await w.captured("ann", "https://granicus.example.com/a");
    const ctx = await w.as("bo");
    const origin = () => originReader(w.capturing)(ctx, id(document)).origin;
    assert.equal(origin(), "granicus");
    const declare = (system: string, reason = "its footer") => w.ask("bo", declareOrigin, { document, system, reason });
    refusedWith(await declare("unheard-of"), "system_unknown");
    refusedWith(await declare("legistar", " "), "words_malformed");
    value(await declare("legistar"));
    assert.equal(origin(), "legistar");
    const letter = await brought(w, "a letter");
    assert.equal(originReader(w.capturing)(ctx, id(letter)).origin, null);
  },

  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  "the member who captured a document may sign how, under a key accepted as theirs": async (state, env) => {
    const w = await world(state, env);
    const fay = await w.founder();
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "the minutes" });
    const outcome = await w.capture(fay, PAGE);
    const document = outcome.outcome === "captured" ? outcome.document : assert.fail(outcome.outcome);
    const key = await signer();
    const words = "I saved it from the clerk's page";
    const statement = captureAccountStatement(sha256("the minutes") as never, words);
    const signature = await key.sign(NS_RATIFY, statement);
    const account = (given = {}) => ({ document, words, signature, key: key.publicKey as never, ...given });
    refusedWith(await w.ask(fay, addCaptureAccount, account()), "signature_refused");
    await w.done(fay, registerOwnKey, { key: key.publicKey });
    await w.done(fay, setKeyStatus, { member: fay.caller, key: key.publicKey as never, status: "approved" });
    refusedWith(await w.ask(fay, addCaptureAccount, account({ words: "another" })), "signature_refused");
    refusedWith(await w.ask(fay, addCaptureAccount, account({ words: "" })), "words_malformed");
    refusedWith(await w.ask("ann", addCaptureAccount, account()), "not_the_capturer");
    const kept = await w.done(fay, addCaptureAccount, account());
    assert.deepEqual(await w.done("bo", captureAccounts, { document }), [kept]);
    refusedWith(await w.ask("bo", captureAccounts, { document: "INFO-x" }), "document_unknown");
  },

  // canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
  "a suggestion stands where the question is worked, once, and a dismissed one is not made again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = w.question();
    const document = await brought(w, "a letter");
    const suggest = (given = {}) =>
      w.ask("run", suggestHeldCapture, {
        document,
        question,
        reason: "it names the same vote",
        connects: ["vote 7"],
        ...given,
      });
    refusedWith(await suggest({ document: "INFO-x" }), "document_unknown");
    refusedWith(await suggest({ question: "INQ-x" }), "purpose_unknown");
    refusedWith(await suggest({ reason: "" }), "words_malformed");
    const made = value(await suggest());
    assert.equal(value(await suggest()).suggestion, made.suggestion);
    const standing = (who: CallerName) => w.done(who, heldSuggestions, { question });
    assert.deepEqual(await standing("bo"), [made]);
    await w.done("bo", wantSuggestions, { wanted: false });
    assert.deepEqual(await standing("bo"), []);
    await w.done("bo", wantSuggestions, { wanted: true });
    refusedWith(await w.ask("bo", heldSuggestions, { question: "INQ-x" }), "purpose_unknown");
    await w.done("bo", answerSuggestion, { suggestion: made.suggestion, taken: false });
    assert.deepEqual(await standing("ann"), []);
    refusedWith(
      await w.ask("bo", answerSuggestion, { suggestion: made.suggestion, taken: true }),
      "suggestion_unknown",
    );
    refusedWith(await suggest(), "suggestion_dismissed");
    const second = value(await suggest({ connects: ["vote 7", "vote 9"] }));
    await w.done("ann", answerSuggestion, { suggestion: second.suggestion, taken: true });
    assert.deepEqual(suggestionsAnswered(w.capturing), { taken: 1, dismissed: 1 });
    await w.vouch("ann", document);
    refusedWith(await suggest({ connects: ["vote 11"] }), "not_collected");
  },

  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  // canon:32mpwv — A publisher's withdrawal is a separate axis from the lifecycle state
  "a changed source is said beside the document, and flags what cites it once": async (state, env) => {
    const w = await world(state, env);
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "as posted" });
    const { document } = await w.captured("ann", PAGE);
    const held = await brought(w, "as handed over");
    await w.done("ann", corroborateCopy, { held, posted: document, reason: "line by line" });
    const ctx = await w.as("scheduler");
    const say = (status: "unchanged" | "modified", one: string = document) =>
      w.inTx("ann", (tx) => recordSourceStatus(w.capturing, tx, ctx, id(one), status));
    assert.deepEqual(value(say("unchanged")).flagged, []);
    assert.deepEqual(value(say("modified")).flagged, [held]);
    assert.deepEqual(value(say("modified")).flagged, []);
    refusedWith(say("modified", "INFO-x"), "document_unknown");
    const now = await w.heldBy("bo", document);
    assert.deepEqual([now.source?.status, now.state], ["modified", "collected"]);
  },

  // canon:djfzcv — Structured content travels as a normalized dataset with that dataset's content hash
  "the digest of a document's content is stated on it once it may be read": async (state, env) => {
    const w = await world(state, env);
    const document = await brought(w, "a letter");
    const ctx = await w.as("scheduler");
    const hash = { of: "text", digest: sha256("a letter") } as const;
    const say = (one = document) => w.inTx("ann", (tx) => stateContentHash(w.capturing, tx, ctx, id(one), hash));
    assert.equal(value(say()), true);
    refusedWith(say("INFO-x"), "document_unknown");
    w.here.held.set(sha256("a letter"), "threat_found");
    refusedWith(say(), "document_not_in_use");
    refusedWith(gradeOf(w.capturing, ctx, id("INFO-x")), "document_unknown");
  },
});
