// A case judged: what an owner is told stands against it, what they acknowledge of it, and that one prepared before,
// judged again, says what moved since and nothing else.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CaseFault } from "@civicsmith/slice-case-check-forms";
import { nameDraft, proposeDrafting, setDraftingAside } from "@civicsmith/slice-case-drafts";
import { readyEvidence } from "@civicsmith/slice-case-evidence";
import { recordObservation } from "@civicsmith/slice-content";
import { sayHowTheyDiffer } from "@civicsmith/slice-contradiction-acts";
import { declareBar } from "@civicsmith/slice-project-stances";
import { declareStake } from "@civicsmith/slice-public-read";
import { drawCaseId } from "@civicsmith/slice-publication";
import { acknowledgeStatement, commentOnDraft, draftFor } from "@civicsmith/slice-review-copies";
import { createEntity } from "@civicsmith/substrate-entities";
import { holdPortion } from "@civicsmith/substrate-norms";
import { declareTie, discloseTie } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, value, type World } from "@civicsmith/world";
import { placed, published } from "@civicsmith/world/editions";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { caseDraftsOf, reviewCopiesOf } from "@civicsmith/world-drafts";
import * as C from "../../contract.ts";
import { composerOf } from "../../src/composer.ts";
import type { State } from "../../src/state.ts";
import { checkedText } from "./checked-text.ts";
import {
  composed,
  drafted,
  finding,
  judged,
  kept,
  markingConfirmed,
  normOf,
  wants,
  worded,
  written,
} from "./support.ts";
import { checksOf, slotsOf, world } from "./world.ts";

const MINUTES = "Item 7. The Board approved the lease.\n\nNo vote was taken.";
const codes = (one: C.CaseJudged) => one.faults.map(({ check }) => check);
/** What an owner says of a document that nothing outside the team confirms, once that was asked for again. */
const relied = async (w: World, draft: string, document: string, reason: string) => {
  const want = (await composed(w, draft)).wants.find((one) => one.want === "self_attested_acknowledged");
  if (want?.want !== "self_attested_acknowledged") assert.fail("it is not wanted");
  const of = { selfAttested: document, reason };
  return { project: TIPS, draft, shown: want.shown as string, of };
};

export const Cases = casesObject({
  // canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
  // canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
  "a case is ready once an owner says why it relies on what nothing confirms and how it is marked, and judged again tells only what moved":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      await checkedText(w, document, paragraph(0));
      const question = await finding(w, [{ document, place: paragraph(0) }]);
      const draft = await drafted(w, [question], [document], { role: "relied_on" });
      const why = await relied(w, draft, document, "The Board publishes nothing else.");
      assert.equal(await w.refused("ann", C.acknowledgeForCase, why), "not_asked_again");
      await w.done("ann", readyEvidence, { project: TIPS, draft, after: null });
      const address = { ...why, of: { ...why.of, reason: "https://port.example.gov/why" } };
      assert.equal(await w.refused("ann", C.acknowledgeForCase, address), "text_malformed");
      assert.equal(await w.refused("ann", C.acknowledgeForCase, { ...why, shown: "another" }), "shown_moved");
      assert.equal(await w.refused("bo", C.acknowledgeForCase, why), "not_an_owner");
      const { at } = await w.done("ann", C.acknowledgeForCase, why);
      await w.settle();
      await w.pass(SECOND);

      const words = worded(question);
      await written(w, draft, words);
      assert.equal((await judged(w, await composed(w, draft))).ready, false);
      await markingConfirmed(w, draft);
      const made = await composed(w, draft);
      const first = await judged(w, made);
      assert.deepEqual([made.wants, first.faults, first.foreseen, first.ready], [[], [], true, true]);
      const [shown] = first.documents;
      assert.deepEqual([shown?.coAttested, shown?.acknowledged?.at], [false, at]);
      const told = first.notices.map(({ notice }) => notice);
      assert.deepEqual([...new Set(told)].sort(), [
        "bar_not_set",
        "credited_to_the_team",
        "person_facts",
        "republishes",
      ]);

      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const prepared = kept(await composed(w, draft, { as }, "ann", words));
      await w.pass(SECOND);
      const again = await judged(w, prepared);
      assert.deepEqual([again.faults, again.wants], [[], []]);
      assert.deepEqual(again.documents, first.documents);

      slotsOf(w).stake = { stake: "We rent a berth there." as never, since: at };
      const bar = { capture: "B", connection: null };
      await w.done("ann", declareBar, { project: TIPS, bar, reason: "We hold to it.", was: null } as never);
      assert.deepEqual(codes(await judged(w, prepared)).slice(0, 2), ["finding_moved", "stake_misstated"]);
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:kz6rn4 — The disclosure is stated and attributed
  "a conflict an owner acknowledged is stated with who and when, and a new one is wanted of a case already prepared":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const [one, other] = [await finding(w, [document]), await finding(w, [document], {}, "It was put to a vote")];
      const claim = (question: string) => ({ claim: { question, version: "first" } });
      const candidate = await conflict(w, claim(one), claim(other));
      await w.pass(SECOND);
      const draft = await drafted(w, [one], [document]);
      const [want] = (await composed(w, draft)).wants;
      if (want?.want !== "conflict_acknowledged") assert.fail("it is not wanted");
      const act = { project: TIPS, draft, shown: want.shown as string, of: { conflict: candidate, finding: one } };
      const { at } = await w.done("ann", C.acknowledgeForCase, act);
      await w.pass(SECOND);

      const made = await composed(w, draft);
      const [stated] = made.document?.contradictions ?? assert.fail(wants(made).join(", "));
      assert.deepEqual(stated?.acknowledged, { by: { level: "team" }, at });
      const first = await judged(w, made);
      const told = first.notices.find(({ notice }) => notice === "conflict_stated");
      assert.deepEqual(told?.notice === "conflict_stated" && [told.stated, told.acknowledged], [
        "in_tension",
        { by: "ann", at },
      ]);
      const prepared = kept(made);
      assert.deepEqual((await judged(w, prepared)).faults, first.faults);

      const third = await finding(w, [document], {}, "Nobody can tell whether it was put to a vote");
      await conflict(w, claim(one), claim(third));
      assert.deepEqual(
        (await judged(w, prepared)).wants.map(({ want: what }) => what),
        ["conflict_acknowledged"],
      );
    },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "that what resolved a conflict went with a letter's old file is told beside the finding, and is no part of what is acknowledged":
    async (state, env) => {
      const w = world(state, env);
      lettersOf(w);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const { document: letter } = await capture(w, "https://port.example.gov/letter", "One was of pier two.");
      const [one, other] = [await finding(w, [document]), await finding(w, [document], {}, "It was put to a vote")];
      const claim = (question: string) => ({ claim: { question, version: "first" } });
      const candidate = await conflict(w, claim(one), claim(other));
      const shownBy = [{ passage: { document: letter, place: paragraph(0) } }] as const;
      const respects = [{ respect: "scope", accepted: null, shownBy }] as const;
      const said = { a: "Of pier one.", b: "Of pier two." };
      await w.done("ann", sayHowTheyDiffer, { candidate, respects, words: "One was of pier two.", said });
      await w.pass(SECOND);
      const draft = await drafted(w, [one], [document]);
      assert.deepEqual(wants(await composed(w, draft)), []);

      const note = await passageGone(w, letter);
      const read = async () => {
        const made = await composed(w, draft);
        const [want] = made.wants;
        if (want?.want !== "conflict_acknowledged") assert.fail("it is not wanted");
        const left = (await judged(w, made)).notices.filter(({ notice }) => notice === "rests_on_what_is_left");
        return { left, shown: want.shown as string };
      };
      const { left, shown } = await read();
      assert.deepEqual(left, [{ notice: "rests_on_what_is_left", what: { conflictsOn: one }, removed: [note] }]);
      const act = { project: TIPS, draft, shown, of: { conflict: candidate, finding: one } };
      await w.done("ann", C.acknowledgeForCase, act);
      await w.settle();
      await w.pass(SECOND);
      assert.deepEqual(wants(await composed(w, draft)), []);
    },

  // canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
  "a member's word on their own matter stands for the case as it read, and nobody is named there as a private party":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const draft = await drafted(w, [await finding(w, [document])], [document]);
      (w.here.projects.get(TIPS) ?? assert.fail("no project")).ownMatter = true;
      const [want] = (await composed(w, draft)).wants;
      if (want?.want !== "own_matter_stated") assert.fail("it is not wanted");
      await w.done("ann", C.acknowledgeForCase, {
        project: TIPS,
        draft,
        shown: want.shown as string,
        of: { ownMatter: true },
      });
      await w.pass(SECOND);
      const made = await composed(w, draft);
      assert.deepEqual([wants(made), (await judged(w, kept(made))).wants], [[], []]);
      const people = [
        { key: "a", name: "Dana Ruiz", basis: "private_party", told: { is: "by_name" }, beside: null, cites: [] },
      ];
      const named = await composed(w, draft, {}, "ann", { people });
      assert.deepEqual(wants(named), ["own_matter_stated"]);
      const { faults } = await judged(w, named);
      assert.deepEqual(
        faults.flatMap(({ check, name, told }) => (check === "person_without_basis" ? [[name, told]] : [])),
        [["Dana Ruiz", "owners"]],
      );
    },

  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  "whom the owners tell of by title stands so in the case, and their name in its own words holds it back": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
    const question = await finding(w, [document]);
    const draft = await drafted(w, [question], [document]);
    const cites = [{ to: "finding", question }];
    const told = { is: "by_title", title: "a speaker" };
    const dana = { key: "a", name: "Dana Ruiz", told, basis: "act", beside: null, cites };
    await written(w, draft, { people: [{ ...dana, key: null }] });
    const namedFaults = ({ faults }: Awaited<ReturnType<typeof judged>>) =>
      faults.flatMap(({ check, name }) => (check === "person_without_basis" ? [name] : []));
    const named = async (title: string) =>
      namedFaults(await judged(w, await composed(w, draft, {}, "ann", { title, people: [dana] })));
    const { document: made } = await composed(w, draft, {}, "ann", { people: [dana] });
    assert.deepEqual([made?.people[0]?.name, made?.people[0]?.title], [null, "a speaker"]);
    assert.deepEqual(await named("What a speaker said"), []);
    assert.deepEqual(await named("What Ruiz, Dana said"), ["Ruiz, Dana"]);
    // Another choice ends a case prepared by this one.
    const held = kept(await composed(w, draft, {}, "ann", {}));
    assert.deepEqual(namedFaults(await judged(w, held)), []);
    const both = { ...dana, key: null, told: { is: "by_both", title: "a speaker" } };
    await written(w, draft, { people: [both] });
    assert.deepEqual(namedFaults(await judged(w, held)), ["a speaker"]);
  },

  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  "an address in the case's own words holds it back, though a public document prints it, unless it is an office's":
    async (state, env) => {
      const w = world(state, env);
      const minutes = "Item 7. Dana Ruiz of 1221 Oak Street spoke.";
      const { document } = await capture(w, "https://port.example.gov/minutes", minutes);
      const question = await finding(w, [{ document, place: paragraph(0) }]);
      const draft = await drafted(w, [question], [document]);
      const cites = [{ to: "finding", question }];
      const account = [{ text: "She lives at 1221 Oak Street.", cites, as: "fact", framedBy: null }];
      const told = async (words: object) => {
        const { faults } = await judged(w, await composed(w, draft, {}, "ann", { ...words }));
        return faults.flatMap(({ check, name, part, told: to }) =>
          check === "home_detail_told" ? [[name, part, to]] : [],
        );
      };
      assert.deepEqual(await told({}), []);
      assert.deepEqual(await told({ account }), [["1221 Oak Street", "account", "owners"]]);
      assert.deepEqual(await told({ account, offices: ["1221 Oak Street"] }), []);
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "an address in what a member observed, which the case carries whole, holds it back too": async (state, env) => {
    const w = world(state, env);
    const { observation } = await w.done("ann", recordObservation, {
      words: "He went in at 1221 Oak Street.\n\nNobody voted.",
      ...{ observedAt: "2026-12-01", where: null, basis: "I stood there.", relays: null, project: null, draft: null },
    } as never);
    const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
    const draft = await drafted(w, [await finding(w, [document, observation])], [document]);
    const told = async (words: object) => {
      const made = await composed(w, draft, {}, "ann", { ...words });
      const its = made.evidence.facts.materials?.find(({ is }) => is === "observation")?.sha256;
      return (await judged(w, made)).faults.flatMap(({ check, name, material }) =>
        check === "home_detail_told" ? [[name, material === its]] : [],
      );
    };
    assert.deepEqual(await told({}), [["1221 Oak Street", true]]);
    assert.deepEqual(await told({ offices: ["1221 Oak Street"] }), []);
  },

  // canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
  // canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
  "who is named in a case that gives a fact about people waits for an owner's word, which holds for its words as they stood":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const question = await finding(w, [document]);
      const draft = await drafted(w, [question], [document]);
      const cites = [{ to: "finding", question }];
      const dana = { key: "a", name: "Dana Ruiz", basis: "act", told: { is: "by_name" }, beside: null, cites };
      const race = [{ key: "f", fact: "Race", why: "The rule is of it.", cites }];
      const made = (words: object) => composed(w, draft, {}, "ann", { ...words });
      assert.deepEqual(wants(await made({ people: [dana] })), []);
      assert.deepEqual(wants(await made({ people: [{ ...dana, basis: "position" }], person_facts: race })), []);
      const why = { ...dana, beside: "She asked to be named." };
      const said = await made({ people: [why], person_facts: race });
      assert.deepEqual(wants(said), []);
      assert.deepEqual(said.document?.personFacts?.[0]?.fact, "Race");
      assert.deepEqual(said.document?.people[0]?.beside, why.beside);
      await written(w, draft, { people: [{ ...dana, key: null }], person_facts: [{ ...race[0], key: null }] });
      const [want] = (await made({})).wants;
      if (want?.want !== "person_facts_said") assert.fail("it is not wanted");
      assert.deepEqual(want.found, [{ name: "Dana Ruiz" }]);
      const act = { project: TIPS, draft, shown: want.shown as string, of: { personFacts: true } } as const;
      await w.done("ann", C.acknowledgeForCase, act);
      await w.pass(SECOND);
      const stands = await made({});
      assert.deepEqual([wants(stands), (await judged(w, kept(stands))).wants], [[], []]);
      const account = [{ text: "She is Black.", cites, as: "fact", framedBy: null }];
      assert.deepEqual(wants(await made({ account })), ["person_facts_said"]);
    },

  // canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
  "a member's word on their own matter is taken too of a draft that was named for its edition, and whose statement was read":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const question = await finding(w, [document]);
      const draft = await drafted(w, [question], [document]);
      const { left_out } = worded(question);
      await written(w, draft, { left_out });
      const read = async () => value(draftFor(reviewCopiesOf(w), await w.as("ann"), TIPS, draft));
      const { draft: whole } = await read();
      const statement = whole.parts.left_out.stamp as string;
      await w.done("bo", acknowledgeStatement, { project: TIPS, draft, statement, words: "I read what is left out." });
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const { seen } = await read();
      const ctx = await w.as("ann");
      const drafts = caseDraftsOf(w);
      value(
        (checksOf(w) as unknown as State).transact(ctx, TIPS, (tx) =>
          nameDraft(drafts, tx, ctx, TIPS, whole.draft, seen, as),
        ),
      );
      (w.here.projects.get(TIPS) ?? assert.fail("no project")).ownMatter = true;
      const made = await composed(w, draft, { as });
      const want = made.wants.find((one) => one.want === "own_matter_stated");
      if (want?.want !== "own_matter_stated") assert.fail("it is not wanted");
      const act = { project: TIPS, draft, shown: want.shown as string, of: { ownMatter: true } } as const;
      await w.done("ann", C.acknowledgeForCase, act);
      assert.deepEqual(wants(await composed(w, draft, { as })), []);
    },

  // canon:0pq0q9 — The check covers every place a case names someone
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  "a person the case names without a basis is told to its owners by name, and so is where it tells what a copy covers":
    async (state, env) => {
      const w = world(state, env);
      await w.done("ann", createEntity, { kind: "person", label: "Dana Ruiz", aliases: [] });
      const text = `${MINUTES}\n\nMr. Ruiz, 123 Elm Street, Oakland, CA 94607, spoke against it.`;
      const { document } = await bring(w, text);
      // The same address in a page that anybody could open is told by that page, which stays as it is.
      const notice = "Meetings are held at 123 Elm Street, Oakland, CA 94607.";
      const { document: page } = await capture(w, "https://port.example.gov/notice", notice);
      const question = await finding(w, [
        { document, place: paragraph(0) },
        { document: page, place: paragraph(0) },
      ]);
      const draft = await drafted(w, [question], [document], { covers: true });
      const says = { ...worded(question), title: "Dana Ruiz of 123 Elm Street, Oakland, CA 94607, and the lease" };
      const found = async (words: Readonly<Record<string, unknown>>) =>
        (await judged(w, await composed(w, draft, {}, "ann", words))).faults.flatMap(({ check, name, told }) =>
          check === "person_without_basis" || check === "home_detail_told" ? [[check, name, told]] : [],
        );
      assert.deepEqual(await found(says), [
        ["person_without_basis", "Dana Ruiz", "owners"],
        ["home_detail_told", "123 Elm Street", "owners"],
      ]);
      const people = [
        {
          key: "a",
          name: "Dana Ruiz",
          basis: "act",
          told: { is: "by_name" },
          beside: null,
          cites: [{ to: "finding", question }],
        },
      ];
      assert.deepEqual(await found({ ...says, title: "Dana Ruiz and the lease", people }), []);

      // What a standard says of a person is its own, as what any document says is where a leg quotes it.
      const { document: code, norm } = await normOf(
        w,
        {},
        "Pier Code 7.\n\nDana Ruiz inspects every pier.\n\nIn force.",
      );
      const passage = { document: code, extent: paragraph(1) };
      await w.done("ann", holdPortion, { norm, path: "1.01.2", passage, requires: [] } as never);
      const target = { kind: "standard", norm, portion: "1.01.2" };
      const measured = await finding(w, [{ target } as never]);
      const made = await composed(w, await drafted(w, [measured], [code]), {}, "ann", worded(measured));
      assert.match(made.text ?? wants(made).join(", "), /Dana Ruiz/);
      const { faults } = await judged(w, made);
      assert.ok(!faults.some(({ check }) => check === "person_without_basis"));
    },

  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  "a document deleted as unlawful to hold is told to owners by the entry that deleted it, before the case has a text":
    async (state, env) => {
      const w = world(state, env);
      const { document, bytes } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const question = await finding(w, [document]);
      const first = await published(w, { project: TIPS, question, papers: [{ document, bytes }] });
      const deletion = {
        kind: "document_deletion",
        shelf: "listed",
        material: sha256(bytes),
        ground: { is: "unlawful_to_hold" },
        reason: "It names a child.",
      } as const;
      await placed(w, first, deletion, null);
      const made = await composed(w, await drafted(w, [question], [document], { role: "relied_on" }));
      const { faults, foreseen, ready } = await judged(w, made);
      assert.deepEqual([made.text, foreseen, ready], [null, false, false]);
      assert.deepEqual(
        faults.flatMap((one) => (one.check === "not_publishable" ? [[one.why, one.by?.case, one.told]] : [])),
        [["material_unlawful", first.case, "owners"]],
      );
    },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  "of an unnamed source's document its owner is told what only a reader can judge, and that it came in today": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await bring(w, MINUTES);
    await givenBySomeone(w, document);
    const question = await finding(w, [{ document, place: paragraph(0) }]);
    const draft = await drafted(w, [question], [document], { role: "relied_on" });
    const { notices, faults } = await judged(w, await composed(w, draft));
    const only = notices.flatMap((one) => (one.notice === "judge_by_reading" ? [one.what.in] : []));
    assert.deepEqual([...new Set(only)].sort(), ["case_title", "claim", "document_title", "document_words"]);
    const told = notices.map(({ notice }) => notice);
    for (const one of ["came_in_today", "no_timestamp_to_show"]) assert.ok(told.includes(one as never), one);
    assert.doesNotMatch(JSON.stringify([notices, faults]), /clerk at the counter/);
  },

  // canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
  "an owner is told of each open flag on the account, and of what no program can tell; neither refuses the case":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const question = await finding(w, [{ document, place: paragraph(0) }]);
      const draft = await drafted(w, [question], [document]);
      const words = worded(question);
      const exclusions = [{ key: null, what: "A letter of the Harbor Union", why: "It is of another lease" }];
      const left_out = { ...(words["left_out"] as object), exclusions };
      await written(w, draft, { ...words, left_out });
      const { stamp } = (await composed(w, draft)).asked.draft.parts.account;
      const why = "The minutes don't say that nobody voted.";
      const flags = { project: TIPS, draft, is: "flags", over: stamp, flags: [{ sentence: 0, why }] } as const;
      const { proposal } = await w.done("bo", proposeDrafting, { request: null, proposal: flags });
      const told = async () => {
        const { notices, faults } = await judged(w, await composed(w, draft));
        assert.ok(!faults.some(({ check }) => check === "words_not_shown"));
        return notices.flatMap((one) =>
          one.notice === "flag_open"
            ? [[one.part, one.sentence, one.says, one.machine]]
            : one.notice === "words_to_check"
              ? [[one.exclusion, one.says]]
              : [],
        );
      };
      const named = [0, "Harbor Union"];
      assert.deepEqual(await told(), [named, ["account", 0, why, false]]);
      await w.done("ann", setDraftingAside, {
        ...{ project: TIPS, reason: null },
        proposal: proposal ?? assert.fail("it was not held"),
      });
      assert.deepEqual(await told(), [named]);
    },

  // canon:0pq0q9 — The check covers every place a case names someone
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  "a person is found by each name the record holds of them, however it stands in the case's own words": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const long = "Maria de la Cruz y Santos Fernandez";
    await w.done("ann", createEntity, {
      kind: "person",
      label: "Jane Doe",
      aliases: ["Janey", "王小明", long, "ირაკლი დოე"],
    });
    const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
    const question = await finding(w, [{ document, place: paragraph(0) }]);
    const draft = await drafted(w, [question], [document]);
    const told = async (title: string, on = draft) => {
      const { faults, notices } = await judged(w, await composed(w, on, {}, "ann", { ...worded(question), title }));
      return {
        faults: faults.flatMap((one) => (one.check === "person_without_basis" ? [one.name] : [])),
        notices: notices.flatMap((one) => (one.notice === "name_in_small_letters" ? [one.name] : [])),
      };
    };
    const named = async (title: string) => (await told(title)).faults;
    assert.deepEqual(await told("Jane Doe's lease"), { faults: ["Jane Doe"], notices: [] });
    assert.deepEqual(await named("JANE DOE'S LEASE"), ["JANE DOE"]);
    // One written otherwise than the registry writes it names nobody for certain, and is told to be looked at.
    assert.deepEqual(await told("The lease of jane doe’s berth"), { faults: [], notices: ["jane doe"] });
    assert.deepEqual(await told("The lease of Jane doe, and jane doe's"), { faults: [], notices: ["Jane doe"] });
    assert.deepEqual(await named("What Janey did"), ["Janey"]);
    assert.deepEqual(await named("何と王小明が"), ["王小明"]);
    assert.deepEqual(await named(`The lease of ${long}.`), [long]);
    // A long one in small letters is told too, and one in a script that keeps its capitals for headings counts.
    assert.deepEqual(await told(`The lease of ${long.toLowerCase()}`), { faults: [], notices: [long.toLowerCase()] });
    assert.deepEqual(await told("What ირაკლი დოე did"), { faults: ["ირაკლი დოე"], notices: [] });
    assert.deepEqual(await named("What nobody named did"), []);
    await w.done("ann", createEntity, { kind: "person", label: "BILL DE BLASIO", aliases: ["de Blasio"] });
    assert.deepEqual(await named("The lease of Bill de Blasio"), ["Bill de Blasio"]);
    assert.deepEqual(await named("The lease of Mayor de Blasio"), ["de Blasio"]);

    // Why the case relies on a document that nothing confirms is the owner's to say, and not the document's.
    const relying = await drafted(w, [question], [document], { role: "relied_on" });
    await w.done("ann", readyEvidence, { project: TIPS, draft: relying, after: null });
    await w.done("ann", C.acknowledgeForCase, await relied(w, relying, document, "Jane Doe took it."));
    assert.deepEqual(await told("The lease of the berth", relying), { faults: ["Jane Doe"], notices: [] });
    await w.done("ann", declareStake, { says: "Jane Doe pays our rent." } as never);
    await w.pass(SECOND);
    assert.deepEqual(await named("The lease of the berth"), ["Jane Doe"]);
  },

  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  "a member's own words that accuse are told with the words, to whoever reads the draft, and by the last look too":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const question = await finding(w, [{ document, place: paragraph(0) }]);
      const draft = await drafted(w, [question], [document]);
      const title = "How the Board violated its charter";
      const made = await composed(w, draft, {}, "ann", { ...worded(question), title });
      const first = await judged(w, made);
      const last = C.judgeCaseNow(checksOf(w), await w.as("ann"), made, null);
      const told = (faults: readonly CaseFault[]) =>
        faults.flatMap((one) => ("of" in one ? [[one.check, one.of.at, one.of.words, one.told, one.unmade]] : []));
      const accused = [["words_accuse", "title", "violated", "readers", false]];
      assert.deepEqual([told(first.faults), told(last.faults)], [accused, accused]);
      assert.equal(first.ready, false);

      // A copy lists it once, however many words accuse; and those of a comment, which a reader outside isn't shown, are
      // told inside the team alone.
      const { comment } = await w.done("bo", commentOnDraft, {
        ...{ project: TIPS, draft, on: null },
        text: "The Board violated its charter, and broke the law.",
      });
      await written(w, draft, { ...worded(question), title: `${title}, and broke the law`, comments: [comment] });
      const whole = (await composed(w, draft)).asked.draft;
      const drawn = value(await composerOf(checksOf(w) as unknown as State).compose(await w.as("ann"), whole));
      const listed = drawn.missing.filter(({ check }) => check === "words_accuse");
      assert.deepEqual(
        listed.map((one) => [one.told, "of" in one]),
        [
          ["readers", false],
          ["members", false],
        ],
      );
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a prepared case whose words the published record refuses since is void, and not told as held": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
    await checkedText(w, document, paragraph(0));
    const question = await finding(w, [{ document, place: paragraph(0) }]);
    const draft = await drafted(w, [question], [document], { role: "relied_on" });
    await w.done("ann", readyEvidence, { project: TIPS, draft, after: null });
    await w.done("ann", C.acknowledgeForCase, await relied(w, draft, document, "The Board publishes nothing else."));
    await w.settle();
    await w.pass(SECOND);
    const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
    const made = kept(await composed(w, draft, { as }, "ann", worded(question)));
    await w.pass(SECOND);
    assert.deepEqual(C.whatMoved(checksOf(w), made, null).causes, []);
    // As one prepared before a release that knows the word.
    const text = made.text.replaceAll("The lease of the berth", "How they violated the lease");
    assert.notEqual(text, made.text);
    assert.deepEqual(C.whatMoved(checksOf(w), { ...made, text }, null).causes, ["check_fails"]);
  },

  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  "a name that several people have is borne out by the basis of one of them, and one within a longer name is a part of that":
    async (state, env) => {
      const w = world(state, env);
      for (const [label, alias] of [
        ["John Smith", "J. Smith"],
        ["Jean Smith", "J. Smith"],
        ["Mary Ann Smith", "Mary A. Smith"],
        ["Ann Smith", "Annie Smith"],
      ] as const)
        await w.done("ann", createEntity, { kind: "person", label, aliases: [alias] });
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const question = await finding(w, [{ document, place: paragraph(0) }]);
      const draft = await drafted(w, [question], [document]);
      const named = async (title: string, names: readonly string[]) => {
        const people = names.map((name) => ({
          key: name,
          name,
          basis: "act",
          told: { is: "by_name" },
          beside: null,
          cites: [{ to: "finding", question }],
        }));
        const made = await composed(w, draft, {}, "ann", { ...worded(question), title, people });
        return (await judged(w, made)).faults.flatMap((one) =>
          one.check === "person_without_basis" ? [one.name] : [],
        );
      };
      assert.deepEqual(await named("What J. Smith did", ["John Smith"]), []);
      assert.deepEqual(await named("What J. Smith and Jean Smith did", ["John Smith"]), ["Jean Smith"]);
      assert.deepEqual(await named("What Mary Ann Smith did", ["Mary Ann Smith"]), []);
      assert.deepEqual(await named("What Mary Ann Smith and Ann Smith did", ["Mary Ann Smith"]), ["Ann Smith"]);
    },

  // canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
  // canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
  "a tie its publisher disclosed to the project stands once, at the level they chose there, and one like another member's stands beside it":
    async (state, env) => {
      const w = world(state, env);
      const { entity } = await w.done("ann", createEntity, { kind: "office", label: "Harbor Board", aliases: [] });
      slotsOf(w).concerns = [entity];
      const declared = async (who: "ann" | "bo", capacity: string, attribution: string) =>
        (await w.done(who, declareTie, { entity, kind: "holds", capacity, note: "I keep its books.", attribution }))
          .line;
      const disclosed = async (who: "ann" | "bo", tie: string) =>
        await w.done(who, discloseTie, { tie, project: TIPS, attribution: "team" });
      await disclosed("ann", await declared("ann", "employee", "name"));
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const question = await finding(w, [document], { about: [{ entity }] as never });
      const draft = await drafted(w, [question], [document]);
      await w.pass(SECOND);
      const ties = async () =>
        ((await composed(w, draft, {}, "ann", worded(question))).document?.ties ?? []).map(({ by, ties: to }) => [
          by,
          to,
        ]);
      const [none, unnamed] = [
        [{ level: "team" }, []],
        [{ level: "team" }, ["Harbor Board"]],
      ];
      assert.deepEqual(await ties(), [none, unnamed]);
      await disclosed("bo", await declared("bo", "volunteer", "team"));
      await declared("ann", "volunteer", "team");
      await w.pass(SECOND);
      assert.deepEqual(await ties(), [none, unnamed, unnamed, unnamed]);
    },

  // canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
  "a case discloses a tie its publisher declared to whom it concerns and never disclosed there, and one declared since voids it":
    async (state, env) => {
      const w = world(state, env);
      const { entity } = await w.done("ann", createEntity, { kind: "office", label: "Harbor Board", aliases: [] });
      const declared = (capacity: string, attribution: string) =>
        w.done("ann", declareTie, { entity, kind: "holds", capacity, note: "I keep its books.", attribution });
      await declared("employee", "team");
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      await checkedText(w, document, null);
      const question = await finding(w, [document], { about: [{ entity }] as never });
      const draft = await drafted(w, [question], [document]);
      await w.pass(SECOND);
      const made = await composed(w, draft, {}, "ann", worded(question));
      assert.deepEqual(
        made.document?.ties.map(({ by, signs, ties }) => [by, signs, ties]),
        [
          [{ level: "team" }, true, []],
          [{ level: "team" }, false, ["Harbor Board"]],
        ],
      );
      const { concerns } = await judged(w, made);
      assert.deepEqual(concerns, [{ entity, name: "Harbor Board", declared: true }]);
      const of = kept(made);
      const checks = async () => [
        codes(await judged(w, of)),
        C.judgeCaseNow(checksOf(w), await w.as("ann"), of, null).faults.map(({ check }) => check),
      ];
      const own = ["no_relied_on_finding"];
      assert.deepEqual(await checks(), [own, own]);
      await declared("volunteer", "name");
      const since = [...own, "tie_undisclosed"];
      assert.deepEqual(await checks(), [since, since]);
      // One to be told by name is, though the publisher signs as the team.
      const next = await composed(w, draft, {}, "ann", worded(question));
      assert.deepEqual(
        next.document?.ties.map(({ by, ties }) => [by, ties]),
        [
          [{ level: "team" }, []],
          [{ level: "team" }, ["Harbor Board"]],
          [{ level: "name", name: "ann" }, ["Harbor Board"]],
        ],
      );
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
  "what can't be stated, asked or read is a fault or a want of the case at both looks, and nothing is judged of a part left empty":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes?sig=1", MINUTES);
      const question = await finding(w, [{ document, place: paragraph(0) }]);
      const now = async (of: C.CaseComposed | C.CaseKept) => C.judgeCaseNow(checksOf(w), await w.as("ann"), of, null);
      // Nobody has looked through the document, which isn't known to have been public, so the case has no text.
      const unlooked = await composed(w, await drafted(w, [question], []), {}, "ann", worded(question));
      const first = await judged(w, unlooked);
      assert.deepEqual([unlooked.text, codes(first)], [null, ["no_relied_on_finding"]]);
      const { faults: none, moved } = await now(unlooked);
      assert.deepEqual([none, moved.untold], [first.faults, true]);

      const draft = await drafted(w, [question], [document]);
      const untitled = await composed(w, draft, {}, "ann", { ...worded(question), title: "" });
      const { faults } = await judged(w, untitled);
      assert.ok(faults.some(({ check }) => check === "metadata_missing"));
      assert.deepEqual((await now(untitled)).faults, faults);

      const made = await composed(w, draft, {}, "ann", worded(question));
      const given = (checksOf(w) as unknown as State).given as unknown as Record<string, unknown>;
      const without = async (name: string, of: C.CaseComposed | C.CaseKept) => {
        const was = given[name];
        given[name] = {};
        const [then, last] = [await judged(w, of), await now(of)];
        given[name] = was;
        const unmade = [then.faults, last.faults].map((all) => all.flatMap((one) => (one.unmade ? [one.check] : [])));
        return { unmade, isReady: then.ready || then.foreseen, untold: last.moved.untold };
      };
      const { unmade, ...rest } = await without("publication", made);
      assert.ok(unmade.every((all) => all.includes("not_publishable")));
      assert.deepEqual(rest, { isReady: false, untold: true });
      assert.equal((await without("evidencing", kept(made))).untold, true);
    },
});
