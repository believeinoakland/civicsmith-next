// A document suggested as a response, by the assistant or a member: what is held of it, who is shown it, and that only a
// member's act files it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { id, OFFICE, PAGE, published, reaction, response, TIPS, type World, world } from "./support.ts";

type Suggested = C.ResponseSuggestion;
async function letter(w: World, words = "We put the lease to a vote in committee.\n") {
  const edition = await published(w);
  const document = await w.read(words);
  const suggestion = (over: Partial<Suggested> = {}): Suggested => ({
    case: edition.case,
    edition: 1,
    document,
    kind: "response",
    from: { who: "subject", name: OFFICE },
    why: "It is signed by the Port and answers the finding.",
    summary: null,
    ...over,
  });
  const suggest = async (who: "run" | "hidden" | "helper" | "ann" | "dee", over: Partial<Suggested> = {}) => {
    const held = await w.done(who, C.suggestResponse, { request: null, proposal: suggestion(over) as never });
    return String(held.proposal);
  };
  return { edition, document, suggestion, suggest };
}
const open = async (w: World, who: "ann" | "bo" | "dee" | "run" | "cy" = "dee") =>
  w.done(who, C.openSuggestedResponses, { request: null, ...PAGE });
const REASON = "It is a circular of the Port's.";

export const Cases = casesObject({
  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  // canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "what the assistant suggests is held as machine work, once, and becomes a filing only by a member's act": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { edition, document, suggestion, suggest } = await letter(w);
    const first = await suggest("run");
    assert.equal(await suggest("helper"), first, "the same of the same document is one");
    assert.deepEqual((await w.done("dee", C.filings, { case: null, stands: null, ...PAGE })).items, []);
    const [held, ...more] = await open(w);
    assert.equal(more.length, 0);
    assert.deepEqual([held?.id, held?.request, held?.machine, held?.proposal], [first, null, true, suggestion()]);
    const taking = {
      proposal: first as never,
      taken: { uptake: "as_proposed" },
      states: response(edition) as never,
    } as const;
    assert.equal(await w.refused("run", C.takeUpResponse, taking), "assistant_fenced");
    assert.equal(await w.refused("unsigned", C.takeUpResponse, taking), "not_a_session");
    const wrong = { ...taking, states: response({ ...edition, edition: 2 }) as never };
    assert.equal(await w.refused("dee", C.takeUpResponse, wrong), "suggestion_other");
    const absent = { ...taking, proposal: `proposal-${"0".repeat(32)}` as never };
    assert.equal(await w.refused("dee", C.takeUpResponse, absent), "suggestion_unknown");
    assert.equal(
      await w.refused("dee", C.takeUpResponse, { ...taking, states: response(edition, { reason: "" }) as never }),
      "text_malformed",
      "the reason is the member's own",
    );
    const { filing, stands } = await w.done("dee", C.takeUpResponse, taking);
    assert.deepEqual(stands, { is: "to_place" });
    const read = await w.shown(filing);
    assert.deepEqual([read.found, read.by, read.document], ["assistant", "dee", document]);
    assert.deepEqual(await open(w), []);
    assert.equal(await w.refused("dee", C.takeUpResponse, taking), "suggestion_unknown");
    const again = { request: null, proposal: suggestion() as never };
    const refused = await w.ask("run", C.suggestResponse, again);
    assert.deepEqual(refused.ok ? null : [refused.code, refused.items], ["filed_already", [filing]]);
  },

  "a suggestion is refused where a filing of it would be, and an envelope of another shape at the door": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { suggestion } = await letter(w);
    const holder = { who: "holder", name: "Bo Chen", grant: 1 } as const;
    const other = { who: "other", name: "The Gazette" } as const;
    const bad: readonly (readonly [string, Partial<Suggested>])[] = [
      ["case_unknown", { case: "CASE-2026-0a1b2c3d4e5f6a7b" as never }],
      ["edition_unknown", { edition: 2 }],
      ["document_unknown", { document: id("INFO-2026-0a1b2c3d4e5f6a7b") }],
      ["text_malformed", { why: "" }],
      ["not_named_in_case", { from: { who: "subject", name: "The Harbor Commission" } }],
      ["no_standing", { from: holder }],
      ["arguments_malformed", { kind: "statement", from: other }],
      ["arguments_malformed", { kind: "reaction" }],
      ["arguments_malformed", { summary: "A summary of a letter." }],
    ];
    for (const [code, over] of bad) {
      const args = { request: null, proposal: suggestion(over) as never };
      assert.equal(await w.refused("run", C.suggestResponse, args), code, JSON.stringify(over));
    }
    assert.equal(await w.atDoor("run", "suggest_response", { proposal: suggestion() }), "arguments_malformed");
    assert.equal(
      await w.atDoor("run", "suggest_response", { request: null, proposal: { ...suggestion(), kind: "rumor" } }),
      "arguments_malformed",
    );
    assert.deepEqual(await open(w), []);
  },

  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "the machine's summary of a reaction stays marked as its draft, said so or not, unless the member wrote their own":
    async (state, env) => {
      const w = await world(state, env);
      const { edition, suggest, document } = await letter(w, "The Gazette on the lease.\n");
      const other = { who: "other", name: "The Gazette" } as const;
      const summary = "It reported the lease and the case.";
      const about = { kind: "reaction", from: other, summary } as const;
      const drafts: unknown[] = [];
      for (const [uptake, words] of [
        ["as_proposed", summary],
        ["edited", "It reported the lease."],
        ["own_words", "The paper wrote about pier one."],
      ] as const) {
        const proposal = await suggest("run", about);
        const states = reaction(edition, { from: other, summary: { words, drafted: null } }) as never;
        const content = { ...about, case: edition.case, edition: 1, document, why: "It is about it.", summary: words };
        const taken = uptake === "as_proposed" ? { uptake } : { uptake, content };
        const { filing } = await w.done("dee", C.takeUpResponse, {
          proposal: proposal as never,
          taken: taken as never,
          states,
        });
        const read = await w.shown(filing);
        drafts.push(read.states?.kind === "reaction" && (read.states.summary?.drafted?.edited ?? null));
        await w.done("dee", C.takeBackFiling, { filing, seen: read.seen, reason: "To be filed again." });
      }
      assert.deepEqual(drafts, [false, true, null]);
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what a run over a hidden project suggested is told to nobody outside it, and one on a limited document to nobody who can't see it":
    async (state, env) => {
      const w = await world(state, env);
      const { document, suggest } = await letter(w);
      const secret = await suggest("hidden");
      assert.deepEqual(await open(w, "dee"), []);
      assert.deepEqual(
        (await open(w, "ann")).map((one) => one.id),
        [secret],
      );
      // Suggested by anybody else, it is one of its own, so that nothing tells of the other.
      const other = await suggest("dee", { from: { who: "other", name: "Lee" } });
      const plain = await suggest("dee");
      assert.notEqual(plain, secret);
      const after = async (from: string) =>
        (await w.done("dee", C.openSuggestedResponses, { request: null, after: from as never, limit: 9 })).map(
          (one) => one.id,
        );
      assert.deepEqual(await after(other), [plain]);
      await w.done("dee", C.setResponseAside, { proposal: other as never, reason: null });
      const last = await suggest("hidden", { from: { who: "other", name: "Lee" } });
      assert.deepEqual(await after(last), await after(`proposal-${"0".repeat(32)}`), "its id tells nothing");
      assert.deepEqual(
        (await open(w, "dee")).map((one) => [one.id, one.machine]),
        [[plain, false]],
      );
      await w.limit(document, [TIPS]);
      assert.deepEqual(await open(w, "dee"), []);
      const aside = { proposal: plain as never, reason: REASON };
      assert.equal(await w.refused("dee", C.setResponseAside, aside), "suggestion_unknown");
      assert.equal((await open(w, "bo")).length, 1);
    },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "a member asks for responses to be looked for, and sets aside for good what is none": async (state, env) => {
    const w = await world(state, env);
    const { edition, suggest } = await letter(w);
    const asking = { case: edition.case };
    assert.equal(await w.refused("dee", C.askForResponses, { case: "CASE-x" }), "case_unknown");
    assert.equal(await w.refused("unsigned", C.askForResponses, asking), "not_a_session");
    w.here.idle.add("dee");
    assert.equal(await w.refused("dee", C.askForResponses, asking), "capability_missing");
    w.here.idle.delete("dee");
    assert.equal(typeof (await w.done("dee", C.askForResponses, asking)).request, "string");

    const proposal = (await suggest("run")) as never;
    assert.equal(
      await w.refused("dee", C.setResponseAside, { proposal, reason: "x".repeat(2001) }),
      "arguments_malformed",
    );
    const { by, reason } = await w.done("dee", C.setResponseAside, { proposal, reason: REASON });
    assert.deepEqual([by, reason], ["dee", REASON]);
    assert.equal(await w.refused("bo", C.setResponseAside, { proposal, reason: null }), "suggestion_unknown");
    assert.deepEqual(await open(w), []);
  },
});
