// Who is told that a file was made without what tells of a source, and what anybody else can notice.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, TIPS, value } from "@civicsmith/world";
import { HELD_COPIES_PACKAGE, makeMyLawyersFile, openTakings, takingsOf } from "../../contract.ts";
import { downloaded, expunged, given, heldByAnn, offeredTo, ownOf, toldOwn } from "./own.ts";
import { lockOf, ownPartFor, partFor, read, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "each member who could see what a source gave is told, and gets that alone; whoever couldn't learns of nothing":
    async (state, env) => {
      const w = world(state, env);
      // Bo sees what is limited to the one project, cy what is limited to the other, ann both; eve and dee neither.
      const tip = await given(w, "They keep two sets of books.\n", [TIPS]);
      const due = await given(w, "The dues were never paid.\n", [DUES]);
      const hold = await heldByAnn(w);
      await expunged(w, [tip, due]);
      for (const who of ["ann", "bo", "cy"] as const) assert.deepEqual(await ownOf(w, who), []);

      const { taking, part } = await downloaded(w, hold);
      const team = await read(part.entries);
      for (const secret of [tip.source, due.source, "two sets of books", "never paid"])
        assert.ok(!team.all.includes(secret), `the team's file tells ${secret}`);
      for (const who of ["ann", "bo", "cy"] as const) assert.deepEqual(await toldOwn(w, who), ["own_file_offered"]);
      for (const who of ["dee", "eve"] as const)
        assert.deepEqual([await ownOf(w, who), await toldOwn(w, who)], [[], []]);
      // Bo can't see the hold: they learn neither which it is, nor which taking.
      const items = JSON.stringify(await w.items("bo", HELD_COPIES_PACKAGE));
      for (const secret of [hold, taking, JSON.stringify("ann")])
        assert.ok(!items.includes(secret), `an item tells ${secret}`);
      assert.equal((await offeredTo(w, "bo")).hold, null);
      assert.equal((await offeredTo(w, "ann")).hold, hold);
      assert.equal(await w.refused("bo", takingsOf, { hold }), "hold_not_found");
      assert.deepEqual((await w.done("bo", openTakings, {})).takings, []);

      // A second download tells nobody again.
      value(await partFor(w, "ann", taking));
      assert.deepEqual(await toldOwn(w, "bo"), ["own_file_offered"]);

      for (const who of ["bo", "cy"] as const) {
        const { file } = await offeredTo(w, who);
        await w.done(who, makeMyLawyersFile, { file, lock: await lockOf(w) });
      }
      w.clock.advance(DAY);
      for (const [who, own, other] of [
        ["bo", tip, due],
        ["cy", due, tip],
      ] as const) {
        const mine = value(await ownPartFor(w, who, (await offeredTo(w, who)).file));
        assert.deepEqual([mine.about.of, mine.about.dispute], ["member", null]);
        const { files, left, all } = await read(mine.entries);
        assert.deepEqual([files.get(sha256(own.bytes)), files.size], [own.text, 1]);
        assert.equal(left[0]?.counts, null);
        for (const secret of [other.document, other.source, other.text.trim(), sha256(other.bytes)])
          assert.ok(!all.includes(secret), `the file of ${who} tells ${secret}`);
      }
      // Who asked and who agreed are told nothing of either.
      assert.deepEqual([await toldOwn(w, "ann"), await toldOwn(w, "eve")], [["own_file_offered"], []]);
    },
});
