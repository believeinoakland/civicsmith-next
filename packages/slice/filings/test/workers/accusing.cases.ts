// Words of the team's own that say whether somebody followed a rule: where they are refused, what a quotation of them may
// come from, and what of a text isn't the team's own. And of which day a text says that an act was.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { newDraftId } from "@civicsmith/kernel-work";
import type { ActionId } from "@civicsmith/slice-action";
import { type PieceAsked, recordObservation } from "@civicsmith/slice-content";
import { writeTemplate } from "@civicsmith/slice-filing-templates";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import { judged } from "@civicsmith/world-determinations/cases";
import { beforePreparing, reviseText, type SentenceMark, takeBackApproval, wordsAccusing } from "../../contract.ts";
import { codes, letter, mark, statementsOpened } from "./cited.ts";
import { approve, OWN, prepare, readAs, refusals, says, send } from "./saying.ts";
import { filingsOf, opened, words, world } from "./world.ts";

const resting = (determination: string) => ({
  ...{ tier: "file_freely" as const },
  rests: [{ on: { determination }, as: "rests_on" }] as never,
});
const AUDITED = "The office violated section 4 of the bylaw.";
const QUOTED = `The auditor wrote: "${AUDITED}"`;
/** A determination whose act is shown by these pieces. */
const shown = (
  w: World,
  one: OneOfEach,
  shownBy: readonly PieceAsked[],
  {
    event = one.event,
    outcome = "noncompliant",
  }: { readonly event?: string; readonly outcome?: "noncompliant" | "unclear" } = {},
) =>
  judged(
    w,
    {
      ...{ project: one.project, event, office: one.office, rule: one.rule, shownBy },
      findings: [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: one.question }],
    },
    outcome,
  );
/** One whose act is shown by an auditor's paper that accuses. */
const audited = async (w: World, one: OneOfEach) =>
  shown(w, one, [await passage(w, (await bring(w, AUDITED)).document, 0)]);
/** What accuses in each sentence of a text of an action. */
async function accusing(w: World, action: ActionId, text: string, marks: readonly SentenceMark[] = [], more = {}) {
  return (await prepare(w, action, text, { marks, ...more })).sentences.map((one) => one.accuses);
}

/** What accuses in a sentence that cites these. */
const foundIn =
  (w: World, action: ActionId) =>
  async (text: string, cites: SentenceMark["cites"] = []) =>
    (await accusing(w, action, text, [mark(text, { cites })])).flat();

export const Cases = casesObject({
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  // canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  "words that a rule was broken or followed are refused however they are stated, and nothing resolves them": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const action = await opened(w, one.office, resting(one.determination));
    const said = [
      ["You VIOLATED\nthe ordinance.", "fact", ["VIOLATED"]],
      ["Is the clerk in breach of the bylaw?", "question", ["breach"]],
      ["We think that you complied with the bylaw.", "opinion", ["complied with the bylaw"]],
      ["Civicsmith's record clearly shows that no lease was published.", "fact", ["Civicsmith's record clearly shows"]],
      ["The minutes show no vote.", "fact", []],
      ["The porter told me that no vote was held.", "own_doing", []],
    ] as const;
    const text = said.map(([each]) => each).join("\n\n");
    const marks = said.map(([each, as]) => mark(each, { as }));
    for (const language of ["en", "es"])
      assert.deepEqual(
        await accusing(w, action, text, marks, { language }),
        said.map(([, , found]) => found),
      );
    const [[broke]] = said;
    const drafted = { words: "It is so.", drafted: { draft: newDraftId(w.randomness), edited: true } } as never;
    const resolved = (stands: ReturnType<typeof words>) => ({ marks: [mark(broke, { resolved: { stands } })] });
    const { text: mine, seen } = await prepare(w, action, broke, resolved(words("It is so.")));
    assert.deepEqual(await refusals(w, mine), [{ code: "words_accuse", sentences: [broke], blanks: [] }]);
    // A reason is the member's own, never a machine's draft.
    const states = says(broke, resolved(drafted));
    assert.equal(await w.refused("ann", reviseText, { text: mine, seen, states }), "arguments_malformed");
    const back = { text: mine, version: 1, reason: drafted };
    assert.equal(await w.refused("ann", takeBackApproval, back), "arguments_malformed");
  },

  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  "a quotation stands where something its sentence cites has its words": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const determination = await audited(w, one);
    const action = await opened(w, one.office, resting(one.determination));
    const reply = await bring(w, "Dear Ann,\n\nWe breached the charter, and are sorry.");
    const received = await letter(w, action, "2026-05-20", {
      ...{ is: "received", saidBy: "addressee", came: "to_us", held: { document: reply.document } },
    });
    const answered = 'You wrote: "We breached the charter, and are sorry."';
    const bare = `The auditor wrote that ${AUDITED}`;
    const found = foundIn(w, action);
    assert.deepEqual(
      [
        await found(QUOTED),
        await found(QUOTED, [{ entry: received }]),
        await found(QUOTED, [{ determination }]),
        await found(bare, [{ determination }]),
        await found(answered, [{ entry: received }]),
      ],
      [["violated"], ["violated"], [], ["violated"], []],
    );

    // Words of no text here are judged by what whoever asks says may be quoted.
    const ann = await w.as("ann");
    const judge = (given: readonly string[]) => wordsAccusing(filingsOf(w), ann, QUOTED, () => given);
    assert.deepEqual([judge([])?.map((each) => each.words), judge([AUDITED])], [["violated"], []]);
  },

  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  "a quotation of the team's own letter, or of what a member saw, never stands, though a determination rests on it":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const determination = await audited(w, one);
      const action = await opened(w, one.office, resting(one.determination));
      const found = foundIn(w, action);
      const { text } = await prepare(w, action, QUOTED, { marks: [mark(QUOTED, { cites: [{ determination }] })] });
      await approve(w, text);
      const own = await bring(w, QUOTED);
      await send(w, text, 1, own.document);
      const mine = await shown(w, one, [await passage(w, own.document, 0)]);
      assert.deepEqual(await found(QUOTED, [{ determination: mine }]), ["violated"]);
      const seen = { observedAt: "2026-12-01", where: null, basis: "I stood there.", relays: null, project: null };
      const stated = { words: AUDITED, draft: null, ...seen } as never;
      const { observation, address } = await w.done("ann", recordObservation, stated);
      const account = await shown(w, one, [{ document: observation, address }]);
      assert.deepEqual(await found(QUOTED, [{ determination: account }]), ["violated"]);
    },

  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  // canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
  "a letter of the team's own that no text here sent is quoted as nobody's, nor is a copy of it or a reply that holds it":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const action = await opened(w, one.office, resting(one.determination));
      const found = foundIn(w, action);
      const CLAIM = "The council violated the charter.";
      const quote = `The paper says: "${CLAIM}"`;
      const own = `Dear clerk,\n\n${CLAIM}\n\nPlease answer us by Friday.`;
      // The same file is held twice where the first was limited to a project.
      const twin = await bring(w, own, { limitedTo: [TIPS] });
      const mine = await bring(w, own);
      const copy = await bring(w, `${own.replace("violated the", "violated\nthe")}\n\nPage 1`);
      const other = await bring(w, `The auditor's yearly paper on what the city did.\n\n${CLAIM}`);
      const on: string[] = [];
      for (const { document } of [mine, twin, copy, other])
        on.push(await shown(w, one, [await passage(w, document, 1)]));
      const all = async () => {
        const each = [];
        for (const determination of on) each.push((await found(quote, [{ determination }])).length > 0);
        return each;
      };
      assert.deepEqual(await all(), [false, false, false, false]);
      await letter(w, action, "2026-05-10", { held: { document: mine.document } });
      assert.deepEqual(await all(), [true, true, true, false]);

      const LATER = "The mayor breached the charter.";
      const reply = await bring(
        w,
        `We breached the bylaw, and are sorry.\n\nYou wrote:\n\n> The mayor breached\n> the charter.\n\n${own}`,
      );
      const entry = await letter(w, action, "2026-05-20", {
        ...{ is: "received", saidBy: "addressee", came: "to_us", held: { document: reply.document } },
      });
      assert.deepEqual(
        [await found(quote, [{ entry }]), await found('They wrote: "We breached the bylaw."', [{ entry }])],
        [["violated"], []],
      );
      // What was sent the day the reply came may stand in it, though recorded after it; what was sent later quotes it.
      const told = async (on: string, account: string) => letter(w, action, on, { held: { account: words(account) } });
      await told("2026-05-20", LATER);
      await told("2026-05-21", 'You wrote: "We breached the bylaw, and are sorry."');
      assert.deepEqual(
        [
          await found(`They wrote: "${LATER}"`, [{ entry }]),
          await found('They wrote: "The mayor breached > the charter."', [{ entry }]),
          await found('They wrote: "We breached the bylaw."', [{ entry }]),
        ],
        [["breached"], ["breached"], []],
      );
      // Whoever judges words of no text here gives each text with its document, and is answered alike.
      const ann = await w.as("ann");
      const judge = (document: Id<string>, text: string) =>
        (wordsAccusing(filingsOf(w), ann, quote, () => [{ document, text }], action) ?? []).length > 0;
      assert.deepEqual(
        [mine, copy, reply, other].map(({ document }) => judge(document, own)),
        [true, true, true, false],
      );
      // A copy of a letter that a text of another action sent, by the words of that text.
      const elsewhere = await opened(w, one.office, resting(on[3] ?? ""));
      const cites = [mark(quote, { cites: [{ determination: on[3] ?? "" }] })];
      const { text, words: sent } = await prepare(w, elsewhere, quote, { marks: cites });
      await approve(w, text);
      const scan = "We changed this by hand.\n\nThe clerk broke the bylaw.";
      await send(w, text, 1, (await bring(w, scan)).document);
      const theirs = await bring(w, `${sent.words}\n\nPage 1`);
      assert.deepEqual(
        await found(quote, [{ determination: await shown(w, one, [await passage(w, theirs.document, 0)]) }]),
        ["violated"],
      );
      // And by those of the paper that was sent, which may differ from the text.
      const paper = await bring(w, `${scan}\n\nPage 1`);
      const onPaper = await shown(w, one, [await passage(w, paper.document, 1)]);
      assert.deepEqual(await found('The paper says: "The clerk broke the bylaw."', [{ determination: onPaper }]), [
        "broke the bylaw",
      ]);
      const both = await bring(w, `We answer both of your letters.\n\n${sent.words}`);
      const answer = { is: "received", saidBy: "addressee", came: "to_us", held: { document: both.document } };
      const next = await opened(w, one.office, resting(one.determination));
      const answered = await letter(w, next, "2026-06-01", answer);
      assert.deepEqual(await foundIn(w, next)(quote, [{ entry: answered }]), ["violated"]);

      // The same of a letter that another action says was sent, with no text, held by a file with other bytes.
      const MORE = "The board broke the bylaw.";
      const plain = `Dear board,\n\n${MORE}\n\nPlease answer us by Monday.`;
      const again = await bring(w, `${plain}\n\nPage 1`);
      const judged = async () => {
        const determination = await shown(w, one, [await passage(w, again.document, 1)]);
        return foundIn(w, next)(`The paper says: "${MORE}"`, [{ determination }]);
      };
      assert.deepEqual(await judged(), []);
      await letter(w, elsewhere, "2026-05-28", { held: { document: (await bring(w, plain)).document } });
      assert.deepEqual(await judged(), ["broke the bylaw"]);
      const beneath = await bring(w, `We were late, and broke the rule.\n\n${plain}`);
      const late = await letter(w, next, "2026-06-01", { ...answer, held: { document: beneath.document } });
      await letter(w, elsewhere, "2026-06-02", {
        held: { account: words('You wrote: "We were late, and broke the rule."') },
      });
      assert.deepEqual(
        [
          await foundIn(w, next)(`They wrote: "${MORE}"`, [{ entry: late }]),
          await foundIn(w, next)('They wrote: "We were late, and broke the rule."', [{ entry: late }]),
        ],
        [["broke the bylaw"], []],
      );
    },

  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "whoever may not see what a quotation is of is told that this can't be told, and not that it accuses": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w, { project: DUES });
    const determination = await audited(w, one);
    const action = await opened(w, one.office, { tier: "file_freely" }, { project: null });
    const { text } = await prepare(w, action, QUOTED, { marks: [mark(QUOTED, { cites: [{ determination }] })] });
    const read = async (who: Who) => (await readAs(w, text, who)).sentences.map((each) => each.accuses);
    assert.deepEqual([await read("ann"), await read("dee")], [[[]], [null]]);
    assert.deepEqual(await refusals(w, text, "dee"), [{ code: "text_withheld", sentences: [QUOTED], blanks: [] }]);
  },

  // canon:ba1qzw — To an uninvited member, a hidden project is not visible at all
  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  "a letter of a hidden project refuses a quotation to those who see it, and is as none to anybody else": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w, { project: DUES });
    const determination = await audited(w, one);
    const hidden = await opened(w, one.office, resting(determination), { project: DUES });
    const { text, words: sent } = await prepare(w, hidden, QUOTED, {
      marks: [mark(QUOTED, { cites: [{ determination }] })],
    });
    const action = await opened(w, one.office, { tier: "file_freely" }, { project: null });
    const own = await bring(w, `${AUDITED}\n\nPlease answer us.`);
    const reads: string[] = [];
    const answer = async (document: Id<string>) => {
      const reply = { is: "received", saidBy: "addressee", came: "to_us", held: { document } };
      const entry = await letter(w, action, "2026-06-01", reply);
      reads.push((await prepare(w, action, QUOTED, { marks: [mark(QUOTED, { cites: [{ entry }] })] })).text);
    };
    await answer(own.document);
    await approve(w, text);
    await send(w, text, 1, (await bring(w, "A scan that nobody can read.")).document);
    await letter(w, hidden, "2026-05-10", { held: { document: own.document } });
    await answer((await bring(w, `We got this:\n\n${sent.words}`)).document);
    // One that the hidden action says was sent with no text.
    await answer((await bring(w, `We got this too:\n\n${AUDITED}\n\nPlease answer us.`)).document);
    const all = async (who: Who) => {
      const found = [];
      for (const each of reads) found.push((await readAs(w, each, who)).sentences.map(({ accuses }) => accuses));
      return found;
    };
    assert.deepEqual(
      [await all("ann"), await all("dee")],
      [
        [[["violated"]], [["violated"]], [["violated"]]],
        [[[]], [[]], [[]]],
      ],
    );
  },

  // canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
  // canon:e9fb6a — Where a law asks that a letter name the breach, the starter template keeps the law's heading, and no sentence says that a rule was broken
  "a passage filled in accuses until it is quoted, and a starter's heading only once every rule it names was followed":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const determination = await audited(w, one);
      const start = async (of: string) => {
        const action = await opened(w, one.office, resting(of), { kind: "bylaw_complaint" });
        const { templates } = await w.done("ann", beforePreparing, { action, purpose: OWN });
        assert.ok(templates.some((each) => each.template === STARTER));
        return action;
      };
      const starter = { template: STARTER, version: 1 };
      const lines = async (action: ActionId, from: { readonly template: string; readonly version: number }) =>
        (await prepare(w, action, "", { words: from })).sentences.flatMap((each) => each.accuses ?? ["untold"]);
      const broken = await start(determination);
      assert.deepEqual(await lines(broken, starter), ["violated"]);
      const quoting = 'What the auditor says was done: "{{act}}"';
      assert.deepEqual(await accusing(w, broken, quoting), [[]]);
      // The same words are the member's own in a template of the team's.
      const { template } = await w.done("ann", writeTemplate, {
        of: { title: "Mine", kind: "bylaw_complaint", use: "send", purpose: "action", profiles: null },
        ...{ words: words("The alleged violation, by the rule it concerns: {{norms}}."), notes: null },
        ...{ from: null, inUse: true },
      });
      assert.deepEqual(await lines(broken, { template, version: 1 }), ["violation"]);

      const kept = await oneOfEach(w, { outcome: "compliant" });
      await statementsOpened(w, kept, kept.determination);
      const followed = await opened(w, kept.office, resting(kept.determination), { kind: "bylaw_complaint" });
      assert.deepEqual(await lines(followed, starter), ["violation"]);
      const none = await opened(w, one.office, { tier: "file_freely" }, { kind: "bylaw_complaint" });
      assert.deepEqual(await lines(none, starter), []);
    },

  // canon:exh7c2 — Every world date-time is held with its precision and its zone
  "an act in the evening is written with its own day, by the blank and by the check of a sentence alike": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const { document } = await bring(w, "The harbour master let a lease.");
    const date = { value: "2026-05-02T01:30", precision: "minute", zone: "UTC" };
    const { id: event } = await w.done("ann", holdEvent, {
      ...{ kind: "discretion", status: "scheduled", where: null, concerns: [one.office], within: null },
      attestation: { testimony: { basis: "I was there.", date } },
    } as never);
    const determination = await shown(w, one, [await passage(w, document, 0)], { event, outcome: "unclear" });
    const action = await opened(w, one.office, resting(determination));
    const { blanks } = await w.done("ann", beforePreparing, { action, purpose: OWN });
    assert.equal(blanks.find((each) => each.name === "act_day")?.value, "2026-05-01");
    const said = ["The lease was let on May 1, 2026.", "The lease was let on May 2, 2026."];
    const marks = said.map((each) => mark(each, { cites: [{ determination }] }));
    const { sentences } = await prepare(w, action, said.join(" "), { marks });
    assert.deepEqual(sentences.map(codes), [[], ["sentence_fact_not_cited"]]);
  },
});
const STARTER = "TPL-test-bylaw-complaint";
