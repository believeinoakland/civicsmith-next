// An entry that a copy put back holds, and how it fits the filing of its document: as that was stated only where both say
// that it contests the edition, or neither does.
import assert from "node:assert/strict";
import { type EntryBody, FILED_AS_CONTESTING } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world-docket";
import { held } from "@civicsmith/world-published/publishers";
import { filingsFitting, mayPublish, weigh } from "../../contract.ts";
import { type World, world } from "./world.ts";

/** A response fetched from an address, filed so, and the entry that lists it as it says. */
async function listed(w: World, name: string, contests: boolean) {
  const text = w.letter();
  held(text);
  const document = await w.fetched(name, text);
  const states = w.states("response", { contests });
  const { filing } = await w.file(states, w.on(document));
  const ctx = await w.as("bo");
  const may = mayPublish(w.docket, ctx, value(await weigh(w.docket, ctx, { filing, as: "whole" })));
  if (!may.may) return assert.fail(JSON.stringify(may.why));
  const { from, received } = states;
  const body = { kind: "response", shelf: "listed", from, received, captured: may.captured } as EntryBody;
  const fits = async (one: EntryBody) =>
    filingsFitting(w.docket, await w.as("bo"), w.edition.case, await w.placed(one, document)).fit;
  return { filing, body, fits };
}

export const Cases = casesObject({
  // canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a filing fits an entry as it was stated only where both say that it contests the edition, or neither does": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    for (const contests of [true, false]) {
      const { filing, body, fits } = await listed(w, contests ? "against" : "beside", contests);
      const said = { ...body, filedAs: FILED_AS_CONTESTING } as EntryBody;
      const as = (isSame: boolean) => [{ filing, fits: isSame ? "as_stated" : "stated_otherwise" }];
      assert.deepEqual(await fits(said), as(contests));
      assert.deepEqual(await fits(body), as(!contests));
    }
  },
});
