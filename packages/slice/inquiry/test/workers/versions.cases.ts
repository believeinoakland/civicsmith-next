// The accounts of a question's support: written and frozen, moved and hidden, read beside each other, and suggested by
// the machine.
import assert from "node:assert/strict";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  actor,
  DUES,
  inDocument,
  MEMBER,
  MINE,
  onQuestion,
  PARA,
  text,
  type World,
  world,
  writing,
} from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const CLAIM = "The lease was approved without a vote.";

/** A question on two passages of one document, each attested. */
async function asked(w: World) {
  const document = await w.read(text("The Board approved the lease.", "No vote was held."));
  for (const place of [PARA(0), PARA(1)]) await w.attest(document, place);
  const { question } = await w.open(LEASE, { about: [{ document }] });
  const one = (await w.cite(question, inDocument(document, PARA(0)))).leg;
  const two = (await w.cite(question, inDocument(document, PARA(1)))).leg;
  return { document, question, one, two };
}
const proposal = (question: string, document: string, given: Partial<C.VersionProposal> = {}): C.VersionProposal => ({
  question,
  derivedFrom: null,
  name: "from the minutes",
  description: "Rests on the minutes alone.",
  claim: CLAIM,
  legs: [{ rests: inDocument(document, PARA(1)), role: "supports", note: "It says so.", limited: false }],
  ...given,
});
async function suggest(
  w: World,
  given: C.VersionProposal,
  who: "run" | "hidden" | "ann" = "run",
): Promise<WorkProposalId> {
  const { proposal: held } = await w.done(who, C.suggestVersion, { request: null, proposal: given });
  assert.ok(held !== null);
  return held;
}
const listed = async (w: World, question: string, who: "ann" | "bo" = "ann") =>
  (await w.done(who, C.versionsOf, { question, after: null, limit: 50 })).items;

export const Cases = casesObject({
  // canon:tkrc1g — A version is frozen once written, and editing makes a new version
  // canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
  "a member writes an account from the live basis, and it stays as written whatever becomes of that": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question, one, two } = await asked(w);
    const seen = await w.seen(question);
    const code = (given: object) =>
      w.refused("ann", C.writeVersion, { ...writing(question, "first", seen), legs: [one], ...given });
    assert.deepEqual(
      [
        await code({ seen: "old" }),
        await code({ derivedFrom: "none" }),
        await code({ name: "a\nb" }),
        await code({ legs: [] }),
        await code({ legs: ["none"] }),
        await code({ claim: "two\nlines" }),
        await code({ grounds: [{ label: "a", legs: [one], statement: null, drafted: null }] }),
      ],
      [
        "question_moved",
        "version_unknown",
        "version_name_refused",
        "version_legless",
        "leg_unknown",
        "text_malformed",
        "regrouping_unexplained",
      ],
    );
    const made = await w.version(question, "first", { claim: CLAIM });
    const { state: stands, by, claim, legLeftBehind } = made.version;
    assert.deepEqual(
      [stands, by, claim, legLeftBehind],
      ["considering", { by: "member", member: "ann" }, CLAIM, false],
    );
    assert.equal(
      await w.refused("ann", C.writeVersion, { ...writing(question, "first", made.seen), legs: [one] }),
      "version_name_refused",
    );
    await w.done("ann", C.withdrawLeg, { question, leg: two, reason: "It is a draft." });
    const first = await w.done("bo", C.readVersion, { question, version: "first" });
    assert.deepEqual(
      first.basis.legs.map((leg) => leg.leg),
      [one, two],
    );
    w.clock.advance(1000);
    await w.version(question, "second", { derivedFrom: "first", legs: [one], claim: "No vote was held." });
    const difference = await w.done("bo", C.compareVersionsOf, { question, first: "first", second: "second" });
    assert.deepEqual(
      [difference.fields, difference.onlyFirst, difference.onlySecond, difference.withheld],
      [["claim"], [two], [], false],
    );
    assert.deepEqual(
      (await listed(w, question)).map((v) => v.name),
      ["second", "first"],
    );
    assert.equal(await w.refused("ann", C.readVersion, { question, version: "third" }), "version_unknown");
  },
  // canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
  "a member moves an account back and forth and hides it, and a rejected one is judged again as it comes back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    const beneath = await w.open("Who sat on the Board?");
    await w.cite(question, onQuestion(beneath.question));
    await w.version(question, "first", { claim: CLAIM });
    const move = (to: "considering" | "accepted" | "rejected", reason: string | null = null, version = "first") =>
      w.refused("bo", C.moveVersion, { question, version, to, reason });
    assert.equal(await move("considering"), "version_unmoved");
    assert.equal(await move("accepted", null, "none"), "version_unknown");
    assert.equal(await move("rejected"), "text_malformed");
    assert.equal(await move("accepted"), "accepted");
    assert.equal(await move("rejected", "It leaves too much out."), "accepted");
    assert.equal(await w.refused("ann", C.hideVersion, { question, version: "first", hidden: true }), "accepted");
    assert.equal(
      await w.refused("ann", C.hideVersion, { question, version: "first", hidden: true }),
      "version_unmoved",
    );
    const [first] = await listed(w, question);
    assert.deepEqual(
      [first?.state, first?.hidden, first?.moved?.by, first?.moved?.reason],
      ["rejected", true, actor("bo"), "It leaves too much out."],
    );
    const legs = (await w.shown(question)).basis.legs.filter((leg) => leg.target.kind === "inquiry");
    await w.done("ann", C.withdrawLeg, { question, leg: legs[0]?.leg ?? "", reason: "It bears on nothing." });
    const aside = {
      question: beneath.question,
      seen: await w.seen(beneath.question),
      to: "dismissed",
      reason: "It bears on nothing.",
    } as const;
    await w.done("ann", C.setQuestionAside, aside);
    const answer = await w.ask("bo", C.moveVersion, { question, version: "first", to: "accepted", reason: null });
    assert.deepEqual(answer.ok ? null : [answer.code, answer.items], ["target_retired", [beneath.question]]);
  },
  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  "an account written by one who may not see a leg says that one was left behind, and to everybody": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question, one } = await asked(w);
    const secret = await w.read(text("Told in confidence."));
    await w.limit(secret, [DUES]);
    await w.cite(question, inDocument(secret), { limited: true });
    const { version } = await w.version(question, "by bo", { claim: CLAIM }, "bo");
    assert.equal(version.legLeftBehind, true);
    await w.version(question, "after bo", { derivedFrom: "by bo", claim: CLAIM, legs: [one] });
    assert.deepEqual(
      (await listed(w, question)).map((v) => v.legLeftBehind),
      [true, true],
    );
  },

  // canon:bce683 — A machine may only add a suggested version
  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  "the machine's account is held apart until a member takes it up, and stays the machine's where it is unchanged":
    async (state, env) => {
      const w = await world(state, env);
      const { document, question } = await asked(w);
      const made = await suggest(w, proposal(question, document));
      const [first] = await listed(w, question, "bo");
      assert.deepEqual(
        [first?.state, first?.by, first?.suggested?.proposal, first?.suggested?.uptake],
        ["suggested", { by: "machine" }, made, null],
      );
      assert.equal(first?.suggested?.run, "RUN-1");
      const read = await w.done("bo", C.readVersion, { question, version: made });
      assert.equal(read.basis.legs.length, 1);
      const on = { question, version: made };
      assert.equal(await w.refused("ann", C.moveVersion, { ...on, to: "accepted", reason: null }), "version_undecided");
      const { items } = await w.done("ann", C.restingOn, { on: document, after: null, limit: 10 });
      assert.equal(items.length, 2);
      const open = await w.done("bo", C.openSuggestedVersions, { request: null, after: null, limit: 10 });
      assert.deepEqual(
        open.map((one) => [one.id, one.machine]),
        [[made, true]],
      );
      const taking = { proposal: made, taken: { uptake: "as_proposed" as const } };
      assert.equal(await w.refused("run", C.acceptSuggestedVersion, taking), "assistant_fenced");
      const taken = await w.done("ann", C.acceptSuggestedVersion, taking);
      assert.deepEqual(
        [taken.version.state, taken.version.by, taken.version.moved?.by, taken.version.suggested?.uptake],
        ["accepted", { by: "machine" }, actor("ann"), "as_proposed"],
      );
      assert.equal(await w.refused("ann", C.acceptSuggestedVersion, taking), "suggestion_unknown");
      assert.equal((await listed(w, question)).length, 1);
      const edited = await suggest(w, proposal(question, document, { name: "again" }));
      const content = proposal(question, document, { name: "mine", claim: null });
      const mine = await w.done("ann", C.acceptSuggestedVersion, {
        proposal: edited,
        taken: { uptake: "edited", content },
      });
      assert.deepEqual(
        [mine.version.name, mine.version.by, mine.version.suggested?.uptake],
        ["mine", { by: "member", member: "ann" }, "edited"],
      );
    },
  "a suggested account is judged whole as a member's is, and one set aside is never taken up": async (state, env) => {
    const w = await world(state, env);
    const { document, question } = await asked(w);
    await w.version(question, "first", { claim: CLAIM });
    const code = (given: Partial<C.VersionProposal>) =>
      w.refused("run", C.suggestVersion, { request: null, proposal: proposal(question, document, given) });
    const leg = (rests: C.RestsAsked) => ({ rests, role: "supports" as const, note: null, limited: false });
    assert.deepEqual(
      [
        await code({ question: "INQ-none" }),
        await code({ derivedFrom: "none" }),
        await code({ name: "first" }),
        await code({ legs: [] }),
        await code({ legs: [leg(inDocument("INFO-none"))] }),
        await code({ legs: [leg(inDocument(document)), leg(inDocument(document))] }),
        await code({ description: "" }),
      ],
      [
        "question_unknown",
        "version_unknown",
        "version_name_refused",
        "version_legless",
        "target_unknown",
        "leg_held",
        "text_malformed",
      ],
    );
    const made = await suggest(w, proposal(question, document));
    const aside = { proposal: made, reason: "It says nothing new." };
    await w.done("bo", C.setAsideSuggestedVersion, aside);
    assert.equal(await w.refused("bo", C.setAsideSuggestedVersion, aside), "suggestion_unknown");
    const on = { question, version: made };
    assert.equal(
      await w.refused("ann", C.moveVersion, { ...on, to: "accepted", reason: null }),
      "suggestion_set_aside",
    );
    const first = (await listed(w, question)).find((one) => one.suggested !== null);
    assert.deepEqual([first?.state, first?.moved?.reason], ["rejected", "It says nothing new."]);
    // Its name was only proposed, and is free.
    assert.equal(await code({}), "accepted");
  },
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "one suggested over a hidden project is seen only there until it is taken up, and it marks what is limited": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    const secret = await w.read(text("Told in confidence."));
    await w.limit(secret, [MINE]);
    const legs = [{ rests: inDocument(secret), role: "supports" as const, note: null, limited: true }];
    const made = await suggest(w, proposal(question, secret, { legs }), "hidden");
    assert.deepEqual([(await listed(w, question)).length, (await listed(w, question, "bo")).length], [1, 0]);
    const open = await w.done("bo", C.openSuggestedVersions, { request: null, after: null, limit: 10 });
    assert.deepEqual(open, []);
    assert.equal(await w.refused("bo", C.readVersion, { question, version: made }), "version_unknown");
    const { version } = await w.done("ann", C.acceptSuggestedVersion, {
      proposal: made,
      taken: { uptake: "as_proposed" },
    });
    const [seen] = await listed(w, question, "bo");
    assert.deepEqual([seen?.name, seen?.suggested?.run], [version.name, null]);
    const { basis } = await w.done("bo", C.readVersion, { question, version: version.name });
    assert.deepEqual([basis.legs.length, basis.withheld], [0, true]);
  },
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "a member asks for accounts to be looked for, and the request goes to the member": async (state, env) => {
    const w = await world(state, env);
    const { question } = await asked(w);
    const { request } = await w.done("ann", C.askForVersions, { question });
    assert.deepEqual(
      w.requests.map((one) => String(one.id)),
      [request],
    );
    assert.equal(await w.refused("ann", C.askForVersions, { question: "INQ-none" }), "question_unknown");
  },

  // canon:wtjztg — The evidence stays shared, with named exceptions
  "a document limited since it was suggested is cited knowingly only by a member who says so": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(text("The Board approved the lease."));
    const { question } = await w.open(LEASE);
    const made = (await w.suggest(question, [document])) as WorkProposalId;
    await w.limit(document, [DUES]);
    const take = (taken: object) =>
      w.ask("ann", C.acceptSuggestedVersion, { proposal: made, taken: taken as { uptake: "as_proposed" } });
    const answer = await take({ uptake: "as_proposed" });
    assert.deepEqual(answer.ok ? null : [answer.code, answer.items], ["target_limited", [document]]);
    const legs = [{ rests: inDocument(document), role: "supports" as const, note: null, limited: true }];
    assert.equal((await take({ uptake: "edited", content: proposal(question, document, { legs }) })).ok, true);
  },
  // canon:crekvg — Clearing a hunch means the case still holds without it
  "a leg is a hunch in the account taken up where the question held it as one by then": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(text("The Board approved the lease."));
    let met = 0;
    for (const ticks of [0, 5, 10, 20, 40]) {
      const { question } = await w.open(LEASE);
      const made = (await w.suggest(question, [document])) as WorkProposalId;
      const rests = inDocument(document);
      const citing = w.cite(question, rests, { hunch: true, note: "A guess." }, "bo");
      for (let i = 0; i < ticks; i += 1) await Promise.resolve();
      const taking = { proposal: made, taken: { uptake: "as_proposed" as const } };
      const { version } = await w.done("ann", C.acceptSuggestedVersion, taking);
      await citing;
      const { items } = await w.done("ann", C.questionHistory, { question, after: null, limit: 2 });
      if (items[1]?.did !== "leg_cited") continue;
      met += 1;
      const { basis } = await w.done("ann", C.readVersion, { question, version: version.name });
      assert.equal(basis.legs[0]?.hunch, true);
    }
    assert.ok(met > 0, "no hunch was cited meanwhile");
  },
  // canon:crekvg — Clearing a hunch means the case still holds without it
  "an account older than a hunch is not concluded on, and one written from it holds that as a hunch": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question, one, two } = await asked(w);
    await w.version(question, "old", { claim: CLAIM });
    await w.done("ann", C.moveVersion, { question, version: "old", to: "accepted", reason: null });
    const { basis } = await w.shown(question);
    const was = basis.legs.find((leg) => leg.leg === one)?.at ?? "";
    const stated = { capture: null, connection: null };
    const change = { question, leg: one, was, role: "supports" as const, stated, hunch: true, note: "A guess." };
    await w.done("ann", C.changeLeg, { ...change, drafted: null, reason: "Nobody saw it." });
    const concluding = async (version: string) => ({
      question,
      seen: await w.seen(question),
      version,
      falsifier: { none: true as const },
      drafted: null,
    });
    assert.equal(await w.refused("ann", C.concludeQuestion, await concluding("old")), "hunch_uncleared");
    await w.version(question, "new", { derivedFrom: "old", legs: [one, two], claim: CLAIM });
    const { basis: written } = await w.done("ann", C.readVersion, { question, version: "new" });
    assert.deepEqual(
      written.legs.map((leg) => [leg.leg, leg.hunch]),
      [
        [one, true],
        [two, false],
      ],
    );
    assert.equal((await w.done("ann", C.concludeQuestion, await concluding("new"))).conclusion.claim, CLAIM);
  },
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  "what the machine wrote of an account stays marked as its draft wherever a member carries it on": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(text("The Board approved the lease.", "No vote was held."));
    const { question } = await w.open(LEASE);
    const legs = [{ rests: inDocument(document), role: "supports" as const, note: "It says so.", limited: false }];
    const made = (await w.suggest(question, [], { name: "machines", claim: CLAIM, legs })) as WorkProposalId;
    await w.done("ann", C.acceptSuggestedVersion, { proposal: made, taken: { uptake: "as_proposed" } });
    const read = async (version: string) => {
      const { drafted, basis } = await w.done("ann", C.readVersion, { question, version });
      return { drafted, leg: basis.legs[0] as C.LegShown };
    };
    const machine = await read("machines");
    const mark = machine.drafted;
    assert.deepEqual([mark?.edited, machine.leg.drafted], [false, mark]);
    await w.version(question, "mine", { derivedFrom: "machines", legs: [machine.leg.leg] });
    const mine = await read("mine");
    assert.deepEqual([mine.leg.by, mine.leg.note, mine.leg.drafted], [MEMBER("ann"), "It says so.", mark]);
    const where = { in: "version", version: "machines", name: "narrower", description: "Narrower." } as const;
    await w.done("ann", C.narrowLeg, { question, leg: machine.leg.leg, where, place: PARA(0) });
    const narrower = await read("narrower");
    assert.deepEqual([narrower.drafted, narrower.leg.note, narrower.leg.drafted], [mark, "It says so.", mark]);

    const edited = (await w.suggest(question, [], { name: "again", claim: CLAIM, legs })) as WorkProposalId;
    const [leg] = legs;
    const content = proposal(question, document, {
      name: "edited",
      legs: [{ ...(leg as (typeof legs)[number]), note: "It says it plainly." }],
    });
    await w.done("ann", C.acceptSuggestedVersion, { proposal: edited, taken: { uptake: "edited", content } });
    const taken = await read("edited");
    assert.deepEqual([taken.drafted?.edited, taken.leg.drafted?.edited], [false, true]);
  },
});
