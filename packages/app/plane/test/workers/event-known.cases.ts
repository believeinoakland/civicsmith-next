// By which id the program tells each member an event that was joined to another, over every package for real.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { member, PASSWORD, told } from "./support.ts";

const DAY = { value: "2026-12-01", precision: "day", zone: "America/Los_Angeles" };
const passes = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a member who knew one of two joined events alone asks of it and is told it by the id they knew": async (
    state,
    env,
  ) => {
    const { post, store, enter, does, bring } = await member(state, env);
    const { document, isRead } = await bring("vote.txt", "The Board voted on 1 December 2026.\n");
    // A file is cited once it is scanned and read, which takes as many firings as it takes.
    for (let fired = 0; fired < 100 && !(await isRead()); fired += 1) {
      await store.alarm();
      await passes(100);
    }
    const { project } = await does<{ project: string }>("create_project", { name: "Kept apart", sight: "hidden" });
    await does("limit_to_projects", { documents: [document], projects: [project], reason: "It was in confidence." });
    const given = { kind: "vote", status: "scheduled", where: null, concerns: [], within: null };
    const attestation = { testimony: { basis: "I was there.", date: DAY } };
    const { id: open } = await does<{ id: string }>("hold_event", { ...given, attestation });
    const passage = { document, extent: { kind: "doc-para", ref: "¶1", para: 0 } };
    const date = { passage, kind: "meeting", value: DAY, method: "I read it." };
    const found = { ...given, passage, date, directness: "direct" };
    const { id: hidden } = await does<{ id: string }>("hold_event_found", found);
    await does("merge_events", { keep: hidden, absorb: open, reason: "One vote." });
    const { secret } = await does<{ secret: string }>("invite_member", { cover: "Bo", capabilities: ["contribute"] });
    const enrolled = await post({ op: "enroll", args: { invitation: secret, handle: "bo", password: PASSWORD } });
    assert.ok((await told(enrolled)).ok);
    type Read = { readonly id: string; readonly aliases: readonly string[] };
    const hers = await does<Read>("read_event", { event: open });
    assert.deepEqual([hers.id, hers.aliases], [hidden, [open]]);
    const his = await does<Read>("read_event", { event: open }, null, await enter("bo"));
    assert.deepEqual([his.id, his.aliases, JSON.stringify(his).includes(hidden)], [open, [], false]);
  },
});
