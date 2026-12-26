import assert from "node:assert/strict";
import { setStance, stances } from "@civicsmith/slice-project-stances";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DAY, DUES, MINE, TIPS, type Who } from "@civicsmith/world";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { aboveOf } from "@civicsmith/world-stances";
import { concludedFor } from "@civicsmith/world-stances/cases";
import * as C from "../../contract.ts";
import { bare, change, claim, drawn, FIRST, interview, milestone, milestonesFor, paper } from "./support.ts";
import { comeBack, joiningOf, journalOf, leave, standing, world } from "./world.ts";

type World = ReturnType<typeof world>;
const told = async (w: World, who: Who) =>
  (await w.items(who, C.PROJECT_JOURNAL_PACKAGE)).map(({ summary, subject, case: of }) => [
    summary.code,
    subject.id,
    of !== null && typeof of === "object" ? of.id : of,
  ]);

export const Cases = casesObject({
  // canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
  // canon:m3nb22 — A count is a disclosure
  "a milestone overdue is told to who has joined, by what each sees of it, and a reminder to its own member": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    const hidden = await drawn(w, "What do we know?", TIPS, MINE);
    const day = new Date(w.clock.now() + 2 * DAY).toISOString().slice(0, 10);
    const { milestone: seen } = await milestone(w, [{ question }], day, "Budget vote");
    const { milestone: withheld } = await milestone(w, [{ question: hidden }], day, "Ours");
    await w.done("bo", C.remindMeOfMilestone, { project: TIPS, milestone: seen, on: day });
    assert.deepEqual([await told(w, "ann"), await told(w, "bo")], [[], []]);
    await w.pass(2 * DAY);
    assert.deepEqual(await told(w, "bo"), [["reminder", seen, TIPS]]);
    await w.pass(DAY);
    const both = [
      ["overdue", seen, TIPS],
      ["overdue", withheld, TIPS],
    ];
    assert.deepEqual((await told(w, "ann")).sort(), both.sort());
    assert.deepEqual((await told(w, "bo")).map(([code]) => code).sort(), ["overdue", "reminder"]);
    assert.deepEqual([await told(w, "dee"), await told(w, aiIn(TIPS))], [[], []]);
    const [one] = await w.items("bo", C.PROJECT_JOURNAL_PACKAGE);
    assert.deepEqual(one?.summary.values, { milestone: "Budget vote", day });
    // Once its name was expunged it is told by other codes, whose words ask for none.
    const named = (await milestonesFor(w, "ann")).find((each) => each.milestone === withheld)?.name.act;
    const acts = named === undefined ? [] : [named];
    const ctx = await w.as("ann");
    await C.expungeJournalWords(joiningOf(w), ctx, TIPS, acts, { ground: "unlawful_to_hold" }, "It isn't ours.");
    const unnamed = (await w.items("ann", C.PROJECT_JOURNAL_PACKAGE)).find(({ subject }) => subject.id === withheld);
    assert.deepEqual(unnamed?.summary, { code: "overdue_unnamed", values: { day } });
    const [stance] = (await w.done("ann", stances, { project: TIPS, states: null, ...FIRST })).items.filter(
      (each) => each.question === question,
    );
    const aside = { project: TIPS, question, to: "deferred", reason: "Later.", was: stance?.act ?? "" } as const;
    await w.done("ann", setStance, aside);
    assert.deepEqual((await told(w, "bo")).map(([code]) => code).sort(), ["overdue_and_stuck", "reminder"]);
    // A closed project tells of nothing overdue, and a member is reminded there still.
    aboveOf(w).closed.add(TIPS);
    assert.deepEqual([await told(w, "ann"), await told(w, "bo")], [[], [["reminder", seen, TIPS]]]);
    await w.done("bo", C.remindMeOfMilestone, { project: TIPS, milestone: seen, on: null });
    assert.deepEqual(await told(w, "bo"), []);
  },

  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  // canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
  "what a project is left with is told to the member who may go and to an owner": async (state, env) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    const { milestone: key } = await milestone(w, [{ question }]);
    await w.done("bo", C.remindMeOfMilestone, { project: TIPS, milestone: key, on: "2027-01-20" });
    await claim(w, "They kept the tips.", {}, "bo");
    const { claim: gone } = await claim(w, "It was in June.", {}, "bo");
    await w.done("bo", C.withdrawAccount, { project: TIPS, account: gone });
    const [watch, request] = [await standing(w, "bo", "watch", TIPS), await standing(w, "bo", "request", TIPS)];
    await standing(w, "ann", "watch", TIPS);
    await standing(w, "ann", "watch", DUES);
    const leaving = (who: Who, member: string | null) => w.done(who, C.ifTheyLeave, { project: TIPS, member });
    const forBo = await leaving("bo", null);
    assert.deepEqual(
      { ...forBo, behind: new Set(forBo.behind?.map(({ kind, ref }) => `${kind} ${ref}`)) },
      {
        onlyOwner: false,
        accounts: 1,
        behind: new Set([`watch ${watch.act}`, `watch ${request.act}`]),
        confidential: null,
      },
    );
    assert.equal(C.registerConfidential(journalOf(w), (_, member) => (member === "bo" ? 3 : 0)).ok, true);
    assert.equal((await leaving("ann", "bo")).confidential, 3);
    assert.equal((await leaving("ann", null)).onlyOwner, true);
    const refused = (who: Who, member: string | null) => w.refused(who, C.ifTheyLeave, { project: TIPS, member });
    assert.deepEqual(
      [
        await refused("bo", "ann"),
        await refused("ann", "cy"),
        await refused("dee", null),
        await refused(aiIn(TIPS), null),
      ],
      ["not_an_owner", "member_not_joined", "not_a_participant", "class_refused"],
    );
    const reminders = () => C.remindersLeft(journalOf(w), TIPS, "bo" as never);
    assert.deepEqual(reminders(), []);
    leave(w, TIPS, "bo");
    assert.deepEqual(reminders(), [key]);
    // For one who is back none of before stands, nor when they leave again.
    await w.pass(DAY);
    comeBack(w, TIPS, "bo");
    assert.deepEqual(reminders(), []);
    await claim(w, "It began in May.");
    leave(w, TIPS, "bo");
    assert.deepEqual(reminders(), []);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "what was done here is told in order, and the same from a copy put back, going on past its last position": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    const joining = joiningOf(w);
    assert.equal(C.journalEmpty(joining, TIPS), true);
    await change(w, [await paper(w, "one")]);
    await milestone(w, [{ question }]);
    const report = { project: TIPS, question, text: bare("Nobody answered."), rests: [], corrects: null };
    const { report: kept } = await w.done("bo", C.keepReport, report);
    const { interview: account } = await interview(w, { what_happened: "They kept the tips." });
    await claim(w, "kept the tips", { from: account }, "bo");
    await w.done("ann", C.withdrawAccount, { project: TIPS, account });
    w.here.hold = null;
    const ctx = await w.as("ann");
    const acts = [kept.text.act];
    assert.equal(
      (
        await C.expungeJournalWords(
          joining,
          ctx,
          TIPS,
          acts,
          { ground: "court_order", order: "the order" } as never,
          "By order.",
        )
      ).ok,
      true,
    );
    const everything = async () => ({
      feed: C.journalChangedAfter(journalOf(w), TIPS, null, 50),
      held: C.journalExpungedUnderHold(journalOf(w), TIPS, null, 50),
      accounts: await w.done("bo", C.accounts, { project: TIPS, kinds: null, ...FIRST }),
      reports: [C.lastReport(joining, TIPS, question), C.lastReport(joining, TIPS, null)],
      empty: C.journalEmpty(joining, TIPS),
    });
    const before = await everything();
    assert.deepEqual(
      before.feed.changes.map(({ did, question: of }) => [did, of]),
      [
        ["selection_changed", null],
        ["milestone_changed", null],
        ["account_kept", question],
        ["account_kept", null],
        ["account_kept", null],
        ["account_withdrawn", null],
        ["account_withdrawn", null],
        ["expunged", question],
      ],
    );
    assert.deepEqual([before.held.expunged[0]?.hold, before.reports], ["unknown", [kept.at, null]]);
    assert.equal(C.journalChangedSince(joining, TIPS, before.feed.changes.at(-1)?.at as never), false);
    const rebuild = C.projectJournalRebuild(journalOf(w));
    const tables = w.state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%project_journal%'")
      .toArray()
      .map(({ name }) => String(name));
    for (const table of tables) w.state.storage.sql.exec(`DELETE FROM "${table}"`);
    const again = () => {
      let after: string | null = null;
      do after = rebuild.rebuild(after);
      while (after !== null);
    };
    again();
    assert.deepEqual(await everything(), before);
    again();
    await change(w, [await paper(w, "two")]);
    const [next] = C.journalChangedAfter(journalOf(w), TIPS, before.feed.next, 50).changes;
    assert.equal(next?.position, Number(before.feed.next) + 1);
  },

  // canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
  "the timeline has a project's conclusions and milestones on what it is asked of, for who may read the project":
    async (state, env) => {
      const w = world(state, env);
      const body = await entity(w, "institution", "Oakland Labor Office");
      const question = await opened(w, "Who took the tips?", { about: [{ entity: body }] });
      await cited(w, question, { document: await paper(w, "one"), place: null } as never);
      await accepted(w, question, "The office did.");
      await concludedFor(w, MINE, question);
      const { milestone: key } = await w
        .done("ann", C.setMilestone, {
          ...{ project: MINE, milestone: null, name: bare("Vote"), day: "2027-02-01" },
          ...{ waitsFor: [{ question }], reason: null, was: null },
        })
        .then(({ milestone: one }) => one);
      const lane = async (who: Who, from: string | null = null) => {
        const read = C.projectsTimeline(journalOf(w))(await w.as(who), { over: [body as never], from, to: null });
        return read.ok
          ? read.value.map(({ kind, lane: of, id }) => [kind, of, kind === "project_milestone" ? id : ""])
          : null;
      };
      const set = ["project_milestone", "what_we_did", `${MINE} ${key}`];
      assert.deepEqual(await lane("ann"), [["project_concluded", "what_we_did", ""], set]);
      assert.deepEqual(await lane("ann", "2027-02-01"), [set]);
      assert.deepEqual(await lane("bo"), []);
    },
});
