// Civicsmith's own statement in a letter: that it stands there whole or not at all, how it stands as the evidence and the
// cases move, and what of it goes with a document.
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { ruleList } from "@civicsmith/found-jurisdictions";
import { recordGiver, recordShownGenuine } from "@civicsmith/intake-sources";
import { passageText } from "@civicsmith/intake-text";
import { expungeDocument, limitToProjects } from "@civicsmith/intake-withholding";
import { type Id } from "@civicsmith/kernel-grammar";
import { RECORD_PACKAGE } from "@civicsmith/kernel-record";
import { actionOf, type OutcomeAccepted } from "@civicsmith/slice-action-keeping";
import { actNamed, determinationOf } from "@civicsmith/slice-determinations";
import { lay } from "@civicsmith/slice-norm-answers";
import { addIdentifier } from "@civicsmith/substrate-entities";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, value, type Who, type World } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { arrivedAt, bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { PART, stateInCase } from "@civicsmith/world/stated-cases";
import { entity } from "@civicsmith/world/substrate-entities";
import { determinationsOf } from "@civicsmith/world-actions";
import { type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import { judged } from "@civicsmith/world-determinations/cases";
import { beforePreparing, FILINGS_PACKAGE, type OutgoingShown, statementOutside } from "../../contract.ts";
import { approvalsHeld } from "../../src/held.ts";
import { approvalShown, latestOf } from "../../src/outgoing.ts";
import { textSeen } from "../../src/sight.ts";
import { State } from "../../src/state.ts";
import { placedShown } from "../../src/statement.ts";
import { carrying, statementsOpened } from "./cited.ts";
import { acceptedOf } from "./family.ts";
import { approve, OWN, prepare, readAs, refusals, revise, send } from "./saying.ts";
import { actionsOf, filingsOf, opened, words, world, wrote } from "./world.ts";

const LETTER = "We write about the lease. {{statement}} Please answer us in writing.";
/** An action that carries a statement that a rule was not followed, or as is said, and another beside it. */
const both = (one: OneOfEach, other: OneOfEach, gave: "followed" | "not_followed") => {
  const [mine, theirs] = [carrying(one, "not_followed"), carrying(other, gave)];
  return {
    ...mine,
    rests: [...mine.rests, ...theirs.rests] as never,
    states: [...mine.states, ...theirs.states] as never,
  };
};
const codesOf = async (w: World, text: string) => (await refusals(w, text)).map(({ code }) => code);

/** A paper that nobody gave. */
async function nobodys(w: World, text: string) {
  const { document } = await bring(w, text);
  const said = { document, arrived: arrivedAt(w, document), giver: "no_one", reason: "It lay there." } as const;
  await w.done("ann", recordGiver, said);
  return { document, extent: paragraph(0) };
}
/** Gives a thing a number that such a paper has. */
async function numbered(w: World, its: string, space: string, value: string) {
  const basis = await nobodys(w, `It has the number ${value}.`);
  await w.done("ann", addIdentifier, { entity: its, space, value, valid: null, basis } as never);
  return basis.document;
}
/** An award of the day of `oneOfEach`, by a paper that nobody gave, and of a contract whose number another such gives. */
async function awarded(w: World, label: string, number: string) {
  const contract = await entity(w, "contract", label);
  const numberIn = await numbered(w, contract, "contract", number);
  const passage = await nobodys(w, `${label} was awarded on 2026-05-01.`);
  const value = { value: "2026-05-01", precision: "day", zone: "America/Halifax" };
  const { id: event } = await w.done("ann", holdEventFound, {
    ...{ kind: "award", status: "scheduled", passage, directness: "direct", where: null, concerns: [contract] },
    ...{ within: null, date: { passage, kind: "issued", value, method: "read" } },
  } as never);
  return { event, numberIn };
}

export const Cases = casesObject({
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  "a letter about two awards of one evening says of each which it was, by what may go outside": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const { office, rule, question } = one;
    const findings = [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: question }] as const;
    const awards = [await awarded(w, "Pier repair", "2041-17"), await awarded(w, "Road repair", "2041-18")] as const;
    const [pier, road] = [
      { ...one, determination: await judged(w, { event: awards[0].event, office, rule, findings }, "noncompliant") },
      { ...one, determination: await judged(w, { event: awards[1].event, office, rule, findings }, "noncompliant") },
    ];
    for (const each of [pier, road]) {
      await statementsOpened(w, each, each.determination);
      stateInCase(w, each);
    }
    const action = await opened(w, office, both(pier, road, "not_followed"));
    const { text, statements } = await prepare(w, action, LETTER);
    const [first = "", second = ""] = statements.map(({ says }) => says ?? "");
    assert.ok(first.includes("An award of 2026-05-01, concerning Pier repair (number 2041-17)"), first);
    assert.ok(second.includes("An award of 2026-05-01, concerning Road repair (number 2041-18)"), second);
    // Once who gave a paper may not be told, the number it gives goes out of the words.
    const numberIn = awards[0].numberIn;
    const says = { document: numberIn, arrived: arrivedAt(w, numberIn), giver: "someone_new", reason: "I was there." };
    await w.done("ann", recordGiver, says as never);
    const [now, beside] = (await readAs(w, text)).statements;
    assert.deepEqual([now?.stands, beside?.stands], ["moved", "stands"]);
    assert.ok(now?.now?.includes("concerning Pier repair") && !now.now.includes("2041-17"), now?.now ?? "none");
  },
  // canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
  // canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
  "another team's case that was accepted lets a letter say it, only of what is certain to be the same act and list, and is named":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const { office, rule, question, project } = one;
      await numbered(w, office, "office", "SEAT-007");
      const { event } = await awarded(w, "Pier repair", "2041-17");
      const findings = [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: question }] as const;
      const determination = await judged(w, { event, office, rule, findings }, "noncompliant");
      const award = { ...one, determination };
      await statementsOpened(w, award, determination);
      const action = await opened(w, office, carrying(award, "not_followed"));
      const { text } = await prepare(w, action, LETTER);
      const its = { project, event: event as Id<string>, office: office as Id<string> };
      const { named } = actNamed(determinationsOf(w), its, null, null, () => true);
      const list = ruleList("port-ellery-contracts-over-50000");
      const [thing] = named.concerned;
      assert.ok(named.settles && list !== null && thing !== undefined, JSON.stringify(named));
      const theirs = { imported: "IMPE-1", finding: "INQ-9", kind: "imported_finding", edition: 1 } as const;
      const by = { team: "harbor-watch", case: "CASE-2026-bbbbbbbbbbbbbbbb", edition: 1, stake: "none_declared" };
      const states = {
        ...{ act: named, list, part: PART, reads: "not_followed", in: { ...by, findings: [theirs] } },
      } as unknown as OutcomeAccepted;
      const others: readonly OutcomeAccepted[] = [
        // The same name, day and office, and no number.
        { ...states, act: { ...named, concerned: [{ ...thing, numbers: [] }] } },
        { ...states, list: { ...states.list, sha256: "of another edition of the list" } },
        { ...states, part: null },
        { ...states, reads: "followed" },
      ];
      const stands = async () => {
        const [placed] = (await readAs(w, text)).statements;
        return [placed?.stands, placed?.statedBy];
      };
      acceptedOf(w).states = others;
      assert.deepEqual(await stands(), ["no_case", null]);
      acceptedOf(w).states = [...others, states];
      assert.deepEqual(await stands(), ["stands", { accepted: states.in }]);
      const { approval } = await approve(w, text);
      const disclosed = approval.file?.lines.flatMap((line) => (line.line === "discloses" ? [line.what] : []));
      assert.ok(
        disclosed?.some((it) => it.discloses === "another_team" && isDeepStrictEqual(it.finding, theirs)),
        JSON.stringify(disclosed),
      );
      // The team's own is given before it.
      stateInCase(w, award);
      assert.deepEqual(await stands(), ["stands", { held: "PREP-2026-aaaaaaaaaaaaaaaa" }]);
    },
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
    const heldAgain = stateInCase(w, one);
    assert.deepEqual(await given(), [null, false, "stands", false]);
    // Who sees the project without having joined it isn't told of a held one: it reads as where there is none.
    const joined = w.here.projects.get(one.project)?.joined;
    joined?.add("dee");
    const sees = await w.as("dee");
    joined?.delete("dee");
    const outside = () => {
      const seen = textSeen(State.of(filingsOf(w)), sees, text);
      assert.ok(seen !== null && !seen.eyes.takesPart());
      const of = latestOf(seen.eyes.state, seen.text);
      const [placed] = placedShown(seen.eyes, of);
      const [held] = approvalsHeld(seen.eyes.state, text as never);
      assert.ok(placed !== undefined && held !== undefined);
      const { gone, file } = approvalShown(seen.eyes, of, held);
      return [placed.stands, placed.statedBy, placed.withheld, gone, file === null];
    };
    const kept = [null, null, true, "withheld", true];
    assert.deepEqual(outside(), kept);
    heldAgain();
    assert.deepEqual(outside(), kept);
    const as = { published: { case: "CASE-2026-aaaaaaaaaaaaaaaa", edition: 1 } };
    stateInCase(w, { ...one, in: as });
    assert.deepEqual(outside(), ["stands", as, false, null, false]);
    // A packet waits for no case, and is told the same words.
    const of = { determination: one.determination, norm: one.norm as never, portion: null };
    assert.equal(value(statementOutside(filingsOf(w), await w.as("ann"), of)).says, said);
    // Limited to its project a paper may not stand outside, though the words would be the same.
    // The first that can be: a public one never is.
    for (const document of placed?.from ?? []) {
      const says = { documents: [document], projects: [one.project], reason: "It was given in confidence." };
      if ((await w.refused("ann", limitToProjects, says)) === "accepted") break;
    }
    assert.deepEqual(await given(), ["statement_moved", true, "gone", true]);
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
  // canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
  "a passage laid by a slip is no exhibit once it is laid anew, in a text prepared before that too": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    await statementsOpened(w, one, one.determination);
    const { act, norms } = value(determinationOf(determinationsOf(w), await w.as("ann"), one.determination));
    const asked = norms.flatMap(({ answers }) => answers).find(({ question }) => question === "over_limit");
    const lays = asked?.laid.find(({ is }) => is === "stands")?.asLaid;
    assert.ok(asked !== undefined && lays?.lays === "passage");
    const { of } = lays;
    const slip = await passage(w, of.document, 3);
    const layWith = (marks: typeof of.marks) =>
      w.done("ann", lay, {
        ...{ project: one.project, event: act.event ?? "", office: act.office, norm: one.norm, portion: null },
        ...{ question: asked.question, lays: { ...lays, of: { ...of, marks } }, drafted: null },
      });
    await layWith([...of.marks, slip]);
    const action = await opened(w, one.office, carrying(one, "not_followed"));
    const marked = async (text: string) =>
      (await readAs(w, text)).exhibits.some(
        ({ piece }) => piece.document === of.document && isDeepStrictEqual(piece.address, slip.address),
      );
    const { text: before } = await prepare(w, action, LETTER);
    assert.equal(await marked(before), true);
    stateInCase(w, one);
    const told = async () => [
      (await w.items("ann", FILINGS_PACKAGE)).map((it) => it.summary.code),
      (await readAs(w, before)).basisMoved,
    ];
    await approve(w, before);
    assert.deepEqual(await told(), [["approved_unsent"], false]);
    await layWith(of.marks);
    // The file approved lists it still, which the member is told until they approve one that doesn't.
    assert.deepEqual(await told(), [["approved_basis_moved"], true]);
    await approve(w, before);
    assert.deepEqual(await told(), [["approved_unsent"], false]);
    const { text: after } = await prepare(w, action, LETTER);
    assert.deepEqual([await marked(before), await marked(after)], [false, false]);
  },
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:gf3b1j — No outcome is stated outside the team on a withheld source's document before the document is shown to be genuine
  "one whose words change while its outcome stays is taken anew, and one that tells of an unnamed giver says so to the member":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      await statementsOpened(w, one, one.determination);
      stateInCase(w, one);
      const action = await opened(w, one.office, carrying(one, "not_followed"));
      const { text, ...first } = await prepare(w, action, LETTER);
      const unnamed = ({ notices }: Pick<OutgoingShown, "notices">) =>
        notices.some(({ notice }) => notice === "source_unnamed");
      assert.equal(unnamed(first), false);
      await approve(w, text);
      const { event, office, rule, question } = one;
      const findings = [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: question }] as const;
      for (const outcome of ["compliant", "noncompliant"] as const)
        await judged(w, { event, office, rule, findings }, outcome);
      await statementsOpened(w, one, one.determination);
      const moved = await readAs(w, text);
      const [placed] = moved.statements;
      assert.deepEqual(
        [placed?.stands, moved.approvals[0]?.gone, moved.approvals[0]?.file],
        ["moved", "statement_moved", null],
      );
      assert.ok(placed?.now?.includes("was not followed.") && placed.now !== placed.says, placed?.now ?? "none");
      assert.deepEqual(await codesOf(w, text), ["statement_not_current"]);
      // Nothing is asked of the action, whose outcome is as it was: a new version takes the words of now.
      const next = await revise(w, text, LETTER);
      assert.deepEqual([next.statements[0]?.stands, next.statements[0]?.says], ["stands", placed?.now]);
      assert.deepEqual(await codesOf(w, text), []);

      // The first that somebody may have given: of what the copy fetched itself nobody can be said to have.
      let paper = "";
      for (const document of next.statements[0]?.from ?? []) {
        const says = {
          document,
          arrived: arrivedAt(w, document),
          giver: "someone_new",
          reason: "I was there.",
        } as const;
        if ((await w.refused("ann", recordGiver, says)) !== "accepted") continue;
        paper = document;
        break;
      }
      assert.deepEqual((await readAs(w, text)).statements[0]?.stands, "gone");
      const genuine = { by: "issuer", who: "The City", how: "The clerk confirmed it in writing." } as const;
      await w.done("ann", recordShownGenuine, { document: paper, shown: genuine, reason: "I asked." } as never);
      const again = await readAs(w, text);
      assert.deepEqual([again.statements[0]?.stands, unnamed(again)], ["stands", true]);
    },
  // canon:m3nb22 — A count is a disclosure
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "who may not see a statement that the action takes up is not told that it did, by a page, a blank or a refusal":
    async (state, env) => {
      const w = world(state, env);
      const mine = await oneOfEach(w, { outcome: "compliant" });
      const theirs = await oneOfEach(w, { project: DUES });
      for (const each of [mine, theirs]) await statementsOpened(w, each, each.determination);
      stateInCase(w, theirs);
      const action = await opened(w, mine.office, carrying(mine, "followed"));
      const { text } = await prepare(w, action, LETTER);
      await approve(w, text);
      const read = async (who: Who) => {
        const { statements, approvals, basisMoved, withheld } = await readAs(w, text, who);
        return [statements[0]?.stands, approvals[0]?.gone, basisMoved, withheld];
      };
      assert.deepEqual(
        [await read("ann"), await read("bo")],
        [
          ["stands", null, false, false],
          ["stands", null, false, false],
        ],
      );
      const says = both(theirs, mine, "followed");
      const { seen } = value(actionOf(actionsOf(w), await w.as("ann"), action));
      value(await wrote(w, action, { write: "says", set: "states", says, seen, why: words("It changed.") }));
      assert.deepEqual(
        [await read("ann"), await read("bo")],
        [
          ["moved", "statement_moved", true, false],
          [null, "withheld", false, true],
        ],
      );
      const given = await w.done("bo", beforePreparing, { action, purpose: OWN });
      const blank = (name: string) => given.blanks.find((one) => one.name === name);
      for (const name of ["statement", "norms"]) assert.deepEqual(blank(name), { name, value: null, why: "withheld" });
    },
  // canon:e9fb6a — Where a law asks that a letter name the breach, the starter template keeps the law's heading, and no sentence says that a rule was broken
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
    const beside = await oneOfEach(w, { outcome: "compliant" });
    for (const each of [one, beside]) await statementsOpened(w, each, each.determination);
    stateInCase(w, one);
    const action = await opened(w, one.office, both(one, beside, "followed"));
    const { text, statements } = await prepare(w, action, LETTER);
    const [said = "", other = ""] = statements.map(({ says }) => says ?? "");
    await approve(w, text);
    const went = await bring(w, `We write about the lease.\n\n${said}\n\n${other}\n\nPlease answer us in writing.`);
    await send(w, text, 1, went.document);
    const { norms } = value(determinationOf(determinationsOf(w), await w.as("ann"), one.determination));
    const laid = norms.flatMap(({ answers }) => answers.flatMap((it) => it.laid));
    const amounts = laid.filter((it) => it.pieces.length > 0).map((it) => it.pieces[0]?.document as Id<string>);
    assert.ok(amounts.length > 0 && said.includes("GBP"), said);
    const wordsLeft = async () => {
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
      assert.deepEqual(w.keeps(FILINGS_PACKAGE, "was not followed"), []);
      // The one beside it stands in the letter as it was sent. Here its words went with the blank, and it isn't said to
      // have moved.
      assert.deepEqual(
        now.statements.map(({ says, stands, now: reads }) => [says, stands, reads]),
        [
          [null, "gone", null],
          [null, null, other],
        ],
      );
      const left = await wordsLeft();
      assert.ok(!left.includes("was not followed") && left.includes(other) && left.includes("Please answer us"), left);
      break;
    }
    assert.ok(stays.length < given.length, "the paper that gives the amount is among them");
  },
});
