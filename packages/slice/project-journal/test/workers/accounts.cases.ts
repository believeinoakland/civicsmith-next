import assert from "node:assert/strict";
import { onProject, readBundle } from "@civicsmith/kernel-record";
import { TEXT_MAX } from "@civicsmith/slice-project-stances";
import { deleteStep, endStep, startStep } from "@civicsmith/slice-steps";
import { reviseNote, writeNote } from "@civicsmith/slice-understanding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, TIPS, value, type Who } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import * as C from "../../contract.ts";
import { accounts, bare, change, chosen, claim, drawn, expunged, FIRST, interview, paper, planned } from "./support.ts";
import { leave, world } from "./world.ts";

type World = ReturnType<typeof world>;
const withdraw = (w: World, who: Who, account: string) => w.refused(who, C.withdrawAccount, { project: TIPS, account });

export const Cases = casesObject({
  // canon:1kymdt — The intake interview asks the same questions with or without the assistant
  // canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
  "what a member recalled is withdrawn by its author alone, with every claim that anybody quoted from it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const kept = await interview(w, { what_you_want: "Our tips back.", what_happened: "They kept the tips\nin June." });
    assert.deepEqual(
      kept.answers.map(({ to, answer }) => [to, answer.words]),
      [
        ["what_happened", "They kept the tips\nin June."],
        ["what_you_want", "Our tips back."],
      ],
    );
    const { note } = await w.done("bo", writeNote, { text: "The clerk said it was policy." });
    const share = { project: TIPS, note: note.note, acknowledged: [] };
    assert.equal(await w.refused("ann", C.shareNote, share), "note_unknown");
    const { shared } = await w.done("bo", C.shareNote, share);
    await w.done("bo", reviseNote, { note: note.note, text: "Never mind.", was: note.changedAt });
    const quoted = await claim(w, "They kept the tips", { from: kept.interview }, "bo");
    const ofNote = await claim(w, "it was policy", { from: shared.note });
    const own = await claim(w, "It began in May.", {}, "bo");
    const quote = (text: string, from: string) =>
      w.refused("bo", C.recordClaim, { project: TIPS, text: bare(text), from, body: null, acknowledged: [] });
    assert.equal(await quote("They stole the tips", kept.interview), "not_in_account");
    assert.equal(await quote("They kept", quoted.claim), "account_unknown");
    const anew = await interview(w, { what_happened: "It was in May." }, { corrects: kept.interview });
    assert.equal(anew.corrects, kept.interview);
    // One that is another's, or a report, is nobody else's to withdraw.
    const said = { project: TIPS, question: null, text: bare("All is in."), rests: [], corrects: null };
    const { report } = (await w.done("bo", C.keepReport, said)).report;
    assert.equal(await withdraw(w, "bo", report), "not_yours_to_withdraw");
    assert.equal(await withdraw(w, "ann", quoted.claim), "not_yours_to_withdraw");
    assert.equal(await withdraw(w, "bo", "PACCT-2026-none"), "account_unknown");
    // It needs no capability, as the giving did.
    w.here.members.set("bo", { administers: false, contributes: false, active: true, cover: null });
    assert.equal(await withdraw(w, "bo", shared.note), "accepted");
    assert.equal(await withdraw(w, "ann", kept.interview), "accepted");
    assert.equal(await withdraw(w, "ann", kept.interview), "withdrawn_already");
    assert.equal(await withdraw(w, "bo", quoted.claim), "withdrawn_already");
    assert.equal(await quote("They kept the tips", kept.interview), "capability_missing");
    w.here.members.set("bo", { administers: false, contributes: true, active: true, cover: null });
    assert.equal(await quote("They kept the tips", kept.interview), "not_in_account");
    const all = await accounts(w, "bo");
    const by = (one: string) => all.find((each) => Object.values(each)[0] === one);
    const first = by(kept.interview);
    assert.ok(first !== undefined && "answers" in first && first.withdrawn?.by === "ann");
    assert.deepEqual([first.answers.length, first.answers[0]?.answer.gone], [2, "withdrawn"]);
    for (const [one, who] of [
      [quoted.claim, "ann"],
      [ofNote.claim, "bo"],
    ] as const) {
      const gone = by(one);
      assert.ok(gone !== undefined && "text" in gone);
      assert.deepEqual([gone.text.words, gone.text.gone, gone.withdrawn?.by], [null, "withdrawn", who]);
    }
    const stays = by(own.claim);
    assert.ok(stays !== undefined && "text" in stays && stays.text.words === "It began in May.");
    // Once its author has left, nobody withdraws one.
    leave(w, TIPS, "bo");
    assert.equal(await withdraw(w, "bo", own.claim), "not_a_participant");
    assert.equal(await withdraw(w, "ann", own.claim), "not_yours_to_withdraw");
  },

  // canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "a claim reads as recalled by the steps taken for it, as found once a member says so, and as recalled again": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const hidden = await drawn(w, "What do we know?", TIPS, MINE);
    const { claim: key } = await claim(w, "They kept the tips.");
    const tie = async (one: { readonly step: string } | { readonly found: C.SelectedAsked | null }) =>
      (await w.done("ann", C.tieToClaim, { project: TIPS, claim: key, tie: one })).claim;
    const read = async (who: Who) => {
      const one = (await accounts(w, who))[0];
      assert.ok(one !== undefined && "claim" in one);
      return one;
    };
    const looked = async (who: Who) => {
      const { stands, withheld } = await read(who);
      return [stands.is === "found" ? "found" : stands.looked, withheld];
    };
    assert.deepEqual(await looked("bo"), ["not_yet", false]);
    const own = await planned(w, "Look at the ledger", { on: "questions", questions: [hidden] });
    await tie({ step: own });
    assert.deepEqual(
      [await looked("ann"), await looked("bo")],
      [
        ["looking", false],
        ["undetermined", true],
      ],
    );
    const team = await planned(w, "Ask for the rolls", { on: "team" }, true);
    await tie({ step: team });
    assert.deepEqual(await looked("bo"), ["looking", true]);
    await w.done("ann", endStep, { step: team, note: null });
    await w.done("ann", deleteStep, { step: own, question: hidden });
    assert.deepEqual(
      [await looked("ann"), await looked("bo")],
      [
        ["looked_not_found", false],
        ["undetermined", true],
      ],
    );
    await w.done("ann", startStep, { step: team, takeOver: false });
    assert.deepEqual(await looked("ann"), ["looking", false]);
    const [a, h] = [await paper(w, "one"), await paper(w, "kept to us", MINE)];
    const wrong = { project: TIPS, claim: key };
    assert.equal(await w.refused("bo", C.tieToClaim, { ...wrong, tie: { found: { record: h } } }), "thing_unknown");
    assert.equal(await w.refused("bo", C.tieToClaim, { ...wrong, tie: { step: own } }), "step_unknown");
    await tie({ found: { record: h } });
    const forBo = (await read("bo")).stands;
    assert.deepEqual([forBo.is, forBo.is === "found" ? forBo.found : 0], ["found", null]);
    assert.deepEqual(await looked("bo"), ["found", true]);
    const found = (await tie({ found: { record: a } })).stands;
    assert.deepEqual(found.is === "found" ? found.found : null, { record: a });
    await expunged(w, a);
    const gone = (await read("bo")).stands;
    assert.deepEqual(gone.is === "found" ? gone.found : null, { record: a });
    await tie({ found: null });
    assert.deepEqual(await looked("ann"), ["looking", false]);
  },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  // canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
  "a member is warned of a person their words name, and what they give is refused by its field": async (state, env) => {
    const w = world(state, env);
    const person = await entity(w, "person", "Maria Ortega Reyes");
    const { note } = await w.done("ann", writeNote, { text: "Maria Ortega Reyes was there." });
    const share = { project: TIPS, note: note.note };
    assert.deepEqual(await w.ask("ann", C.shareNote, { ...share, acknowledged: [] }), {
      ok: false,
      code: "person_unacknowledged",
      items: [person],
    });
    await w.done("ann", C.shareNote, { ...share, acknowledged: [person] });
    const answers = (...given: readonly (readonly [C.InterviewQuestion, string])[]) => ({
      project: TIPS,
      answers: given.map(([to, words]) => ({ to, answer: bare(words) })),
      step: null,
      corrects: null,
      acknowledged: [],
    });
    assert.equal(
      await w.refused("ann", C.keepInterview, answers(["what_happened", "Maria Ortega Reyes paid."])),
      "person_unacknowledged",
    );
    // However long the text, and wherever in it the name is.
    const lines = Array.from({ length: 2500 }, (_, i) => (i === 1250 ? "Maria Ortega Reyes" : `w${i}`)).join(" ");
    assert.equal(await w.refused("ann", C.keepInterview, answers(["what_happened", lines])), "person_unacknowledged");
    const about = { project: TIPS, text: bare("She paid."), from: null, acknowledged: [] };
    assert.equal(await w.refused("ann", C.recordClaim, { ...about, body: person }), "person_unacknowledged");
    assert.equal(await w.refused("ann", C.recordClaim, { ...about, body: "ENT-2026-none" }), "entity_unknown");
    const body = await entity(w, "institution", "Oakland Labor Office");
    const { claim: one } = await w.done("ann", C.recordClaim, { ...about, body });
    assert.equal(one.body, body);
    const facts = async (given: ReturnType<typeof answers>) => {
      const answer = await w.ask("ann", C.keepInterview, given);
      return answer.ok ? null : [answer.code, answer.facts];
    };
    const long = "x".repeat(TEXT_MAX.answer + 1);
    assert.deepEqual(await facts(answers(["since_when", long])), [
      "text_malformed",
      [
        { name: "field", code: "since_when" },
        { name: "size", value: TEXT_MAX.answer + 1 },
        { name: "bound", value: TEXT_MAX.answer },
      ],
    ]);
    assert.deepEqual(await facts(answers()), ["text_malformed", [{ name: "field", code: "answers" }]]);
    const page = { project: TIPS, kinds: ["shared_note" as const], ...FIRST };
    assert.equal((await w.done("bo", C.accounts, page)).items.length, 1);
  },

  // canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
  "an entry of the registry is selected, reported on and found, and a claim about one cites it": async (state, env) => {
    const w = world(state, env);
    const body = await entity(w, "institution", "Oakland Labor Office");
    await change(w, [body]);
    assert.deepEqual(await chosen(w, "bo"), { ids: [body], withheld: false });
    const report = { project: TIPS, question: null, text: bare("We asked them."), rests: [body], corrects: null };
    assert.deepEqual((await w.done("bo", C.keepReport, report)).report.rests, [{ record: body, gone: false }]);
    const { claim: about } = await claim(w, "It kept the tips.", { body });
    const record = onProject(w.holds(C.PROJECT_JOURNAL_PACKAGE).record(), TIPS);
    const { edges } = value(readBundle(record, w.whole(), about as never));
    assert.deepEqual(
      edges.map(({ target }) => target),
      [body],
    );
    const tie = { project: TIPS, claim: about, tie: { found: { record: body } } };
    const { stands } = (await w.done("ann", C.tieToClaim, tie)).claim;
    assert.deepEqual(stands.is === "found" && stands.found, { record: body });
  },
});
