// A text from its first version to its sending: how it and each approval of it stand, what refuses an approval, what a
// member who sees less is told, the file that is approved, a partner's signature, and the notice of a hold.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { newDraftId } from "@civicsmith/kernel-work";
import { type ActionId, moveAction, takeBackEntry } from "@civicsmith/slice-action";
import { stateClock } from "@civicsmith/slice-action-dates";
import { type ActionField, type ActionSays, actionOf } from "@civicsmith/slice-action-keeping";
import { writeTemplate } from "@civicsmith/slice-filing-templates";
import { placeHold, releaseLitigationHold } from "@civicsmith/slice-litigation-holds";
import { declareStake } from "@civicsmith/slice-public-read";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, id, START, value, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  approveText,
  expungeFromFilings,
  FILINGS_PACKAGE,
  holdNotice,
  type OutgoingFile,
  prepareText,
  readOutgoing,
  recordSignatory,
  recordTextSent,
  reviseText,
  takeBackApproval,
  texts,
  textsOfAction,
} from "../../contract.ts";
import { beforeEvent, carrying, codes, mark, meetingIn } from "./cited.ts";
import { approve, OWN, prepare, readAs, refusals, revise, says, send, sending } from "./saying.ts";
import { actionsOf, filingsOf, givenOf, opened, words, world, wrote } from "./world.ts";

const PLEASE = "Please send every lease since 2019.";
const resting = (...determinations: readonly string[]): Partial<ActionSays> => ({
  rests: determinations.map((one) => ({ on: { determination: one }, as: "rests_on" })) as never,
});
/** Has a member change what an action says. */
async function changed(w: World, action: ActionId, set: ActionField, given: Partial<ActionSays>) {
  const { seen } = value(actionOf(actionsOf(w), await w.as("ann"), action));
  value(await wrote(w, action, { write: "says", set, says: given, seen, why: words("It changed.") }));
}
const harbour = (w: World) => entity(w, "office", "Harbour Master");
const answerBy = async (w: World, action: ActionId, on: string) => {
  const basis = { basis: "window", date: { value: on, precision: "day", zone: "America/Halifax" } } as const;
  const states = { says: words("Their answer"), basis, owedBy: "them", law: null, proposed: null } as const;
  return (await w.done("ann", stateClock, { action, entry: null, states })).clock.clock;
};
/** What a member is told of texts they approved, each by what its item says. */
const told = async (w: World, who: Who) =>
  (await w.items(who, FILINGS_PACKAGE)).map((item) => [item.subject.id, item.summary.code]);

export const Cases = casesObject({
  // canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
  // canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "a text goes through its versions and approvals, is sent by the version that went, and is as before once that is taken back":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, await harbour(w));
      const { text, seen: first } = await prepare(w, action, PLEASE);
      const read = async (version: number | null = null) => {
        const { approvedBy, sent, latest, asApproved } = await readAs(w, text, "ann", version);
        return [approvedBy.map(String), sent?.version ?? null, latest, asApproved];
      };
      const ofAction = async () => {
        const [one] = textsOfAction(filingsOf(w), await w.as("ann"), action);
        return one;
      };
      assert.deepEqual([await read(), await told(w, "ann")], [[[], null, 1, null], []]);
      assert.deepEqual(await ofAction(), { text, purpose: OWN, approvedAt: null, sent: null });
      const by = await approve(w, text);
      w.clock.advance(1000);
      const his = await approve(w, text, "bo");
      assert.deepEqual((await read())[0], ["ann", "bo"]);
      assert.deepEqual(
        [await told(w, "ann"), await told(w, "bo"), await told(w, "cy")],
        [[[text, "approved_unsent"]], [[text, "approved_unsent"]], []],
      );
      assert.equal((await ofAction())?.approvedAt, by.approval.at);

      // A newer version leaves the approvals of the earlier one, for that one alone, and reminds nobody.
      const rewritten = await w.refused("bo", reviseText, { text, seen: first, states: says(`${PLEASE} Thank you.`) });
      assert.equal(rewritten, "accepted");
      const stale = { text, seen: first };
      assert.equal(await w.refused("ann", reviseText, { ...stale, states: says("Another.") }), "text_moved");
      assert.equal(
        await w.refused("ann", approveText, {
          ...stale,
          credit: { level: "team" },
          stays: [],
          details: [],
          listsNobody: [],
        }),
        "text_moved",
      );
      assert.deepEqual(
        [await read(), await read(1)],
        [
          [[], null, 2, null],
          [["ann", "bo"], null, 2, null],
        ],
      );
      assert.deepEqual([await told(w, "ann"), await told(w, "bo")], [[], []]);

      // The earlier version went. Nothing more is done to a text that is sent.
      const { document } = await bring(w, "Please send every\nlease since 2019!\n");
      assert.equal((await send(w, text, 1, document)).asApproved, true);
      assert.deepEqual(await read(), [[], 1, 2, true]);
      const again = sending(text, 1, document);
      assert.equal(await w.refused("bo", recordTextSent, again), "text_sent");
      const { seen } = await readAs(w, text);
      const closed = [
        await w.refused("ann", reviseText, { text, seen, states: says("Another.") }),
        await w.refused("ann", approveText, {
          text,
          seen,
          credit: { level: "team" },
          stays: [],
          details: [],
          listsNobody: [],
        }),
        await w.refused("ann", takeBackApproval, { text, version: 1, reason: words("No.") }),
      ];
      assert.deepEqual(closed, ["text_sent", "text_sent", "text_sent"]);
      const recorded = (await ofAction())?.sent;
      assert.ok(recorded !== null && recorded !== undefined);

      // Its entry taken back, all stands as it did, and each approval as it was.
      await w.done("ann", takeBackEntry, { entry: recorded.entry, reason: words("It never went out.") });
      assert.deepEqual(await read(1), [["ann", "bo"], null, 2, null]);
      const gone = await w.done("ann", takeBackApproval, { text, version: 1, reason: words("The second is better.") });
      assert.deepEqual(gone.text.approvedBy.map(String), ["bo"]);
      assert.deepEqual(
        gone.text.approvals.map((one) => one.takenBack?.why.words ?? null),
        ["The second is better.", null],
      );
      assert.equal(await w.refused("ann", recordTextSent, again), "not_approved");
      const unwritten = { text, version: 9, reason: words("No.") };
      assert.equal(await w.refused("ann", takeBackApproval, unwritten), "text_unknown");
      assert.equal((await ofAction())?.approvedAt, his.approval.at);

      // A member's later approval of a version takes the place of their earlier one.
      await approve(w, text);
      const twice = await approve(w, text);
      assert.deepEqual(
        twice.text.approvals.map((one) => one.replaced),
        [true, false],
      );
      assert.deepEqual([await told(w, "ann"), await told(w, "bo")], [[[text, "approved_unsent"]], []]);
      const listed = async (unsent: boolean) =>
        (await w.done("bo", texts, { action, project: null, unsent, after: null, limit: 10 })).items.map(
          (one) => one.text,
        );
      assert.deepEqual([await listed(true), await listed(false)], [[text], [text]]);
      const { document: other } = await bring(w, "A scan of another letter.\n");
      assert.equal((await send(w, text, 2, other)).asApproved, "undetermined");
      assert.deepEqual([await listed(true), await told(w, "ann")], [[], []]);
    },

  // canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
  // canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
  // canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
  "what refuses an approval is told before it by the judge that refuses it, with each sentence and blank it is about":
    async (state, env) => {
      const w = world(state, env);
      const mine = await oneOfEach(w);
      const caution = { tier: "file_with_caution" } as const;
      const start = (given: Partial<ActionSays> = {}) => opened(w, mine.office, { ...caution, ...given });
      const told = async (text: string) => (await refusals(w, text)).map((one) => one.code);
      const grounded = carrying(mine, "not_followed");

      const { text: open } = await prepare(w, await start(), "On {{reference}} and {{period}}: please answer.");
      assert.deepEqual(await refusals(w, open), [
        { code: "blank_open", sentences: [], blanks: ["reference", "period"] },
      ]);
      const wants = "The town ought to publish it.";
      const { text: pointed } = await prepare(w, await start(), `${PLEASE} ${wants}`);
      assert.deepEqual(await refusals(w, pointed), [{ code: "sentence_unresolved", sentences: [wants], blanks: [] }]);
      await revise(w, pointed, `${PLEASE} ${wants}`, {
        marks: [mark(wants, { as: "opinion", resolved: { stands: words("It asks what the ordinance asks.") } })],
      });
      assert.deepEqual(await told(pointed), []);
      const claims = "The office is in clear breach of P.E.B.L. § 21.";
      const own = "Two of us know that he broke the law.";
      const { text: claiming } = await prepare(w, await start({ stake: words(own) }), claims, {
        marks: [mark(claims, { as: "opinion" })],
      });
      // The profile's own phrase in it is pointed out as before.
      const view = `In our view: ${claims}`;
      assert.deepEqual(await refusals(w, claiming), [
        { code: "sentence_unresolved", sentences: [view], blanks: [] },
        { code: "words_accuse", sentences: [view, own], blanks: [] },
      ]);
      const complied = "The City of Port Ellery complied with the bylaw.";
      const cites = [{ determination: mine.determination }];
      const { text: wrong } = await prepare(w, await start(), complied, { marks: [mark(complied, { cites })] });
      assert.deepEqual(await refusals(w, wrong), [
        { code: "sentence_contradicted_held", sentences: [complied], blanks: [] },
        { code: "words_accuse", sentences: [complied], blanks: [] },
      ]);
      // The same sentence with the same cite is as contradicted as an opinion.
      await revise(w, wrong, complied, { marks: [mark(complied, { as: "opinion", cites })] });
      assert.deepEqual(await told(wrong), ["sentence_contradicted_held", "words_accuse"]);

      const account = { purpose: { for: "account", audience: "the_office" } as const };
      const accounted = await start(resting(mine.determination));
      const { text: dayless } = await prepare(w, accounted, "We ask for an answer.", account);
      assert.deepEqual(await told(dayless), ["answer_day_missing"]);
      const day = await answerBy(w, accounted, "2027-01-15");
      await revise(w, dayless, "We ask for an answer.", { answerBy: day });
      assert.deepEqual(await told(dayless), []);

      // What stood as a text was prepared, and stands no more.
      const { text: baseless } = await prepare(w, accounted, "We ask for an answer.", { ...account, answerBy: day });
      await changed(w, accounted, "rests", { rests: [] });
      assert.deepEqual(await told(baseless), ["nothing_to_document"]);
      const risky = await start(grounded);
      const { text: rising } = await prepare(w, risky, PLEASE);
      await changed(w, risky, "tier", { tier: "undetermined" });
      assert.deepEqual(await told(rising), ["risk_unstated"]);
      await changed(w, risky, "tier", { tier: "not_without_counsel" });
      assert.deepEqual(await told(rising), ["counsel_drafts"]);
      const ending = await start();
      const { text: over } = await prepare(w, ending, PLEASE);
      const { seen } = value(actionOf(actionsOf(w), await w.as("ann"), ending));
      const move = { to: "abandoned" } as const;
      await w.done("ann", moveAction, { action: ending, seen, move, reason: words("No use.") });
      assert.deepEqual(await told(over), ["action_over"]);

      const { text: cut, words: written } = await prepare(w, await start(), PLEASE);
      const ground = { ground: "confidential" } as const;
      value(
        await w.ask("ann", expungeFromFilings, { what: [{ act: written.act }], ground, reason: "It names a child." }),
      );
      assert.deepEqual(await told(cut), ["words_removed"]);
      const { sentences, blanks, lines, exhibits, words: held } = await readAs(w, cut);
      assert.deepEqual([sentences, blanks, lines, exhibits, held.gone], [[], [], [], [], "expunged"]);
      const { text: waiting } = await prepare(w, await start(), PLEASE);
      await w.done("ann", declareStake, { says: own });
      assert.deepEqual(await refusals(w, waiting), [{ code: "words_accuse", sentences: [own], blanks: [] }]);
      await w.done("ann", declareStake, { says: null });
      givenOf(w).unread = true;
      assert.deepEqual(await told(waiting), ["stake_unread"]);
    },

  // canon:343836 — A write over a stale base is never silently applied
  "nobody approves a text of which something moved since they read it, and one approved is told to have moved": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, await harbour(w));
    const { text, seen } = await prepare(w, action, PLEASE);
    const laws = [{ law: null, level: "local", citation: words("§ 4"), norm: null }] as never;
    await changed(w, action, "laws", { laws });
    assert.equal(
      await w.refused("ann", approveText, {
        text,
        seen,
        credit: { level: "team" },
        stays: [],
        details: [],
        listsNobody: [],
      }),
      "text_moved",
    );
    assert.equal((await readAs(w, text)).basisMoved, true);
    await approve(w, text);
    assert.deepEqual(await told(w, "ann"), [[text, "approved_unsent"]]);
    await changed(w, action, "laws", { laws: [] });
    assert.deepEqual(await told(w, "ann"), [[text, "approved_basis_moved"]]);
    assert.equal(
      await w.refused("ann", approveText, {
        text,
        seen,
        credit: { level: "name", name: "ann" },
        stays: [],
        details: [],
        listsNobody: [],
      }),
      "accepted",
    );
  },

  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
  "a member who sees less reads that something is withheld, approves nothing that rests on it, and loses none of it":
    async (state, env) => {
      const w = world(state, env);
      const theirs = await oneOfEach(w, { project: DUES });
      const action = await opened(w, theirs.office, { tier: "file_with_caution" }, { project: null });
      const broke = "The City of Port Ellery published no lease in May.";
      const cited = { marks: [mark(broke, { cites: [{ determination: theirs.determination }] })] };
      const { text, sentences } = await prepare(w, action, `${broke} ${PLEASE}`, cited);
      assert.deepEqual([codes(sentences[0]), sentences[0]?.cites], [[], [{ determination: theirs.determination }]]);
      await approve(w, text);
      const dee = await readAs(w, text, "dee");
      assert.deepEqual(
        [dee.sentences[0]?.faults, dee.sentences[0]?.cites, dee.withheld],
        [null, [{ withheld: 0 }], true],
      );
      assert.deepEqual(
        dee.approvals.map((one) => [one.gone, one.file, one.text]),
        [["withheld", null, null]],
      );
      assert.ok(!JSON.stringify(dee).includes(theirs.determination));
      const refused = await refusals(w, text, "dee");
      assert.deepEqual(refused, [{ code: "text_withheld", sentences: [broke], blanks: [] }]);
      // Given back as it was read, what she can't see stays with the sentence she moved.
      const moved = { marks: [mark(broke, { cites: [{ withheld: 0 }] })], who: "dee" } as const;
      await revise(w, text, `${PLEASE} ${broke}`, moved);
      const ann = await readAs(w, text);
      assert.deepEqual(ann.sentences[1]?.cites, [{ determination: theirs.determination }]);
      // Of an action she may not see at all, no act and no list tells her anything.
      const hidden = await opened(w, theirs.office, {}, { project: DUES });
      const { text: unknown, seen } = await prepare(w, hidden, PLEASE);
      const credit = { level: "team" } as const;
      const answers = [
        await w.refused("bo", readOutgoing, { text: unknown, version: null }),
        await w.refused("bo", approveText, { text: unknown, seen, credit, stays: [], details: [], listsNobody: [] }),
        await w.refused("bo", prepareText, { action: hidden, purpose: OWN, states: says(PLEASE) }),
      ];
      assert.deepEqual(answers, ["text_unknown", "text_unknown", "action_unknown"]);
      const page = { project: null, unsent: false, after: null, limit: 10 };
      const lists = [
        await w.done("bo", texts, { ...page, action: hidden }),
        await w.done("bo", texts, { ...page, action: null }),
      ];
      assert.deepEqual(
        lists.map(({ items }) => items.map((one) => one.text)),
        [[], [text]],
      );
      assert.deepEqual(textsOfAction(filingsOf(w), await w.as("bo"), hidden), []);
    },

  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "an approved file is kept from whom something it prints is, and from nobody for what its action took up since":
    async (state, env) => {
      const w = world(state, env);
      const theirs = await oneOfEach(w, { project: DUES });
      const start = () => opened(w, theirs.office, { tier: "file_with_caution" }, { project: null });
      const read = async (text: string, who: Who) =>
        (await readAs(w, text, who)).approvals.map((one) => [one.gone, one.file === null]);
      const action = await start();
      const { text } = await prepare(w, action, PLEASE);
      await approve(w, text, "dee");
      await changed(w, action, "rests", resting(theirs.determination));
      assert.deepEqual([await read(text, "dee"), await read(text, "bo")], [[[null, false]], [[null, false]]]);

      // The day an answer is asked by goes by a meeting that only some may see.
      const dated = await start();
      const { event } = await meetingIn(w, "2027-01-15", [DUES]);
      const states = beforeEvent(event) as never;
      const { clock } = await w.done("ann", stateClock, { action: dated, entry: null, states });
      const { text: asking } = await prepare(w, dated, PLEASE, { answerBy: clock.clock });
      const { approval } = await approve(w, asking);
      assert.ok(approval.file?.lines.some((one) => one.line === "answer_by"));
      assert.deepEqual([await read(asking, "ann"), await read(asking, "dee")], [[[null, false]], [["withheld", true]]]);
    },

  // canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
  // canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
  "an approved file says what stood as it was approved, checks against its stamp, and has the fingerprint of its words":
    async (state, env) => {
      const w = world(state, env);
      const mine = await oneOfEach(w);
      givenOf(w).stake = "Two of us rent a berth.";
      const given = {
        ...resting(mine.determination),
        tier: "file_with_caution",
        stake: words("Ann rents a berth."),
      } as const;
      const action = await opened(w, mine.office, given);
      const day = await answerBy(w, action, "2027-01-15");
      const purpose = { for: "account", audience: "the_office" } as const;
      const { text } = await prepare(w, action, "Caf\u0065\u0301 leases:\r\nplease answer.", {
        purpose,
        answerBy: day,
      });
      const { approval } = await approve(w, text);
      assert.ok(approval.file !== null && approval.text !== null);
      assert.deepEqual(JSON.parse(approval.text), approval.file);
      assert.deepEqual(
        [approval.stamp.sha256, approval.stamp.matterStake, approval.fingerprint],
        [
          sha256(approval.text),
          { says: "Two of us rent a berth.", since: at(START) },
          sha256("Caf\u00e9 leases:\nplease answer."),
        ],
      );
      const lines = (file: OutgoingFile | null) =>
        file?.lines.map((one) => (one.line === "discloses" ? one.what.discloses : one.line));
      const printed = ["stake", "advice", "checked_not_published", "may_be_quoted", "answer_by"];
      assert.deepEqual([lines(approval.file), approval.file.exhibits.length > 0], [printed, true]);

      const { text: same } = await prepare(w, action, "Caf\u00e9 leases:\nplease answer.", { purpose, answerBy: day });
      assert.equal((await approve(w, same, "bo")).approval.fingerprint, approval.fingerprint);
      // What moved since changes nothing of what was approved.
      givenOf(w).stake = null;
      await changed(w, action, "stake", { stake: null });
      const [still] = (await readAs(w, text)).approvals;
      assert.deepEqual([still?.text, still?.stamp], [approval.text, approval.stamp]);
      const [now] = (await approve(w, text)).text.approvals.slice(-1);
      assert.deepEqual([lines(now?.file ?? null)?.[0], now?.stamp.matterStake], ["advice", null]);
      assert.equal(
        await w.refused("ann", approveText, {
          text,
          seen: (await readAs(w, text)).seen,
          credit: { level: "name", name: "bo" },
          stays: [],
          details: [],
          listsNobody: [],
        }),
        "credit_not_yours",
      );
    },

  // canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
  // canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
  "a text begun from a template keeps where each blank was filled from, and says when a later version is in use":
    async (state, env) => {
      const w = world(state, env);
      const laws = [{ law: null, level: "local", citation: words("Port Ellery Bylaw 9"), norm: null }] as never;
      const action = await opened(w, await harbour(w), { laws });
      const from = "To the {{addressee_role}}, under {{laws}}: {{records}}, for {{contact}}.";
      const made = {
        of: { title: "Asking", kind: "records_request", use: "send", purpose: "action", profiles: null },
        ...{ words: words(from), notes: null, from: null, inUse: true },
      } as const;
      const { template } = await w.done("ann", writeTemplate, made);
      const start = { template, version: 1 };
      const states = { ...says(""), words: start, fills: { records: " every lease " } };
      const { text } = await w.done("ann", prepareText, { action, purpose: OWN, states });
      const filled = (shown: typeof text) =>
        shown.blanks.map((one) => [one.name, one.value === null ? one.why : one.value, one.value !== null && one.from]);
      const role = text.blanks[0];
      const office = role?.value === "Harbour Master" ? role.from : null;
      const recorded = [
        ["addressee_role", "Harbour Master", office],
        ["laws", "Port Ellery Bylaw 9", [action]],
        ["records", "every lease", "member"],
        ["contact", "yours_to_fill", false],
      ];
      assert.deepEqual([filled(text), text.template], [recorded, { ...start, since: "current", needsReview: false }]);
      const sentence = "To the Harbour Master, under Port Ellery Bylaw 9: every lease, for {{contact}}.";
      assert.equal(text.sentences[0]?.words, sentence);

      // Given back as they were read, the values keep what they were read from; the member's own begin with them.
      const fills = {
        addressee_role: "Harbour Master",
        laws: "Port Ellery Bylaw 9",
        records: "every permit",
        contact: "our post box",
      };
      const next = await revise(w, text.text, from, { fills });
      assert.deepEqual(
        filled(next).map((one) => one[2]),
        [office, [action], "member", "member"],
      );
      await w.done("bo", writeTemplate, { ...made, of: { template }, from: start });
      assert.deepEqual((await readAs(w, text.text)).template, { ...start, since: "later_version", needsReview: false });

      const refused = async (given: object) =>
        w.refused("ann", prepareText, { action, purpose: OWN, states: { ...says(PLEASE), ...given } });
      const codesOf = [
        await refused({ words: { template: "none", version: 1 } }),
        await refused({ words: { template: "TPL-test-bylaw-complaint", version: 1 } }),
        await refused({ words: words("To {{whom}}.") }),
        await refused({ language: "not a language" }),
        await refused({ answerBy: "CLOCK-2026-aaaaaaaaaaaaaaaa" }),
        await refused({ marks: [mark("Another sentence.")] }),
        await refused({ fills: { records: "  " }, words: words("On {{records}}.") }),
      ];
      assert.deepEqual(codesOf, [
        ...["template_unknown", "template_not_offered", "blank_unknown", "language_malformed", "clock_unknown"],
        ...["sentence_unknown", "text_malformed"],
      ]);
    },

  // canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
  "a partner's signature is recorded for words a member here approved, once, as that partner's own": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const partner = await entity(w, "institution", "Harbour Friends");
    const other = await entity(w, "institution", "Boat Society");
    const partners = [{ role: words("They sign too."), of: partner }] as never;
    const action = await opened(w, await harbour(w), { partners });
    const { text } = await prepare(w, action, PLEASE);
    const held = { account: words("They wrote that they approved it.") };
    const sign = (given: object = {}) =>
      w.ask("bo", recordSignatory, { text, of: partner, fingerprint: sha256(PLEASE), held, ...given });
    const code = async (given: object = {}) => {
      const answer = await sign(given);
      return answer.ok ? "accepted" : answer.code;
    };
    assert.equal(await code(), "not_approved");
    await approve(w, text);
    assert.deepEqual(
      [
        await code({ of: other }),
        await code({ fingerprint: sha256("Other words.") }),
        await code({ held: { document: "INFO-2026-aaaaaaaaaaaaaaaa" } }),
      ],
      ["not_a_partner", "fingerprint_differs", "document_unknown"],
    );
    const stranger = await sign({ of: other });
    assert.deepEqual(stranger.ok ? null : stranger.items, [other]);
    const { signatory } = value(await sign());
    assert.deepEqual(
      [signatory.of, String(signatory.by), (await readAs(w, text)).signatories],
      [partner, "bo", [signatory]],
    );
    assert.equal(await code(), "too_many");
  },

  // canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "the notice of a hold is stamped for the project it is on, carries its draft's mark, and is kept nowhere": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    givenOf(w).stake = "Two of us rent a berth.";
    const action = await opened(w, await harbour(w));
    const { hold } = await w.done("ann", placeHold, {
      on: { action },
      why: words("They wrote of a suit."),
      from: null,
      dispute: words("The berths."),
      tell: [],
    });
    const drafted = { draft: newDraftId(w.randomness), edited: true };
    const ask = {
      hold: hold.hold,
      words: { words: "Keep every letter.", drafted },
      language: "en",
      credit: { level: "team" },
    } as const;
    assert.equal((await w.done("ann", holdNotice, { ...ask, words: null })).file, null);
    const accusing = { words: "Keep every letter. The office broke the law.", drafted: null };
    assert.equal(await w.refused("ann", holdNotice, { ...ask, words: accusing }), "words_accuse");
    const { file } = await w.done("ann", holdNotice, ask);
    assert.ok(file !== null);
    assert.deepEqual(
      [file.stamp.sha256, file.stamp.matterStake?.says, file.drafted, file.text.includes('"edited":true')],
      [sha256(file.text), "Two of us rent a berth.", drafted, true],
    );
    assert.deepEqual(w.keeps(FILINGS_PACKAGE, "Keep every letter."), []);
    await w.done("ann", releaseLitigationHold, { hold: hold.hold, why: words("It was settled.") } as never);
    assert.equal(await w.refused("ann", holdNotice, ask), "hold_over");
    assert.equal(
      await w.refused("ann", holdNotice, { ...ask, hold: id("LHOLD-2026-aaaaaaaaaaaaaaaa") }),
      "hold_not_found",
    );
  },
});
