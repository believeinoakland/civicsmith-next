// What changed for the better: what a member may record of it, what each who may read it is told, and what moved since.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { withdrawFact } from "@civicsmith/substrate-money";
import { attest, chooseGoverning, holdEventFound, mergeEvents, readEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { aboveOf } from "@civicsmith/world-stances";
import { concludedFor } from "@civicsmith/world-stances/cases";
import { readSuccess, recordSuccess, type SuccessAsked, successOf, successRecords } from "../../contract.ts";
import {
  answered,
  answers,
  calculated,
  day,
  event,
  paid,
  piece,
  placedAt,
  recorded,
  says,
  stating,
} from "./support.ts";
import { ownActsOf, successesOf, unfilledOf, world } from "./world.ts";

const read = async (w: World, success: string, who: Who = "ann") =>
  (await w.done(who, readSuccess, { success })).success;
const listed = async (w: World, given: { project?: string; about?: string } = {}, who: Who = "ann") =>
  (await w.done(who, successRecords, { project: null, about: null, ...given, after: null, limit: 50 })).items.map(
    ({ success }) => success,
  );
const id = (text: string) => text as Id<string>;

export const Cases = casesObject({
  // canon:fnwdmj — Success record
  // canon:m0pr7j — A success record may carry figures computed from cited sources
  // canon:b7ns0f — Consequences belong to breaches only, and a success record is never a consequence
  // canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
  "a success says of one matter what changed, on what day and what shows it, to whoever reads its project": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const shown = await piece(w, "The minutes: the lease was put to a vote.");
    const act = await event(w, day("2024-06-03"));
    const about = await answered(w, "Is the lease put to a vote now?", shown.document);
    const fact = await paid(w, "$4,100", "final");
    const paper = await piece(w, "The clerk wrote that the letter changed it.");
    const asked = stating({ question: about.question }, [shown.given, { question: about.question }, shown.given], {
      figures: [{ label: says("What was paid"), from: { fact } }],
      sequence: says("We wrote in March, and it was put to a vote in April."),
      cause: { says: says("The clerk said so."), shownBy: [paper.given] },
    });
    const one = await recorded(w, asked, "bo");
    assert.deepEqual(await read(w, one.success), one);
    const { says: said, figures, shownBy, cause, sequence, at, success, ...rest } = one;
    assert.deepEqual(rest, {
      project: TIPS,
      matter: { question: about.question },
      on: "2026-04-01",
      replaces: null,
      replacedBy: null,
      stirred: [],
      withheld: false,
      by: "bo",
    });
    assert.deepEqual([said.words, said.gone, said.drafted], ["The lease was put to a vote.", null, null]);
    assert.deepEqual(shownBy, [shown.given, { question: about.question }]);
    assert.deepEqual([cause?.says.words, cause?.shownBy], ["The clerk said so.", [paper.given]]);
    assert.equal(sequence?.words, asked.sequence?.words);
    assert.deepEqual([figures.length, figures[0]?.label.words], [1, "What was paid"]);
    assert.notEqual(figures[0]?.value, null);

    // It needs no determination: an event is a matter as well.
    const other = await recorded(w, stating({ event: act }, [shown.given]));
    assert.deepEqual(other.matter, { event: act });
    assert.deepEqual(await listed(w), [other.success, success]);
    assert.deepEqual(await listed(w, { about: act }), [other.success]);
    assert.deepEqual(await listed(w, { project: DUES }), []);
    const first = await w.done("ann", successRecords, { project: TIPS, about: null, after: null, limit: 1 });
    assert.deepEqual(
      first.items.map((each) => each.success),
      [other.success],
    );
    const next = await w.done("ann", successRecords, { project: TIPS, about: null, after: first.next, limit: 1 });
    assert.deepEqual([next.items.map((each) => each.success), next.next], [[success], null]);
    const outside = { project: null, about: null, after: "a place nobody gave", limit: 1 };
    assert.equal(await w.refused("ann", successRecords, outside), "position_malformed");
  },

  // canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
  // canon:m3nb22 — A count is a disclosure
  "a moved day under a success is told as flagged to whoever may hear that it moved, and to no other": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const shown = await piece(w, "The minutes: the lease was put to a vote.");
    const paper = await piece(w, "The lease was signed on 5 June 2024.");
    const { document, extent } = { document: paper.document, extent: paragraph(0) };
    const signed = await w.done("ann", holdEventFound, {
      ...{ kind: "award", status: "scheduled", passage: { document, extent }, directness: "direct" },
      date: { passage: { document, extent }, kind: "meeting", value: day("2024-06-05"), method: "read" },
      ...{ where: null, concerns: [], within: null },
    } as never);
    const testimony = { basis: "I was there.", date: day("2024-06-03") };
    const { attestations } = await w.done("ann", attest, { event: signed.id, attestation: { testimony } } as never);
    const spoken = attestations.find((one) => one.id !== signed.attestations[0]?.id);
    const govern = (attestation = "") =>
      w.done("ann", chooseGoverning, { event: signed.id, attestation, reason: "The clerk knows." });
    await govern(signed.attestations[0]?.id);
    await limit(w, document, [DUES]);
    const asked = stating({ event: signed.id }, [shown.given]);
    const { success: first } = await recorded(w, asked);
    // It moves for whoever read the paper that is limited to a project of ann's, and never for bo.
    await govern(spoken?.id);
    const told = async (success: string) => {
      const [ann, bo] = [await read(w, success), await read(w, success, "bo")];
      return [ann.stirred, bo.stirred, bo.withheld];
    };
    assert.deepEqual(await told(first), [["flagged"], [], false]);
    // Another of his in its place settles nothing of that, and one of hers does.
    const inPlaceOf = async (success: string, who: Who) =>
      (await recorded(w, { ...asked, replaces: { success, why: "Anew." } }, who)).success;
    const his = await inPlaceOf(first, "bo");
    assert.deepEqual(await told(his), [["flagged"], [], false]);
    // Nor does one that he makes once the event was found to be one with another, whose id it then goes by.
    const same = await event(w, day("2024-06-03"));
    await w.done("ann", mergeEvents, { keep: same, absorb: signed.id, reason: "They are one signing." });
    const merged = await inPlaceOf(his, "bo");
    assert.deepEqual(await told(merged), [["flagged"], [], false]);
    const success = await inPlaceOf(merged, "ann");
    assert.deepEqual(await told(success), [[], [], false]);
    // This day moved for him too.
    const known = (await w.done("ann", readEvent, { event: signed.id })).attestations.map((one) => one.id);
    const { attestations: all } = await w.done("ann", attest, {
      event: signed.id,
      attestation: { testimony: { basis: "The clerk told me.", date: day("2024-06-07") } },
    } as never);
    await govern(all.find((one) => !known.includes(one.id))?.id);
    assert.deepEqual((await read(w, success, "bo")).stirred, ["flagged"]);
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "whoever may not read the project meets nothing, and what a reader may not see of it is said to be withheld": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const shown = await piece(w, "The minutes: the lease was put to a vote.");
    const kept = await piece(w, "A letter of the clerk's.", DUES);
    const act = await event(w, day("2024-06-03"));
    const { success } = await recorded(w, stating({ event: act }, [shown.given, kept.given]));
    const hidden = await recorded(w, { ...stating({ event: act }, [shown.given]), project: MINE });

    assert.deepEqual([(await read(w, success)).withheld, (await read(w, success)).shownBy.length], [false, 2]);
    const bo = await read(w, success, "bo");
    assert.deepEqual([bo.withheld, bo.shownBy], [true, [shown.given]]);

    for (const one of [success, hidden.success]) {
      assert.equal(await w.refused("dee", readSuccess, { success: one }), "success_unknown");
      const asked = successOf(successesOf(w), await w.as("dee"), one);
      assert.deepEqual([asked.ok, asked.ok || asked.code], [false, "success_unknown"]);
    }
    assert.equal(await w.refused("ann", readSuccess, { success: "GAIN-nothing" }), "success_unknown");
    assert.deepEqual(await listed(w, {}, "dee"), []);
    assert.deepEqual(await listed(w, { project: MINE }, "bo"), []);
    assert.deepEqual(await listed(w, { about: act }, "bo"), [success]);
    // A matter that is kept to a project of its own is not told, nor found by asking after it.
    const secret = await opened(w, "Who told us?", { project: MINE });
    const about = await recorded(w, stating({ question: secret }, [shown.given]));
    assert.deepEqual([about.matter, about.withheld], [{ question: secret }, false]);
    const told = await read(w, about.success, "bo");
    assert.deepEqual([told.matter, told.withheld], [null, true]);
    assert.deepEqual(
      [await listed(w, { about: secret }), await listed(w, { about: secret }, "bo")],
      [[about.success], []],
    );

    // A published case opens it to be read, but for what would tell of a source.
    const above = aboveOf(w);
    above.opened.set(TIPS, "team");
    above.tells.add(shown.document);
    const dee = await read(w, success, "dee");
    assert.deepEqual([dee.says.words, dee.withheld, dee.shownBy], ["The lease was put to a vote.", true, []]);
    above.tells.add(dee.says.act);
    assert.deepEqual(
      [(await read(w, success, "dee")).says.words, (await read(w, success, "dee")).says.gone],
      [null, "source"],
    );
    assert.equal((await read(w, success, "bo")).says.gone, null);
    const again = stating({ event: act }, [shown.given]);
    assert.notEqual(await w.refused("dee", recordSuccess, again), "accepted");
  },

  // canon:fnwdmj — Success record
  // canon:6yerxn — A member takes every act that commits the team
  "a success is refused for what is wrong with it, by its code and the field at fault": async (state, env) => {
    const w = world(state, env);
    const shown = await piece(w, "The minutes: the lease was put to a vote.");
    const act = await event(w, day("2024-06-03"));
    const open = await opened(w, "Who chaired it?");
    const why = async (more: Partial<SuccessAsked>, who: Who = "ann") => {
      const answer = await w.ask(who, recordSuccess, stating({ event: act }, [shown.given], more));
      if (answer.ok) return "accepted";
      return [answer.code, ...(answer.facts ?? []).map((one) => ("code" in one ? one.code : one.value))];
    };
    const cause = { says: says("The letter did."), shownBy: [] };
    const many = Array.from({ length: 51 }, () => shown.given);
    const figure = { label: says("Paid"), from: { fact: "MNY-nothing" } };
    assert.deepEqual(await why({ says: says("  ") }), ["text_malformed", "says"]);
    assert.deepEqual(await why({ sequence: says("x".repeat(2001)) }), ["text_malformed", "sequence"]);
    assert.deepEqual(await why({ figures: [{ ...figure, label: says("x".repeat(501)) }] }), [
      "text_malformed",
      "label",
    ]);
    assert.deepEqual(await why({ on: "2026-02-30" }), ["day_malformed", "on"]);
    assert.deepEqual(await why({ on: "2126-04-01" }), ["day_malformed", "on"]);
    assert.deepEqual(await why({ matter: { event: "EVT-nothing" } }), ["event_unknown"]);
    assert.deepEqual(await why({ matter: { question: "a question" } }), ["question_unknown"]);
    assert.deepEqual(await why({ matter: { determination: "DETR-nothing" } }), ["determination_unknown"]);
    assert.deepEqual(await why({ shownBy: [] }), ["success_unshown"]);
    assert.deepEqual(await why({ shownBy: many }), ["too_many", "shown_by", 51, 50]);
    assert.deepEqual(await why({ shownBy: [{ piece: { ...shown.given.piece, address: "nowhere" } }] }), [
      "content_unknown",
    ]);
    // One nobody has answered shows nothing.
    assert.deepEqual(await why({ shownBy: [{ question: open }] }), ["question_unknown"]);
    assert.deepEqual(await why({ figures: Array.from({ length: 21 }, () => figure) }), ["too_many", "figures", 21, 20]);
    assert.deepEqual(await why({ figures: [figure] }), ["fact_unknown"]);
    assert.deepEqual(await why({ cause }), ["cause_own_act_only"]);
    assert.deepEqual(await why({ replaces: { success: "GAIN-nothing", why: "Anew." } }), ["success_unknown"]);
    // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
    const drafted = { success: "GAIN-nothing", why: says("Anew.") } as unknown as SuccessAsked["replaces"];
    assert.deepEqual(await why({ replaces: drafted }), ["arguments_malformed"], "a reason takes no draft's mark");
    assert.deepEqual(await why({}, "cy"), ["not_a_participant"]);
    assert.deepEqual(await why({ project: MINE }, "bo"), ["project_absent"]);
    assert.equal(await why({}), "accepted");
  },

  // canon:fnwdmj — Success record
  "a later success takes an earlier one's place once, and the earlier stays to be read": async (state, env) => {
    const w = world(state, env);
    const shown = await piece(w, "The minutes: the lease was put to a vote.");
    const act = await event(w, day("2024-06-03"));
    const asked = stating({ event: act }, [shown.given]);
    const first = await recorded(w, asked);
    const replaces = { success: first.success, why: "The day was wrong." };
    assert.equal(await w.refused("ann", recordSuccess, { ...asked, project: MINE, replaces }), "success_unknown");
    const second = await recorded(w, { ...asked, on: "2026-04-02", replaces }, "bo");
    assert.deepEqual([second.replaces?.success, second.replaces?.why.words], [first.success, "The day was wrong."]);
    const before = await read(w, first.success);
    assert.deepEqual([before.replacedBy, before.on, before.says.words], [second.success, first.on, first.says.words]);
    assert.deepEqual(await listed(w), [second.success]);
    const twice = await w.ask("ann", recordSuccess, { ...asked, replaces });
    assert.deepEqual([twice.ok || twice.code, twice.ok || twice.items], ["already_revised", [second.success]]);
  },

  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  "what moved under a success is told to whoever sees it, and another in its place settles it": async (state, env) => {
    const w = world(state, env);
    const shown = await piece(w, "The minutes: the lease was put to a vote.");
    const act = await event(w, day("2024-06-03"));
    const about = await answered(w, "Is the lease put to a vote now?", shown.document);
    const fact = await paid(w, "$4,100", "final");
    const asked = stating({ event: act }, [{ question: about.question }], {
      figures: [{ label: says("What was paid"), from: { fact } }],
    });
    const first = await recorded(w, asked);
    assert.deepEqual(first.stirred, []);
    // The project comes to an answer of its own, beside the team's.
    await concludedFor(w, TIPS, about.question);
    assert.deepEqual((await read(w, first.success)).stirred, ["finding_reopened"]);
    await w.done("ann", withdrawFact, { fact, reason: "It was read twice." });
    assert.deepEqual((await read(w, first.success)).stirred, ["finding_reopened", "figure_moved"]);
    await placedAt(w, act, "2024-06-05");
    assert.deepEqual((await read(w, first.success)).stirred, ["finding_reopened", "figure_moved", "flagged"]);
    const replaces = { success: first.success, why: "Shown by the project's answer." };
    const second = await recorded(w, { ...asked, figures: [], replaces });
    assert.deepEqual([second.stirred, (await read(w, first.success)).stirred], [[], []]);
  },

  // canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
  "what brought a change about is shown by something beside the team's own acts, down through every question": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const acts = ownActsOf(w);
    const shown = await piece(w, "The minutes: the lease was put to a vote.");
    const act = await event(w, day("2024-06-03"));
    const letter = await piece(w, "Our letter to the board.");
    const clerk = await piece(w, "The clerk wrote that our letter changed it.");
    acts.own?.add(id(letter.document));
    const why = async (...shownBy: SuccessAsked["shownBy"]) => {
      const cause = { says: says("The letter did."), shownBy };
      const answer = await w.ask("ann", recordSuccess, stating({ event: act }, [shown.given], { cause }));
      return answer.ok ? "accepted" : [answer.code, answer.items];
    };
    const only = (...items: readonly string[]) => ["cause_own_act_only", items];
    assert.deepEqual(await why(letter.given), only(letter.document));
    assert.equal(await why(letter.given, clerk.given), "accepted");

    // A question that rests on the letter alone shows no more than it, nor does one that rests on that question.
    const ours = await answered(w, "Did our letter change it?", letter.document);
    assert.deepEqual(await why({ question: ours.question }), only(ours.question));
    const above = await opened(w, "Why was it put to a vote?");
    await cited(w, above, { target: { kind: "inquiry", inquiry: ours.question } });
    await answers(w, above);
    assert.deepEqual(await why({ question: above }, letter.given), only(above, letter.document));
    // Evidence against it is none for it.
    const against = await opened(w, "Did the letter do it, all told?");
    await cited(w, against, { document: letter.document, place: null });
    await cited(w, against, { document: clerk.document, place: null }, { role: "cuts_against" });
    await answers(w, against);
    assert.deepEqual(await why({ question: against }), only(against));
    const others = await answered(w, "What did the clerk say?", clerk.document);
    assert.equal(await why({ question: others.question }), "accepted");
    // The project's own answer goes before the team's, and rests on more.
    await cited(w, ours.question, { document: clerk.document, place: null });
    await accepted(w, ours.question, "It was so", "second");
    await concludedFor(w, TIPS, ours.question, { version: "second" });
    assert.equal(await why({ question: ours.question }), "accepted");
    assert.equal(await why({ question: above }), "accepted");

    // A calculation shows no more than the documents it was worked out from.
    const reckoned = await opened(w, "How many days were left?");
    const calculation = (await calculated(w, letter.document, clerk.document)) as Id<"CALC">;
    await cited(w, reckoned, { target: { kind: "calculation", calculation } });
    await answers(w, reckoned);
    assert.equal(await why({ question: reckoned }), "accepted");
    acts.own?.add(id(clerk.document));
    assert.deepEqual(await why({ question: reckoned }), only(reckoned));

    acts.own = null;
    assert.deepEqual(await why(clerk.given), ["own_acts_unreadable", undefined]);
  },
  // canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
  "until the team's own acts can be told, no success states a cause": async (state, env) => {
    const w = world(state, env, {}, unfilledOf);
    const shown = await piece(w, "The minutes: the lease was put to a vote.");
    const act = await event(w, day("2024-06-03"));
    const cause = { says: says("The letter did."), shownBy: [shown.given] };
    const asked = stating({ event: act }, [shown.given]);
    assert.equal(await w.refused("ann", recordSuccess, { ...asked, cause }), "own_acts_unreadable");
    assert.equal(await w.refused("ann", recordSuccess, asked), "accepted");
  },
});
