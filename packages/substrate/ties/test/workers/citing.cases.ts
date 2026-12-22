// A document is cited only while it is released for use, and a passage only inside its document: every act of ties
// that takes a citation asks the record first and admits what the record cannot tell as unchecked; what is held already
// is read whatever became of its document since.
import assert from "node:assert/strict";
import { findIn } from "@civicsmith/kernel-dimension";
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
  editSystemRule,
  placeInTheme,
  proposeForTheme,
  readTheme,
  recordFileMemberships,
  stepSourcesOf,
  TIES_PACKAGE,
  withdrawFromTheme,
} from "../../contract.ts";
import {
  act,
  capture,
  entity,
  OUTSIDE,
  onPage,
  ref,
  refusedWith,
  UNCHECKED,
  value,
  type World,
  world,
} from "./support.ts";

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
    for (const [name, cite] of Object.entries(acts))
      assert.deepEqual(
        await cite(),
        { ok: false, code: "document_not_in_use", items: [doc], heldFor: "scan_pending" },
        name,
      );
    w.outOfUse.clear();
    w.passages.set(doc, "outside");
    for (const [name, cite] of Object.entries(acts))
      assert.deepEqual(await cite(), { ok: false, code: "passage_outside", items: [doc], outside: OUTSIDE }, name);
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
    assert.deepEqual((await membership())?.unchecked, UNCHECKED);
    assert.deepEqual(
      stepSourcesOf(w.ties, w.ctx.ann, relation).map((one) => one.unchecked),
      [UNCHECKED],
    );
    const read = value(await act(w, readTheme, { theme, limit: 10 }));
    assert.deepEqual([read.members[0]?.unchecked, read.hunches[0]?.unchecked], [UNCHECKED, UNCHECKED]);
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

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  // canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
  "a derived connection says it is unchecked where a reference it was made on is, or the mention a member chose":
    async (state) => {
      const w = await world(state);
      const { doc, item, person, acts } = await citing(w);
      const read = async () => value(await act(w, connectionsOf, { of: person, after: null, limit: 10 })).items;
      const found = () =>
        value(
          findIn(w.reader, w.ctx.ann, TIES_PACKAGE.name, {
            types: null,
            terms: null,
            entities: null,
            documents: null,
            fields: [{ field: "kind", is: "=", value: "mentioned_together" }],
            on: null,
            order: null,
            after: null,
            limit: 10,
          }),
        ).items.map((one) => one.shown.some(({ part, value }) => part === "unchecked" && value === "page_count"));
      assert.deepEqual([(await read()).map((one) => "unchecked" in one), found()], [[false], [false]]);
      w.passages.set(doc, "untold");
      const chosen = value(await (acts.chooseMention as () => Answered)()) as { readonly written: object };
      w.passages.clear();
      assert.equal("unchecked" in chosen.written, true);
      assert.deepEqual([(await read()).map((one) => one.unchecked), found()], [[UNCHECKED], [true]]);
      value(await (acts.chooseMention as () => Answered)());
      assert.deepEqual([(await read()).map((one) => "unchecked" in one), found()], [[false], [false]]);
      const other = await entity(w, "Cal Reyes", "person", ["Cal Reyes"]);
      w.passages.set(item, "untold");
      for (const document of [doc, item])
        value(await act(w, resolve, { document, references: [ref(document, "Cal Reyes", 5)] }));
      w.passages.clear();
      value(await act(w, deriveThrough, { entity: other, bound: null }));
      const [derived] = value(await act(w, connectionsOf, { of: other, after: null, limit: 10 })).items;
      assert.deepEqual(derived?.unchecked, UNCHECKED);
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a derivation makes no new pair with a document out of use, says the set is cut, and leaves one held as it was":
    async (state) => {
      const w = await world(state);
      const { doc, item, person } = await citing(w);
      const late = capture(w, { original: true });
      value(await act(w, resolve, { document: late, references: [ref(late, "Pat Lee")] }));
      const read = async () => value(await act(w, connectionsOf, { of: person, after: null, limit: 10 }));
      const before = (await read()).items;
      w.outOfUse.add(doc);
      w.clock.advance(86_400_000);
      const cut = value(await act(w, deriveThrough, { entity: person, bound: null })).written;
      assert.deepEqual([cut.documents, cut.pairs, cut.truncated], [3, 1, true]);
      const page = await read();
      assert.equal(page.truncated, true);
      const ends = (one: { readonly from: string; readonly to: string }) => [one.from, one.to].sort().join();
      assert.deepEqual(page.items.map(ends).sort(), [[doc, item].sort().join(), [item, late].sort().join()].sort());
      assert.deepEqual(
        page.items.filter((one) => ends(one) === [doc, item].sort().join()),
        before,
        "the pair held already is as it was",
      );
      w.outOfUse.clear();
      const whole = value(await act(w, deriveThrough, { entity: person, bound: null })).written;
      assert.deepEqual([whole.pairs, whole.truncated, (await read()).truncated], [3, false, false]);
    },

  // canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
  "a rule turned off while a membership's passage is read holds none": async (state) => {
    const w = await world(state);
    const { item, acts } = await citing(w);
    const off = { rule: "file_containment", enabled: false, pairBound: null, revises: 1, reason: "Too often wrong." };
    const [recorded, edited] = await Promise.all([
      (acts.recordFileMemberships as () => Answered)(),
      act(w, editSystemRule, off),
    ]);
    assert.equal(edited.ok, true);
    assert.deepEqual((value(recorded) as { readonly written: unknown }).written, []);
    assert.deepEqual(value(await act(w, asserted, { document: item, limit: 10 })).containment, []);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "an act naming two documents held out of use names both, and says of neither why it is held": async (state) => {
    const w = await world(state);
    const [from, to] = [capture(w, { original: true }), capture(w, { original: true })];
    for (const one of [from, to]) w.outOfUse.add(one);
    assert.deepEqual(await act(w, assertConnection, { from, to, nature: "referential", basis: "I was told." }), {
      ok: false,
      code: "document_not_in_use",
      items: [from, to],
    });
  },
});
