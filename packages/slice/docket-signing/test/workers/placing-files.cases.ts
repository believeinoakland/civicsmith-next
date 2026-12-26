import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { docketEntryAt } from "@civicsmith/slice-public-docket";
import { dropCarried, readPublishedFile } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, value } from "@civicsmith/world-docket";
import { fileOf, published } from "@civicsmith/world-docket/cases";
import { placeEntry, prepareEntry, withdrawEditions } from "../../contract.ts";
import { placed, preparedAndSigned, standing, stoppedAt, unplaced } from "./support.ts";
import { world } from "./world.ts";

const MINUTE = 60_000;
const disclosing = (of: Id<"CASE">, document: Id<string>) =>
  ({
    place: "disclosure",
    case: of,
    edition: 1,
    says: "We hold a stake in the port.",
    drafted: null,
    document: { document, origin: null, printed: { is: "none" } },
    answers: null,
  }) as const;

export const Cases = casesObject({
  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  "an entry's file is public with it, and goes where the entry was refused or stopped": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const STAKE = "The stake is ten shares.\n";
    const lost = await preparedAndSigned(w, disclosing(of, await w.fetched("deed", "The deed is of 1931.\n")));
    w.here.publishedDown = true;
    assert.equal((await unplaced(w, placeEntry, lost)).code, "files_unavailable");
    assert.deepEqual(await standing(w, of), [], "one its own call refused is no placing");
    w.here.publishedDown = false;

    // It is stopped once its file is held, and its key is accepted no more as it is taken up.
    const signed = await preparedAndSigned(w, disclosing(of, await w.fetched("stake", STAKE)));
    await stoppedAt(w, 2, placeEntry, signed);
    const range = { offset: 0, length: 100 };
    assert.equal((await readPublishedFile(w.publication, fileOf(STAKE), range)).ok, false);
    w.here.revoked.add("bo");
    await w.pass(2 * MINUTE);
    w.here.revoked.delete("bo");
    assert.deepEqual(await standing(w, of), [[1, "disclosure", "stopped", "key_not_accepted"]]);
    assert.equal(value(await dropCarried(w.publication, fileOf(STAKE))), "not_held", "its file went already");

    // One that stopped is signed anew, and the same text will do while nothing came between.
    assert.equal((await w.done("bo", placeEntry, signed)).state, "placed");
    const read = value(await readPublishedFile(w.publication, fileOf(STAKE), range));
    assert.deepEqual(read.bytes, bytesOf(STAKE));
    assert.equal(value(await dropCarried(w.publication, fileOf(STAKE))), "named");
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a file too large for one call is carried on without it, and stays while another placing carries it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const first = await published(w);
    const second = await published(w);
    const large = `${"The ledger of the port, line by line.\n".repeat(280_000)}`;
    const document = await w.fetched("ledger", large);
    const signed = await preparedAndSigned(w, disclosing(second.case, document));
    for (const { case: of } of [first, second]) {
      const answer = await placed(w, disclosing(of, document));
      assert.deepEqual([answer.state, answer.entry], ["going_on", 1]);
      assert.equal(docketEntryAt(w.publicDocket, of, 1).ok, false, "nothing of it is public yet");
    }
    assert.equal((await unplaced(w, placeEntry, signed)).code, "accepted");
    const reason = "Its one paper was not what it said.";
    const withdrawal = { place: "withdrawal", case: first.case, editions: 1, reason } as const;
    await w.done("bo", withdrawEditions, await preparedAndSigned(w, withdrawal));
    await w.pass(5 * MINUTE);
    assert.deepEqual((await standing(w, first.case))[1], [1, "disclosure", "stopped", "entry_stale"]);
    assert.deepEqual(await standing(w, second.case), [[1, "disclosure", "placed"]]);
    const read = value(await readPublishedFile(w.publication, fileOf(large), { offset: 0, length: 100 }));
    assert.equal(read.size, large.length);
    assert.equal(await w.refused("bo", prepareEntry, disclosing(second.case, document)), "accepted");
  },
});
