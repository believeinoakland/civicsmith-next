// What a member is told beside a packet where only a paper limited to another project shows that a rule in it had ended:
// the rule, to one who may see that paper, and nothing to one who may not; and that neither the packet nor its file has it,
// nor says that it moved the packet.
import assert from "node:assert/strict";
import { writeTemplate } from "@civicsmith/slice-filing-templates";
import { declareNorm, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { assemblePacket, exportPacket, packets, readPacket } from "../../contract.ts";
import { AI, acting, assembled, LAWYER, next, theory, wrote } from "./saying.ts";
import { world } from "./world.ts";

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
  });
  const relation = {
    ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: by, path: null }, to: { norm, path: null } },
    ...{ effective: { date: ENDED }, cites, detail: null, reason: "It says so.", proposal: null },
  };
  value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Parameters<typeof writeRelation>[2]));
  await w.settle();
  return [by, document];
}
const read = (w: World, packet: string, version: number, who: Who) => w.done(who, readPacket, { packet, version });
const told = async (w: World, packet: string, who: Who) =>
  (await read(w, packet, 1, who)).otherwise.map(({ norm, portion }) => [norm, portion]);
const file = async (w: World, packet: string, version: number, who: Who) => {
  const credit = { level: "team" } as const;
  const asked = { packet, version, credit, told: "what_leaves_cannot_be_revoked" } as const;
  return (await w.done(who, exportPacket, asked)).text;
};

export const Cases = casesObject({
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "that a rule in a packet had ended, by a paper limited to another project, is told beside each version to a member who sees it, and to nobody by the packet, its file or the list":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const about = [{ determination: one.determination }];
      const first = await assembled(w, { project: TIPS, about });
      const { packet } = first;
      const loose = await assembled(w, { about });
      assert.deepEqual([await told(w, packet, "ann"), await told(w, packet, "bo")], [[], []]);

      const hidden = await repealedUnseen(w, "Order 1", one.norm);
      const rule = [one.norm, null];
      assert.deepEqual([await told(w, packet, "ann"), await told(w, packet, "bo")], [[rule], []]);
      // The assistant works by what the member who started it sees, and is told nothing.
      assert.deepEqual([await told(w, loose.packet, "ann"), await told(w, loose.packet, AI)], [[rule], []]);

      await w.done("ann", assemblePacket, next(first, { about }));
      const [mine, theirs] = [await read(w, packet, 2, "ann"), await read(w, packet, 2, "bo")];
      assert.deepEqual([mine.packet.moved, mine.otherwise.map(({ norm }) => norm)], [false, [one.norm]]);
      assert.deepEqual(theirs, { packet: mine.packet, versions: 2, otherwise: [] }, "all else reads alike");
      const files = [await file(w, packet, 2, "ann"), await file(w, packet, 2, "bo")];
      assert.equal(files[0], files[1]);
      const list = await w.done("ann", packets, { action: null, project: TIPS, after: null, limit: 50 });
      for (const thing of hidden) assert.ok(!JSON.stringify([mine.packet, files, list]).includes(thing));
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that a paper limited to another project moved a packet is told on its page to a member who sees that paper, and to nobody by the file they take out":
    async (state, env) => {
      const w = world(state, env);
      const { question, norm } = await oneOfEach(w);
      const theories = [theory("A writ to compel publication.", { norms: [norm] })];
      const { packet } = await assembled(w, { project: TIPS, about: [{ question }], theories });
      await repealedUnseen(w, "Order 3", norm);
      const moved = async (who: Who) => (await read(w, packet, 1, who)).packet.moved;
      assert.deepEqual([await moved("ann"), await moved("bo")], [true, false]);
      const mine = await file(w, packet, 1, "ann");
      assert.equal(mine, await file(w, packet, 1, "bo"));
      assert.ok(!("moved" in JSON.parse(mine)));
    },

  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "a packet about a question alone tells it of a rule of its action where its briefing names the action's rules, and not otherwise":
    async (state, env) => {
      const w = world(state, env);
      const { office, determination, question, norm } = await oneOfEach(w);
      const rests = [{ on: { determination }, as: "rests_on" }] as const;
      const action = await acting(w, { kind: "records_request", office, rests });
      const { template, version } = await w.done("ann", writeTemplate, {
        of: { title: "For a lawyer", kind: "records_request", use: "brief", purpose: null, profiles: null },
        ...{ words: wrote("Please read this, by {{norms}}."), notes: null, from: null, inUse: true },
      });
      const its = { action, about: [{ question }], counsel: LAWYER };
      const naming = await assembled(w, { ...its, brief: { template, version } });
      const silent = await assembled(w, its);
      await repealedUnseen(w, "Order 2", norm);
      const both = async (who: Who) => [await told(w, naming.packet, who), await told(w, silent.packet, who)];
      assert.deepEqual(
        [await both("ann"), await both("bo")],
        [
          [[[norm, null]], []],
          [[], []],
        ],
      );
    },
});
