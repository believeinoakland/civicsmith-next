// Pressure: recorded outside any action, listed wherever it came, and how a legal threat stands.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { markPressure } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id, MINE, SECOND, TIPS, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  askFromPressure,
  type HoldFromAsked,
  holdCheck,
  holdsResting,
  LITIGATION_HOLDS_PACKAGE,
  markRecordedPressure,
  placeHold,
  pressureSeen,
  pressures,
  recordHoldNotice,
  recordPressure,
  sayNoHoldNeeded,
} from "../../contract.ts";
import { action, filed, holdsOf, mark, placed, release, reply, takeBack, words, world } from "./world.ts";

const why = words("It is an empty threat.");
const list = (w: World, who: Who, of: Partial<Parameters<typeof asked>[0]> = {}) => w.done(who, pressures, asked(of));
const asked = (of: {
  readonly project?: string | null;
  readonly action?: string | null;
  readonly holdUnsaid?: boolean;
  readonly after?: string | null;
  readonly limit?: number;
}) => ({ project: null, action: null, holdUnsaid: false, after: null, limit: 50, ...of });
const placeOfIt = (came: object): string => String(Object.values(came)[0]);
/** The threats a member is asked about now, by what each is on. */
const askedAbout = async (w: World, who: Who) =>
  (await w.items(who, LITIGATION_HOLDS_PACKAGE))
    .filter(({ summary }) => summary.code === "hold_unsaid")
    .map(({ subject }) => subject.id);

export const Cases = casesObject({
  // canon:7vkb7r — Litigation hold
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "a legal threat stands as the table says, by the holds that the reader may see": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const ours = await action(w, office);
    const entry = await reply(w, ours, null, "legal", "bo");
    const from = { entry };
    const reads = async (who: Who) => {
      const seen = pressureSeen(holdsOf(w), await w.as(who), from);
      const said = seen.ok ? seen.value.hold : seen.code;
      // The list, the To-do and what stands never say different things of one threat.
      assert.equal((await askedAbout(w, who)).includes(entry), said === "nobody_said");
      assert.equal((await list(w, who, { holdUnsaid: true })).items.length, said === "nobody_said" ? 1 : 0);
      return said;
    };
    const none = () => w.done("ann", sayNoHoldNeeded, { from, why });
    const refused = () => w.refused("ann", sayNoHoldNeeded, { from, why });

    assert.equal(await reads("ann"), "nobody_said");
    const [todo] = await w.items("ann", LITIGATION_HOLDS_PACKAGE);
    assert.deepEqual(todo?.addressed, [
      { to: "member", member: "bo" },
      { to: "owners", project: TIPS },
    ]);
    await none();
    assert.equal(await reads("ann"), "not_needed");
    const one = await placed(w, { action: ours }, from);
    assert.equal(await reads("ann"), "stands");
    const two = await placed(w, { project: TIPS }, from);
    assert.equal(await refused(), "no_hold_to_decline");
    await release(w, one);
    assert.equal(await reads("ann"), "stands");
    await release(w, two);
    assert.equal(await reads("ann"), "released");
    await none();
    assert.equal(await reads("ann"), "not_needed");
    await none();
    const three = await placed(w, { action: ours }, from);
    await release(w, three);
    const four = await placed(w, { project: TIPS }, from);
    assert.equal(await reads("ann"), "stands");

    // Marked as another kind, or taken off, it is no threat; marked as legal again it reads what it did.
    await mark(w, entry, "other");
    assert.equal(await reads("ann"), null);
    await mark(w, entry, null);
    assert.equal(await reads("ann"), "pressure_unknown");
    await mark(w, entry, "legal");
    assert.equal(await reads("ann"), "stands");
    await release(w, four);

    // A hold on what a member can't see is told them by nothing.
    const other = await reply(w, ours, null, "legal");
    const hidden = await w.done("ann", placeHold, {
      ...{ on: { project: MINE }, why, from: { entry: other } },
      ...{ dispute: words("The lease."), tell: [] },
    });
    const how = async (who: Who) => {
      const seen = pressureSeen(holdsOf(w), await w.as(who), { entry: other });
      return seen.ok ? [seen.value.hold, seen.value.withheld] : seen.code;
    };
    assert.deepEqual(
      [await how("ann"), await how("bo")],
      [
        ["stands", false],
        ["nobody_said", false],
      ],
    );
    assert.equal((await askedAbout(w, "bo")).includes(other), true);
    await release(w, hidden.hold.hold);
    assert.deepEqual(
      [await how("ann"), await how("bo")],
      [
        ["released", false],
        ["nobody_said", false],
      ],
    );
    await takeBack(w, other);
    assert.deepEqual([await how("bo"), await askedAbout(w, "bo")], ["pressure_unknown", []]);
  },

  // canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "pressure is listed wherever it came, the newest first, to whoever may see it, with what it was marked as before":
    async (state, env) => {
      const w = world(state, env);
      const office = await entity(w, "office", "Harbour Master");
      const ours = await action(w, office);
      const entry = await reply(w, ours, null, "legal");
      w.clock.advance(SECOND);
      const letter = (await bring(w, "We know where your members work.\n")).document;
      const record = (project: string | null, document: string, on = "2026-05-30") => ({
        ...{ project, on, held: { document } },
        pressure: { kind: "retaliation" as const, note: words("It names our members.") },
      });
      const { pressure } = await w.done("bo", recordPressure, record(TIPS, letter));
      w.clock.advance(SECOND);
      const { pressure: hidden } = await w.done("ann", recordPressure, record(MINE, letter));
      w.clock.advance(SECOND);
      const { pressure: everybodys } = await w.done("dee", recordPressure, record(null, letter));
      w.clock.advance(SECOND);
      const paper = await bring(w, "The lease was signed.\n");
      const { case: of } = await published(w, {
        project: TIPS,
        question: await opened(w, "Was it signed?"),
        papers: [paper],
      });
      const filing = await filed(w, of, letter);
      await w.done("ann", markPressure, { filing, pressure: "legal", note: "They threaten the team." });

      assert.deepEqual(
        [
          await w.refused("dee", recordPressure, record(TIPS, letter)),
          await w.refused("dee", recordPressure, record(MINE, letter)),
          await w.refused("bo", recordPressure, record(TIPS, letter, "2999-01-01")),
          await w.refused("dee", markRecordedPressure, { recorded: hidden, pressure: null }),
        ],
        ["not_a_participant", "project_absent", "day_malformed", "pressure_unknown"],
      );

      const came = async (who: Who, of = {}) => (await list(w, who, of)).items.map((one) => placeOfIt(one.came));
      // The filing is there before the consumer read of it, and after.
      const all = [filing, everybodys, hidden, pressure, entry];
      assert.deepEqual(await came("ann"), all);
      await w.settle();
      assert.deepEqual(await came("ann"), all);
      assert.deepEqual(await came("bo"), [filing, everybodys, pressure, entry]);
      assert.deepEqual(await came("dee"), [filing, everybodys]);
      // What was filed for a published case is everybody's to see, and its project, once hidden, is not.
      const project = w.here.projects.get(TIPS) ?? assert.fail();
      project.hidden = true;
      const [seen] = (await list(w, "dee")).items;
      assert.deepEqual([seen && placeOfIt(seen.came), seen?.project, seen?.withheld], [filing, null, true]);
      project.hidden = false;
      assert.deepEqual(await came("ann", { project: TIPS }), [filing, pressure, entry]);
      assert.deepEqual(await came("ann", { action: ours }), [entry]);
      assert.deepEqual(await came("ann", { holdUnsaid: true }), [filing, entry]);
      const first = await list(w, "bo", { limit: 3 });
      assert.deepEqual(await came("bo", { limit: 3, after: first.next }), [entry]);

      // What it was before stays in its history, and one said to be none is listed no more until it is marked again.
      await w.done("bo", markRecordedPressure, { recorded: pressure, pressure: null });
      assert.deepEqual(await came("ann", { project: TIPS }), [filing, entry]);
      const { marked } = await w.done("ann", markRecordedPressure, {
        recorded: pressure,
        pressure: { kind: "legal", note: words("They threaten to sue.") },
      });
      assert.equal(marked?.kind, "legal");
      const { question } = await w.done("ann", askFromPressure, {
        pressure,
        asks: words("Who wrote the letter?"),
        acknowledged: [],
      });
      const again = await w.done("ann", askFromPressure, {
        pressure,
        asks: words("Who sent the letter?"),
        acknowledged: [],
      });
      await limit(w, letter, [DUES]);
      const [now] = (await list(w, "bo", { project: TIPS })).items;
      assert.deepEqual(
        [now?.came, now?.before.map((one) => one && [one.kind, one.by]), now?.opened, now?.hold, now?.withheld],
        [
          { pressure, held: { document: null } },
          [null, ["retaliation", "bo"]],
          [question, again.question],
          "nobody_said",
          true,
        ],
      );

      await mark(w, entry, "discrediting", "bo");
      const [remarked] = (await list(w, "ann", { action: ours })).items;
      assert.deepEqual(
        [remarked?.kind, remarked?.note.words, remarked?.hold, remarked?.withheld],
        ["discrediting", "It is discrediting.", null, false],
      );
      assert.deepEqual(
        remarked?.before.map((one) => [one?.kind, one?.note.words]),
        [["legal", "They threaten to sue."]],
      );
    },

  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "pressure recorded here is held as what it belongs to is, and with its document by the hold it prompted": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const bringOne = async (text: string) => (await bring(w, text)).document;
    const [letter, call, notice] = [
      await bringOne("We will sue.\n"),
      await bringOne("We will call.\n"),
      await bringOne("Keep your messages.\n"),
    ];
    const record = async (project: string | null, document: string) =>
      (
        await w.done("ann", recordPressure, {
          ...{ project, on: "2026-05-30", held: { document } },
          pressure: { kind: "legal", note: words("They threaten to sue.") },
        })
      ).pressure;
    const [ofTips, ofNone] = [await record(TIPS, letter), await record(null, call)];
    const free = await action(w, office, null);
    const isHeld = holdCheck(holdsOf(w));
    const things: Record<string, Id<string>> = { ofTips, letter, ofNone, call };
    const kept = async (on: { action: string } | { project: string }, from: HoldFromAsked | null) => {
      const hold = await placed(w, on, from);
      const held: string[] = [];
      for (const [name, bundle] of Object.entries(things))
        if (await isHeld({ form: "bundle", bundle })) held.push(name);
      await release(w, hold);
      return held;
    };
    // What the whole team recorded belongs to no project, and is kept by every hold.
    assert.deepEqual(await kept({ project: TIPS }, null), ["ofTips", "ofNone"]);
    assert.deepEqual(await kept({ action: free }, null), ["ofNone"]);
    assert.deepEqual(await kept({ action: free }, { pressure: ofTips }), ["ofTips", "letter", "ofNone"]);
    assert.deepEqual(await kept({ project: DUES }, { pressure: ofNone }), ["ofNone", "call"]);

    // What others would still see that names a document stands against limiting it.
    const hold = await placed(w, { project: DUES });
    await w.done("ann", recordHoldNotice, { hold, on: "2026-05-30", held: { document: notice } });
    const resting = (document: Id<string>, within: string) =>
      holdsResting(holdsOf(w))([document], [id(within)], [TIPS, DUES, MINE].map(id));
    assert.deepEqual(
      [resting(letter, TIPS), resting(letter, DUES), resting(call, TIPS), resting(notice, DUES), resting(notice, TIPS)],
      [[], [ofTips], [ofNone], [], [hold]],
    );
  },
});
