// What a paper that not everyone in the project may see tells otherwise: how a rule stood on the days of an act, or another
// law of its list, and when the act was; and that one which tells nothing of these days is told to nobody.
import assert from "node:assert/strict";
import { roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { askForDate, attest, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, value } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { actToldApart, isRuleToldOtherwise, ruleToldApart } from "../../contract.ts";
import { reader, scan } from "./scans.ts";
import { begun, day, declared, eventAlso, eventOn } from "./support.ts";
import { answersOf, world } from "./world.ts";

type W = Parameters<typeof answersOf>[0];
type Asked = Parameters<typeof ruleToldApart>[2];
const reason = "It says so.";
const first = (document: string) => ({ document, extent: paragraph(0) });
const theirs = { limitedTo: [DUES] };
const LAW = "A contract between a town and another public body needs no approval by the town's board.";

/** Has a law of its own repeal a norm from a day on, by a letter that another project alone may see since. */
async function repealedUnseen(w: W, norm: string, from: string): Promise<string> {
  const { document } = await bring(w, `From ${from} on, ${norm} is repealed.`);
  const by = await declared(w, document, "2019-05-01", undefined, `Repeals of ${from}`, undefined, { kind: "statute" });
  const relation = {
    ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: by, path: null }, to: { norm, path: null } },
    ...{ effective: { date: from }, cites: first(document), detail: null, reason, proposal: null },
  };
  value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Parameters<typeof writeRelation>[2]));
  await limit(w, document, [DUES]);
  return String(document);
}
/** To whom something is told otherwise: to the whole record, to who sees the other project too, and to who doesn't. */
async function toEach(w: W, is: (ctx: Parameters<typeof ruleToldApart>[1]) => boolean) {
  return [is(w.whole()), is(await w.as("ann")), is(await w.as("bo"))];
}
const [NOBODY, WHO_SEES] = [
  [false, false, false],
  [true, true, false],
];

export const Cases = casesObject({
  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a paper of another project tells an act otherwise that gives it another day or calls it off, and none that says less, or a day among those that the project's own papers give":
    async (state, env) => {
      const w = world(state, env);
      const { of } = await begun(w);
      const apart = (event: string) =>
        toEach(w, (ctx) => actToldApart(answersOf(w), ctx, { project: of.project, event } as never));
      assert.deepEqual(await apart(of.event), NOBODY);
      const { document: month } = await bring(w, "The signing was in March 2026.", theirs);
      await eventAlso(w, of.event, month, "2026-03");
      assert.deepEqual(await apart(of.event), NOBODY, "less exact");
      const { document: other } = await bring(w, "The signing was on 10 June 2018.", theirs);
      await eventAlso(w, of.event, other, "2018-06-10");
      assert.deepEqual(await apart(of.event), WHO_SEES, "another day");

      const { document: year } = await bring(w, "The pier was let in 2026.");
      const letting = await eventOn(w, year, "2026");
      const { document: exact } = await bring(w, "The pier was let on 5 May 2026.", theirs);
      await eventAlso(w, letting, exact, "2026-05-05");
      assert.deepEqual(await apart(letting), NOBODY, "a day of that year");

      const { document: notice } = await bring(w, "The sale of 1 April 2026 will be held.");
      const sale = await eventOn(w, notice, "2026-04-01");
      const { document: off } = await bring(w, "The sale of 1 April 2026 is called off.", theirs);
      const { attestations } = await eventAlso(w, sale, off, "2026-04-01");
      assert.deepEqual(await apart(sale), NOBODY);
      const { datedFact, passage } = attestations.at(-1)?.by as { datedFact: string; passage: unknown };
      await w.done("ann", setStatus, {
        ...{ event: sale, status: "canceled", attestation: { datedFact, passage } },
      } as never);
      assert.deepEqual(await apart(sale), WHO_SEES, "called off");

      const { document: letter } = await bring(w, "The quay was closed on 2 May 2026.", theirs);
      const closing = await eventOn(w, letter, "2026-05-02");
      assert.deepEqual(await apart(closing), NOBODY, "one of which the project's own papers give no day");
    },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a scan of another project that a machine alone read tells an act otherwise where it gives another day, and nothing where it gives the same":
    async (state, env) => {
      const engine = reader(["Signed on 3 March 2026.", "It has a seal.", "It is folded."]);
      const w = world(state, env, { ocr: engine.client });
      const { of } = await begun(w);
      const apart = () =>
        toEach(w, (ctx) => actToldApart(answersOf(w), ctx, { project: of.project, event: of.event } as never));
      /** Another scan attests the signing on the day that its first page is read to give. */
      const scanned = async (salt: string, on: string) => {
        const { document } = await bring(w, scan(salt), theirs);
        const passage = { document, extent: { kind: "pdf-page", ref: "page 1", page: 0 } };
        const read = { passage, kind: "meeting", value: day(on), method: "read" };
        const { id: datedFact } = await w.done("ann", askForDate, read as never);
        await w.done("ann", attest, { event: of.event, attestation: { datedFact, passage } } as never);
      };
      await scanned("1", "2026-03-03");
      assert.deepEqual(await apart(), NOBODY);
      engine.say(["Signed on 10 June 2018.", "It has a seal.", "It is folded."]);
      await scanned("2", "2018-06-10");
      assert.deepEqual(await apart(), WHO_SEES);
    },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a hidden repeal tells a rule otherwise on the days after it alone, and nothing where the project's own papers leave open how it stood":
    async (state, env) => {
      const w = world(state, env);
      const { of } = await begun(w);
      const asked = (norm: string) => ({ project: of.project, norm, portion: null, office: of.office }) as Asked;
      const apart = (norm: string, from: string, last = from) =>
        toEach(w, (ctx) =>
          ruleToldApart(answersOf(w), ctx, asked(norm), { days: [{ first: from, last }], outcomeOf: null }),
        );
      assert.deepEqual(await apart(of.norm, "2026-03-03"), NOBODY);
      await repealedUnseen(w, of.norm, "2026-02-01");
      assert.deepEqual(await apart(of.norm, "2026-03-03"), WHO_SEES);
      assert.deepEqual(await apart(of.norm, "2026-01-31"), NOBODY, "the day before it");
      assert.deepEqual(await apart(of.norm, "2026-01-01", "2026-03-31"), WHO_SEES, "between two days that are alike");
      assert.deepEqual(await apart(of.norm, "2019-05-01", "2026-01-31"), NOBODY, "all of them before it");

      const { document } = await bring(w, "Harbour rules 41: a port posts its tolls.");
      const end = { stated: false };
      const open = await declared(w, document, "2019-05-01", undefined, "Harbour rules 41", undefined, { end });
      await repealedUnseen(w, open, "2026-02-02");
      assert.deepEqual(await apart(open, "2026-03-03"), NOBODY);
    },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "a hidden repeal of another law that the rule's list names tells an outcome by that list otherwise, and neither the rule itself nor what a letter says of it":
    async (state, env) => {
      const w = world(state, env);
      const { of } = await begun(w);
      const { document } = await bring(w, LAW);
      const kind = { kind: "statute" };
      const law = await declared(w, document, "2010-01-01", undefined, "Test Stat. § 4.9", undefined, kind);
      const rule = { project: of.project, norm: of.norm, portion: null, office: of.office } as Asked;
      const apart = (outcomeOf: string | null, day = "2026-03-03") =>
        toEach(w, (ctx) =>
          ruleToldApart(answersOf(w), ctx, rule, { days: [{ first: day, last: day }], outcomeOf: outcomeOf as never }),
        );
      assert.deepEqual(await apart(of.event), NOBODY);
      await repealedUnseen(w, law, "2026-02-01");
      assert.deepEqual([await apart(of.event), await apart(null)], [WHO_SEES, NOBODY]);
      assert.deepEqual(await apart(of.event, "2026-01-31"), NOBODY, "it stood till then");
      assert.equal(isRuleToldOtherwise(answersOf(w), w.whole(), rule, [of.event as never]), false);
    },
});
