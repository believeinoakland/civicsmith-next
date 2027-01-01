// Whether readers are newer, by the texts that the call was given.
import assert from "node:assert/strict";
import { textsHeld } from "@civicsmith/intake-text";
import { casesObject } from "@civicsmith/workers-test/cases";
import { kindReadersNewer } from "../../contract.ts";
import { TIPS, world } from "./world.ts";

const agendaOf = (file: string) =>
  ["CITY COUNCIL", "Meeting Agenda", "Subject: Street paving", "Recommendation: Receive", file].join("\n");

export const Cases = casesObject({
  // canon:vxxwb2 — A recognizer's version changes whenever its judgment could change
  "the same is said by the texts handed over as by those it asks for, and nothing of a document with none": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const open = await w.bring(agendaOf("25-0457"));
    await w.read(open, "text", agendaOf("25-0457"));
    const limited = await w.bring(agendaOf("25-0458"), { limitedTo: [TIPS] });
    await w.read(limited, "text", agendaOf("25-0458"));
    const { sql } = state.storage;
    const [found] = [...sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND sql LIKE '%judges TEXT%'")];
    sql.exec(`UPDATE "${found?.name}" SET judges = replace(judges, ' left_out@', ' before@')`);
    const both = [open, limited];
    for (const [ctx, newer] of [
      [w.whole, [true, true]],
      [await w.as("cy"), [true, false]],
    ] as const) {
      assert.deepEqual(kindReadersNewer(w.kinds, ctx, both), newer);
      assert.deepEqual(kindReadersNewer(w.kinds, ctx, both, textsHeld(w.text, ctx, both)), newer);
    }
    assert.deepEqual(kindReadersNewer(w.kinds, w.whole, [open], [null]), [false], "it goes by what it was handed");
  },
});
