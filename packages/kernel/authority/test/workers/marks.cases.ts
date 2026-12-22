// A project's marks through authority's ops in workerd: the counsel mark and what it keeps hidden, the kinds of work,
// the stake, and who reads them.
import assert from "node:assert/strict";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  counselMatterReader,
  declareKindsOfWork,
  declareStake,
  forkProject,
  inviteToProject,
  type KindOfWork,
  type ProjectId,
  type ProjectName,
  projectMarks,
  projectStanding,
  type Remark,
  type Stake,
  setCounselMatter,
  setProjectSight,
} from "../../contract.ts";
import { MARKS } from "../../src/tables.ts";
import { actor, refusedWith, world } from "./support.ts";

const NOWHERE = "PROJ-2026-zzzzzzzzzzzzzzzz" as ProjectId;
const AT = "2026-12-21T09:30:00.000Z";
const why = "counsel has taken the matter on" as Remark;
const stake = (text: string) => text as Stake;

/** A copy with the founder `fay`, and the members `ann` (who creates projects), `bea`, `cal` and `dan` (who holds no
 *  capability); `ann`'s hidden project, which `bea` and `dan` have joined and `cal` is invited to; and her
 *  discoverable one, which `cal` is in none of. */
async function team(state: DurableObjectState) {
  const w = world(state);
  await w.founded();
  await w.member("ann", ["contribute", "create_projects"]);
  await w.member("bea");
  await w.member("cal");
  await w.member("dan", []);
  const hidden = await w.project("ann", "Hidden", null);
  for (const handle of ["bea", "dan"]) await w.joined(hidden, "ann", handle);
  await w.done("session:ann", inviteToProject, { project: hidden, member: actor("cal") });
  const open = await w.project("ann", "Open", "discoverable");
  const written = () => w.rows(sql`SELECT COUNT(*) AS n FROM ${MARKS}`)[0]?.n;
  return { w, hidden, open, written };
}

export const Cases = casesObject({
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  "any joined member marks a hidden project a counsel matter with a reason, and lifts the mark, both kept": async (
    state,
  ) => {
    const { w, hidden, open } = await team(state);
    const counsel = counselMatterReader(w.root);
    assert.equal(counsel(hidden), false);
    const marked = await w.done("session:dan", setCounselMatter, { project: hidden, counselMatter: true, reason: why });
    assert.deepEqual(marked, { project: hidden, counselMatter: true });
    assert.equal(counsel(hidden), true);
    assert.equal(counsel(open), false);
    assert.equal(counsel(NOWHERE), true, "what names no project is withheld as a counsel matter's");
    const lifted = "counsel stood down" as Remark;
    await w.done("session:bea", setCounselMatter, { project: hidden, counselMatter: false, reason: lifted });
    assert.equal(counsel(hidden), false);
    assert.deepEqual(await w.look("session:ann", projectMarks, { project: hidden }), {
      project: hidden,
      counselMatter: false,
      kinds: [],
      stake: null,
      history: [
        { kind: "counsel_matter", counselMatter: true, by: "dan", at: AT, reason: why },
        { kind: "counsel_matter", counselMatter: false, by: "bea", at: AT, reason: lifted },
      ],
    });
  },

  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  // canon:cpep47 — Administrators and the founder see every discoverable project in full
  "a counsel matter is hidden while it is one: a discoverable project is not marked, nor a marked one opened": async (
    state,
  ) => {
    const { w, hidden, open } = await team(state);
    const mark = (project: ProjectId, counselMatter: boolean) =>
      w.act("session:ann", setCounselMatter, { project, counselMatter, reason: why });
    refusedWith(await mark(open, true), "project_discoverable");
    refusedWith(await mark(open, false), "mark_unchanged");
    await w.done("session:ann", setProjectSight, { project: open, sight: "hidden", reason: null });
    assert.ok((await mark(open, true)).ok, "once its owner has hidden it");
    refusedWith(await mark(open, true), "mark_unchanged");
    const show = { project: open, sight: "discoverable", reason: null } as const;
    refusedWith(await w.act("session:ann", setProjectSight, show), "counsel_matter_hidden");
    assert.equal((await w.look("session:ann", projectStanding, { project: open })).sight, "hidden");
    assert.ok((await mark(open, false)).ok);
    await w.done("session:ann", setProjectSight, show);
    await w.done("session:ann", setProjectSight, { project: hidden, sight: "discoverable", reason: null });
  },

  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  "the clone of a counsel matter is one too and is not created discoverable; no other mark is carried": async (
    state,
  ) => {
    const { w, hidden } = await team(state);
    await w.done("session:ann", declareStake, { project: hidden, stake: stake("We rent next door.") });
    await w.done("session:ann", setCounselMatter, { project: hidden, counselMatter: true, reason: why });
    const fork = (name: string, sight: "discoverable" | null) =>
      w.act("session:ann", forkProject, { project: hidden, name: name as ProjectName, sight });
    refusedWith(await fork("Clone", "discoverable"), "counsel_matter_hidden");
    const { project: clone } = await w.done("session:ann", forkProject, {
      project: hidden,
      name: "Clone" as ProjectName,
      sight: null,
    });
    assert.equal(counselMatterReader(w.root)(clone), true);
    assert.deepEqual(await w.look("session:ann", projectMarks, { project: clone }), {
      project: clone,
      counselMatter: true,
      kinds: [],
      stake: null,
      history: [{ kind: "counsel_matter", counselMatter: true, by: "ann", at: AT, reason: null }],
    });
  },

  // canon:1fheh6 — A project's declared kind of work shapes what the assistant suggests and nothing else
  // canon:6cqbcc — Declare the project's kind of work
  "an owner declares the project's kinds of work, in place of those before": async (state) => {
    const { w, hidden, written } = await team(state);
    const declare = (credential: string, kinds: readonly KindOfWork[]) =>
      w.act(credential, declareKindsOfWork, { project: hidden, kinds });
    refusedWith(await declare("session:ann", []), "mark_unchanged");
    refusedWith(await declare("session:bea", ["legal"]), "not_an_owner");
    assert.equal(written(), 0);
    assert.deepEqual(
      await w.done("session:ann", declareKindsOfWork, { project: hidden, kinds: ["legal", "reporting", "legal"] }),
      { project: hidden, kinds: ["reporting", "legal"] },
    );
    refusedWith(await declare("session:ann", ["legal", "reporting"]), "mark_unchanged", "in whatever order");
    await w.done("session:ann", declareKindsOfWork, { project: hidden, kinds: ["other"] });
    await w.done("session:ann", declareKindsOfWork, { project: hidden, kinds: [] });
    const marks = await w.look("session:bea", projectMarks, { project: hidden });
    assert.deepEqual(marks.kinds, []);
    assert.deepEqual(
      marks.history.map((entry) => (entry.kind === "kinds_of_work" ? entry.kinds : null)),
      [["reporting", "legal"], ["other"], []],
    );
  },

  // canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
  "a joined member who contributes declares the team's stake or clears it, each change dated and attributed": async (
    state,
  ) => {
    const { w, hidden } = await team(state);
    const text = "We rent next to the site.";
    assert.deepEqual(await w.done("session:bea", declareStake, { project: hidden, stake: stake(`  ${text}  `) }), {
      project: hidden,
      stake: text,
    });
    refusedWith(await w.act("session:ann", declareStake, { project: hidden, stake: stake(text) }), "mark_unchanged");
    assert.equal((await w.look("session:dan", projectMarks, { project: hidden })).stake, text);
    w.clock.advance(1000);
    await w.done("session:ann", declareStake, { project: hidden, stake: null });
    refusedWith(await w.act("session:ann", declareStake, { project: hidden, stake: null }), "mark_unchanged");
    const marks = await w.look("session:ann", projectMarks, { project: hidden });
    assert.equal(marks.stake, null);
    assert.deepEqual(marks.history, [
      { kind: "stake", stake: text, by: "bea", at: AT },
      { kind: "stake", stake: null, by: "ann", at: "2026-12-21T09:30:01.000Z" },
    ]);
    // canon:a1sssq — An invited member sees the skeleton; a joined one works
    refusedWith(await w.act("session:dan", declareStake, { project: hidden, stake: stake("x") }), "capability_missing");
    await w.done("session:ann", declareStake, { project: hidden, stake: stake("y".repeat(1000)) });
  },

  // canon:4f53bk — Sight is asked before position
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "each mark is refused to a caller who cannot see the project, takes no part, has not joined or has no session":
    async (state) => {
      const { w, hidden, open, written } = await team(state);
      const acts = (credential: string, project: ProjectId): readonly Promise<Outcome<unknown, string>>[] => [
        w.act(credential, setCounselMatter, { project, counselMatter: true, reason: why }),
        w.act(credential, declareKindsOfWork, { project, kinds: ["legal"] }),
        w.act(credential, declareStake, { project, stake: stake("ours") }),
      ];
      for (const [credential, project, code] of [
        ["session:bea", NOWHERE, "project_absent"],
        ["session:cal", open, "not_a_participant"],
        ["session:fay", hidden, "not_a_participant"],
        ["session:fay", open, "not_a_participant"],
        ["session:cal", hidden, "not_joined"],
        ["bare:ann", hidden, "not_a_session"],
      ] as const)
        for (const act of acts(credential, project)) refusedWith(await act, code, `${credential} ${code}`);
      const other = await w.project("ann", "Other", null);
      for (const act of acts("session:bea", other)) refusedWith(await act, "project_absent");
      assert.equal(written(), 0);
    },

  "arguments that are missing or not of their type are refused, and write nothing": async (state) => {
    const { w, hidden: project, written } = await team(state);
    const asked = async (op: string, args: object) =>
      refusedWith(await w.door({ op, args, credential: "session:ann" }), "arguments_malformed", JSON.stringify(args));
    for (const args of [
      { project, counselMatter: true },
      { project, counselMatter: true, reason: "  " },
      { project, counselMatter: "yes", reason: why },
      { counselMatter: true, reason: why },
    ])
      await asked("set_counsel_matter", args);
    for (const kinds of [undefined, "legal", ["lobbying"], [null]])
      await asked("declare_kinds_of_work", { project, kinds });
    for (const given of [
      undefined,
      5,
      "",
      "   ",
      "x".repeat(1001),
      "two\nlines",
      "tab\there",
      "nul\u0000l",
      "a\u2028b",
    ])
      await asked("declare_stake", { project, stake: given });
    await asked("project_marks", { project: "Hidden" });
    assert.equal(written(), 0);
  },

  // canon:7cvd5p — The skeleton excludes the project's own content and participants
  // canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
  // canon:86wenk — An AI credential sees no more than the one it acts for
  "the marks are read by those who see the project in full and by its run's assistant, and by nobody else": async (
    state,
  ) => {
    const { w, hidden, open } = await team(state);
    const read = (credential: string, project: ProjectId) => w.act(credential, projectMarks, { project });
    for (const [credential, project] of [
      ["session:dan", hidden],
      ["session:fay", open],
      [`ai:bea:project:${hidden}`, hidden],
    ] as const)
      assert.ok((await read(credential, project)).ok, credential);
    for (const [credential, project, code] of [
      ["session:cal", hidden, "not_joined"],
      ["session:cal", open, "not_a_participant"],
      ["session:fay", hidden, "not_a_participant"],
      ["session:ann", NOWHERE, "project_absent"],
      [`ai:bea:project:${hidden}`, open, "project_absent"],
      ["ai:bea", hidden, "project_absent"],
      ["bare:ann", hidden, "not_a_session"],
    ] as const)
      refusedWith(await read(credential, project), code, `${credential} ${code}`);
  },
});
