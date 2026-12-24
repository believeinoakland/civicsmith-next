import assert from "node:assert/strict";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { concluded } from "@civicsmith/world/slice-inquiry";
import {
  askForResponses,
  type FilingStated,
  openSuggestedResponses,
  type ResponseSuggestion,
  readFiling,
  restateFiling,
  setResponseAside,
  suggestResponse,
  takeUpResponse,
} from "../../contract.ts";
import { filingSeen, filingsSeen } from "../../src/filing.ts";
import { State } from "../../src/state.ts";
import { DECIDED } from "../../src/tables.ts";
import { docketOf, world } from "./world.ts";

const SUMMARY = "The paper says the vote was skipped.";
async function begun(w: World) {
  const paper = await bring(w, "The Board approved the lease.\n");
  const { question } = await concluded(w, "Was it put to a vote?", "It was not", paper.document as never);
  const { case: of } = await published(w, { project: TIPS, question, papers: [paper] });
  const from = { who: "other" as const, name: "The Harbor Post" };
  const reaction = (document: string, over: Partial<ResponseSuggestion> = {}): ResponseSuggestion => ({
    case: of,
    edition: 1,
    document,
    kind: "reaction",
    from,
    why: "It names the case.",
    summary: SUMMARY,
    ...over,
  });
  const suggests = async (who: Who, proposal: ResponseSuggestion) =>
    (await w.done(who, suggestResponse, { request: null, proposal })).proposal ?? assert.fail("it is held");
  const states = (words: string, over: object = {}) =>
    ({
      case: of,
      edition: 1,
      reason: "I read it.",
      kind: "reaction",
      from,
      received: "2026-12-22",
      origin: null,
      contests: false,
      namesPrivatePerson: false,
      where: { on: "public" },
      summary: { words, drafted: null },
      ...over,
    }) as unknown as FilingStated;
  const open = async (who: Who, after: string | null = null, most = 200) =>
    await w.done(who, openSuggestedResponses, { request: null, after, limit: most });
  return { of, reaction, suggests, states, open, state: State.of(docketOf(w)) };
}
const AS_PROPOSED = { uptake: "as_proposed" } as const;

export const Cases = casesObject({
  "what a run over a hidden project suggests is that project's until one of its members files it": async (s, env) => {
    const w = world(s, env);
    const { of, reaction, suggests, states, open, state } = await begun(w);
    const [first, second] = [await bring(w, "They skipped the vote.\n"), await bring(w, "Nobody voted at all.\n")];
    const closed = await bring(w, "Told to you alone.\n");
    await limit(w, closed.document, [TIPS]);
    const hidden = await suggests(aiIn(MINE), reaction(first.document));
    const limited = await suggests(aiIn(TIPS), reaction(closed.document));
    const seen = await suggests("bo", reaction(second.document));

    for (const document of [closed.document, "no id at all"])
      assert.equal(
        await w.refused("dee", suggestResponse, { request: null, proposal: reaction(document) }),
        "document_unknown",
      );

    const ids = async (who: Who, after?: string, most?: number) =>
      (await open(who, after, most)).map(({ id, machine }) => [id, machine]);
    assert.deepEqual(await ids("ann"), [
      [hidden, true],
      [limited, true],
      [seen, false],
    ]);
    assert.deepEqual(await ids("bo"), [
      [limited, true],
      [seen, false],
    ]);
    // A page is filled past what isn't told of, and a position on it says nothing.
    assert.deepEqual(await ids("dee", undefined, 1), [[seen, false]]);
    assert.deepEqual(await ids("dee", hidden), [[seen, false]]);
    // Making the project discoverable is no act on what was suggested in it.
    const mine = w.here.projects.get(MINE) ?? assert.fail("it is there");
    mine.hidden = false;
    const taking = { proposal: hidden, taken: AS_PROPOSED, states: states(SUMMARY) } as never;
    assert.equal(await w.refused("bo", takeUpResponse, taking), "suggestion_unknown");
    assert.equal(await w.refused("bo", setResponseAside, { proposal: hidden, reason: null }), "suggestion_unknown");
    assert.equal(await w.refused(aiIn(MINE), takeUpResponse, taking), "assistant_fenced");

    const { filing } = await w.done("ann", takeUpResponse, taking);
    const filed = filingSeen(state, await w.as("dee"), filing);
    assert.deepEqual([filed?.case, filed?.found, filed?.document], [of, "assistant", first.document]);
    const again = { request: null, proposal: reaction(first.document) };
    assert.deepEqual(await w.ask("dee", suggestResponse, again), { ok: false, code: "filed_already", items: [filing] });
  },

  "the machine's summary keeps its mark whatever a member says of it, and the record says what was changed": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const { reaction, suggests, states, state } = await begun(w);
    const files = async (words: string, uptake: "as_proposed" | "own_words", over: object = {}) => {
      const paper = await bring(w, `They skipped the vote. ${words} ${uptake}\n`);
      const proposal = await suggests(aiIn(TIPS), reaction(paper.document));
      const taken = uptake === "as_proposed" ? { uptake } : { uptake, content: reaction(paper.document) };
      const { filing } = await w.done("bo", takeUpResponse, { proposal, taken, states: states(words, over) } as never);
      const its = filingSeen(state, await w.as("bo"), filing)?.states;
      const mark = its?.kind === "reaction" ? its.summary?.drafted : assert.fail("it is a reaction");
      const [kept] = state.rows(sql`SELECT uptake FROM ${DECIDED} WHERE proposal = ${proposal}`);
      return [mark?.edited, kept?.uptake];
    };
    assert.deepEqual(await files(SUMMARY, "as_proposed"), [false, "as_proposed"]);
    assert.deepEqual(await files("They held no vote.", "as_proposed"), [true, "edited"]);
    assert.deepEqual(await files(SUMMARY, "own_words"), [false, "own_words"]);
    assert.deepEqual(await files("They held no vote.", "own_words"), [undefined, "own_words"]);

    // Restated, whatever is said of it.
    const filing = [...filingsSeen(state, await w.as("bo"), null)].at(-1)?.filing ?? assert.fail("it is filed");
    for (const [words, edited] of [
      [SUMMARY, false],
      ["They held no vote.", true],
      [SUMMARY, true],
    ] as const) {
      const { seen } = await w.done("bo", readFiling, { filing });
      await w.done("bo", restateFiling, { filing, seen, states: states(words), why: "To be plain.", copy: null });
      const its = filingSeen(state, await w.as("bo"), filing)?.states;
      assert.equal(its?.kind === "reaction" && its.summary?.drafted?.edited, edited);
    }
  },

  "two members who take up one suggestion at once make one filing, and one set aside is never taken up": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const { of, reaction, suggests, states, open, state } = await begun(w);
    const { request } = await w.done("bo", askForResponses, { case: of });
    assert.deepEqual([w.requests.at(-1)?.id, w.requests.at(-1)?.ask], [request, { case: of }]);
    const paper = await bring(w, "They skipped the vote.\n");
    const [one, two] = [
      await suggests(aiIn(TIPS), reaction(paper.document)),
      await suggests("dee", reaction(paper.document)),
    ];
    const taking = (proposal: string, over: object = {}) =>
      ({ proposal, taken: AS_PROPOSED, states: states(SUMMARY), ...over }) as never;
    assert.deepEqual(
      (await open("ann")).map(({ id }) => id),
      [one, two],
    );
    const elsewhere = { uptake: "edited", content: reaction("INFO-2026-aaaaaaaaaaaaaaaa") };
    assert.equal(await w.refused("bo", takeUpResponse, taking(one, { taken: elsewhere })), "suggestion_other");
    const both = await Promise.all(["ann", "bo"].map((who) => w.refused(who, takeUpResponse, taking(one))));
    assert.deepEqual(both.sort(), ["accepted", "suggestion_unknown"]);
    assert.equal(await w.refused("bo", takeUpResponse, taking(two)), "filed_already");
    assert.equal([...filingsSeen(state, await w.as("ann"), of)].length, 1);

    await w.done("bo", setResponseAside, { proposal: two, reason: null });
    assert.equal(await w.refused("bo", takeUpResponse, taking(two)), "suggestion_unknown");
    assert.deepEqual(await open("ann"), []);
  },
});
