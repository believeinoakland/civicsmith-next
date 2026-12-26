// How an action stands, by what was recorded, in whatever order.
import assert from "node:assert/strict";
import { readBundle } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value, type World } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import { ACTION_KEEPING_PACKAGE, type ActionId, type ActionState, type EntryId, entryOf } from "../../contract.ts";
import { heldOf, moved, opened, recorded, said, shown, words, world, wrote } from "./world.ts";

/** What a walk does, each step by its name; `sent again` is another day's, `back` takes the last of a kind back. */
type Step =
  | "sent"
  | "sent again"
  | "reply"
  | "another's reply"
  | "silence"
  | "owed"
  | "not owed"
  | "unsaid"
  | "sending back"
  | "reply back"
  | `to ${Exclude<ActionState, "planned">}`;
async function walked(w: World, office: string, steps: readonly Step[]): Promise<readonly ActionState[]> {
  const action = await opened(w, office);
  const made: Partial<Record<"sent" | "reply", EntryId>> = {};
  const states: ActionState[] = [];
  const back = async (kind: "sent" | "reply") => {
    const entry = made[kind];
    if (entry === undefined) throw new TypeError(`no ${kind} to take back`);
    value(await wrote(w, action, { write: "take_back", entry, why: words("It was another matter's.") }));
  };
  for (const step of steps) {
    if (step === "sent") made.sent = await recorded(w, action, "sent", "2026-05-01");
    else if (step === "sent again") made.sent = await recorded(w, action, "sent", "2026-06-01");
    else if (step === "reply") made.reply = await recorded(w, action, "received", "2026-05-20");
    else if (step === "another's reply")
      await recorded(w, action, "received", "2026-05-20", { saidBy: { undetermined: words("It bears no name.") } });
    else if (step === "silence") await recorded(w, action, "no_response", "2026-07-01");
    else if (step === "owed") value(await said(w, action, "reply_owed", { replyOwed: true }));
    else if (step === "not owed") value(await said(w, action, "reply_owed", { replyOwed: false }));
    else if (step === "unsaid") value(await said(w, action, "reply_owed", { replyOwed: null }));
    else if (step === "sending back") await back("sent");
    else if (step === "reply back") await back("reply");
    else value(await moved(w, action, step.slice(3) as "active"));
    states.push((await shown(w, action)).state);
  }
  await isAsRecorded(w, action);
  return states;
}
/** The bundle, by which every other package reads its state, says the same. */
async function isAsRecorded(w: World, action: ActionId) {
  const bundle = value(readBundle(w.holds(ACTION_KEEPING_PACKAGE).record(), await w.as("ann"), action));
  assert.equal(bundle.state, (await shown(w, action)).state);
}

export const Cases = casesObject({
  // canon:59z3wa — An action's states
  "each row of the table of states is walked": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const walks: readonly (readonly [readonly Step[], readonly ActionState[]])[] = [
      [
        ["owed", "sent", "reply", "sent again", "silence"],
        ["planned", "awaiting", "active", "awaiting", "awaiting"],
      ],
      [
        ["sent", "owed", "not owed", "owed", "another's reply"],
        ["active", "awaiting", "active", "awaiting", "awaiting"],
      ],
      [
        ["sent", "reply", "owed", "sending back"],
        ["active", "active", "active", "planned"],
      ],
      [
        ["owed", "sent", "reply", "reply back", "not owed"],
        ["planned", "awaiting", "active", "awaiting", "active"],
      ],
      [
        ["to active", "to awaiting", "to active", "to resolved", "to active"],
        ["active", "awaiting", "active", "resolved", "active"],
      ],
      [
        ["to awaiting", "to abandoned", "sent", "to active"],
        ["awaiting", "abandoned", "abandoned", "active"],
      ],
      [
        ["owed", "to resolved", "sent", "reply", "to active", "sent again"],
        ["planned", "resolved", "resolved", "resolved", "active", "awaiting"],
      ],
      [
        ["owed", "sent", "to active", "sending back", "sent again"],
        ["planned", "awaiting", "active", "planned", "awaiting"],
      ],
      [
        ["sent", "to resolved", "sending back"],
        ["active", "resolved", "resolved"],
      ],
      [
        ["owed", "sent", "unsaid"],
        ["planned", "awaiting", "awaiting"],
      ],
      [["to resolved"], ["resolved"]],
      [["to abandoned"], ["abandoned"]],
      [
        ["to active", "to abandoned"],
        ["active", "abandoned"],
      ],
      [
        ["to awaiting", "to resolved"],
        ["awaiting", "resolved"],
      ],
    ];
    for (const [steps, states] of walks) assert.deepEqual(await walked(w, office, steps), states, steps.join(", "));
  },
  // canon:59z3wa — An action's states
  "recordings come to the same whichever was made first": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const last = async (...steps: Step[]) => (await walked(w, office, ["owed", ...steps])).at(-1);
    for (const steps of [
      ["sent", "reply"],
      ["reply", "sent"],
    ] as const)
      assert.equal(await last(...steps), "active");
    for (const steps of [
      ["sent", "sent again", "reply"],
      ["sent again", "reply", "sent"],
      ["reply", "sent", "sent again"],
      ["sent again", "sent", "reply"],
    ] as const)
      assert.equal(await last(...steps), "awaiting", steps.join(", "));
  },
  // canon:1j8n2m — A records request and its reply are one round trip
  "a reply of a day answers nothing that was sent the day after": async (state, env) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master"), { replyOwed: true });
    const first = await recorded(w, action, "sent", "2026-05-01");
    await recorded(w, action, "sent", "2026-05-06");
    const reply = await recorded(w, action, "received", "2026-05-05");
    assert.equal(value(entryOf(heldOf(w), await w.as("ann"), reply)).answers, first);
    assert.equal((await shown(w, action)).state, "awaiting");
  },
});
