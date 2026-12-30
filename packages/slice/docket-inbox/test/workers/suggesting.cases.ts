// What is suggested to be a response: held until a member decides, seen by who may see it, and decided once.
import assert from "node:assert/strict";
import { beginUpload, putUploadPart } from "@civicsmith/intake-gathering";
import { approveRedaction, expungeDocument, redactDocument, redactionsOf } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import { expungeFromDocket, filings, readFiling } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world-docket";
import { published } from "@civicsmith/world-docket/cases";
import {
  askForResponses,
  openSuggestedResponses,
  setResponseAside,
  suggestResponse,
  takeUpResponse,
} from "../../contract.ts";
import { AS_PROPOSED, openTo, reaction, SUMMARY, statedOf, suggested } from "./suggestions.ts";
import { type World, world } from "./world.ts";

const utf8 = (text: string) => new TextEncoder().encode(text);

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const NO_PROPOSAL = `proposal-${"0".repeat(32)}`;

/** Has the team make a redacted copy of a document and open it, and answers the copy. */
async function redacted(w: World, document: string): Promise<string> {
  const bytes = utf8("The Rowing Club says that nobody voted there.");
  const { upload } = await w.done("ann", beginUpload, {
    sha256: sha256(bytes),
    bytes: bytes.length,
    name: "copy.txt",
    mediaType: null,
    arrival: { came: "given", from: "made by hand", where: null },
    evidence: "document",
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: null,
  } as never);
  await w.done("ann", putUploadPart, { upload, index: 0, bytes });
  const place = { at: "metadata", field: "Author" } as const;
  const removals = [{ place, class: "identity", reason: "It is not for everybody." }] as const;
  await w.done("ann", redactDocument, { document, removals, copy: { made: "by_member", upload } });
  await w.settle();
  const [made] = (await w.done("ann", redactionsOf, { document })).redactions;
  assert.ok(made !== undefined);
  const approving = { redaction: made.redaction, copyTo: "team", reason: "The rest can be read." } as const;
  const { approved } = await w.done("ann", approveRedaction, approving);
  assert.ok(approved !== null);
  return approved.document;
}

export const Cases = casesObject({
  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "what the assistant or a member suggests is held apart, says which of them it came from, and is judged as it comes":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const document = await w.read("The Rowing Club says that nobody voted.");
      assert.equal(await w.refused("unsigned", askForResponses, { case: of }), "not_a_session");
      const { request } = await w.done("dee", askForResponses, { case: of });
      const proposal = reaction(of, document);
      const machine = await suggested(w, "run", proposal, request);
      const own = await suggested(w, "dee", { ...proposal, summary: null });
      const all = { after: null, limit: 50 };
      const answering = await w.done("bo", openSuggestedResponses, { ...all, request: request as never });
      assert.deepEqual(
        answering.map(({ at: _, ...one }) => one),
        [{ id: machine, request, proposal, by: "ai-1", machine: true }],
      );
      const both = await w.done("bo", openSuggestedResponses, { ...all, request: null });
      assert.deepEqual(
        both.map((one) => [one.id, one.machine]).sort(),
        [
          [machine, true],
          [own, false],
        ].sort(),
      );
      const { items } = await w.done("dee", filings, { case: of, stands: null, after: null, limit: 50 });
      assert.deepEqual(items, []);

      const refused = (over: Parameters<typeof reaction>[2]) =>
        w.refused("run", suggestResponse, { request: null, proposal: reaction(of, document, over) });
      const nobody = { who: "subject", name: "Nobody Named" } as const;
      assert.equal(await refused({ kind: "response", from: nobody, summary: null }), "not_named_in_case");
      assert.equal(await refused({ kind: "statement", summary: null }), "arguments_malformed", "anyone else's");
      assert.equal(await refused({ document: "INFO-2026-0123456789abcdef" }), "document_unknown");
      assert.equal(await refused({ edition: 2 }), "edition_unknown");
      const copy = await redacted(w, document);
      assert.equal(await refused({ document: copy }), "copy_not_fitting", "a member could file no reaction on it");
      assert.equal(await refused({ why: " " }), "text_malformed");
      assert.equal(await refused({ summary: "a".repeat(601) }), "text_malformed");
    },
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:3r4djs — How responses are found and placed after publication
  "a member takes one up as their own filing, once, and what the machine drafted of it keeps its mark": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const first = await w.read("The Rowing Club says that nobody voted.");
    const second = await w.read("The Rowing Club says so again.");
    const proposal = await suggested(w, "run", reaction(of, first));
    const states = statedOf(w, of);
    const taking = { proposal, taken: AS_PROPOSED, states, came: null };
    w.here.idle.add("cy");
    assert.equal(await w.refused("cy", takeUpResponse, taking), "capability_missing");
    const other = { ...states, edition: 2 };
    assert.equal(await w.refused("dee", takeUpResponse, { ...taking, states: other }), "suggestion_other");
    const content = reaction(of, second);
    const elsewhere = { uptake: "edited", content } as const;
    assert.equal(await w.refused("dee", takeUpResponse, { ...taking, taken: elsewhere }), "suggestion_other");

    const both = await Promise.all([w.ask("dee", takeUpResponse, taking), w.ask("ann", takeUpResponse, taking)]);
    const filed = both.flatMap((one) => (one.ok ? [one.value.filing] : []));
    assert.deepEqual(
      both.flatMap((one) => (one.ok ? [] : [one.code])),
      ["suggestion_unknown"],
    );
    assert.equal(filed.length, 1);
    assert.deepEqual(await openTo(w, "dee"), []);
    const read = await w.done("dee", readFiling, { filing: String(filed[0]) });
    assert.deepEqual([read.found, read.document], ["assistant", first]);
    assert.ok(read.states?.kind === "reaction");
    assert.equal(read.states.summary?.drafted?.edited, false);

    const again = await suggested(w, "run", reaction(of, second));
    const { drafted } = read.states.summary;
    const other_words = { ...states, summary: { words: `${SUMMARY} It rows there.`, drafted } };
    const edited = { ...taking, proposal: again, states: other_words };
    const { filing } = await w.done("dee", takeUpResponse, edited);
    const { states: kept } = await w.done("dee", readFiling, { filing });
    assert.ok(kept?.kind === "reaction");
    assert.deepEqual(kept.summary?.drafted, { ...drafted, edited: true }, "though the call said it was not edited");
  },
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "one set aside, with a reason or none, stands apart, and may be taken up, both acts kept": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const document = await w.read("The Rowing Club says that nobody voted.");
    const proposal = await suggested(w, "run", reaction(of, document));
    assert.equal(await w.refused("unsigned", setResponseAside, { proposal, reason: null }), "not_a_session");
    const { at: _, ...aside } = await w.done("dee", setResponseAside, { proposal, reason: "It is of another lease." });
    assert.deepEqual(aside, { proposal, by: "dee", reason: "It is of another lease." });
    assert.deepEqual(await openTo(w, "dee"), []);
    const taking = { proposal, taken: AS_PROPOSED, states: statedOf(w, of), came: null };
    assert.equal(await w.refused("dee", setResponseAside, { proposal, reason: null }), "suggestion_unknown");
    const second = await suggested(w, "run", reaction(of, document));
    assert.equal((await w.done("dee", setResponseAside, { proposal: second, reason: null })).reason, null);
    const limited = await w.read("The Rowing Club says so in confidence.");
    const third = await suggested(w, "run", reaction(of, limited));
    await w.done("bo", setResponseAside, { proposal: third, reason: "It is a draft." });
    await w.limit(limited, [TIPS]);
    const apart = async (who: "bo" | "dee", about: readonly string[] | null = null) => {
      const asked = { request: null, after: null, limit: 9, aside: true, about };
      return (await w.done(who, openSuggestedResponses, asked))
        .map((one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by])
        .sort();
    };
    const ofFirst = [proposal, "dee", "It is of another lease."];
    const others = [second, "dee", null, undefined];
    const all = [[...ofFirst, undefined], others, [third, "bo", "It is a draft.", undefined]].sort();
    assert.deepEqual([await apart("bo"), await apart("bo", [TIPS])], [all, all]);
    assert.deepEqual(await apart("dee"), [[...ofFirst, undefined], others].sort());
    const { filing } = await w.done("dee", takeUpResponse, taking);
    assert.equal(await w.refused("dee", takeUpResponse, taking), "suggestion_unknown");
    assert.deepEqual([await openTo(w, "dee"), await apart("dee")], [[], [[...ofFirst, "dee"], others].sort()]);
    // With the filing that it was taken up as goes what it said, and why it had been set aside.
    await w.done("dee", expungeFromDocket, {
      places: [{ at: "filing", filing }],
      ground: UNLAWFUL,
      reason: "It is unlawful.",
    });
    assert.deepEqual(await apart("dee"), [others]);
    // One whose document is gone is told to nobody, and isn't taken up.
    await w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: "It is unlawful." });
    await w.settle();
    assert.deepEqual(await apart("dee"), []);
    assert.equal(await w.refused("dee", takeUpResponse, { ...taking, proposal: second }), "suggestion_unknown");
  },
  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  "one made over a hidden project, or of a limited document, is unknown to whoever doesn't see that, and leaves no gap":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const open = await w.read("The Rowing Club says that nobody voted.");
      const limited = await w.read("The Rowing Club says so in confidence.");
      const own = await suggested(w, "hidden", reaction(of, open));
      w.clock.advance(1000);
      const second = await suggested(w, "run", reaction(of, limited));
      w.clock.advance(1000);
      const third = await suggested(w, "run", reaction(of, open));
      await w.limit(limited, [TIPS]);
      assert.deepEqual(await openTo(w, "ann"), [own, second, third]);
      assert.deepEqual(await openTo(w, "bo"), [second, third]);
      assert.deepEqual(await openTo(w, "dee", 1), [third], "a page is filled past what isn't seen");
      assert.deepEqual(await openTo(w, "ann", 1, own), [second]);
      const states = statedOf(w, of);
      for (const proposal of [own, second, NO_PROPOSAL as never])
        assert.equal(
          await w.refused("dee", takeUpResponse, { proposal, taken: AS_PROPOSED, states, came: null }),
          "suggestion_unknown",
        );
      await w.done("bo", setResponseAside, { proposal: second, reason: null });
      assert.deepEqual(await openTo(w, "ann", 50, second), [third], "read on from one decided since");
    },
});
