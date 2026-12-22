// A document is cited only while it is released for use, and a passage only inside its document: every act of ties
// that takes a citation asks the record first and admits what the record cannot tell as unchecked; what is held already
// is read whatever became of its document since.
import assert from "node:assert/strict";
import { declareRelation, resolve } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptThemeProposal,
  assertConnection,
  asserted,
  attachStepSource,
  chooseMention,
  connectionsOf,
  declareTheme,
  deriveThrough,
  placeInTheme,
  proposeForTheme,
  readTheme,
  recordFileMemberships,
  stepSourcesOf,
  withdrawFromTheme,
} from "../../contract.ts";
import { act, capture, entity, onPage, ref, refusedWith, value, type World, world } from "./support.ts";

type Answered = Promise<Parameters<typeof refusedWith<unknown, string, object>>[0]>;

/** Every act that cites a passage, each citing a page of a document that holds its captured bytes. */
async function citing(w: World) {
  const doc = capture(w, { original: true });
  const [item, file] = [capture(w, { original: true }), capture(w, { original: true })];
  const person = await entity(w, "Pat Lee", "person", ["Pat Lee"]);
  const body = await entity(w, "Harbor Council", "body");
  const relation = value(
    await act(w, declareRelation, { from: person, to: body, kind: "member_of", justification: "sits", cites: null }),
  ).written.relation;
  for (const document of [doc, item])
    value(await act(w, resolve, { document, references: [ref(document, "Pat Lee"), ref(document, "Pat Lee", 1)] }));
  value(await act(w, deriveThrough, { entity: person, bound: null }));
  const [derived] = value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
  const theme = value(await act(w, declareTheme, { name: "Water", test: "It is about water." })).written.id;
  const acts: Record<string, () => Answered> = {
    attachStepSource: () => act(w, attachStepSource, { relation, entity: person, passage: onPage(doc, 2) }),
    recordFileMemberships: () => act(w, recordFileMemberships, { memberships: [{ item, file, basis: onPage(doc) }] }),
    placeInTheme: () => act(w, placeInTheme, { theme, target: onPage(doc, 3), note: null }),
    chooseMention: () =>
      act(w, chooseMention, {
        connection: derived?.id,
        end: derived?.from === doc ? "from" : "to",
        reference: ref(doc, "Pat Lee", 1),
      }),
    proposeForTheme: () =>
      act(
        w,
        proposeForTheme,
        { request: null, proposal: { theme, target: onPage(doc, 4), note: "It says so." } },
        w.ctx.assistant,
      ),
  };
  return { doc, item, file, person, relation, theme, acts };
}

const proposed = (theme: string, target: unknown) => ({
  request: null,
  proposal: { theme, target, note: "It says so." },
});

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "no act cites a document held out of use, or a passage outside it, and each names the document": async (state) => {
    const w = await world(state);
    const { doc, item, file, theme, relation, acts } = await citing(w);
    w.outOfUse.add(doc);
    for (const [name, cite] of Object.entries(acts)) refusedWith(await cite(), "document_not_in_use", [doc], name);
    w.outOfUse.clear();
    w.passages.set(doc, "outside");
    for (const [name, cite] of Object.entries(acts)) refusedWith(await cite(), "passage_outside", [doc], name);
    assert.deepEqual(stepSourcesOf(w.ties, w.ctx.ann, relation), []);
    const read = value(await act(w, readTheme, { theme, limit: 10 }));
    assert.deepEqual([read.members, read.hunches], [[], []]);
    w.passages.clear();
    for (const end of [item, file]) {
      w.outOfUse.add(end);
      refusedWith(await (acts.recordFileMemberships as () => Answered)(), "document_not_in_use", [end]);
      w.outOfUse.clear();
    }
    assert.deepEqual(value(await act(w, asserted, { document: item, limit: 10 })).containment, []);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a member connects no document held out of use, at either end": async (state) => {
    const w = await world(state);
    const [held, open] = [capture(w, { original: true }), capture(w)];
    w.outOfUse.add(held);
    for (const [from, to] of [
      [held, open],
      [open, held],
    ])
      refusedWith(
        await act(w, assertConnection, { from, to, nature: "referential", basis: "I was told." }),
        "document_not_in_use",
        [held],
      );
    w.outOfUse.clear();
    const args = { from: held, to: open, nature: "referential", basis: "I was told." };
    const { id } = value(await act(w, assertConnection, args)).written;
    w.outOfUse.add(held);
    assert.deepEqual(
      value(await act(w, connectionsOf, { of: open, after: null, limit: 10 })).items.map((one) => one.id),
      [id],
    );
  },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a passage the record cannot tell of is cited, and what cites it says so wherever it is read": async (state) => {
    const w = await world(state);
    const { doc, item, theme, relation, acts } = await citing(w);
    value(await (acts.recordFileMemberships as () => Answered)());
    const membership = async () => value(await act(w, asserted, { document: item, limit: 10 })).containment[0];
    assert.equal((await membership())?.unchecked, undefined);
    w.passages.set(doc, "untold");
    for (const [name, cite] of Object.entries(acts)) assert.ok((await cite()).ok, name);
    w.passages.clear();
    assert.equal((await membership())?.unchecked, true);
    assert.deepEqual(
      stepSourcesOf(w.ties, w.ctx.ann, relation).map((one) => one.unchecked),
      [true],
    );
    const read = value(await act(w, readTheme, { theme, limit: 10 }));
    assert.deepEqual([read.members[0]?.unchecked, read.hunches[0]?.unchecked], [true, true]);
    const proposal = read.hunches[0]?.proposal;
    const taken = value(await act(w, acceptThemeProposal, { proposal, taken: { uptake: "as_proposed" } })).written;
    assert.deepEqual([taken.standing, "unchecked" in taken], ["member", false]);
  },

  "with no passage reader registered each of them is refused, and what cites nothing is done": async (state) => {
    const w = await world(state, { passageReader: false });
    const doc = capture(w);
    const theme = value(await act(w, declareTheme, { name: "Water", test: "It is about water." })).written.id;
    refusedWith(await act(w, placeInTheme, { theme, target: onPage(doc), note: null }), "passages_unreadable");
    refusedWith(await act(w, proposeForTheme, proposed(theme, onPage(doc)), w.ctx.assistant), "passages_unreadable");
    refusedWith(
      await act(w, recordFileMemberships, { memberships: [{ item: doc, file: capture(w), basis: onPage(doc) }] }),
      "passages_unreadable",
    );
    value(await act(w, assertConnection, { from: doc, to: capture(w), nature: "referential", basis: "Told." }));
  },

  // canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
  "a proposed placement's passage is judged again when it is taken up, and one refused stays a hunch": async (
    state,
  ) => {
    const w = await world(state);
    const { doc, theme, acts } = await citing(w);
    value(await (acts.proposeForTheme as () => Answered)());
    const hunch = async () => value(await act(w, readTheme, { theme, limit: 10 })).hunches[0];
    const accept = { proposal: (await hunch())?.proposal, taken: { uptake: "as_proposed" } };
    w.outOfUse.add(doc);
    refusedWith(await act(w, acceptThemeProposal, accept), "document_not_in_use", [doc]);
    const elsewhere = { uptake: "edited", content: { theme, target: onPage(capture(w)), note: "Here, rather." } };
    assert.equal((await hunch())?.proposal, accept.proposal);
    value(await act(w, acceptThemeProposal, { ...accept, taken: elsewhere }));
    assert.equal(await hunch(), undefined);
  },

  "a hunch rejected while its passage is read is not taken up": async (state) => {
    const w = await world(state);
    const { doc, theme, acts } = await citing(w);
    value(await (acts.proposeForTheme as () => Answered)());
    const proposal = value(await act(w, readTheme, { theme, limit: 10 })).hunches[0]?.proposal;
    const accept = { proposal, taken: { uptake: "as_proposed" } };
    const [taken, rejected] = await Promise.all([
      act(w, acceptThemeProposal, accept),
      act(w, withdrawFromTheme, { theme, target: onPage(doc, 4), reason: "It is not." }),
    ]);
    assert.equal(rejected.ok, true);
    refusedWith(taken, "proposal_unknown");
    assert.deepEqual(value(await act(w, readTheme, { theme, limit: 10 })).members, []);
  },

  // canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
  "an extent the passage grammar does not read is malformed": async (state) => {
    const w = await world(state);
    const theme = value(await act(w, declareTheme, { name: "Water", test: "It is about water." })).written.id;
    const target = { document: capture(w), extent: { kind: "pdf-page", ref: "page 1" } };
    refusedWith(await act(w, placeInTheme, { theme, target, note: null }), "arguments_malformed");
  },
});
