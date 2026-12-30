// How a norm reads, whoever laid what and in which order: the day of the act, the record looked through, what counts in
// which project, and what a call is told that may not see all of it.
import assert from "node:assert/strict";
import { limitToProjects, registerRestingReader } from "@civicsmith/intake-withholding";
import { recordAdoption, recordOutside } from "@civicsmith/substrate-norm-binding";
import { recordLine } from "@civicsmith/substrate-organisations";
import { holdEvent, markDatedFactsStale, readEvent, setStatus, splitEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DUES, MINE, TIPS } from "@civicsmith/world";
import { bring, capture, limit, withholdingOf } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { aboveOf } from "@civicsmith/world-stances";
import {
  actsHere,
  documentsCount,
  lay,
  leaveOut,
  NORM_ANSWERS_PACKAGE,
  normAnswersChangedAfter,
  normAnswersResting,
  normNamed,
  normStatement,
  normsHeld,
  readBeforeLaying,
  stoodFor,
} from "../../contract.ts";
import { reader, scan as scanned } from "./scans.ts";
import {
  begun,
  certified,
  contract,
  eventAlso,
  eventOn,
  expunge,
  inProject,
  type Lays,
  laid,
  laying,
  leaving,
  questionOf,
  read,
  whyOf,
} from "./support.ts";
import { answersOf, world } from "./world.ts";

const DAY = 24 * 60 * 60 * 1000;
const NUMBERED = `${contract("£72,000")}\n\n24-118\n\nDray and Sons`;
type W = Parameters<typeof answersOf>[0];

/** The dated facts by which an event is attested, in order. */
async function factsOf(w: W, event: string): Promise<readonly string[]> {
  const { attestations } = await w.done("ann", readEvent, { event });
  return attestations.flatMap(({ by }) => ("datedFact" in by ? [String(by.datedFact)] : []));
}

export const Cases = casesObject({
  // canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
  "nothing is stated until the last thing is laid, two orders come to the same, and one project's acts tell another nothing":
    async (state, env) => {
      const w = world(state, env);
      const answers = answersOf(w);
      const { of: tips, contract: paper } = await begun(w);
      const { noVote, noOrder } = await certified(w);
      const { document: minutes } = await bring(
        w,
        "Minutes of the sitting of 24 February 2026. Confirmed.\n\nItem 7: contract with Dray and Sons, approved, 5 votes to 0.",
      );
      const vote = {
        ...(await laying(w, minutes, "confirmed_minutes", 1, [0])),
        day: await passage(w, minutes, 0),
      } as never as Lays;
      const { document: note } = await bring(w, "The signed page was filed on 3 March 2026.");
      await eventAlso(w, tips.event, note, "2026-03-03");
      const dues = inProject(tips, DUES);
      const out = (question: string) => async (of: typeof tips) => {
        return w.done("ann", leaveOut, leaving(of, question, { document: note }, "says_nothing"));
      };
      const put = (question: string, lays: Lays) => (of: typeof tips) => laid(w, of, question, lays);
      const acts = [
        out("over_limit"),
        put("over_limit", await laying(w, paper, "signed_contract", 1, [0])),
        put("approved_first", noVote),
        put("with_public_body", await laying(w, paper, "signed_contract", 2, [0])),
        out("with_public_body"),
        put("named_in_order", noOrder),
      ];
      const reads: (string | null)[] = [];
      for (const act of acts) reads.push((await act(tips)).norm.reads);
      assert.deepEqual(reads, [...Array(5).fill("undetermined"), "not_followed"]);
      const before = await read(w, tips);
      const mark = normsHeld(answers, [tips], null);
      const fed = normAnswersChangedAfter(answers, null, 100).changes.length;
      for (const act of [...acts].reverse()) await act(dues);
      const other = await read(w, dues);
      assert.equal(other.reads, "not_followed");
      assert.deepEqual("by" in other.shows && other.shows.sayings, "by" in before.shows && before.shows.sayings);
      // In the one a vote is found; the other neither hears of it nor moves.
      const found = await laid(w, dues, "approved_first", vote);
      assert.notEqual(found.norm.reads, "not_followed");
      assert.deepEqual([await read(w, tips), normsHeld(answers, [tips], null)], [before, mark]);
      const since = normAnswersChangedAfter(answers, null, 100).changes.slice(fed);
      assert.deepEqual([...new Set(since.map((one) => one.of.project))], [DUES]);
      assert.equal(normsHeld(answers, [dues], null)[0]?.broken.length, 1);
    },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  "the act's days are those of every paper that is evidence, and none while one can't be told": async (state, env) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
    const ann = await w.as("ann");
    const days = () => {
      const stated = normStatement(answersOf(w), ann, of, null);
      return stated.ok ? stated.value.states.from.by.act : stated.code;
    };
    const attesting = async (text: string, date: string) => {
      const { document } = await bring(w, text);
      const { attestations } = await eventAlso(w, of.event, document, date);
      const last = String(attestations.at(-1)?.id);
      const split = () =>
        w.done("ann", splitEvent, { event: of.event, attestations: [last], reason: "It is of another signing." });
      return { document, split };
    };
    const exact = { first: "2026-03-03", last: "2026-03-03" };
    assert.deepEqual(days(), exact);
    const month = await attesting("It was signed in March 2026.", "2026-03");
    assert.deepEqual(days(), exact, "a less exact day adds nothing to a more exact one within it");
    await month.split();
    // An evening is of the day that it was in the town, though UTC has the next.
    const evening = await attesting("It was signed in the evening, at half past nine.", "2026-03-04T01:30:00Z");
    assert.deepEqual((await read(w, of)).dated, { zone: "America/Halifax", days: exact });
    await evening.split();
    const later = await attesting("The page was countersigned on 5 March 2026.", "2026-03-05");
    assert.deepEqual(days(), { first: "2026-03-03", last: "2026-03-05" });
    // Read anew, the paper no longer gives its day: the act's is open until the paper is found to be of another act.
    const fact = String((await factsOf(w, of.event)).at(-1));
    await w.done("ann", markDatedFactsStale, { document: later.document, facts: [fact] });
    assert.equal(days(), null);
    await later.split();
    assert.deepEqual(days(), exact);
    // Canceled, it has no day.
    const { document: notice } = await bring(w, "The signing of 3 March 2026 is canceled.");
    const { attestations } = await eventAlso(w, of.event, notice, "2026-03-03");
    const canceled = (attestation: unknown) =>
      w.done("ann", setStatus, { event: of.event, status: "canceled", attestation } as never);
    await canceled({ testimony: { basis: "The mayor told me so.", date: null } });
    assert.deepEqual(days(), exact, "a member's own account is evidence of nothing");
    const { datedFact, passage: where } = attestations.at(-1)?.by as { datedFact: string; passage: unknown };
    await canceled({ datedFact, passage: where });
    assert.equal(days(), null);
    const gone = await read(w, of);
    assert.deepEqual([gone.reads, gone.removedSince], ["undetermined", null]);
  },

  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "an act of which only the month is given is read within the team, and stated to nobody outside, who finds no day":
    async (state, env) => {
      const w = world(state, env);
      const paper_ = "Signed in March 2026.\n\nThe total price is £48,000.\n\nThe Supplier is a private company.";
      const { of, contract: paper } = await begun(w, paper_, "2026-03");
      const { norm } = await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
      await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
      assert.equal(norm.reads, "asked_nothing");
      const ann = await w.as("ann");
      const stated = normStatement(answersOf(w), ann, of, () => true);
      assert.equal(stated.ok ? "stated" : stated.code, "not_publishable");
      // canon:8ghvb1 — Undetermined is a first-class answer
      // A case, which has to say something true of the rule, says that the day is missing.
      const undated = (mayGo: () => boolean) => normStatement(answersOf(w), ann, of, mayGo, "undated");
      const said = undated(() => true);
      const from = said.ok ? said.value.states : assert.fail(said.code);
      assert.deepEqual([from.worked.states.is, from.from.by.act, from.actShownBy], ["undetermined", null, []]);
      const kept = undated(() => false);
      assert.equal(kept.ok ? "stated" : kept.code, "not_publishable");
      // Where a paper that may not go gives the day, a case that said it is missing would say what isn't so.
      const { document: exact } = await bring(w, "It was signed on 3 March 2026.");
      await eventAlso(w, of.event, exact, "2026-03-03");
      for (const question of ["over_limit", "with_public_body"])
        await w.done("ann", leaveOut, leaving(of, question, { document: exact }, "says_nothing"));
      const without = normStatement(answersOf(w), ann, of, (document) => document !== exact, "undated");
      assert.equal(without.ok ? "stated" : without.code, "not_publishable");
      const every = undated(() => true);
      assert.equal(every.ok ? every.value.states.worked.states.is : every.code, "asked_nothing");
      assert.equal(normStatement(answersOf(w), ann, of, null).ok, true);
      assert.equal(normNamed(answersOf(w), ann, of).ok, true);
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a paper of a hidden project is asked after of nobody, and neither what rests on it nor a hold that lasts tells of it":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, contract("£48,000"));
      const price = async (document: string) => laying(w, document, "signed_contract", 1, [0]);
      await laid(w, of, "over_limit", await price(paper));
      await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
      const bo = await w.as("bo");
      /** What a member is told where one paper may not go, and all that was asked after. */
      const out = (kept: string | null) => {
        const asked = new Set<string>();
        const stated = normStatement(answersOf(w), bo, of, (document) => {
          asked.add(document);
          return document !== kept;
        });
        return [stated.ok ? stated.value.states.worked.states.is : stated.code, [...asked].sort()];
      };
      const before = [out(null), out(paper)];
      assert.deepEqual(
        before.map(([is]) => is),
        ["asked_nothing", "not_publishable"],
      );

      // Kept from bo: one that dates the act by itself, and one by whose words another paper, which bo sees, dates it.
      const words = "Signed at the quay, as the pilot attests.\n\nThe total price is £48,000.";
      const { document: hidden } = await bring(w, words);
      const { document: open } = await bring(w, "The page was filed on 3 March 2026.");
      await limit(w, hidden, [MINE]);
      await eventAlso(w, of.event, hidden, "2026-03-03");
      await eventAlso(w, of.event, open, "2026-03-03", hidden);
      assert.deepEqual([out(null), out(paper)], before);

      // A removal holds the question until another paper says the same; that the hidden one has its words already is no
      // reason, for bo to wonder at, why it doesn't.
      const { document: gone } = await bring(w, "Signed anew.\n\nThe total price is £72,000.");
      await laid(w, of, "over_limit", await price(gone));
      await expunge(w, gone);
      await w.pass(1000);
      assert.deepEqual(whyOf(await read(w, of, "bo"), "over_limit"), ["evidence_removed"]);
      const { document: fresh } = await bring(w, words.replace("at the quay", "at  the quay"));
      await laid(w, of, "over_limit", await price(fresh));
      assert.equal((await read(w, of, "bo")).reads, "asked_nothing");
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an act counts in a project, on its days and unless canceled, by the papers that count there; another's change nothing":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w);
      const theirs = async (words: string) => (await bring(w, words, { limitedTo: [DUES] })).document as string;
      const elsewhere = await eventOn(w, await theirs("Signed on 9 March 2026."), "2026-03-09");
      const told = await w.done("ann", holdEvent, {
        ...{ kind: "award", status: "scheduled", where: null, concerns: [], within: null },
        attestation: { testimony: { basis: "The clerk told me of it.", date: null } },
      } as never);
      const here = (project: string) =>
        actsHere(
          answersOf(w),
          [of.event, elsewhere, told.id, "EVT-none"].map((event) => ({ project, event: event as never })),
        );
      const none = { counts: false, days: null, off: false };
      const on = (first: string, last = first) => ({ counts: true, days: { first, last }, off: false });
      const tips = [on("2026-03-03"), none, none, none];
      assert.deepEqual(here(TIPS), tips);
      assert.deepEqual(here(DUES), [on("2026-03-03"), on("2026-03-09"), none, none]);

      const later = await theirs("It was countersigned on 5 March 2026.");
      await eventAlso(w, of.event, later, "2026-03-05");
      assert.deepEqual([here(TIPS), here(DUES)[0]], [tips, on("2026-03-03", "2026-03-05")]);
      const { attestations } = await eventAlso(w, of.event, await theirs("The signing is canceled."), "2026-03-03");
      const { datedFact, passage: where } = attestations.at(-1)?.by as { datedFact: string; passage: unknown };
      const canceled = { event: of.event, status: "canceled", attestation: { datedFact, passage: where } };
      await w.done("ann", setStatus, canceled as never);
      assert.deepEqual([here(TIPS), here(DUES)[0]], [tips, { counts: true, days: null, off: true }]);

      const lists = [[paper], [paper, later], [later], ["INFO-none"], []] as never;
      assert.deepEqual(documentsCount(answersOf(w), TIPS, lists), [true, false, false, false, true]);
      assert.deepEqual(documentsCount(answersOf(w), DUES, lists), [true, true, true, false, true]);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a paper laid here, or left out, isn't limited to another project, and one that shows why isn't either": async (
    state,
    env,
  ) => {
    const { name } = NORM_ANSWERS_PACKAGE;
    const w = world(state, env, { resting: [name] });
    assert.equal(registerRestingReader(withholdingOf(w), name, normAnswersResting(answersOf(w))).ok, true);
    const { of } = await begun(w, contract("£48,000"));
    const [paper = "", shows = ""] = [
      (await bring(w, "Signed for the quay.\n\nThe total price is £72,000.")).document,
      (await bring(w, "The chair wrote of the quay.")).document,
    ];
    const limits = (document: string, project: string) =>
      w.refused("ann", limitToProjects, {
        documents: [document],
        projects: [project],
        reason: "It came in confidence.",
      });
    const { laid: its } = await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
    assert.equal(await limits(paper, MINE), "rests_elsewhere");
    const why = leaving(of, "over_limit", { laid: its }, "another_act", "It is for the quay.");
    await w.done("ann", leaveOut, { ...(why as object), shownBy: [await passage(w, shows, 0)] } as never);
    assert.deepEqual([await limits(paper, MINE), await limits(shows, MINE)], ["rests_elsewhere", "rests_elsewhere"]);
    assert.equal(await limits(paper, TIPS), "accepted");
  },

  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  "a record is silent only where each paper of it was read whole, is of its day, and names the act in no item": async (
    state,
    env,
  ) => {
    const w = world(state, env, {
      ocr: reader(["Minutes of the sitting of 5 May 2020.", "Confirmed.", "Item 1: the roof."]).client,
    });
    const { of, contract: paper } = await begun(w, NUMBERED);
    await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
    const address = "https://minutes.port-ellery.example/entry/1";
    const calendar = await capture(
      w,
      address,
      "Calendar of sittings.\n\n3 January 2017\n\n5 May 2020\n\n10 March 2026",
    );
    const minutes = async (date: string, more = "Item 1: the roof of the hall.") =>
      String((await bring(w, `Minutes of the sitting of ${date}. Confirmed.\n\n${more}`)).document);
    const as = async (document: string, kind: string, isText = true) => ({
      ...{ document, as: kind, dated: null },
      marks: isText ? [await passage(w, document, 0)] : [],
    });
    const [first, last] = [await minutes("5 May 2020"), await minutes("10 March 2026")];
    const { document: byMachine } = await bring(w, scanned());
    const terms = [
      { term: "contract_number", piece: await passage(w, paper, 3) },
      { term: "other_party", piece: await passage(w, paper, 4) },
    ];
    const listed = [await as(calendar.document, "calendar_of_sittings")];
    let [notWhole, unchecked]: (readonly string[])[] = [[], []];
    const look = async (held: Readonly<Record<string, string>>, more: typeof listed = [], lists = listed) => {
      const all = Object.entries(held).map(async ([day, document]) => ({
        day,
        of: await as(document, "confirmed_minutes", document !== byMachine),
      }));
      const lays = { lays: "look" as const, listed: [...lists, ...more], held: await Promise.all(all), terms };
      const tried = { ...of, question: "approved_first", lays };
      const { question, notReadWhole, notChecked } = await w.done("ann", readBeforeLaying, tried);
      [notWhole, unchecked] = [notReadWhole, notChecked];
      return [question?.reads, ...(question?.why ?? [])];
    };
    const then = "2020-05-05";
    assert.deepEqual([await look({ [then]: first }), notWhole, unchecked], [["no"], [], []]);
    // Minutes that a machine read and nobody checked are told apart from those that weren't read whole.
    assert.equal((await look({ [then]: byMachine })).includes("text_unchecked"), true);
    assert.deepEqual([notWhole, unchecked], [[], [byMachine]]);
    assert.deepEqual(await look({}), ["not_known", "record_incomplete"]);
    assert.deepEqual(await look({ [then]: last }), ["not_known", "record_incomplete"], "of another day");
    // A day of the calendar that runs over two cells may be one of a sitting; a row's number is none of a day.
    const listing = async (n: number, text: string) => {
      const { document } = await capture(
        w,
        `https://minutes.port-ellery.example/entry/${n}`,
        `Calendar of sittings.\n\n${text}`,
      );
      const one = [await as(document, "calendar_of_sittings")];
      return look({ [then]: first }, [], one);
    };
    const cells = "3 January 2017\n\n5 May 2020\n\nFebruary\n\n24, 2026\n\n10 March 2026";
    assert.deepEqual(await listing(2, cells), ["not_known", "record_incomplete"]);
    const untoldDay = "3 January 2017\n\n5 May 2020\n\n10 and 24 February 2026\n\n10 March 2026";
    assert.deepEqual(await listing(4, untoldDay), ["not_known", "record_incomplete"], "the 10th has no month");
    assert.deepEqual(await listing(3, "1\n\n3 January 2017\n\n2\n\n5 May 2020\n\n3\n\n10 March 2026"), ["no"]);
    const otherMonth = await minutes("5 March");
    assert.deepEqual(await look({ [then]: otherMonth }), ["not_known", "record_incomplete"], "of another month");
    // The other party's name stands whole in one item, and runs over into another that isn't told.
    const over = "Item 1: the roof of the hall, by Dray\n\nand Sons of the quay.";
    const parted = await minutes("5 May 2020", `Item 2: Dray and Sons, withdrawn.\n\n${over}`);
    assert.equal((await look({ [then]: parted })).includes("record_incomplete"), true);
    const named = await minutes("5 May 2020", "Item 1: 24-118, approved.");
    assert.deepEqual(await look({ [then]: named }), ["not_known", "named_unread"]);
    // Another calendar, which nobody could read, may list a sitting that the first doesn't.
    const { document: scan } = await bring(w, new TextEncoder().encode("%PDF-1.7 calendar of sittings"));
    const untold = await look({ [then]: first }, [await as(scan, "calendar_of_sittings", false)]);
    assert.deepEqual([untold[0], untold.includes("held_unread"), notWhole], ["not_known", true, [scan]]);
    // So may one that tells its sittings by a rule, in which no day stands.
    const { document: ruled } = await bring(w, "Calendar of sittings.\n\nEvery second Tuesday.");
    const byRule = await look({ [then]: first }, [await as(ruled, "calendar_of_sittings")]);
    assert.deepEqual([byRule[0], byRule.includes("held_unread")], ["not_known", true]);
    // A look that one laid already holds adds nothing, whichever came first.
    const of_ = await as(first, "confirmed_minutes");
    const whole = { ...of, question: "approved_first", drafted: null };
    const lays = { lays: "look" as const, listed, held: [{ day: then, of: of_ }], terms };
    const { norm } = await w.done("ann", lay, { ...whole, lays } as never);
    assert.equal(questionOf(norm, "approved_first")?.reads?.reads, "no");
    assert.equal(await w.refused("ann", lay, { ...whole, lays: { ...lays, held: [] } } as never), "laid_already");
  },

  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "whoever may not see a paper that counts learns that something is withheld, and nothing of what": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    aboveOf(w).opened.set(TIPS, "team");
    await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
    const seen = await read(w, of, "dee");
    assert.deepEqual([seen.reads, seen.withheld, seen.removedSince], ["asked_nothing", false, null]);
    const { document: secret } = await bring(w, "Signed.\n\nThe total price is £72,000.", { limitedTo: [TIPS] });
    const args = {
      ...of,
      question: "over_limit",
      lays: await laying(w, secret, "signed_contract", 1, [0]),
      drafted: null,
    };
    assert.equal(await w.refused("cy", lay, inProject(args, DUES)), "content_unknown");
    assert.equal(await w.refused("ann", lay, inProject(args, DUES)), "not_for_this_project");
    assert.notEqual(await w.refused(aiIn(TIPS), lay, args), "laid_already", "only a member lays");
    const { norm } = await laid(w, of, "over_limit", args.lays);
    assert.equal(norm.reads, "undetermined");
    const dees = await read(w, of, "dee");
    assert.deepEqual(
      [dees.reads, dees.shows, questionOf(dees, "over_limit")?.reads, dees.withheld],
      [null, { none: "withheld" }, null, true],
    );
    const tells = (told: object) => [secret, "72000", "72,000"].filter((one) => JSON.stringify(told).includes(one));
    assert.deepEqual(tells(dees), []);
    const statement = normStatement(answersOf(w), await w.as("dee"), of, () => false);
    assert.equal(statement.ok ? "stated" : statement.code, "withheld");
    const its = questionOf(norm, "over_limit")?.laid.find(({ documents }) => documents[0]?.document === secret);
    const leaves = leaving(of, "over_limit", { laid: its?.laid }, "another_act");
    await w.done("ann", leaveOut, leaves);
    const after = await read(w, of, "dee");
    assert.deepEqual([after.reads, after.withheld, tells(after)], ["asked_nothing", true, []]);
    assert.deepEqual([after.had, (await read(w, of, "bo")).had.length], [[], 2], "what it bore on, or made change");
    assert.equal(await w.refused("ann", leaveOut, leaves), "nothing_to_leave_out");
    // Nor of which day the act was, once a paper that they may not see gives it too.
    assert.notEqual(after.dated?.days, null);
    await eventAlso(w, of.event, secret, "2026-03-03");
    const undated = await read(w, of, "dee");
    assert.deepEqual([undated.dated?.days, undated.withheld, tells(undated)], [null, true, []]);
    assert.deepEqual((await read(w, of, "bo")).dated, after.dated);
  },

  // canon:m3nb22 — A count is a disclosure
  "that an outcome rested on what a member may not see is told them before its change is noted, as after": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    aboveOf(w).opened.set(TIPS, "team");
    await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
    const { document: secret } = await bring(w, "It was countersigned on 5 March 2026.", { limitedTo: [TIPS] });
    const { attestations } = await eventAlso(w, of.event, secret, "2026-03-05");
    const fact = String((await factsOf(w, of.event)).at(-1));
    await w.done("ann", markDatedFactsStale, { document: secret, facts: [fact] });
    await w.pass(DAY);
    assert.equal((await read(w, of)).reads, "undetermined");
    const last = String(attestations.at(-1)?.id);
    await w.done("ann", splitEvent, { event: of.event, attestations: [last], reason: "It is of another signing." });
    const told = async () => {
      const { reads, had, withheld } = await read(w, of, "dee");
      return [reads, had, withheld];
    };
    const [held] = normsHeld(answersOf(w), [of], null);
    assert.deepEqual(
      [held?.noted.map((one) => one.reads), held?.rested.includes(secret as never)],
      [["undetermined"], true],
    );
    const before = await told();
    assert.deepEqual([before[0], before[2]], ["asked_nothing", true]);
    await w.pass(DAY);
    assert.deepEqual(await told(), before);
  },

  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a slip is laid anew as what it is; and a paper limited to another project since counts no more, with no outcome of that":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, contract("£48,000"));
      const right = await laying(w, paper, "signed_contract", 1, [0]);
      // A slip is mended by laying the same passage as what it is, whichever way.
      await laid(w, of, "over_limit", await laying(w, paper, "officers_memorandum", 1));
      const { norm } = await laid(w, of, "over_limit", right);
      const isAll = () => questionOf(norm, "over_limit")?.laid.map(({ is }) => is);
      assert.deepEqual([norm.reads, isAll()], ["asked_nothing", ["gave_way", "stands"]]);
      const again = { ...of, question: "over_limit", lays: right, drafted: null };
      assert.equal(await w.refused("ann", lay, again), "laid_already");
      const { document: other } = await bring(w, "Signed again.\n\nThe total price is £72,000.");
      await laid(w, of, "over_limit", await laying(w, other, "signed_contract", 1, [0]));
      await limit(w, other, [DUES]);
      const now = await read(w, of, "bo");
      assert.deepEqual([now.reads, now.withheld, JSON.stringify(now).includes(other)], [null, true, false]);
      const owns = await read(w, of);
      assert.equal(owns.reads, "undetermined");
      assert.deepEqual(
        questionOf(owns, "over_limit")?.laid.map(({ is }) => is),
        ["gave_way", "stands", "not_now"],
      );
    },

  // canon:kbbgga — A law that a body passed and a standard that it adopted hold for its departments too, on the same terms as its policies
  // canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a rule the city adopted binds its office by a list that counts in the project, and not one recorded as outside; what another project holds of either is as none":
    async (state, env) => {
      const w = world(state, env);
      const { of, adoption } = await begun(w);
      const office = await entity(w, "office", "The Works Desk");
      const stood = (...kept: readonly string[]) => {
        const told = stoodFor(answersOf(w), { ...of, office }, (one) => !kept.includes(one), null);
        return { binds: told?.binds, rests: told?.rests ?? [] };
      };
      const paper = async (words: string, limits: object) =>
        (await bring(w, `${words} ${JSON.stringify(limits)}`, limits)).document as string;
      const listed = async (limits: object = {}) => {
        const document = await paper("Offices of the city: the works desk.", limits);
        await w.done("ann", recordLine, {
          ...{ kind: "part_of", from: office, to: of.office, role: null, capacity: null, title: null },
          valid: { valid: { from: "2015-01-01", to: "2030-12-31", precision: "day", zone: "America/Halifax" } },
          basis: { passage: { document, extent: paragraph(0) } },
        } as never);
        return document;
      };
      const outside = async (limits: object = {}) => {
        const document = await paper("The works desk is outside the city's rules.", limits);
        await w.done("ann", recordOutside, {
          ...{ of: { norm: of.norm }, body: office, from: null, to: null, reason: "It says so." },
          cites: { document, extent: paragraph(0) },
        } as never);
        return document;
      };
      const [yes, none] = [{ reads: "yes" }, { reads: "not_known", why: "not_recorded" }];
      const theirs = [await listed({ limitedTo: [DUES] })];
      assert.deepEqual(stood().binds, none);
      const list = await listed();
      theirs.push(await outside({ limitedTo: [DUES] }));
      const { binds, rests } = stood();
      assert.deepEqual(binds, yes);
      assert.deepEqual(
        [adoption, list, ...theirs].map((one) => rests.includes(one as never)),
        [true, true, false, false],
      );
      assert.deepEqual(stood(list).binds, none, "a list that may not go");
      const charter = await outside();
      assert.deepEqual(stood().binds, { reads: "no" });
      assert.deepEqual([stood(charter).binds, stood().rests.includes(charter as never)], [yes, true]);
    },

  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  // canon:bze10j — That an office is part of a body on a day is shown by the record, on that day or on both sides of it
  "of an act known to a span of days, whether a rule bound an office that left the city between, or was outside its rules but for a while between, isn't known":
    async (state, env) => {
      const w = world(state, env);
      const { of } = await begun(w);
      const { document: later } = await bring(w, "The contract was signed on 10 September 2026.");
      await eventAlso(w, of.event, later, "2026-09-10");
      const listed = async (office: string, from: string, to: string) => {
        const { document } = await bring(w, `Offices of the city from ${from} to ${to}: ${office}.`);
        await w.done("ann", recordLine, {
          ...{ kind: "part_of", from: office, to: of.office, role: null, capacity: null, title: null },
          valid: { valid: { from, to, precision: "day", zone: "America/Halifax" } },
          basis: { passage: { document, extent: paragraph(0) } },
        } as never);
      };
      const binds = (office: string) => stoodFor(answersOf(w), { ...of, office }, null, null)?.binds;
      const desk = await entity(w, "office", "The Works Desk");
      await listed(desk, "2015-01-01", "2026-03-31");
      await listed(desk, "2026-08-01", "2030-12-31");
      assert.deepEqual(binds(desk), { reads: "not_known", why: "not_recorded" });
      const board = await entity(w, "office", "The Harbour Board");
      await listed(board, "2015-01-01", "2030-12-31");
      assert.deepEqual(binds(board), { reads: "yes" });
      for (const [from, to] of [
        [null, "2026-03-31"],
        ["2026-08-01", null],
      ]) {
        const { document } = await bring(w, `The board is outside the city's rules from ${from} to ${to}.`);
        await w.done("ann", recordOutside, {
          ...{ of: { norm: of.norm }, body: board, from, to, reason: "It says so." },
          cites: { document, extent: paragraph(0) },
        } as never);
      }
      assert.deepEqual(binds(board), { reads: "not_known", why: "act_undated" });
    },

  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "how a norm stood is told by what may go alone, with its ground; what another project holds is told to nobody":
    async (state, env) => {
      const w = world(state, env);
      const { of, text, adoption, contract: paper } = await begun(w);
      const adopts = async (only: typeof TIPS) => {
        const { document } = await bring(w, `The city adopts the bylaw, as ${only} has it.`, { limitedTo: [only] });
        const act = { event: await eventOn(w, document, "2019-06-01") };
        await w.done("ann", recordAdoption, {
          takes: { whole: true },
          ...{ norm: of.norm, body: of.office, cites: { document, extent: paragraph(0) } },
          ...{ act, from: act, detail: null, reason: "It says so." },
        } as never);
        return document as string;
      };
      const stood = (...kept: readonly string[]) => {
        const asked = new Set<string>();
        const goes = (one: string) => asked.add(one).size > 0 && !kept.includes(one);
        const told = stoodFor(answersOf(w), of, goes, null);
        return { ...told, reads: [told?.inForce, told?.binds], asked };
      };
      const [yes, no] = [{ reads: "yes" }, { reads: "not_known", why: "not_recorded" }];
      assert.deepEqual(stood().rests, [adoption, paper, text].sort());
      assert.deepEqual(stood().lacks, { unread: [paper], held: [], reasonsGone: [] });
      const other = await adopts(DUES);
      assert.deepEqual(stood(adoption).reads, [yes, no], "another project's adoption is as none");
      const mine = await adopts(TIPS);
      const { reads, by, rests, asked } = stood(mine);
      assert.deepEqual(reads, [yes, yes]);
      assert.equal(by?.length, 1);
      assert.deepEqual(rests, [adoption, mine, paper, text].sort());
      assert.equal(JSON.stringify([by, rests, [...asked]]).includes(other), false);
      const ground = (one: ReturnType<typeof stood>) => JSON.stringify(one.by?.[0]?.binds?.restsOn);
      assert.deepEqual(stood(adoption).reads, [yes, yes]);
      assert.notEqual(ground(stood(adoption)), ground(stood(mine)), "a ground whose paper may not go isn't given");
      assert.deepEqual(stood(paper).reads, [
        { reads: "not_known", why: "act_undated" },
        { reads: "not_known", why: "act_undated" },
      ]);
      assert.equal(stoodFor(answersOf(w), { ...of, norm: "STD-none" }, null, null), null);
    },
});
