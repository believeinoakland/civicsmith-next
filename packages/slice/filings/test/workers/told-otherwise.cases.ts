// What is told before a letter is approved, or of a packet for counsel, where only a paper limited to another project shows
// that a rule in it had ended, or that the act was before it began: the rule, to a member who may see that paper, and
// nothing to one who may not; and that nothing keeps it.
import assert from "node:assert/strict";
import { rulesToldOtherwise } from "@civicsmith/slice-filing-facts";
import { declareNorm, type NormId, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { askForDate, attest, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, value, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { judged, officeOf, ruleOf } from "@civicsmith/world-determinations/cases";
import { type BlankName, FILINGS_PACKAGE, readOutgoing } from "../../contract.ts";
import { carrying, mark, statementsOpened } from "./cited.ts";
import { approve, approving, prepare, readAs, send } from "./saying.ts";
import { factsOf, opened, world } from "./world.ts";

const ENDED = "2026-04-01";
/** Has a policy that only the other project may see repeal a norm, a month before the acts here; and answers that policy
 *  and its paper. */
async function repealedUnseen(w: World, citation: string, norm: string): Promise<readonly string[]> {
  const { document } = await bring(w, `${citation}: what was the rule is repealed.`, { limitedTo: [DUES] });
  const cites = { document, extent: paragraph(0) };
  const bound = (on: string) => ({
    ...{ stated: true, cites },
    date: { value: on, precision: "day", zone: "America/Halifax" },
  });
  const { id: by } = await w.done("ann", declareNorm, {
    ...{ citation, kind: "policy", issuer: { name: "The Selectboard" }, held: { state: "text", text: [cites] } },
    ...{ copy: { declared: "official", saysOfItself: [], currentThrough: null }, basis: null, supersedes: null },
    period: { start: bound(ENDED), end: bound("2027-12-31") },
    ...{ reason: "It says so.", inquiry: null, detail: null, restrictedTo: [DUES] },
  } as never);
  const relation = {
    ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: by, path: null }, to: { norm, path: null } },
    ...{ effective: { date: ENDED }, cites, detail: null, reason: "It says so.", proposal: null },
  };
  value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Parameters<typeof writeRelation>[2]));
  await w.settle();
  return [String(by), document];
}
const before = (w: World, text: string, who: Who) => approving(w, text, who);
const told = async (w: World, text: string, who: Who = "ann") => (await before(w, text, who)).otherwise;

export const Cases = casesObject({
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "that a rule in a letter had ended, by a paper limited to another project, is told before each approval to a member who sees it, and to nobody by anything else":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w, { outcome: "compliant" });
      await statementsOpened(w, one, one.determination);
      const action = await opened(w, one.office, carrying(one, "followed"));
      const { text } = await prepare(w, action, "We write about the contract. {{statement}} Please answer us.");
      const { text: silent } = await prepare(w, action, "Please answer us.");
      const page = async () => [await before(w, text, "bo"), await readAs(w, text, "bo")] as const;
      const was = await page();
      assert.deepEqual(was[0], { refusedFor: [], stays: [], details: [], lists: [], otherwise: [] });
      assert.deepEqual(await before(w, text, "ann"), was[0]);

      const hidden = await repealedUnseen(w, "Order 1", one.norm);
      const [rule] = await told(w, text);
      assert.ok(rule !== undefined);
      assert.deepEqual([rule.norm, rule.portion], [one.norm, null]);
      assert.deepEqual(await before(w, text, "ann"), {
        refusedFor: [],
        stays: [],
        details: [],
        lists: [],
        otherwise: [rule],
      });
      assert.deepEqual(await page(), was, "to one who may not see it all reads as it did");
      assert.deepEqual(await told(w, silent), [], "a letter that speaks of no rule");

      const [mine, theirs] = [await approve(w, text), await approve(w, text, "bo")];
      assert.deepEqual(mine.approval.file, theirs.approval.file);
      assert.deepEqual([await told(w, text), await told(w, text, "bo")], [[rule], []], "approved and not sent");
      await approve(w, text);
      const said = [await page(), await readAs(w, text), await w.items("ann", FILINGS_PACKAGE)];
      for (const thing of hidden) {
        assert.ok(!JSON.stringify(said).includes(thing));
        assert.deepEqual(w.keeps(FILINGS_PACKAGE, thing), []);
      }
      await send(w, text, 1, (await bring(w, mine.approval.file?.words ?? "")).document);
      // Of one that was sent nobody is told what an approval would meet.
      assert.equal((await w.done("ann", readOutgoing, { text, version: null })).approving, null);
    },

  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  "a letter without Civicsmith's statement counts where it names the action's rules, or a sentence cites what was determined; and so does what only made a rule bind the office":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const office = await officeOf(w);
      const rule = await ruleOf(w, "replies", office);
      const event = await w.done("ann", holdEvent, {
        ...{ kind: "discretion", status: "scheduled", where: null, concerns: [office], within: null },
        attestation: {
          testimony: {
            basis: "I was there.",
            date: { value: "2026-05-01", precision: "day", zone: "America/Halifax" },
          },
        },
      } as never);
      const findings = [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: one.question }] as const;
      const determination = await judged(w, { event: event.id, office, rule, findings }, "noncompliant");
      const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as never;
      const action = await opened(w, one.office, { rests });
      const { text: naming } = await prepare(w, action, "We write about {{norms}}.");
      const cites = [mark("The complaint waited.", { cites: [{ determination }] })];
      const { text: citing } = await prepare(w, action, "The complaint waited.", { marks: cites });
      const both = async () => [await told(w, naming), await told(w, citing)].map((all) => all.map(({ norm }) => norm));
      assert.deepEqual(await both(), [[], []]);
      await repealedUnseen(w, "Order 2", one.norm);
      assert.deepEqual(await both(), [[one.norm], []]);
      // The act by which the office adopted the other rule, which itself went on.
      await repealedUnseen(w, "Order 3", rule.by.norm);
      assert.deepEqual(await both(), [[one.norm], [rule.norm]]);
      assert.deepEqual([await told(w, naming, "bo"), await told(w, citing, "bo")], [[], []]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a packet for counsel is told it of the rules it names, and of those that a blank of its briefing speaks of for its action":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w, { outcome: "compliant" });
      const action = await opened(w, one.office, carrying(one, "followed"));
      const [rule] = [{ determination: one.determination, norm: one.norm as NormId, portion: null }];
      const asked = async (who: Who, ...[rules, ...blanks]: [readonly (typeof rule)[], ...BlankName[]]) =>
        rulesToldOtherwise(factsOf(w), await w.as(who), rules, action, blanks).map(({ norm }) => norm);
      assert.deepEqual(await asked("ann", [rule], "statement", "norms"), []);
      await repealedUnseen(w, "Order 4", one.norm);
      for (const [rules, ...blanks] of [
        [[rule]],
        [[], "statement"],
        [[], "norms"],
        [[rule], "statement", "norms"],
      ] as const)
        assert.deepEqual(
          [await asked("ann", rules, ...blanks), await asked("bo", rules, ...blanks)],
          [[one.norm], []],
          `${rules.length} ${blanks}`,
        );
      assert.deepEqual(await asked("ann", [], "laws"), []);
    },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a paper limited to another project that gives the act another day counts where the rule stood otherwise on it, for a member who sees that paper":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as never;
      const action = await opened(w, one.office, { rests });
      const { text } = await prepare(w, action, "We write about {{norms}}.");
      const dated = async (words: string, day: string) => {
        const { document } = await bring(w, words, { limitedTo: [DUES] });
        const passage = { document, extent: paragraph(0) };
        const its = { value: day, precision: "day", zone: "America/Halifax" };
        const fact = await w.done("ann", askForDate, { passage, kind: "meeting", value: its, method: "read" } as never);
        await w.done("ann", attest, { event: one.event, attestation: { datedFact: fact.id, passage } } as never);
      };
      const both = async () =>
        [await told(w, text), await told(w, text, "bo")].map((all) => all.map(({ norm }) => norm));
      await dated("Signed on 2 May 2026.", "2026-05-02");
      assert.deepEqual(await both(), [[], []], "a day on which the rule stood alike");
      // The rule began in May 2019.
      await dated("Signed on 3 June 2018.", "2018-06-03");
      assert.deepEqual(await both(), [[one.norm], []]);
    },
});
