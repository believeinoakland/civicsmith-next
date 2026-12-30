// Who is told what was said, what is left once its document is gone, and what is proposed.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ActRead,
  acceptOfficeActsProposal,
  officeActsResting,
  openOfficeActsProposals,
  proposeToOfficeActs,
  readOfficeActs,
  setAsideOfficeActsProposal,
  stateOfAct,
} from "../../contract.ts";
import {
  act,
  captured,
  expunged,
  fireOnce,
  givesWay,
  later,
  looked,
  PROJECT_A,
  page,
  refusedWith,
  used,
  type World,
  world,
  wrote,
} from "./support.ts";

const WORDS = "The hall is closed for repairs.";
const said = (of: object, document: string) => ({
  act: of,
  says: { part: "reason" },
  said: "by_office",
  words: WORDS,
  cites: page(document),
});
const read = async (w: World, of: object, ctx?: CallContext) =>
  (await looked(w, readOfficeActs, { acts: [of] }, ctx)).acts[0] as ActRead;

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what a document of another project states reads as never said to whoever can't see it": async (s) => {
    const w = await world(s);
    const { act: of } = await used(w);
    const before = await read(w, of, w.ctx.bo);
    await wrote(w, stateOfAct, said(of, captured(w, true)));
    assert.equal((await read(w, of)).reason.is, "stated");
    assert.deepEqual(await read(w, of, w.ctx.bo), before);
  },

  // canon:2fvj3r — Expunging
  // canon:tnxf4b — The removal of cited material is never silent
  "what was read in an expunged document is gone at once, and whoever could see it is told that something went": async (
    s,
  ) => {
    const w = await world(s);
    const { act: of, event } = await used(w);
    const [open, limited] = [captured(w), captured(w, true)];
    for (const document of [open, limited]) await wrote(w, stateOfAct, said(of, document));
    const resting = () => officeActsResting(w.acts, () => () => "apart")([open as never], [PROJECT_A], [PROJECT_A]);
    assert.deepEqual(resting(), [event]);
    later(w, 1);
    for (const document of [open, limited]) await expunged(w, document);
    const gone = async (ctx: CallContext) => {
      const { reason, removed } = await read(w, of, ctx);
      return [reason.is, removed.map(({ document }) => document).sort()];
    };
    const expected = [
      ["not_looked_for", [open, limited].sort()],
      ["not_looked_for", [open]],
    ];
    assert.deepEqual([await gone(w.ctx.ann), await gone(w.ctx.bo)], expected);
    later(w, 1);
    await fireOnce(w);
    assert.deepEqual([await gone(w.ctx.ann), await gone(w.ctx.bo)], expected, "once the words are taken out");
    assert.deepEqual(resting(), []);
  },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "words of a file that gives way while a member takes them up are not held as if read since": async (s) => {
    const w = await world(s);
    const { act: of } = await used(w);
    const [letter, attached] = [captured(w), captured(w)];
    const sent = { request: null, proposal: { ...said(of, letter), why: "It says why." } };
    const made = await act(w, proposeToOfficeActs, sent, w.ctx.assistant);
    assert.ok(made.ok);
    later(w, 1);
    await expunged(w, attached);
    w.fakes.texts = async () => {
      w.fakes.texts = () => false;
      await givesWay(w, letter, attached);
      return true;
    };
    const taking = { proposal: made.value.proposal, taken: { uptake: "as_proposed" } };
    refusedWith(await act(w, acceptOfficeActsProposal, taking), "proposal_unknown");
    assert.equal((await read(w, of)).reason.is, "not_looked_for");
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "words kept inside the team are given to members, marked, and to the assistant the document alone": async (s) => {
    const w = await world(s);
    const { act: of, document } = await used(w);
    w.fakes.kept.add(document);
    await wrote(w, stateOfAct, said(of, document));
    const of1 = (one: ActRead) => (one.reason.is === "stated" ? one.reason.statements[0] : undefined);
    const [member, assistant] = [of1(await read(w, of)), of1(await read(w, of, w.ctx.assistant))];
    assert.deepEqual([member?.words, member?.membersOnly], [WORDS, true]);
    assert.deepEqual([assistant?.words, assistant?.cites, assistant?.membersOnly], [null, null, true]);
    const proposal = { request: null, proposal: { ...said(of, document), why: "It says why." } };
    refusedWith(await act(w, proposeToOfficeActs, proposal, w.ctx.assistant), "passage_unknown");
  },

  // canon:g666ab — The machine never names an unstated reason
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "the assistant proposes only words that the text holds, and only its project's members are told and decide": async (
    s,
  ) => {
    const w = await world(s);
    const { act: of, document } = await used(w);
    const propose = () =>
      act(
        w,
        proposeToOfficeActs,
        { request: null, proposal: { ...said(of, document), why: "It says why." } },
        w.ctx.assistant,
      );
    w.fakes.texts = () => false;
    refusedWith(await propose(), "words_not_there");
    // A member may have read the page itself, whose text a scan gives wrongly.
    const mine = await wrote(w, stateOfAct, { ...said(of, document), words: "As I read it." });
    assert.equal("inText" in mine && mine.inText, false);
    w.fakes.texts = () => null;
    refusedWith(await propose(), "texts_unreadable");
    w.fakes.texts = () => true;
    const [first, second] = [await propose(), await propose()];
    assert.ok(first.ok && second.ok);
    const [taken, aside] = [first.value.proposal, second.value.proposal];
    const open = async (ctx: CallContext) =>
      (await looked(w, openOfficeActsProposals, { request: null, after: null, limit: 9 }, ctx)).items.map(
        ({ id }) => id,
      );
    assert.deepEqual([await open(w.ctx.ann), await open(w.ctx.bo)], [[taken, aside], []]);
    const accept = (ctx: CallContext) =>
      act(w, acceptOfficeActsProposal, { proposal: taken, taken: { uptake: "as_proposed" } }, ctx);
    const openOf = async (id: string) =>
      (await looked(w, openOfficeActsProposals, { request: null, after: null, limit: 9, of: id })).items.length;
    assert.deepEqual([await openOf(of.power), await openOf("OBL-404")], [2, 0]);
    refusedWith(await accept(w.ctx.bo), "proposal_unknown");
    const made = await accept(w.ctx.ann);
    assert.ok(made.ok);
    assert.deepEqual([made.value.written.proposal, made.value.written.by], [taken, w.ctx.ann.caller]);
    refusedWith(await accept(w.ctx.ann), "proposal_unknown");
    await wrote(w, setAsideOfficeActsProposal, { proposal: aside, reason: null });
    assert.deepEqual(await open(w.ctx.ann), []);
    // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
    const decided = async (ctx: CallContext) =>
      (await looked(w, openOfficeActsProposals, { request: null, after: null, limit: 9, aside: true }, ctx)).items.map(
        (one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by],
      );
    const { caller } = w.ctx.ann;
    assert.deepEqual([await decided(w.ctx.ann), await decided(w.ctx.bo)], [[[aside, caller, null, undefined]], []]);
    refusedWith(await act(w, setAsideOfficeActsProposal, { proposal: aside, reason: "Again." }), "proposal_unknown");
    const reworded = { ...said(of, document), words: "Read again.", why: "It does say why." };
    await wrote(w, acceptOfficeActsProposal, { proposal: aside, taken: { uptake: "edited", content: reworded } });
    refusedWith(
      await act(w, acceptOfficeActsProposal, { proposal: aside, taken: { uptake: "as_proposed" } }),
      "proposal_unknown",
    );
    assert.deepEqual([await open(w.ctx.ann), await decided(w.ctx.ann)], [[], [[aside, caller, null, caller]]]);
    const forBo = (await read(w, of, w.ctx.bo)).reason;
    assert.deepEqual(forBo.is === "stated" && forBo.statements.map(({ proposal }) => proposal), [null, null, null]);
    // One whose document is gone is in neither, and isn't taken up.
    const third = await propose();
    assert.ok(third.ok);
    await wrote(w, setAsideOfficeActsProposal, { proposal: third.value.proposal, reason: "Not this act." });
    later(w, 1);
    await expunged(w, document);
    await fireOnce(w);
    assert.deepEqual([await open(w.ctx.ann), await decided(w.ctx.ann)], [[], []]);
    refusedWith(
      await act(w, acceptOfficeActsProposal, { proposal: third.value.proposal, taken: { uptake: "as_proposed" } }),
      "proposal_unknown",
    );
  },
});
