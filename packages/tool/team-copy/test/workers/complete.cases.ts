// A complete copy: signed for, begun by one run and taken by another once members have chosen their passphrases, and put
// back with its parts closed.
import assert from "node:assert/strict";
import { lockMyPart, openMyPart, partsAsked } from "@civicsmith/intake-source-parts";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { Civicsmith } from "../../contract.ts";
import {
  asAdministrator,
  emptied,
  fill,
  GIVEN_BY,
  givenBy,
  lockOfOpener,
  MemoryFolder,
  OPENER,
  PUT_BACK,
  program,
  rowsOf,
  signFor,
  TABLES,
  TAKE,
  type World,
  world,
  write,
} from "./support.ts";

const GIVER = "Dana gave it";
const KEPT = [...TABLES, GIVEN_BY];
const COMPLETE = [...TAKE, "--complete"];
const LACKS = [
  "lacks.sources_unlocked",
  "lacks.waiting_files",
  "lacks.earlier_parts",
  "lacks.held_copies",
  "lacks.own_ties",
  "lacks.people_contacts",
  "lacks.standing_questions",
  "lacks.reminders",
  "lacks.security_tools",
];

/** Takes the first run of a complete copy, and has the administrator choose for it, until the day has ended. */
async function chosenFor(w: World, folder: MemoryFolder): Promise<{ readonly key: string; readonly id: string }> {
  await fill(w);
  write(w, givenBy(GIVER));
  const key = await signFor(w);
  const begun = await program(COMPLETE, folder, w.at("operator"), w.own);
  assert.deepEqual(
    [begun.status, begun.keys],
    [2, [...LACKS, "program.begun", "kind.complete", "program.signed", "program.choosing"]],
  );
  const asked = (await asAdministrator(w, partsAsked, {})) as unknown as readonly { copy: string; until: string }[];
  const { copy: id, until } = asked[0] ?? assert.fail("no passphrase is asked for");
  assert.ok(begun.lines.at(-1)?.includes(`|${until}|`), "it says until when members choose");
  assert.ok(begun.lines.some((line) => line.startsWith("program.signed admin|") && line.endsWith(`|${key}`)));
  await asAdministrator(w, lockMyPart, { copy: id, lock: await lockOfOpener() });
  w.pass(Date.parse(until) - Date.UTC(2026, 11, 22, 9, 30) + 1000);
  return { key, id };
}

/** The keys printed, but for that something was taken again: chance has the parts made again one time in two. */
const said = (keys: readonly string[]) => keys.filter((key) => key !== "program.taking_again");

export const Cases = casesObject({
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "a complete copy is begun by one run and taken by the next, checks by itself, and comes back with its parts closed":
    async (s, env) => {
      const old = await world(s, env, "tool-complete", KEPT);
      const folder = new MemoryFolder();
      const { id, key } = await chosenFor(old, folder);
      const took = await program(COMPLETE, folder, old.at("operator"), old.own, old.fire);
      const told = ["kind.complete", "program.signed"];
      const sealed = ["program.completed", "program.parts_unfollowed", "verdict.verified", "unchecked.parts_sealed"];
      const left = [...LACKS, "left_out.private_leads"];
      assert.deepEqual(
        [took.status, said(took.keys)],
        [0, ["program.goes_on", ...told, "program.took", ...sealed, "program.fingerprint", ...left]],
      );
      for (const name of folder.files.keys()) assert.ok(!folder.text(name).includes(GIVER), name);
      const other = await program(TAKE, folder, old.at("operator"), old.own);
      assert.deepEqual([other.status, other.keys.at(-1)], [2, "program.folder_kind"]);
      const checked = await program(["check", "copy"], folder, null, old.own);
      const unchecked = ["unchecked.fingerprint_unknown", "unchecked.signer_unknown", "unchecked.parts_sealed"];
      assert.deepEqual([checked.status, checked.keys[0]], [0, "verdict.verified"]);
      for (const line of [...unchecked, ...told, ...left]) assert.ok(checked.keys.includes(line), line);

      await emptied(s);
      const w = await world(s, env, "tool-complete-new", KEPT);
      const back = await program(PUT_BACK, folder, w.at("operator"), w.own);
      assert.equal(back.status, 0, back.lines.join("\n"));
      assert.ok(
        back.lines.some((line) => line.startsWith("empty.kept_closed corpus @civicsmith/slice-probe given_by")),
      );
      assert.ok(back.lines.some((line) => line.startsWith("program.signed admin|") && line.endsWith(`|${key}`)));
      const after = back.lines.findIndex((line) => line.startsWith("program.put_back"));
      assert.deepEqual(
        back.lines.slice(after + 1, after + 4).map((line) => line.slice(0, line.indexOf(" "))),
        ["kind.complete", "program.enter_again", "program.unknown_secrets"],
      );
      assert.deepEqual(rowsOf(w, GIVEN_BY), []);
      await asAdministrator(w, openMyPart, { copy: id, opener: OPENER });
      assert.deepEqual(rowsOf(w, GIVEN_BY), [{ id: "DOC-1", giver: GIVER }]);
    },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  "parts that are made again are destroyed in the folder and taken anew, and no more is said than that": async (
    s,
    env,
  ) => {
    const w = await world(s, env, "tool-remade", KEPT);
    const folder = new MemoryFolder();
    await chosenFor(w, folder);
    const makings = () => [...new Set(folder.names("sources/").map((name) => name.split("/")[1]))];
    const first = new MemoryFolder();
    let before: readonly (string | undefined)[] = [];
    const removing: Civicsmith = async (op, args) => {
      if (op === "complete_export" && before.length === 0) {
        before = makings();
        for (const [name, bytes] of folder.files) first.files.set(name, bytes);
        w.forgetGivers();
      }
      return w.at("operator")(op, args);
    };
    const took = await program(COMPLETE, folder, removing, w.own, w.fire);
    assert.equal(took.status, 0, took.lines.join("\n"));
    assert.equal(before.length, 1);
    assert.equal(makings().length, 1, "nothing of a making that no longer stands is left");
    assert.notDeepEqual(makings(), before);
    assert.ok(took.keys.includes("program.taking_again"));
    assert.ok(!took.keys.includes("program.destroyed"));
    assert.equal((await program(["check", "copy"], folder, null, w.own)).status, 0);

    assert.equal(first.names("sources/").length > 0, true);
    const late = await program(COMPLETE, first, w.at("operator"), w.own);
    assert.deepEqual(first.names("sources/"), [], "nor in a folder that the copy was not completed in");
    assert.equal(late.status, 1, late.lines.join("\n"));
    assert.ok(late.keys.includes("program.parts_other") && !late.keys.includes("program.taking_again"));
    assert.ok(late.keys.includes("found.source_page_missing"));
  },
});
