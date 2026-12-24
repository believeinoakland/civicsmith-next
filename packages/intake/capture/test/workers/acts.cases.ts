// What members say of a held document and do with it, through the ops, and what other packages state on one.
import assert from "node:assert/strict";
import { captureAccountStatement, NS_RATIFY } from "@civicsmith/found-signatures";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { weightOf } from "@civicsmith/kernel-provenance";
import { flagOn } from "@civicsmith/kernel-record";
import { transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, bytesOf, id, MINE, SCHEDULER, TIPS, value, type Who, type World } from "@civicsmith/world";
import { credentialsOf } from "@civicsmith/world/kernel-credentials";
import { digestOf, keyOf, revoke, sign } from "@civicsmith/world/keys";
import {
  addCaptureAccount,
  asideActsOf,
  CAPTURE_PACKAGE,
  type CaptureAccount,
  captureAccounts,
  corroborateCopy,
  corroborationOf,
  declareOrigin,
  documentFacts,
  factsChanged,
  heldDocument,
  type InformationId,
  originReader,
  type ReviewSeen,
  recordSourceStatus,
  registerContested,
  releaseDocuments,
  restoreDocuments,
  retireDocument,
  reviewForRelease,
  setAsideDocuments,
  stateContentHash,
  WORDS_MAX,
  weighDocument,
} from "../../contract.ts";
import { releaseStanding, retireStanding } from "../../src/acts.ts";
import { PRODUCED_BY } from "../../src/names.ts";
import { docRow } from "../../src/sight.ts";
import { filed, served, stated } from "./filed.ts";
import { question } from "./questions.ts";
import { capturingOf, heldForOf, stateOf, world } from "./world.ts";

const PAGE = "https://records.example.gov/minutes/12";
const REASON = "I read it beside the original.";
const NEVER_HELD = "INFO-zzzzzzzzzzzzzzzz" as InformationId;
const CRUCIAL = { classification: "fact", criticality: "crucial" } as const;
const asked = (question: Id<string>, w: World) => ({
  askedFor: [{ question, project: null, asker: actor("ann"), at: new Date(w.clock.now()).toISOString() as never }],
});

/** Releases documents, and answers what each came to: "verified", or the code. */
async function release(
  w: World,
  who: Who,
  documents: readonly (InformationId | readonly [InformationId, ReviewSeen])[],
  alike: string | null = null,
) {
  const given = documents.map((one) =>
    typeof one === "string" ? { document: one, seen: null } : { document: String(one[0]), seen: one[1] as ReviewSeen },
  );
  const answers = await w.done(who, releaseDocuments, { documents: given, reason: REASON, alike });
  assert.deepEqual(
    answers.map((one) => one.item),
    given.map((one) => one.document),
  );
  return answers.map(({ outcome }) => (outcome.ok ? "verified" : outcome.code));
}
const review = (w: World, who: Who, document: InformationId) => w.done(who, reviewForRelease, { document });
const stateIn = async (w: World, document: InformationId) => {
  const told = (await w.done("ann", heldDocument, { document })).state;
  // The two ways to a state, with a call's sight and with none, never differ.
  assert.equal(documentFacts(capturingOf(w), [document])[0]?.state, told);
  return told;
};
const itemsOf = (answer: object) => (answer as { readonly items?: readonly string[] }).items;

export const Cases = casesObject({
  "a release is a member's own, of each document by itself, and only of what may be vouched for": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    value(registerContested(capturingOf(w), () => false));
    const good = await filed(w, "ann", "good");
    const other = await filed(w, "ann", "another");
    const weak = await filed(w, "ann", "weak", { letter: { letter: "C", by: actor("ann") } });
    const unsafe = await filed(w, "ann", "unsafe");
    const aside = await filed(w, "ann", "aside");
    const hidden = await filed(w, "ann", "hidden", { limitedTo: [TIPS] });
    heldForOf(w).set(sha256(bytesOf("unsafe")), "threat_found");
    await w.done("bo", setAsideDocuments, { documents: [aside], reason: "A draft." });

    const one = { documents: [{ document: good, seen: null }], reason: REASON, alike: null };
    assert.equal(await w.refused({ unsigned: "ann" }, releaseDocuments, one), "session_required");
    w.here.members.set("cy", { ...(w.here.members.get("cy") as never as object), contributes: false } as never);
    assert.equal(await w.refused("cy", releaseDocuments, one), "capability_missing");
    for (const reason of [" ", "Two\nlines", "x".repeat(WORDS_MAX + 1), "long ".repeat(300)])
      assert.equal(await w.refused("ann", releaseDocuments, { ...one, reason }), "words_malformed");
    const two = { ...one, documents: [good, other].map((document) => ({ document, seen: null })) };
    assert.equal(await w.refused("ann", releaseDocuments, two), "batch_unacknowledged");
    assert.equal(await stateIn(w, good), "collected");

    const all = [good, NEVER_HELD, hidden, weak, unsafe, aside, other];
    const alike = "All came from one clerk; I read two of them.";
    assert.deepEqual(await release(w, "dee", all, alike), [
      "verified",
      "document_unknown",
      "document_unknown",
      "grade_too_low",
      "document_not_in_use",
      "aside_already",
      "verified",
    ]);
    assert.deepEqual([await stateIn(w, good), await stateIn(w, unsafe)], ["verified", "collected"]);
    const [again] = await w.done("ann", releaseDocuments, { ...one, documents: [{ document: unsafe, seen: null }] });
    assert.partialDeepStrictEqual(again?.outcome, { code: "document_not_in_use", heldFor: "threat_found" });
    assert.deepEqual(await release(w, "ann", [good]), ["not_collected"]);
    // What the review foresees is what the release does, and what an act on one document is said to need.
    assert.deepEqual((await review(w, "ann", unsafe)).refusals, ["document_not_in_use"]);
    assert.deepEqual((await review(w, "ann", aside)).refusals, ["aside_already"]);
    const ctx = await w.as("ann");
    assert.deepEqual(
      releaseStanding(stateOf(w), ctx, weak).map((refused) => refused.code),
      ["grade_too_low"],
    );
    assert.equal(await w.refused("dee", reviewForRelease, { document: hidden }), "document_unknown");
  },

  "crucial or contested material goes by itself, with what the member's own review shows now": async (storage, env) => {
    const w = world(storage, env);
    const contested = new Map<string, boolean | null>();
    const document = await filed(w, "ann", "a letter");
    const other = await filed(w, "ann", "another");
    // Until it can be told, each is held back as one that is contested.
    assert.deepEqual((await review(w, "ann", document)).notInABatch, ["contested_unread"]);
    value(
      registerContested(capturingOf(w), (_ctx, one) => {
        if (one === other) throw new Error("it can't be read");
        return contested.get(one) ?? false;
      }),
    );
    const alike = "They are alike.";
    assert.deepEqual(await release(w, "ann", [other, NEVER_HELD], alike), ["never_in_a_batch", "document_unknown"]);
    assert.deepEqual(await release(w, "ann", [other]), ["attestations_unverified"]);
    await w.done("bo", weighDocument, { document, weighing: CRUCIAL, reason: "Everything rests on it." });
    const first = await review(w, "ann", document);
    assert.partialDeepStrictEqual(first, {
      notInABatch: ["crucial"],
      refusals: [],
      attestations: [{ kind: "timestamp", held: false }],
      cautions: ["neither_co_attested_nor_corroborated"],
      matched: [],
      held: { weighing: { criticality: "crucial", by: "bo" } },
    });
    // Another member's review, and one of how it stood before, serve nobody.
    const others = await review(w, "bo", document);
    assert.deepEqual(await release(w, "ann", [[document, others.seen]]), ["attestations_unverified"]);
    contested.set(document, true);
    assert.deepEqual(await release(w, "ann", [[document, first.seen]]), ["attestations_unverified"]);
    const now = await review(w, "ann", document);
    assert.deepEqual(now.notInABatch, ["crucial", "contested"]);
    assert.deepEqual(await release(w, "ann", [[document, now.seen], other], alike), [
      "never_in_a_batch",
      "never_in_a_batch",
    ]);
    assert.deepEqual(await release(w, "ann", [[document, now.seen]]), ["verified"]);
    assert.equal(await stateIn(w, document), "verified");
  },

  "documents are set aside all or none, and each question one was captured for keeps every act": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const capturing = capturingOf(w);
    const why = await question(w, "ann");
    const secret = await question(w, "ann", [MINE]);
    const first = await filed(w, "ann", "first", asked(why, w));
    const second = await filed(w, "ann", "second");
    const limited = await filed(w, "ann", "third", { ...asked(why, w), limitedTo: [TIPS] });
    const set = (who: Who, documents: readonly string[], reason = "Drafts.") =>
      w.ask(who, setAsideDocuments, { documents, reason });
    const unseen = await set("dee", [first, limited, NEVER_HELD]);
    assert.partialDeepStrictEqual(unseen, { code: "document_unknown" });
    assert.deepEqual(itemsOf(unseen), [limited, NEVER_HELD]);
    assert.partialDeepStrictEqual(await set("dee", [first], "  "), { code: "words_malformed" });
    assert.equal((await w.done("dee", heldDocument, { document: first })).setAside, null);
    assert.ok((await set("bo", [first, limited])).ok);
    const twice = await set("dee", [second, first]);
    assert.partialDeepStrictEqual([twice, itemsOf(twice)], [{ code: "aside_already" }, [first]]);
    assert.partialDeepStrictEqual(await w.done("dee", heldDocument, { document: first }), {
      state: "collected",
      setAside: { by: "bo", reason: "Drafts." },
    });
    assert.deepEqual(
      factsChanged(capturing, null, 9)
        .changed.map((one) => one.document)
        .sort(),
      [first, limited].sort(),
    );
    const refused = await w.ask("dee", restoreDocuments, { documents: [first, second], reason: "No." });
    assert.partialDeepStrictEqual([refused, itemsOf(refused)], [{ code: "not_aside" }, [second]]);
    // Anyone who may add to the record restores it, whoever set it aside.
    await w.done("dee", restoreDocuments, { documents: [first], reason: "The question needs it." });

    const history = async (who: Who, of: Id<string>, after: string | null = null, limit = 10) =>
      asideActsOf(capturing, await w.as(who), of, after, limit);
    const page = value(await history("bo", why, null, 2));
    const rest = value(await history("bo", why, page.next, 2));
    assert.deepEqual(
      [...page.items, ...rest.items].map(({ document, act, by, reason }) => [document, act, by, reason]),
      [
        [first, "set_aside", "bo", "Drafts."],
        [limited, "set_aside", "bo", "Drafts."],
        [first, "restored", "dee", "The question needs it."],
      ],
    );
    assert.deepEqual(
      value(await history("dee", why)).items.map((one) => one.act),
      ["set_aside", "restored"],
    );
    assert.partialDeepStrictEqual(await history("dee", secret), { code: "purpose_unknown" });
    assert.partialDeepStrictEqual(await history("dee", why, "1"), { code: "position_malformed" });
  },

  "a released document is retired once nothing the member may see cites it": async (storage, env) => {
    const w = world(storage, env);
    value(registerContested(capturingOf(w), () => false));
    // The package that keeps questions is there before anything is asked of the record.
    await question(w, "ann");
    const document = await filed(w, "ann", "a letter");
    const retire = (who: Who, of: InformationId) => w.ask(who, retireDocument, { document: of, reason: REASON });
    assert.partialDeepStrictEqual(await retire("ann", document), { code: "not_verified" });
    await release(w, "ann", [document]);
    const citing = await question(w, "ann", null, [document]);
    const cited = await retire("bo", document);
    assert.partialDeepStrictEqual([cited, itemsOf(cited)], [{ code: "retirement_cited" }, [citing]]);
    assert.partialDeepStrictEqual(retireStanding(stateOf(w), await w.as("bo"), document), [
      { code: "retirement_cited", items: [citing] },
    ]);
    assert.equal(await stateIn(w, document), "verified");
    // One the member may not see holds nothing back, and nothing is said of it.
    const unseen = await filed(w, "ann", "another");
    await release(w, "ann", [unseen]);
    await question(w, "ann", [MINE], [unseen]);
    assert.deepEqual(await retire("bo", unseen), { ok: true, value: { document: unseen, state: "retired" } });
    assert.equal(await stateIn(w, unseen), "retired");
    assert.deepEqual(await release(w, "ann", [unseen]), ["not_collected"]);
  },

  "a match with a posted copy corroborates the paper in hand, for whoever sees both": async (storage, env) => {
    const w = world(storage, env);
    const capturing = capturingOf(w);
    value(registerContested(capturing, () => false));
    const paper = await filed(w, "ann", "stamped minutes");
    const posted = await filed(w, "ann", "the minutes", served(w, PAGE, "ann"));
    const said = await filed(w, "ann", "a copy", stated(PAGE));
    const secret = await filed(w, "ann", "a secret", { limitedTo: [TIPS] });
    const match = (who: Who, held: string, copy: string, reason = "I compared every page.\nThey match.") =>
      w.ask(who, corroborateCopy, { held, posted: copy, reason });
    const gone = await match("dee", paper, secret);
    assert.partialDeepStrictEqual([gone, itemsOf(gone)], [{ code: "document_unknown" }, [secret]]);
    assert.partialDeepStrictEqual(await match("ann", posted, paper), { code: "not_in_hand" });
    for (const copy of [paper, said, secret])
      assert.partialDeepStrictEqual(await match("ann", paper, copy), { code: "not_posted" });
    const before = await review(w, "bo", paper);
    assert.deepEqual(before.cautions, ["neither_co_attested_nor_corroborated", "never_weighed"]);
    assert.deepEqual(await match("ann", paper, posted), { ok: true, value: { held: paper, posted } });
    // Matched again, there is one edge still.
    assert.ok((await match("bo", paper, posted)).ok);
    const ctx = await w.as("dee");
    const edges = value(corroborationOf(capturing, ctx, paper));
    assert.deepEqual(
      edges.map(({ record, edge }) => [record, edge.kind, edge.status]),
      [[posted, "corroborates", "confirmed"]],
    );
    const { provenance } = stateOf(w).given;
    assert.equal(
      value(weightOf(provenance, ctx, sha256(bytesOf("stamped minutes")), edges)).corroboration.edges.length,
      1,
    );
    assert.deepEqual(value(corroborationOf(capturing, ctx, posted)), []);
    const after = await review(w, "bo", paper);
    assert.deepEqual([after.matched, after.cautions], [[posted], ["never_weighed"]]);
    assert.notEqual(after.seen, before.seen);
    assert.equal((await w.done("ann", heldDocument, { document: paper })).capture, sha256(bytesOf("stamped minutes")));
    assert.deepEqual(await release(w, "bo", [paper]), ["verified"]);
    // The posted copy is held up by the match, as anything cited is.
    await release(w, "bo", [posted]);
    assert.partialDeepStrictEqual(await w.ask("bo", retireDocument, { document: posted, reason: REASON }), {
      code: "retirement_cited",
      items: [paper],
    });
    const retired = await filed(w, "ann", "an older copy", served(w, PAGE, "ann"));
    await release(w, "bo", [retired]);
    await w.done("bo", retireDocument, { document: retired, reason: REASON });
    assert.partialDeepStrictEqual(await match("ann", paper, retired), { code: "not_posted" });
    await w.purge(posted);
    assert.deepEqual(value(corroborationOf(capturing, await w.as("dee"), paper)), []);
  },

  "a document's origin is what a member declared last, else the one its addresses name": async (storage, env) => {
    const w = world(storage, env);
    const originOf = async (who: Who, document: Id<string>) =>
      originReader(capturingOf(w))(await w.as(who), document).origin;
    const document = await filed(w, "ann", "the minutes", served(w, PAGE, "ann"));
    assert.equal(await originOf("bo", document), "records");
    await filed(w, "ann", "the minutes", served(w, "https://council.example.gov/m/12", "ann"));
    assert.equal(await originOf("bo", document), null);
    const declare = (system: string) => ({ document, system, reason: "The clerk's stamp says so." });
    assert.equal(await w.refused("bo", declareOrigin, declare("nowhere")), "system_unknown");
    await w.done("bo", declareOrigin, declare("council"));
    await w.done("ann", declareOrigin, declare("records"));
    assert.equal(await originOf("bo", document), "records");
    const secret = await filed(w, "ann", "a secret", { limitedTo: [TIPS] });
    await w.done("ann", declareOrigin, { ...declare("records"), document: secret });
    assert.deepEqual([await originOf("bo", secret), await originOf("dee", secret)], ["records", null]);
  },

  "a signed account is its capturer's own, over exactly these words and this capture": async (storage, env) => {
    const w = world(storage, env);
    credentialsOf(w);
    const document = await filed(w, "ann", "a photograph");
    const words = "  I took it at the counter.\nNobody else was there. ";
    const { key } = await keyOf(w, "ann");
    const capture = digestOf(sha256(bytesOf("a photograph")));
    const signed = async (who: string, over = words) =>
      sign(await keyOf(w, who), NS_RATIFY, captureAccountStatement(capture, over));
    const given = { document, words, signature: await signed("ann"), key } as never as Parameters<typeof add>[1];
    async function add(who: Who, args: Omit<CaptureAccount, "by" | "at"> & { readonly document: string }) {
      return w.refused(who, addCaptureAccount, args);
    }
    assert.equal(await add("bo", given), "not_the_capturer");
    assert.equal(await add("ann", { ...given, words: words.trim() }), "signature_refused");
    assert.equal(await add("ann", { ...given, signature: await signed("bo") }), "signature_refused");
    assert.equal(await add("ann", { ...given, key: "not a key" as never }), "signature_refused");
    assert.equal(await add("ann", { ...given, words: "x".repeat(WORDS_MAX + 1) }), "words_malformed");
    assert.equal(await add("ann", given), "accepted");
    revoke(w, "ann");
    assert.equal(await add("ann", given), "signature_refused");
    const accounts = await w.done("dee", captureAccounts, { document });
    assert.partialDeepStrictEqual(accounts, [{ by: "ann", words, signature: given.signature, key }]);
    assert.equal(accounts.length, 1);

    // Removed while the signature is checked, it is answered as gone, and none of the words stay behind.
    const doomed = await filed(w, "bo", "another photograph");
    const own = await keyOf(w, "bo");
    const statement = captureAccountStatement(digestOf(sha256(bytesOf("another photograph"))), "words of bo's");
    const late = add("bo", {
      document: doomed,
      words: "words of bo's",
      signature: await sign(own, NS_RATIFY, statement),
      key: own.key as never,
    });
    const verify = crypto.subtle.verify.bind(crypto.subtle);
    crypto.subtle.verify = async (...args: Parameters<typeof verify>) => {
      crypto.subtle.verify = verify;
      const answer = await verify(...args);
      await w.purge(doomed);
      return answer;
    };
    assert.equal(await late, "document_unknown");
    assert.equal(docRow(stateOf(w), doomed), null);
    assert.deepEqual(w.keeps(CAPTURE_PACKAGE, "words of bo's"), []);
  },

  "a source that changed flags what cites the document, once for each change": async (storage, env) => {
    const w = world(storage, env);
    const capturing = capturingOf(w);
    const document = await filed(w, "ann", "the minutes", served(w, PAGE, "ann"));
    const secret = await filed(w, "ann", "a secret", { limitedTo: [TIPS] });
    // A document that rests on this one is held beside it: a paper that was matched with it.
    const paper = await filed(w, "ann", "stamped minutes");
    await w.done("ann", corroborateCopy, { held: paper, posted: document, reason: "They match." });
    const tell = async (who: Who, of: Id<string>, status: Parameters<typeof recordSourceStatus>[4]) => {
      const ctx = await w.as(who);
      const { store } = stateOf(w).given;
      return transact(store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) =>
        recordSourceStatus(capturing, tx, ctx, of, status),
      );
    };
    const flagged = async (status: Parameters<typeof tell>[2]) =>
      value(await tell(SCHEDULER, document, status)).flagged;
    assert.partialDeepStrictEqual(await tell("dee", secret, "modified"), { code: "document_unknown" });
    assert.deepEqual(await flagged("unchanged"), []);
    assert.deepEqual(await flagged("modified"), [paper]);
    w.clock.advance(1000);
    assert.deepEqual(await flagged("modified"), []);
    assert.deepEqual(await flagged("removed"), [paper]);
    const told = await w.done("dee", heldDocument, { document });
    assert.partialDeepStrictEqual(told, { state: "collected", source: { status: "removed" } });
    assert.notEqual(value(flagOn(stateOf(w).given.record, await w.as("ann"), paper)), null);
    assert.ok(factsChanged(capturing, null, 9).changed.some((one) => one.document === document));

    const hash = { of: "text", digest: sha256("its text") } as const;
    const state = async (of: Id<string>) => {
      const ctx = await w.as("dee");
      return stateOf(w).transact(ctx, (tx) => stateContentHash(capturing, tx, ctx, of, hash));
    };
    assert.partialDeepStrictEqual(await state(id(secret)), { code: "document_unknown" });
    heldForOf(w).set(sha256(bytesOf("the minutes")), "not_yet_scanned");
    assert.partialDeepStrictEqual(await state(document), { code: "document_not_in_use" });
    heldForOf(w).clear();
    assert.ok((await state(document)).ok);
    assert.partialDeepStrictEqual(docRow(stateOf(w), document), { hash_of: "text", hash_digest: hash.digest });
  },
});
