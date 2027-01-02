// A member's own file: each step of it, its wait, its end, and that nobody else finds it.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, value, type World } from "@civicsmith/world";
import {
  askForLockedCopies,
  gaveWhole,
  makeMyLawyersFile,
  stopLockedCopies,
  stopMyLawyersFile,
} from "../../contract.ts";
import { downloaded, expunged, given, heldByAnn, offeredTo, toldOwn } from "./own.ts";
import { heldCopiesOf, lockOf, ownPartFor, partFor, read, release, world } from "./world.ts";

const answered = async (asking: ReturnType<typeof ownPartFor>) => {
  const answer = await asking;
  return answer.ok ? "given" : answer.code;
};
/** A taking downloaded once, from which something stayed out that the whole team could see. */
async function begun(w: World) {
  const note = await given(w, "They keep two sets of books.\n");
  const hold = await heldByAnn(w);
  await expunged(w, [note]);
  return { hold, ...(await downloaded(w, hold)) };
}

export const Cases = casesObject({
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  "it is made with a password, waits a day, is stopped by its member or with the team's, and is nobody else's to find":
    async (state, env) => {
      const w = world(state, env);
      const { taking } = await begun(w);
      const { file, ...offered } = await offeredTo(w, "bo");
      assert.deepEqual([offered.stands, offered.may], ["offered", { make: true, stop: false, download: false }]);
      const lock = await lockOf(w);
      for (const named of [file, "LTAKE-2026-0000000000000000"])
        assert.deepEqual(
          [
            await w.refused("cy", makeMyLawyersFile, { file: named, lock }),
            await w.refused("eve", stopMyLawyersFile, { file: named }),
            await w.refused("eve", stopLockedCopies, { taking: named }),
            await answered(ownPartFor(w, "ann", named)),
          ],
          ["own_file_unknown", "own_file_unknown", "taking_unknown", "own_file_unknown"],
        );
      assert.equal(await w.refused("bo", makeMyLawyersFile, { file, lock: "no lock" }), "part_lock_malformed");
      assert.equal(await w.refused("bo", makeMyLawyersFile, { file, lock }, { password: null }), "password_required");
      assert.equal(await answered(ownPartFor(w, "bo", file)), "own_file_not_ready");

      assert.equal((await w.done("bo", makeMyLawyersFile, { file, lock })).file.stands, "waiting");
      assert.equal(await w.refused("bo", makeMyLawyersFile, { file, lock }), "own_file_made");
      w.clock.advance(DAY - 1);
      assert.equal(await answered(ownPartFor(w, "bo", file)), "own_file_not_ready");
      w.clock.advance(1);
      const first = value(await ownPartFor(w, "bo", file));
      const held = heldCopiesOf(w);
      const fingerprint = sha256("bo's own file");
      assert.ok(gaveWhole(held, { download: first.download, fingerprint }).ok);
      assert.deepEqual(
        (await offeredTo(w, "bo")).downloads.map((each) => [each.part, each.fingerprint]),
        [[1, fingerprint]],
      );
      assert.deepEqual(await toldOwn(w, "bo"), ["own_file_downloaded", "own_file_made", "own_file_offered"]);
      for (const who of ["ann", "cy", "eve"] as const) assert.deepEqual(await toldOwn(w, who), ["own_file_offered"]);

      // Stopped, what is under way breaks off; and another can be made, which waits as the first did.
      const second = value(await ownPartFor(w, "bo", file));
      assert.equal((await w.done("bo", stopMyLawyersFile, { file })).file.stands, "offered");
      await assert.rejects(read(second.entries), /was stopped/);
      await w.done("bo", makeMyLawyersFile, { file, lock });
      const late = gaveWhole(held, { download: second.download, fingerprint });
      assert.equal(late.ok ? "kept" : late.code, "taking_over");
      assert.equal(await answered(ownPartFor(w, "bo", file)), "own_file_not_ready");

      // Whoever stops the team's file ends it with that, and isn't told that there was one.
      await w.done("eve", stopLockedCopies, { taking });
      w.clock.advance(DAY);
      assert.equal(await answered(ownPartFor(w, "bo", file)), "own_file_over");
      assert.equal((await offeredTo(w, "bo")).stands, "over");
      assert.equal(
        await w.refused("cy", makeMyLawyersFile, { file: (await offeredTo(w, "cy")).file, lock }),
        "own_file_over",
      );
      assert.deepEqual(await toldOwn(w, "eve"), ["own_file_offered"]);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "one that was made has its own seven days, whatever becomes of the team's time, and ends with the hold": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { hold, taking } = await begun(w);
    const lock = await lockOf(w);
    const { file } = await offeredTo(w, "cy");
    w.clock.advance(6 * DAY);
    await w.done("cy", makeMyLawyersFile, { file, lock });
    w.clock.advance(DAY);
    const team = await partFor(w, "ann", taking);
    assert.equal(team.ok ? "given" : team.code, "taking_over");
    assert.equal((await offeredTo(w, "bo")).stands, "over");
    assert.equal(await answered(ownPartFor(w, "cy", file)), "given");
    // Another asking of the same hold leaves it as it is.
    await w.done("ann", askForLockedCopies, { hold, reason: "He lost the file." });
    const under = value(await ownPartFor(w, "cy", file));
    await release(w, hold);
    await assert.rejects(read(under.entries), /is over/);
    assert.equal(await answered(ownPartFor(w, "cy", file)), "own_file_over");
  },
});
