// Why an AI proposes something: told by all that its run had read, and removed for good once something of that is
// expunged. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { wordsForgetters } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ActRead,
  acceptOfficeActsProposal,
  OFFICE_ACTS_PACKAGE,
  officeActsExpungedUnderHold,
  openOfficeActsProposals,
  proposeToOfficeActs,
  readOfficeActs,
  setAsideOfficeActsProposal,
} from "../../contract.ts";
import {
  act,
  captured,
  expunged,
  fireOnce,
  later,
  link,
  looked,
  page,
  refusedWith,
  used,
  type World,
  world,
  wrote,
} from "./support.ts";

const WHY = "It says why, as the other letter does.";
const proposed = (of: object, document: string, words: string, why = WHY) => ({
  act: of,
  says: { part: "reason" },
  said: "by_office",
  words,
  cites: page(document),
  why,
});
const propose = async (w: World, proposal: object, ctx: CallContext = w.ctx.assistant) =>
  (await looked(w, proposeToOfficeActs, { request: null, proposal }, ctx)).proposal;
/** Each proposal that a call is told, open or set aside, with why it was made and why it was set aside. */
const told = async (w: World, ctx: CallContext, aside: boolean) =>
  (await looked(w, openOfficeActsProposals, { request: null, after: null, limit: 9, aside }, ctx)).items.map((one) => [
    one.id,
    one.proposal.why,
    ...(one.aside === undefined ? [] : [one.aside.reason]),
  ]);
const setAside = (w: World, proposal: string, reason: string | null, ctx?: CallContext) =>
  wrote(w, setAsideOfficeActsProposal, { proposal, reason }, ctx);
const taking = (proposal: string, content?: object) => ({
  proposal,
  taken: content === undefined ? { uptake: "as_proposed" } : { uptake: "edited", content },
});
/** The statements of an act's reason, as a call reads them. */
const reasons = async (w: World, of: object, ctx?: CallContext) => {
  const { reason } = (await looked(w, readOfficeActs, { acts: [of] }, ctx)).acts[0] as ActRead;
  return reason.is === "stated" ? reason.statements : [];
};
const nowOf = (w: World) => new Date(w.clock.now()).toISOString();
const forget = async (
  w: World,
  from: string,
  ground: ExpungeGround["ground"],
  by: string = w.ctx.assistant.caller,
): Promise<boolean | string | undefined> => {
  const [given] = wordsForgetters(w.work).filter(({ owner }) => owner === OFFICE_ACTS_PACKAGE.name);
  const went = await given?.forget(
    { by, from: from as never },
    { ground: { ground } as ExpungeGround, by: w.ctx.ann.caller },
  );
  return went?.ok ? went.value : went?.code;
};

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "why an AI proposed something is told to whoever may see all that its run had read, and the rest to everyone": async (
    s,
  ) => {
    const w = await world(s);
    const { act: of, document } = await used(w);
    w.fakes.seen =
      ({ caller }) =>
      () =>
        caller !== w.ctx.ada.caller || "gone";
    const one = await propose(w, proposed(of, document, "One."));
    const two = await propose(w, proposed(of, document, "Two."));
    const open = async (ctx: CallContext) => told(w, ctx, false);
    assert.deepEqual(
      [await open(w.ctx.ann), await open(w.ctx.ada)],
      [
        [
          [one, WHY],
          [two, WHY],
        ],
        [
          [one, ""],
          [two, ""],
        ],
      ],
    );
    await setAside(w, one, "Not this act.");
    await setAside(w, two, "Nor this.", w.ctx.ada);
    // What Ada takes up as proposed is what she was told, so why it was made isn't hers, nor told by her taking it.
    const { words, by } = await wrote(w, acceptOfficeActsProposal, taking(one), w.ctx.ada);
    assert.deepEqual([words, by], ["One.", w.ctx.ada.caller]);
    assert.deepEqual(
      [await told(w, w.ctx.ann, true), await told(w, w.ctx.ada, true)],
      [
        [
          [one, WHY, "Not this act."],
          [two, WHY, "Nor this."],
        ],
        [
          [one, "", null],
          [two, "", "Nor this."],
        ],
      ],
    );
  },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a member told no reason edits the rest, and whatever reason they send is taken alike and kept by nobody": async (
    s,
  ) => {
    const w = await world(s);
    const { act: of, document } = await used(w);
    w.fakes.seen =
      ({ caller }) =>
      () =>
        caller !== w.ctx.ada.caller || "gone";
    const address = "https://example.org says why.";
    const made = [
      await propose(w, proposed(of, document, "One.", address)),
      await propose(w, proposed(of, document, "Two.")),
      await propose(w, proposed(of, document, "Three.")),
      // An AI may give none; a member's own proposal says why.
      await propose(w, proposed(of, document, "Four.", " ")),
    ] as const;
    refusedWith(
      await act(w, proposeToOfficeActs, { request: null, proposal: proposed(of, document, "Five.", "") }),
      "text_malformed",
    );
    for (const id of made) await setAside(w, id, null);
    refusedWith(
      await act(w, acceptOfficeActsProposal, taking(made[2], proposed(of, document, "Three.", ""))),
      "text_malformed",
    );
    for (const [n, why] of [address, "x".repeat(5000), ""].entries())
      await wrote(
        w,
        acceptOfficeActsProposal,
        taking(made[n] as string, proposed(of, document, `Edited ${n}.`, why)),
        w.ctx.ada,
      );
    const whys = async (ctx: CallContext) => (await told(w, ctx, true)).map(([, why]) => why);
    assert.deepEqual(
      [await whys(w.ctx.ann), await whys(w.ctx.ada)],
      [
        [address, WHY, WHY, ""],
        ["", "", "", ""],
      ],
    );
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a reason left in an edit is the member's to whoever sees the edit, and a statement names only a proposal the call sees":
    async (s) => {
      const w = await world(s);
      const { act: of, document } = await used(w);
      const limited = captured(w, true);
      // From all but Ann something is kept: of what was taken up they are told still, though they may not see how.
      w.fakes.seen =
        ({ caller }) =>
        () =>
          caller === w.ctx.ann.caller;
      const one = await propose(w, proposed(of, document, "One."), w.ctx.teamRun);
      const two = await propose(w, proposed(of, limited, "Two."), w.ctx.teamRun);
      await setAside(w, one, null);
      await wrote(w, acceptOfficeActsProposal, taking(one, proposed(of, limited, "One, read again.")));
      await wrote(w, acceptOfficeActsProposal, taking(two, proposed(of, document, "Two, read again.")));
      assert.deepEqual(
        [await told(w, w.ctx.ada, true), await told(w, w.ctx.bo, true)],
        [[[one, WHY, null]], [[one, "", null]]],
      );
      const from = async (ctx: CallContext) => (await reasons(w, of, ctx)).map(({ proposal }) => proposal);
      assert.deepEqual([await from(w.ctx.ann), await from(w.ctx.bo)], [[one, two], [null]]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a proposal whose act is there no more is no place to read on from": async (s) => {
    const w = await world(s);
    const { act: of, document } = await used(w);
    const after = await propose(w, proposed(of, document, "One."));
    const second = await propose(w, proposed(of, document, "Two."));
    const asked = { request: null, limit: 1 };
    const first = await looked(w, openOfficeActsProposals, { ...asked, after: null });
    assert.deepEqual([first.items.map(({ id }) => id), first.next], [[after], after]);
    const next = await looked(w, openOfficeActsProposals, { ...asked, after });
    assert.deepEqual([next.items.map(({ id }) => id), next.next], [[second], null]);
    await link(w, of.power, of.event, false);
    refusedWith(await act(w, openOfficeActsProposals, { ...asked, after }), "position_malformed");
  },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "why an AI proposed goes for good from an instant on, and what a member made their own stays while it stands": async (
    s,
  ) => {
    const w = await world(s);
    const { act: of, document } = await used(w);
    const other = captured(w);
    const before = await propose(w, proposed(of, document, "Before."));
    later(w, 1);
    const from = nowOf(w);
    const open = await propose(w, proposed(of, document, "Open."));
    const aside = await propose(w, proposed(of, document, "Aside."));
    const whole = await propose(w, proposed(of, document, "Whole."));
    const left = await propose(w, proposed(of, document, "Left."));
    const changed = await propose(w, proposed(of, document, "Changed."));
    for (const id of [aside, whole, left, changed]) await setAside(w, id, "The other letter doesn't.");
    await wrote(w, acceptOfficeActsProposal, taking(whole));
    await wrote(w, acceptOfficeActsProposal, taking(left, proposed(of, other, "Left.")));
    await wrote(w, acceptOfficeActsProposal, taking(changed, proposed(of, document, "Changed.", "So I read it.")));
    w.fakes.held = true;
    assert.equal(await forget(w, from, "confidential"), "hold_in_place");
    assert.equal(await forget(w, from, "unlawful_to_hold", w.ctx.ann.caller), false);
    assert.equal(await forget(w, from, "unlawful_to_hold"), true);
    assert.equal(await forget(w, from, "unlawful_to_hold"), false);
    assert.deepEqual(await told(w, w.ctx.ann, false), [
      [before, WHY],
      [open, ""],
    ]);
    assert.deepEqual(await told(w, w.ctx.ann, true), [
      [aside, "", null],
      [whole, WHY, null],
      [left, WHY, null],
      [changed, "", null],
    ]);
    assert.deepEqual(
      (await reasons(w, of)).map(({ words }) => words),
      ["Whole.", "Left.", "Changed."],
    );
    assert.deepEqual(
      officeActsExpungedUnderHold(w.acts, null, 9).expunged.map(({ over, hold }) => [over, hold]),
      [1, 2, 3, 4, 5].map(() => [null, "in_place"]),
    );
    // Once the document of the edit goes, nothing of the member's holds the reason any longer.
    w.fakes.held = false;
    later(w, 1);
    await expunged(w, other);
    later(w, 1);
    await fireOnce(w);
    assert.deepEqual((await told(w, w.ctx.ann, true))[2], [left, "", null]);
  },

  // canon:2fvj3r — Expunging
  "a reason that goes while a member takes the proposal up is not kept with what they took": async (s) => {
    const w = await world(s);
    const { act: of, document } = await used(w);
    const early = nowOf(w);
    const whole = await propose(w, proposed(of, document, "Whole."));
    later(w, 1);
    const late = nowOf(w);
    const edited = await propose(w, proposed(of, document, "Edited."));
    const whileForgetting = (from: string) => {
      w.fakes.texts = async () => {
        w.fakes.texts = () => true;
        assert.equal(await forget(w, from, "unlawful_to_hold"), true);
        return true;
      };
    };
    whileForgetting(late);
    await wrote(w, acceptOfficeActsProposal, taking(edited, proposed(of, document, "Edited by Ann.")));
    whileForgetting(early);
    await wrote(w, acceptOfficeActsProposal, taking(whole));
    const [table] = s.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%office%acts%\\_proposal' ESCAPE '\\'")
      .toArray();
    const rows = s.storage.sql.exec(`SELECT * FROM ${String(table?.name)} ORDER BY seq`).toArray();
    assert.deepEqual(
      rows.map((row) => [row.id, row.taken_by, JSON.stringify(row).includes(WHY)]),
      [
        [whole, w.ctx.ann.caller, false],
        [edited, w.ctx.ann.caller, false],
      ],
    );
  },
});
