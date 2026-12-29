// Civicsmith's own statement in a letter: that it stands there whole or not at all, how it stands as the evidence and the
// cases move, and what of it goes with a document.
import assert from "node:assert/strict";
import { passageText } from "@civicsmith/intake-text";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { type Id } from "@civicsmith/kernel-grammar";
import { RECORD_PACKAGE } from "@civicsmith/kernel-record";
import type { StatementKept } from "@civicsmith/slice-action";
import { determinationOf } from "@civicsmith/slice-determinations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, value, type World } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { bring } from "@civicsmith/world/intake-capture";
import { PART, stateInCase } from "@civicsmith/world/stated-cases";
import { determinationsOf } from "@civicsmith/world-actions";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { judged } from "@civicsmith/world-determinations/cases";
import { FILINGS_PACKAGE, statementOutside } from "../../contract.ts";
import { statementsOpened } from "./cited.ts";
import { approve, prepare, readAs, refusals, revise, send } from "./saying.ts";
import { filingsOf, opened, world } from "./world.ts";

const LETTER = "We write about the lease. {{statement}} Please answer us in writing.";
/** What an action carries of a determination, and rests on. */
const carrying = (
  { determination, norm }: { readonly determination: string; readonly norm: string },
  gave: StatementKept["gave"],
) => ({
  ...{ tier: "file_freely" as const, rests: [{ on: { determination }, as: "rests_on" }] as never },
  states: [{ determination, norm, portion: null, gave, part: PART }] as never,
});
const codesOf = async (w: World, text: string) => (await refusals(w, text)).map(({ code }) => code);

export const Cases = casesObject({
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
  "a statement stands in a letter whole, as Civicsmith's, for as long as a case states the same": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    await statementsOpened(w, one, one.determination);
    const action = await opened(w, one.office, carrying(one, "not_followed"), { kind: "bylaw_complaint" });
    const { text, ...first } = await prepare(w, action, LETTER);
    const [placed] = first.statements;
    const said = placed?.says ?? "";
    assert.ok(
      said.startsWith("Civicsmith states what the evidence shows: ") && said.includes("was not followed."),
      said,
    );
    // None of it is a sentence of the member's, though a member's that began so would be refused.
    assert.deepEqual(
      first.sentences.map(({ words, accuses, pointed }) => [words, accuses, pointed]),
      [
        ["We write about the lease.", [], []],
        ["Please answer us in writing.", [], []],
      ],
    );
    assert.deepEqual(
      [placed?.stands, placed?.statedBy, await codesOf(w, text)],
      ["no_case", null, ["statement_not_current"]],
    );

    const takenBack = stateInCase(w, one);
    assert.deepEqual((await readAs(w, text)).statements[0]?.stands, "stands");
    const { approval } = await approve(w, text);
    assert.equal(approval.file?.words, `We write about the lease.\n\n${said}\n\nPlease answer us in writing.`);
    assert.deepEqual(approval.file?.statements, [{ as: "civicsmith_states", words: said }]);
    assert.ok(approval.file.exhibits.some(({ piece }) => placed?.from.includes(piece.document)));
    // A search of the team's texts reads the bundle alone, and finds nothing of it there.
    assert.ok(w.keeps(FILINGS_PACKAGE, said).length > 0);
    assert.deepEqual(w.keeps(RECORD_PACKAGE as never, "what the evidence shows"), []);

    const given = async () => {
      const now = await readAs(w, text);
      return [now.approvals[0]?.gone, now.approvals[0]?.file === null, now.statements[0]?.stands, now.basisMoved];
    };
    assert.deepEqual(await given(), [null, false, "stands", false]);
    takenBack();
    assert.deepEqual(await given(), ["statement_moved", true, "no_case", true]);
    const items = await w.items("ann", FILINGS_PACKAGE);
    assert.deepEqual(
      items.map((it) => it.summary.code),
      ["approved_basis_moved"],
    );
    // Held again, the same approval gives its file, with nobody's act.
    stateInCase(w, one);
    assert.deepEqual(await given(), [null, false, "stands", false]);
    // A packet waits for no case, and is told the same words.
    const of = { determination: one.determination, norm: one.norm as never, portion: null };
    assert.equal(value(statementOutside(filingsOf(w), await w.as("ann"), of)).says, said);
  },
  // canon:eaw7h9 — Where Civicsmith's statement in a letter already sent has changed since, the letter's page shows both, and nobody has to write again
  "one that moved is approved no more, and a letter already sent shows both": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w, { outcome: "compliant" });
    await statementsOpened(w, one, one.determination);
    const action = await opened(w, one.office, carrying(one, "followed"));
    // That a rule was followed needs no case.
    const [sent, kept] = [await prepare(w, action, LETTER), await prepare(w, action, LETTER)];
    const said = sent.statements[0]?.says;
    await approve(w, sent.text);
    await approve(w, kept.text);
    const { event, office, rule, question } = one;
    const findings = [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: question }] as const;
    await send(w, sent.text, 1, (await bring(w, `We write about the lease. ${said}`)).document);
    await judged(w, { event, office, rule, findings }, "noncompliant");
    await statementsOpened(w, one, one.determination);
    const [went, waits] = [await readAs(w, sent.text), await readAs(w, kept.text)];
    for (const { statements } of [went, waits]) {
      assert.deepEqual([statements[0]?.stands, statements[0]?.says], ["moved", said]);
      assert.ok(statements[0]?.now?.includes("was not followed."), statements[0]?.now ?? "none");
    }
    assert.deepEqual([went.approvals[0]?.gone, waits.approvals[0]?.gone], [null, "statement_moved"]);
    assert.deepEqual(await codesOf(w, kept.text), ["statement_not_current"]);
    // The action carries another outcome than the evidence shows now, so a new version is given none.
    const next = await revise(w, kept.text, LETTER);
    assert.deepEqual([next.statements, next.blanks.map(({ value: it }) => it)], [[], [null]]);
    assert.deepEqual(await codesOf(w, kept.text), ["blank_open"]);
  },
  // canon:e9fb6a
  "with none to place the blank reads as nothing, and what a letter names tells nothing of what is withheld": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    for (const outcome of ["compliant", "noncompliant"] as const) {
      const one = await oneOfEach(w, { outcome });
      const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as never;
      const action = await opened(w, one.office, { rests, tier: "file_freely" });
      const { text, ...read } = await prepare(w, action, "What we ask.\n\n{{statement}}\n\nBy this rule: {{norms}}.");
      assert.deepEqual([read.statements, await codesOf(w, text)], [[], []]);
      const { file } = (await approve(w, text)).approval;
      const { citation } = one.rule as unknown as { readonly citation: string };
      assert.equal(file?.words, `What we ask.\n\nBy this rule: ${citation}.`);
      assert.deepEqual(file?.statements, []);
    }
  },
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a statement goes with a document whose amount it gives, and not with one by which a day is only known": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    await statementsOpened(w, one, one.determination);
    stateInCase(w, one);
    const action = await opened(w, one.office, carrying(one, "not_followed"));
    const { text, statements } = await prepare(w, action, LETTER);
    const said = statements[0]?.says ?? "";
    await approve(w, text);
    const went = await bring(w, `We write about the lease.\n\n${said}\n\nPlease answer us in writing.`);
    await send(w, text, 1, went.document);
    const { norms } = value(determinationOf(determinationsOf(w), await w.as("ann"), one.determination));
    const laid = norms.flatMap(({ answers }) => answers.flatMap((it) => it.laid));
    const amounts = laid.filter((it) => it.pieces.length > 0).map((it) => it.pieces[0]?.document as Id<string>);
    assert.ok(amounts.length > 0 && said.includes("GBP"), said);
    const words = async () => {
      const whole = { kind: "document", ref: "document" } as const;
      const read = value(passageText(textKeepingOf(w), await w.as("ann"), went.document, whole));
      return read.parts.map((part) => part.text).join("\n\n");
    };
    const expunge = async (document: string) => {
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
      await w.settle();
      await w.pass(DAY);
      await w.settle();
    };
    const given = (await readAs(w, text)).statements[0]?.from ?? [];
    const stays: string[] = [];
    for (const document of given) {
      await expunge(document);
      const now = await readAs(w, text);
      if (now.statements[0]?.says !== null) {
        stays.push(document);
        continue;
      }
      assert.ok(amounts.includes(document as Id<string>));
      const [approval] = now.approvals;
      assert.deepEqual([approval?.file, approval?.gone, approval?.left?.statements], [null, "expunged", []]);
      assert.deepEqual(w.keeps(FILINGS_PACKAGE, "what the evidence shows"), []);
      const left = await words();
      assert.ok(!left.includes("evidence shows") && left.includes("Please answer us"), left);
      break;
    }
    assert.ok(stays.length < given.length, "the paper that gives the amount is among them");
  },
});
