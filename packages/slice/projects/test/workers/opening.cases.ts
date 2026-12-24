// What reaches past a project's own members: its sources watched, its work started again elsewhere, a member who leaves,
// and its thinking opened once a case was published.
import assert from "node:assert/strict";
import { watches } from "@civicsmith/slice-operations";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { DAY, DRAFTED, DUES, MINE, own, PAGE, TIPS, value, type World, world } from "./support.ts";

const WHY = "It bears on the matter.";
const evidence = (question: string): C.Need => ({
  needs: "evidence",
  question: question as never,
  capture: "A",
  connection: null,
});
const watch = (watched: boolean) => ({ project: TIPS, watched, reason: WHY });
const running = async (w: World) =>
  (
    await w.done("bo", watches, {
      which: "running",
      project: TIPS,
      address: null,
      document: null,
      after: null,
      limit: 10,
    })
  ).items;

export const Cases = casesObject({
  // canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
  // canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
  "watching a project's work watches the sources its condition names, and tells once of each find": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { asked, document } = await w.evidenced("Did the port pay?");
    await w.objective();
    assert.equal(await w.refused("bo", C.watchWork, watch(true)), "condition_missing");
    await w.condition([evidence(asked)]);
    const { watched } = await w.done("bo", C.watchWork, watch(true));
    assert.deepEqual(
      [watched?.by, watched?.sources.map((one) => [one.document, "watch" in one])],
      ["bo", [[document, true]]],
    );
    assert.equal(await w.refused("bo", C.watchWork, watch(true)), "watch_unchanged");
    const [stood] = await running(w);
    // Another source the condition comes to name by the record alone has no watch until a member watches afresh.
    const other = await w.fetched("https://city.example.org/other", "Another letter.");
    await w.cite(asked, other);
    const sources = (await w.page()).watched?.sources ?? [];
    assert.deepEqual(
      sources.find((one) => one.document === other),
      { document: other, why: "not_yet" },
    );
    await w.done("bo", C.watchWork, watch(true));
    assert.equal((await running(w)).length, 2);
    // What a look finds is told once to all who joined, and names no meaning.
    for (const address of [...w.pages.keys()])
      w.pages.set(address, { type: "text/plain", body: new TextEncoder().encode("It was changed.") });
    for (let day = 0; day < 9; day += 1) {
      w.clock.advance(DAY);
      await w.settle();
    }
    const news = async (who: "bo" | "ann" | "eve") =>
      (await w.told(who)).filter((one) => one.startsWith("project_source_news"));
    assert.ok((await news("bo")).includes("project_source_news: changed"));
    assert.deepEqual([(await news("ann")).length, (await news("eve")).length], [(await news("bo")).length, 0]);
    // A member who leaves is told first which watches are behind them.
    const left = await w.done("bo", C.ifTheyLeave, { project: TIPS, member: null });
    assert.deepEqual(
      left.behind?.map(({ kind, ref }) => [kind, ref]).some(([, ref]) => ref === stood?.watch),
      true,
    );
    await w.done("ann", C.closeProject, { project: TIPS, as: "resolved", why: null, supersededBy: null });
    assert.deepEqual([(await w.page()).watched, (await running(w)).length, await news("bo")], [null, 0, []]);
  },

  // canon:5th8tp — Fork a project
  // canon:qywyxp — A joined participant with create-projects may fork a project
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  "a project started from another brings what it set out to do as its owner's own, and nobody's conclusion or account":
    async (state, env) => {
      const w = await world(state, env);
      const { asked, document } = await w.evidenced("Did the port pay?");
      const secret = await w.question("Who told us?", { project: MINE });
      await w.draw(secret, "ann");
      await w.objective("Whether it paid.", { statement: { words: "Whether it paid.", drafted: DRAFTED } });
      await w.condition([evidence(asked)]);
      await w.done("ann", C.declareBar, {
        project: TIPS,
        bar: { capture: "B", connection: null } as never,
        reason: "Ann's.",
        was: null,
      });
      await w.done("bo", C.changeSelection, { project: TIPS, add: [{ record: document }], remove: [], why: "Bo's." });
      await w.conclude(asked, "first");
      const day = {
        project: TIPS,
        milestone: null,
        name: own("A vote"),
        day: "2027-01-05",
        waitsFor: [{ question: asked }],
        reason: null,
        was: null,
      };
      await w.done("bo", C.setMilestone, day);
      await w.done("bo", C.keepReport, {
        project: TIPS,
        question: null,
        text: own("We asked."),
        rests: [],
        corrects: null,
      });
      const start = { project: DUES, from: TIPS, reason: "To go on alone." };
      assert.equal(await w.refused("cy", C.startFrom, start), "not_an_owner");
      assert.equal(
        await w.refused("ann", C.startFrom, { ...start, from: "PROJ-2026-dddddddddddddddd" }),
        "thing_unknown",
      );
      assert.deepEqual(await w.done("ann", C.startFrom, start), { brought: true, withheld: false });
      const page = await w.page("cy", DUES);
      assert.deepEqual(
        [page.objective?.statement.words, page.objective?.statement.drafted, page.objective?.by],
        ["Whether it paid.", DRAFTED, "ann"],
      );
      assert.deepEqual(
        [page.bar?.why.words, page.condition?.why.words, page.condition?.needs.length],
        [start.reason, start.reason, 1],
      );
      const { stance, record } = await w.stance(asked, "cy", DUES);
      assert.deepEqual([stance.state, stance.stands?.version, record.items.length], ["open", "first", 2]);
      const listed = async (op: typeof C.reports) =>
        (await w.done("cy", op, { project: DUES, question: null, ...PAGE })).items;
      assert.deepEqual(
        [await listed(C.reports), (await w.done("cy", C.milestones, { project: DUES, ...PAGE })).items.length],
        [[], 1],
      );
      // It names the first project in nothing it holds, and is brought into nothing that holds anything.
      assert.equal(JSON.stringify([page, stance, record]).includes(TIPS), false);
      assert.equal(await w.refused("ann", C.startFrom, start), "not_empty");
    },

  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  // canon:r8gy5z — Only an owner removes a participant
  "what a project is left without if a member goes is told to them and to an owner": async (state, env) => {
    const w = await world(state, env);
    w.here.notes.n1 = { by: "bo", text: "She told me." };
    await w.done("bo", C.shareNote, { project: TIPS, note: "n1", acknowledged: [] });
    const ask = (member: string | null) => ({ project: TIPS, member });
    assert.deepEqual(await w.done("bo", C.ifTheyLeave, ask(null)), {
      onlyOwner: false,
      accounts: 1,
      behind: [],
      confidential: null,
    });
    value(C.registerConfidential(w.projects, () => 2));
    assert.equal((await w.done("ann", C.ifTheyLeave, ask("bo"))).confidential, 2);
    assert.equal((await w.done("ann", C.ifTheyLeave, ask(null))).onlyOwner, true);
    assert.equal(await w.refused("bo", C.ifTheyLeave, ask("dee")), "not_an_owner");
    assert.equal(await w.refused("ann", C.ifTheyLeave, ask("cy")), "member_not_joined");
  },

  // canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
  "a project opened to the team is read by every member and changed by none, less what would tell of a source": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Did the port pay?", MINE);
    await w.conclude(asked, "first", { project: MINE, comment: own("She said so at the gate.") }, "ann");
    w.here.notes.n1 = { by: "ann", text: "We met twice." };
    await w.done("ann", C.shareNote, { project: MINE, note: "n1", acknowledged: [] });
    assert.equal(await w.refused("dee", C.readProject, { project: MINE }), "project_absent");
    const { stance } = await w.stance(asked, "ann", MINE);
    const telling = new Set<string>([String(stance.conclusion?.act)]);
    let to: "closed" | "team" = "closed";
    value(
      C.registerOpened(w.projects, (project) => ({
        to: project === MINE ? to : "closed",
        tellsOfSource: (what) => telling.has(what),
      })),
    );
    assert.equal(await w.refused("dee", C.readProject, { project: MINE }), "project_absent");
    to = "team";
    assert.equal((await w.page("dee" as never, MINE)).questions.concluded, 1);
    const read = await w.stance(asked, "dee", MINE);
    assert.deepEqual([read.stance.conclusion?.comment?.words, read.stance.conclusion?.comment?.gone], [null, "source"]);
    assert.deepEqual([read.record.sourceWithheld, read.record.items.length], [true, 1]);
    assert.equal((await w.stance(asked, "ann", MINE)).stance.conclusion?.comment?.words, "She said so at the gate.");
    const heard = await w.done("dee", C.accounts, { project: MINE, kinds: null, ...PAGE });
    assert.equal(heard.items.length, 1);
    assert.equal(await w.refused("dee", C.drawOn, { project: MINE, question: asked }), "project_absent");
    // For the public, what was ruled out and concluded alone; a note is no part of it, and what tells of a source is said.
    const opened = C.thinkingOf(w.projects, MINE, [], null, 10).items;
    assert.equal(opened.length, 3);
    assert.deepEqual(
      opened.map((one) => ("did" in one ? one.did : one)),
      [{ withheld: "source" }, "drawn_on", { withheld: "source" }],
    );
  },
});
