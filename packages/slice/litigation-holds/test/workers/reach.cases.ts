// What a hold reaches, asked through each item that asks it.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { markPressure } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id, MINE, TIPS } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  beforeReleasing,
  type HoldFromAsked,
  type HoldOnAsked,
  holdCheck,
  holdsOver,
  type LitigationHoldId,
  publicationHeld,
  publishingHeld,
  recordHoldNotice,
} from "../../contract.ts";
import { action, filed, holdsOf, placed, release, reply, textsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "each kind of thing is reached as the table says, by a hold on each kind of thing": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const docs: Record<string, Id<string>> = {};
    for (const name of ["paper", "letter", "loose", "told", "limited"])
      docs[name] = (await bring(w, `The ${name} says that the lease was signed.\n`)).document;
    const doc = (name: string) => docs[name] ?? assert.fail(name);
    await limit(w, doc("limited"), [TIPS]);
    const question = await opened(w, "Was it signed?", { project: DUES });
    const nobodys = await opened(w, "Who signed it?");
    const about = {
      project: TIPS,
      question,
      papers: [
        { document: doc("paper"), bytes: new TextEncoder().encode("The paper says that the lease was signed.\n") },
      ] as const,
    };
    const [one, other] = [(await published(w, about)).case, (await published(w, about)).case];
    const [ours, free, theirs] = [
      await action(w, office),
      await action(w, office, null),
      await action(w, office, DUES),
    ];
    const letter = await reply(w, ours, doc("letter"), "legal");
    const filing = await filed(w, one, doc("told"));
    await w.done("ann", markPressure, { filing, pressure: "legal", note: "They threaten the team." });

    const things: Record<string, Id<string>> = {
      ...{ TIPS, DUES, one, ours, letter, free, theirs, filing, question, nobodys, office: id(office) },
      ...{ "its letter": doc("letter"), "a loose paper": doc("loose"), "the filed letter": doc("told") },
      ...{ "a limited paper": doc("limited"), "a text": id("TEXT-2026-eeeeeeeeeeeeeeee") },
    };
    // The record knows nothing of the text itself, so that its action alone tells what names it.
    textsOf(w).set("TEXT-2026-eeeeeeeeeeeeeeee", ours);
    const names = Object.keys(things);
    const holds = holdsOf(w);
    const isHeld = holdCheck(holds);
    /** What a hold reaches: what a removal is refused for, and what stops an edition that carries it; `untold` is where
     *  the second can't be said. */
    const reached = async (on: HoldOnAsked, from: HoldFromAsked | null = null) => {
      const hold = await placed(w, on, from);
      const kept: string[] = [];
      const stops: string[] = [];
      const untold: string[] = [];
      for (const name of names) {
        const thing = things[name] ?? assert.fail(name);
        if (await isHeld({ form: "bundle", bundle: thing })) kept.push(name);
        const carried = { project: MINE, case: id("CASE-2026-dddddddddddddddd") as never };
        const stopped = publishingHeld(holds)({ ...carried, carries: [thing] });
        if (stopped === null) untold.push(name);
        if (stopped === true) stops.push(name);
      }
      assert.equal(await isHeld({ form: "whole" }), true);
      const answer = { kept, stops, untold };
      await release(w, hold);
      return answer;
    };
    const always = ["nobodys", "office", "a text"];
    const inOrder = (...some: string[]) => names.filter((name) => some.includes(name));
    const ofTips = ["TIPS", "ours", "letter", "filing", "its letter", "a limited paper", "a text"];

    // Untold: a case by its id alone, and what the record can't place, an office here.
    assert.deepEqual(await reached({ project: TIPS }), {
      kept: inOrder(...ofTips, "one", ...always),
      stops: inOrder(...ofTips),
      untold: ["one", "office"],
    });
    assert.deepEqual(await reached({ case: one, project: TIPS }), {
      kept: inOrder(...ofTips, "one", ...always),
      stops: ["one", "filing"],
      untold: ["office", "a text"],
    });
    assert.deepEqual(await reached({ case: other, project: TIPS }), {
      kept: inOrder(...ofTips, "one", ...always),
      stops: [],
      untold: ["one", "office", "a text"],
    });
    for (const on of [{ action: ours }, { entry: letter }])
      assert.deepEqual(await reached(on), {
        kept: inOrder("ours", "letter", "its letter", "one", ...always),
        stops: ["ours", "letter", "its letter", "a text"],
        untold: ["one", "office"],
      });
    assert.deepEqual(await reached({ action: free }), {
      kept: inOrder("free", "one", ...always),
      stops: ["free"],
      untold: ["one", "office", "a text"],
    });
    // What prompted it: the whole action of a reply, kept, with the reply's document, named; and a filing likewise.
    assert.deepEqual(await reached({ action: free }, { entry: letter }), {
      kept: inOrder("free", "ours", "letter", "its letter", "one", ...always),
      stops: inOrder("free", "its letter"),
      untold: ["one", "office", "a text"],
    });
    assert.deepEqual(await reached({ project: DUES }, { filing }), {
      kept: inOrder("DUES", "theirs", "question", "filing", "the filed letter", "one", ...always),
      stops: inOrder("DUES", "theirs", "question", "the filed letter"),
      untold: ["one", "office", "a text"],
    });
    assert.equal(await isHeld({ form: "whole" }), false);
    for (const thing of Object.values(things)) assert.equal(await isHeld({ form: "bundle", bundle: thing }), false);
  },

  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  // canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
  "an edition and its draft are held by a hold on the project or that very case, and by no other": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const holds = holdsOf(w);
    const paper = await bring(w, "The lease was signed.\n");
    const about = { project: TIPS, question: await opened(w, "Was it signed?"), papers: [paper] as const };
    const [one, other] = [(await published(w, about)).case, (await published(w, about)).case];
    const held = (of: Id<"CASE"> | null) => [
      publicationHeld(holds, TIPS, of),
      of === null ? null : publishingHeld(holds)({ project: TIPS, case: of, carries: [paper.document] }),
    ];
    assert.deepEqual(
      [held(one), held(null)],
      [
        [false, false],
        [false, null],
      ],
    );
    const onCase = await placed(w, { case: one, project: TIPS });
    assert.deepEqual(
      [held(one), held(other), held(null)],
      [
        [true, true],
        [false, false],
        [false, null],
      ],
    );
    await release(w, onCase);
    await placed(w, { project: TIPS });
    assert.deepEqual(
      [held(one), held(other), held(null)],
      [
        [true, true],
        [true, true],
        [true, null],
      ],
    );
    assert.equal(publicationHeld(holds, DUES, null), false);
  },

  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  // canon:7vkb7r — Litigation hold
  "a release is told beforehand what it frees: nothing that another hold keeps, and what prompted it and its notices":
    async (state, env) => {
      const w = world(state, env);
      const office = await entity(w, "office", "Harbour Master");
      const letter = (await bring(w, "We will sue.\n")).document;
      const notice = (await bring(w, "Keep your messages.\n")).document;
      const [ours, theirs] = [await action(w, office), await action(w, office, DUES)];
      const entry = await reply(w, theirs, letter, "legal");
      const hold = await placed(w, { action: ours }, { entry });
      const isHeld = holdCheck(holdsOf(w));
      assert.equal(await isHeld({ form: "bundle", bundle: notice }), false);
      await w.done("ann", recordHoldNotice, { hold, on: "2026-05-30", held: { document: notice } });
      assert.equal(await isHeld({ form: "bundle", bundle: notice }), true);

      const frees = async (of: LitigationHoldId) => {
        const { frees, freesInbox } = await w.done("ann", beforeReleasing, { hold: of });
        return [...frees, ...(freesInbox ? ["inbox"] : [])];
      };
      // The action names no document, so none is freed by it.
      assert.deepEqual(await frees(hold), ["actions", "prompting", "notices", "no_project", "inbox"]);
      const onProject = await placed(w, { project: TIPS });
      assert.deepEqual(await frees(hold), ["prompting", "notices"]);
      await placed(w, { action: theirs });
      // The reply and its letter are kept by that one; the notice's document by none.
      assert.deepEqual(await frees(hold), ["notices"]);
      const project = ["actions", "documents", "determinations", "project_work", "policies", "other"];
      assert.deepEqual(await frees(onProject), project);

      const over = holdsOver(holdsOf(w), await w.as("ann"), { project: TIPS, actions: [ours, theirs] });
      assert.deepEqual(
        over?.map((one) => [one.hold.hold === hold, one.actions]),
        [
          [false, [theirs]],
          [false, [ours]],
          [true, [ours, theirs]],
        ],
      );
      assert.equal(holdsOver(holdsOf(w), await w.as("dee"), { project: DUES, actions: [theirs] })?.length, 0);
    },
});
