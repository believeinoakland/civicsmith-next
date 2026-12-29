// What members change of an action, and where they move it.
import assert from "node:assert/strict";
import { newDraftId } from "@civicsmith/kernel-work";
import { correctOffice, recordLine, seedOffices } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ArgsOf, DUES, TIPS, value } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  actionKinds,
  changeAction,
  changeWithReason,
  createAction,
  endPromise,
  moveAction,
  suggestOffices,
  takeBackEntry,
} from "../../contract.ts";
import { change, changeFor, code, declareMeeting, move, shown, started, states, words, world } from "./world.ts";

export const Cases = casesObject({
  // canon:343836 — A write over a stale base is never silently applied
  // canon:0zcpjb — Press terms are noted on each press action
  // canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
  "a change is made for the kind of action it fits, over what the member read": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const other = await entity(w, "office", "Town Clerk");
    const paper = await entity(w, "institution", "The Ellery Tide");
    const { action, seen } = await started(w, office);
    const does = async (one: Parameters<typeof change>[2]) => code(await change(w, action, one));

    assert.equal(await does({ set: "copied", copied: [other, office] }), "addressee_refused");
    assert.equal(await does({ set: "copied", copied: [other] }), "done");
    assert.equal(await does({ set: "to", to: { is: "office", office: other } }), "addressee_refused");
    const terms = { record: "background", embargoUntil: "2027-01-05", releaseAt: null } as const;
    assert.equal(await does({ set: "press", terms }), "not_for_this_kind");
    assert.equal(await does({ set: "to", to: { is: "press", role: "City desk", outlet: paper, name: null } }), "done");
    assert.equal(await does({ set: "press", terms: { ...terms, releaseAt: "2027-02-30" } }), "day_malformed");
    assert.equal(await does({ set: "press", terms }), "done");
    // The terms were agreed with that press office, and don't stand on an action to another.
    assert.equal(await does({ set: "to", to: { is: "office", office } }), "done");
    assert.equal((await shown(w, action)).press, null);
    assert.equal(await does({ set: "contact", contact: "nobody" }), "contact_unknown");
    assert.equal(await does({ set: "contact", contact: "bo" }), "done");
    assert.equal(
      await w.refused("ann", changeAction, { action, seen, change: { set: "asks", asks: words("The lease.") } }),
      "action_moved",
    );
  },
  "a records request seeks a stage of a flow that has it": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const body = await entity(w, "body", "The Port Board");
    await declareMeeting(w);
    const { action } = await started(w, office);
    const seek = async (progression: string, stage: string, of = body) =>
      code(await change(w, action, { set: "seeks", seeks: [{ progression, of, stage }] }));
    assert.equal(await seek("port-sitting", "agenda"), "progression_unknown");
    assert.equal(await seek("port-meeting", "minutes"), "stage_unknown");
    assert.equal(await seek("port-meeting", "agenda"), "done");
    const letter = await started(w, office, { kind: "recognition_letter" });
    const seeks = [{ progression: "port-meeting", of: body, stage: "agenda" }];
    assert.equal(code(await change(w, letter.action, { set: "seeks", seeks })), "not_for_this_kind");
  },
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a member who restates a list keeps in it what they may not see": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const { document } = await bring(w, "A letter of the port.");
    const { document: open } = await bring(w, "Another letter.");
    await limit(w, document, [DUES]);
    const { action } = await started(w, office, { rests: [{ on: { document }, as: "rests_on" }] });
    assert.deepEqual([(await shown(w, action, "bo")).rests, (await shown(w, action, "bo")).withheld], [[], true]);
    value(await change(w, action, { set: "rests", rests: [{ on: { document: open }, as: "rests_on" }] }, "bo"));
    assert.deepEqual(
      (await shown(w, action)).rests.map((one) => one.on),
      [{ document: open }, { document }],
    );
  },
  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  "a law keeps its key, and none leaves while nobody can tell what cites it": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const { action } = await started(w, office);
    const state_ = { level: "state", citation: words("Test Stat. § 1.140"), norm: null } as const;
    const city = { level: "city", citation: words("P.E.B.L. § 4"), norm: null } as const;
    const list = async (laws: readonly { readonly level: string }[]) =>
      code(await changeFor(w, action, { set: "laws", laws: laws as never }));
    assert.equal(await list([{ ...state_, level: "galaxy" } as never]), "level_unknown");
    assert.equal(await list([state_, state_]), "too_many");
    assert.equal(await list([state_]), "done");
    const [first] = (await shown(w, action)).laws;
    assert.equal(await list([city, state_]), "done");
    assert.deepEqual((await shown(w, action)).laws[1], first);
    assert.equal(await list([city]), "law_cited");
  },
  // canon:59z3wa — An action's states
  "a member ends an action in one of its ways, and moves it back where the end did not hold": async (state, env) => {
    const w = world(state, env);
    const { action } = await started(w, await entity(w, "office", "Harbour Master"));
    value(await move(w, action, { to: "resolved", as: "complied", outcome: words("The lease was sent.") }));
    const ended = await shown(w, action);
    assert.deepEqual(
      [ended.state, ended.resolution, ended.outcome?.words],
      ["resolved", "complied", "The lease was sent."],
    );
    assert.equal(code(await move(w, action, { to: "abandoned" })), "move_illegal");
    value(await move(w, action, { to: "active" }));
    const back = await shown(w, action);
    assert.deepEqual([back.state, back.resolution], ["active", null]);
  },
  // canon:ws0537 — See what actions are available against an office
  // canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
  // canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
  "the kinds for an office come first and then by risk, and an office is suggested by the record's lines": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    lettersOf(w);
    // The office made from the profile's entry: a name alone may be another place's office's.
    const { created } = await w.done("ann", seedOffices, {});
    const clerk = created.find(({ rule }) => rule.entry === "counterparties/Town Clerk/City of Port Ellery")?.office;
    assert.ok(clerk !== undefined);
    const kinds = async (office: string | null) =>
      (await w.done("ann", actionKinds, { office })).kinds.map(({ kind }) => String(kind));
    const all = ["bylaw_complaint", "recognition_letter", "records_request", "commitment_claim"];
    assert.deepEqual(await kinds(null), [...all, "request_for_comment", "other"]);
    assert.equal((await kinds(clerk))[0], "records_request");
    // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
    const namesake = await entity(w, "office", "Town Clerk");
    assert.deepEqual(await kinds(namesake), await kinds(null), "a name doesn't tell whose an office is");
    await w.done("ann", correctOffice, { office: namesake, to: clerk });
    assert.equal((await kinds(namesake))[0], "records_request", "one corrected to the profile's is read as it");
    // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
    const asked = async (office: string) =>
      (await w.done("ann", actionKinds, { office })).kinds.find(({ kind }) => String(kind) === "records_request");
    const [its, harbour] = [await asked(clerk), await asked(await entity(w, "office", "Harbour Master"))];
    assert.deepEqual([its?.level, its?.venue, its?.laws.length], ["city", { name: "the Town Clerk's office" }, 2]);
    const untold = "office_level_unknown";
    assert.deepEqual([harbour?.level, harbour?.venue], [null, { untold, named: null }]);
    assert.deepEqual(
      harbour?.laws.map((law) => law.untold),
      [null, untold],
    );

    const body = await entity(w, "body", "The Port Board");
    const keeps = (from: string, basis: ArgsOf<typeof recordLine>["basis"]) =>
      w.done("ann", recordLine, {
        ...{ kind: "custodian_of", from, to: body, role: null, capacity: null, title: null },
        valid: { valid: { from: "2020-01-01", to: null, precision: "day", zone: "America/Halifax" } },
        basis,
      });
    const { line } = await keeps(clerk, { testimony: { author: "ann", statement: "Ann saw the files there." } });
    const offices = async (about: string) => (await w.done("ann", suggestOffices, { about })).offices;
    assert.deepEqual(await offices(body), [{ office: clerk, because: "custodian_of", line }]);
    assert.deepEqual(await offices(clerk), [{ office: clerk, because: "itself", line: null }]);
    assert.deepEqual(await offices((await bring(w, "A letter.")).document), []);
    assert.equal(await w.refused("ann", suggestOffices, { about: TIPS }), "entity_unknown");

    // canon:tnxf4b — The removal of cited material is never silent
    const letter = (await bring(w, "The harbour master keeps the board's files.", { limitedTo: [TIPS] })).document;
    await keeps(await entity(w, "office", "Port Warden"), { passage: { document: letter, extent: paragraph(0) } });
    assert.equal((await offices(body)).length, 2);
    const removed = [await passageGone(w, letter)];
    const left = [{ office: clerk, because: "custodian_of", line }];
    assert.deepEqual(await w.done("ann", suggestOffices, { about: body }), { offices: left, removed });
    assert.deepEqual(await w.done("cy", suggestOffices, { about: body }), { offices: left, removed: [] });
  },

  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  "a reason takes no mark of a machine's draft, and what came of an action does": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const { action, seen } = await started(w, office);
    const marked = { words: "It can wait.", drafted: { draft: newDraftId(w.randomness), edited: true } };
    const reason = marked as never;
    const on = { action, seen };
    const ground = { ground: "irreversible_act", what: words("The sale."), when: words("Friday.") } as const;
    const asked = [
      w.refused("ann", createAction, states(office, { claimsBreach: true, override: { ground, reason } })),
      w.refused("ann", createAction, states(office, { to: { is: "undetermined", why: reason } })),
      w.refused("ann", changeWithReason, { ...on, change: { set: "confidential", confidential: true }, reason }),
      w.refused("ann", moveAction, { ...on, move: { to: "abandoned" }, reason }),
      w.refused("ann", takeBackEntry, { entry: "none", reason }),
      w.refused("ann", endPromise, { promise: "none", why: reason }),
    ];
    assert.deepEqual([...new Set(await Promise.all(asked))], ["arguments_malformed"]);
    const outcome = { to: "resolved", as: "completed", outcome: marked } as const;
    await w.done("ann", moveAction, { ...on, move: outcome, reason: words("It is done.") });
  },
});
