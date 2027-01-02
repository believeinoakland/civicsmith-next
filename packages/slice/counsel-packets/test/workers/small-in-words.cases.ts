// A packet whose own words say how many people of a race there were, fewer than ten, out of a list that wasn't public.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { declareTable } from "@civicsmith/substrate-datasets";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import { assemblePacket, exportPacket, type PacketAsked } from "../../contract.ts";
import { asking, assembled, theory, wrote } from "./saying.ts";
import { world } from "./world.ts";

const FOUR = "4 Black applicants were turned away.";
const FEWER = "Fewer than ten Black applicants were turned away.";
/** A question on which a count of applicants by race rests, of a list that a member brought. */
async function counted(w: World, hidden = false): Promise<string> {
  const rows = `Race\r\n${"Black\r\n".repeat(4)}${"White\r\n".repeat(hidden ? 12 : 11)}`;
  const { bytes } = await bring(w, rows, { limitedTo: hidden ? [DUES] : null });
  const column = { type: "string", role: null, resolves: null, unit: null, combinedMeasure: false, locale: null };
  const { key } = await w.done("ann", declareTable, {
    ...{ capture: sha256(bytes), extent: { whole: "file" }, columns: [{ ...column, name: "Race" }] },
    ...{ header: ["Race"], vintage: null, focus: null },
  } as never);
  const { id: calculation } = await w.done("ann", createCalculation, {
    question: "How many were turned away?",
    terms: { counts: "applicants", population: null, definition: null, measuresOn: null },
    period: { value: "2025", precision: "edtf", zone: "America/Los_Angeles" },
    kind: "count",
    inputs: [{ name: "a", ref: { table: key } }],
    recipe: {
      method: "bio-calc/2",
      inputs: [{ name: "a", kind: "table" }],
      steps: [{ as: "n", op: "group", from: "a", by: ["Race"], measure: { op: "count" } }],
      output: "n",
    },
    ...{ threshold: null, methodNote: null, evidenceOf: [], focus: null },
  } as never);
  const question = await opened(w, hidden ? "Who was turned away, by race?" : "Were they turned away by race?", {
    project: TIPS,
  });
  await cited(w, question, { target: { kind: "calculation", calculation } } as never, { limited: hidden });
  return question;
}
/** In which field the number stands for which a packet is refused, else that it was accepted. */
async function stopped(w: World, over: Partial<PacketAsked>, who: Who = "ann") {
  const answer = await w.ask(who, assemblePacket, asking({ project: TIPS, ...over }));
  if (answer.ok) return "accepted";
  const [field, number] = answer.facts ?? [];
  assert.match(String(number !== undefined && "value" in number ? number.value : ""), /\b4\b/);
  return [answer.code, field !== undefined && "code" in field ? field.code : null];
}

export const Cases = casesObject({
  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  "a packet says no number under ten in its reason, a theory, its remedy or its briefing while a count by race lies beneath what it is about":
    async (state, env) => {
      const w = world(state, env, { jurisdiction: "oakland-alameda" });
      const about = [{ question: await counted(w) }];
      const small = (field: string) => ["sentence_small_count", field];
      assert.deepEqual(await stopped(w, { about, reason: wrote(FOUR) }), small("reason"));
      assert.deepEqual(await stopped(w, { about, theories: [theory(`Whether ${FOUR}`)] }), small("says"));
      const remedy = { remedy: wrote("An order for the 4 applicants.") };
      assert.deepEqual(
        await stopped(w, { about, theories: [theory("Whether it was fair.", remedy)] }),
        small("remedy"),
      );
      assert.deepEqual(await stopped(w, { about, brief: wrote(`${FEWER}\n\n${FOUR}`) }), small("brief"));
      assert.equal(await stopped(w, { about, brief: wrote(FEWER) }), "accepted");
      // The number of a list's item counts nobody, nor does a time whose unit stands on the next line.
      const listed = `1. ${FEWER}\n2. An answer is due within 5\ndays.`;
      assert.equal(await stopped(w, { about, brief: wrote(listed) }), "accepted");
      const other = [{ question: await opened(w, "Who signed the lease?", { project: TIPS }) }];
      assert.equal(await stopped(w, { about: other, reason: wrote(FOUR) }), "accepted");
    },

  // canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "one made by a member who doesn't see the count is made, and taken out by them, and stops whoever sees it": async (
    state,
    env,
  ) => {
    const w = world(state, env, { jurisdiction: "oakland-alameda" });
    const about = [{ question: await counted(w, true) }];
    assert.deepEqual(await stopped(w, { about, reason: wrote(FOUR) }), ["sentence_small_count", "reason"]);
    const { packet } = await assembled(w, { project: TIPS, about, reason: wrote(FOUR) }, "bo");
    const told = "what_leaves_cannot_be_revoked";
    const file = { packet, version: 1, credit: { level: "team" }, told } as const;
    assert.equal(await w.refused("bo", exportPacket, file), "accepted");
    assert.equal(await w.refused("ann", exportPacket, file), "sentence_small_count");
  },
});
