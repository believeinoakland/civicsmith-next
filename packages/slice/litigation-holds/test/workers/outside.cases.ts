// What somebody outside a project is told of a legal threat against its case, and of what they are to keep.
import assert from "node:assert/strict";
import { markPressure } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, type Who } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import { LITIGATION_HOLDS_PACKAGE } from "../../contract.ts";
import { filed, placed, world } from "./world.ts";

export const Cases = casesObject({
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "a legal threat filed for a case names its project to nobody outside it, and hides nothing they are to keep": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const letter = (await bring(w, "We will sue you.\n")).document;
    const paper = await bring(w, "The lease was signed.\n");
    const { case: of } = await published(w, {
      project: TIPS,
      question: await opened(w, "Was it signed?"),
      papers: [paper],
    });
    const filing = await filed(w, of, letter);
    await w.done("ann", markPressure, { filing, pressure: "legal", note: "They threaten the team." });
    await placed(w, { project: TIPS }, null, "ann", ["dee"]);

    const told = async (who: Who) =>
      (await w.items(who, LITIGATION_HOLDS_PACKAGE)).map((one) => [one.summary.code, one.case, one.addressed]);
    const [ann, dee] = [
      { to: "member", member: "ann" },
      { to: "member", member: "dee" },
    ] as const;
    assert.deepEqual(await told("dee"), [["asked_to_keep", null, [dee]]]);
    assert.deepEqual(await told("ann"), [
      ["hold_unsaid", { kind: "project", id: TIPS }, [ann, { to: "owners", project: TIPS }]],
    ]);
    // Whoever marked it is told from outside the project too, and nothing of the project.
    await w.done("dee", markPressure, { filing, pressure: "legal", note: "They wrote to me too." });
    assert.deepEqual(await told("dee"), [
      ["hold_unsaid", null, [dee]],
      ["asked_to_keep", null, [dee]],
    ]);
  },
});
