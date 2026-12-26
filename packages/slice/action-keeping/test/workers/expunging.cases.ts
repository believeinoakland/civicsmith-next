// Words of an action removed for good, wherever they were held.
import assert from "node:assert/strict";
import { bundleHistory, RECORD_PACKAGE, readBundle } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, value } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  ACTION_KEEPING_PACKAGE,
  ACTION_TEAM_TEXTS,
  actionsExpungedUnderHold,
  deedsOf,
  entryOf,
} from "../../contract.ts";
import { day, expunged, heldOf, moved, opened, recorded, said, shown, words, world, wrote } from "./world.ts";

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "words go from every table, version and search text, and what was done and when stays": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const action = await opened(w, office, { name: words("The lease of zanzibar pier") });
    value(await said(w, action, "asks", { asks: words("Every zanzibar lease.") }));
    const asks = (await shown(w, action)).asks;
    value(await said(w, action, "asks", { asks: words("Every lease.") }));
    const entry = await recorded(w, action, "received", "2026-05-20", {
      ...{ note: words("From zanzibar."), by: "zanzibar post", saidBy: { undetermined: words("Signed zanzibar.") } },
      decided: {
        outcome: "denied",
        officeSays: "Not for zanzibar.",
        status: null,
        exemptions: "zanzibar",
        noneExists: false,
      },
    });
    value(await wrote(w, action, { write: "not_quotable", entry, says: "zanzibar only" }));
    value(await moved(w, action, "resolved"));
    const { name, seen } = await shown(w, action);
    const all = [name.act, String(asks?.act)];
    const everywhere = () => [
      ...w.keeps(ACTION_KEEPING_PACKAGE, "zanzibar"),
      ...w.keeps(RECORD_PACKAGE as never, "zanzibar"),
    ];
    assert.ok(everywhere().length > 1);
    value(await expunged(w, { action, acts: all, entries: [entry] }));

    assert.deepEqual(everywhere(), []);
    const after = await shown(w, action);
    assert.deepEqual(
      [after.name.words, after.asks?.words, after.outcome?.words],
      [null, "Every lease.", "It was carried out."],
    );
    assert.notEqual(after.seen, seen);
    const [ctx, record] = [await w.as("ann"), w.holds(ACTION_KEEPING_PACKAGE).record()];
    const left = value(entryOf(heldOf(w), ctx, entry));
    assert.deepEqual(
      [
        left.expunged,
        left.stands,
        left.at,
        left.note?.words,
        left.decided?.outcome,
        left.decided?.officeSays,
        left.notQuotable,
        left.by,
      ],
      [
        true,
        true,
        { value: "2026-05-20", precision: "day", zone: "America/Halifax" },
        null,
        "denied",
        null,
        null,
        null,
      ],
    );
    const texts = ACTION_TEAM_TEXTS[0]?.read(value(readBundle(record, ctx, action)));
    assert.deepEqual(
      [texts?.title, texts?.parts.map((one) => one.text)],
      [null, ["Every lease.", "It was carried out."]],
    );
    assert.ok(value(bundleHistory(record, ctx, action, 0, 50)).expunged.length > 0);
    const [last] = value(deedsOf(heldOf(w), ctx, action, null, 1));
    assert.deepEqual([last?.did, last?.wrote?.words], ["expunged", "It names a child."]);
    // Stopped midway, the act is asked again: nothing is left, and it is no refusal.
    value(await expunged(w, { action, acts: all, entries: [entry] }));
    assert.equal(value(deedsOf(heldOf(w), ctx, action, null, 1))[0]?.act, last?.act);
  },
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  "a law and a partner whose words are gone stay as they stand while a list is stated anew": async (state, env) => {
    const w = world(state, env);
    const partner = (await entity(w, "institution", "The Pier Society")) as never;
    const other = (await entity(w, "institution", "The Tide")) as never;
    const action = await opened(w, await entity(w, "office", "Harbour Master"));
    const cites = (text: string) => ({ law: null, level: "state", citation: words(text), norm: null }) as const;
    value(await said(w, action, "laws", { laws: [cites("Jane's Law, § 1")] }, "It governs."));
    value(await said(w, action, "partners", { partners: [{ role: words("Jane's own"), of: partner }] }));
    const [law] = (await shown(w, action)).laws;
    const [held] = (await shown(w, action)).partners;
    value(await expunged(w, { action, acts: [String(law?.citation.act), String(held?.role.act)] }));

    const [stands] = (await shown(w, action)).laws;
    assert.deepEqual([stands?.law, stands?.citation.words], [law?.law, null]);
    const kept = { law: law?.law ?? null, level: "state", citation: null, norm: null } as const;
    const same = await said(w, action, "laws", { laws: [kept] }, "As before.");
    assert.equal(same.ok ? "accepted" : same.code, "nothing_changed");
    value(await said(w, action, "laws", { laws: [kept, cites("Test Stat. § 2")] }, "A second."));
    const partners = [
      { role: null, of: partner },
      { role: words("Prints it"), of: other },
    ];
    value(await said(w, action, "partners", { partners }));
    const after = await shown(w, action);
    assert.deepEqual(after.laws[0], stands);
    assert.deepEqual(
      [after.laws, after.partners].map((list) => list.map((one) => ("role" in one ? one.role : one.citation).words)),
      [
        [null, "Test Stat. § 2"],
        [null, "Prints it"],
      ],
    );
  },
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "of the versions, those that held the words go, and no other": async (state, env) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master"));
    const [ctx, record] = [await w.as("ann"), w.holds(ACTION_KEEPING_PACKAGE).record()];
    const version = () => value(readBundle(record, ctx, action)).version;
    value(await said(w, action, "asks", { asks: words("Every lease of the Doe family.") }));
    const act = String((await shown(w, action)).asks?.act);
    const held = [version()];
    value(await moved(w, action, "active"));
    held.push(version());
    value(await said(w, action, "asks", { asks: words("Every lease.") }));
    const before = value(bundleHistory(record, ctx, action, 0, 50)).revisions.map((one) => one.version);
    value(await expunged(w, { action, acts: [act] }));
    const after = value(bundleHistory(record, ctx, action, 0, 50));
    assert.deepEqual(new Set(after.expunged.map((one) => one.version)), new Set(held));
    assert.deepEqual(
      after.revisions.map((one) => one.version).filter((one) => before.includes(one)),
      before.filter((one) => !held.includes(one)),
    );
  },
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "an entry says that some of its words are gone, whichever act wrote them, and shows the rest": async (state, env) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master"));
    const receipt = {
      ...{ at: day("2026-05-03"), how: "served" as const, means: "by a bailiff", on: "Pat Doe" },
      held: { account: words("He told me.") },
    } as const;
    const acts: string[] = [];
    const entries = [
      await recorded(w, action, "sent", "2026-05-01", { by: "by hand" }),
      await recorded(w, action, "sent", "2026-05-02", { by: "by post" }),
    ];
    for (const entry of entries) acts.push(value(await wrote(w, action, { write: "receipt", entry, receipt })).act);
    const ctx = await w.as("ann");
    const read = () =>
      entries.map((entry) => {
        const it = value(entryOf(heldOf(w), ctx, entry));
        return [it.expunged, it.by, it.receipt?.means, it.receipt?.on];
      });
    const whole = [
      [false, "by hand", "by a bailiff", "Pat Doe"],
      [false, "by post", "by a bailiff", "Pat Doe"],
    ];
    assert.deepEqual(read(), whole);
    const recording = value(deedsOf(heldOf(w), ctx, action, null, 9)).find(
      (one) => one.entry === entries[0] && one.did === "recorded",
    );
    value(await expunged(w, { action, acts: [String(recording?.act), String(acts[1])] }));
    assert.deepEqual(read(), [
      [true, null, "by a bailiff", "Pat Doe"],
      [true, "by post", null, null],
    ]);
  },
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "under a hold a confidential word stays, and one unlawful to hold goes and is told": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const action = await opened(w, office);
    const plain = await recorded(w, action, "sent", "2026-05-01");
    const entry = await recorded(w, action, "sent", "2026-05-02", { note: words("Her address.") });
    const { act } = (await shown(w, action)).name;
    const code = async (asked: Parameters<typeof expunged>[1], who = "ann") => {
      const done = await expunged(w, asked, who);
      return done.ok ? "accepted" : [done.code, done.items];
    };
    assert.deepEqual(await code({ action, entries: [plain], acts: ["none"] }), ["nothing_there", ["none", plain]]);
    assert.deepEqual(await code({ action, entries: [entry] }, "cy"), ["nothing_there", [entry]]);
    assert.deepEqual(await code({ action, acts: [act], ground: { ground: "court_order", order: "" } }), [
      "ground_incomplete",
      [action],
    ]);
    w.here.hold = action;
    assert.deepEqual(await code({ action, acts: [act], ground: { ground: "confidential" } }), [
      "hold_in_place",
      [action],
    ]);
    w.here.hold = null;
    assert.deepEqual(await code({ action, acts: [act], ground: { ground: "confidential" } }), [
      "hold_unknown",
      [action],
    ]);
    assert.equal((await shown(w, action)).name.words, "The lease of the pier");
    w.here.hold = action;
    assert.equal(await code({ action, acts: [act], entries: [entry] }), "accepted");
    const told = actionsExpungedUnderHold(heldOf(w), null, 5);
    assert.deepEqual(
      told.removed.map(({ at: _at, ...one }) => one),
      [{ over: action, project: TIPS, ground: "unlawful_to_hold", by: "ann", hold: "in_place" }],
    );
    assert.deepEqual(actionsExpungedUnderHold(heldOf(w), told.next, 5), { removed: [], next: told.next });
  },
});
