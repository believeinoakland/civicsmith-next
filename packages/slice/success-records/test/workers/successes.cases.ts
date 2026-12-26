// What changed for the better: what a member may record of it, what each who may read it is told, and what moved since.
import assert from "node:assert/strict";
import { statesOf, withdrawFact } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, STRANGER, TIPS, type Who, type World } from "@civicsmith/world";
import { aboveOf } from "@civicsmith/world-stances";
import { concludedFor } from "@civicsmith/world-stances/cases";
import { readSuccess, recordSuccess, successOf, successRecords } from "../../contract.ts";
import { answered, breach, day, event, paid, piece, recorded, says, stating } from "./support.ts";
import { successesOf, world } from "./world.ts";

void [statesOf, withdrawFact, DUES, MINE, STRANGER, aboveOf, concludedFor, answered, breach, paid];
const read = async (w: World, success: string, who: Who = "ann") => (await w.done(who, readSuccess, { success })).success;

export const Cases = casesObject({
  "a success": async (state, env) => {
    const w = world(state, env);
    const act = await event(w, day("2024-06-03"));
    const shown = await piece(w, "The minutes: the lease was put to a vote.");
    const one = await recorded(w, stating({ event: act }, [shown.given]));
    assert.deepEqual(await read(w, one.success), one);
    assert.equal(one.project, TIPS);
    void [recordSuccess, successOf, successRecords, successesOf, says];
  },
});
