import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { DOCKET_ENTRY_MAX, docketEntryAt } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, value } from "@civicsmith/world-docket";
import { fileOf, MINUTES, publish, published } from "@civicsmith/world-docket/cases";
import { held } from "@civicsmith/world-published/publishers";
import { prepareEntry } from "../../contract.ts";
import { bodyOf, entryOf, placedAlone, placedBeside, prepared, unprepared } from "./support.ts";
import { world } from "./world.ts";

const HOUR = 3_600_000;
const DAY_AFTER = "2026-12-23";
const why = "They asked to answer for the port's tenants.";

export const Cases = casesObject({
  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  "an entry prepared is the docket's next, and is accepted as its owner signs the statement given": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const asked = { place: "standing_granted", case: of, edition: 1, holder: "Tenants' Union", reason: why } as const;
    const first = await prepared(w, asked);
    assert.deepEqual(entryOf(first), {
      format: "civicsmith-docket/1",
      team: "oakland-team",
      case: of,
      entry: 1,
      previous: null,
      date: w.today(),
      edition: 1,
      body: { kind: "standing_granted", shelf: "listed", holder: "Tenants' Union", reason: why },
    });
    assert.equal(first.sha256, sha256(first.text));
    assert.deepEqual(await prepared(w, asked), first, "the same asked again gives the same");
    assert.equal(await placedAlone(w, first), 1);

    const ended = await prepared(w, { place: "standing_withdrawn", case: of, grant: 1, reason: "They stood down." });
    const next = entryOf(ended);
    assert.deepEqual([next.entry, next.previous, next.edition], [2, first.sha256, 1]);
    assert.equal(ended.told.final, true);
    assert.equal(await placedAlone(w, ended), 2);
    assert.deepEqual(
      await unprepared(w, { place: "standing_withdrawn", case: of, grant: 9, reason: "They stood down." }),
      { code: "entry_unknown", tells: [["entry", 9]] },
    );
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "an owner is told which of their words read as a number or a street, and whom they may name": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const person = await w.entity("person", "Pat Quillfeather");
    const says = "Pat Quillfeather rents at 1221 Oak Street and answers at (510) 555-0134.";
    const document = null;
    const asked = { place: "disclosure", case: of, edition: 1, says, drafted: null, document, answers: null } as const;
    const { told } = await prepared(w, asked);
    assert.deepEqual(told.contacts, {
      found: [
        { is: "street_address", in: "says", words: "1221 Oak Street" },
        { is: "phone", in: "says", words: "(510) 555-0134" },
      ],
      readsStreets: true,
    });
    assert.deepEqual(
      told.persons.map((one) => JSON.stringify(one).includes(person)),
      [true],
    );
    const { final, copy, pointsToOriginal, senderUntold, otherLimited, stamps, otherForms } = told;
    assert.deepEqual([final, copy, pointsToOriginal, senderUntold, otherLimited], [false, null, false, false, false]);
    assert.deepEqual([stamps, otherForms], [[], []]);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "only an owner in their own session prepares one, and a text that can't be public is refused": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const asked = { place: "withdrawal", case: of, editions: 1, reason: "It was wrong." } as const;
    assert.equal(await w.refused("bo", prepareEntry, asked), "accepted");
    // Ann administers and works in the project; only bo owns it.
    assert.equal(await w.refused("ann", prepareEntry, asked), "not_an_owner");
    assert.equal(await w.refused("unsigned", prepareEntry, asked), "not_a_session");
    assert.equal(await w.refused("bo", prepareEntry, { ...asked, case: "CASE-2026-zzzzzzzzzzzzzzzz" }), "case_unknown");
    assert.equal(await w.refused("bo", prepareEntry, { ...asked, more: true } as never), "arguments_malformed");
    const refusals = [
      [{ ...asked, reason: "https://court.example.org/orders?of=smith" }, [["field", "reason"]]],
      [{ ...asked, reason: " \n" }, [["field", "reason"]]],
      [{ ...asked, reason: "It was\u0007 wrong." }, [["field", "reason"]]],
      [
        { ...asked, reason: "x".repeat(2001) },
        [
          ["field", "reason"],
          ["size", 2001],
          ["bound", 2000],
        ],
      ],
      [{ place: "standing_granted", case: of, edition: 1, holder: "One\nTwo", reason: why }, [["field", "holder"]]],
    ] as const;
    for (const [one, tells] of refusals) assert.deepEqual(await unprepared(w, one), { code: "text_malformed", tells });
  },

  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  "a counsel matter lists nothing more, and withdraws, takes back and deletes all the same": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const disclosure = { kind: "disclosure", shelf: "listed", says: "We hold a stake.", captured: null } as const;
    await placedBeside(w, of, disclosure);
    w.here.counsel.add(TIPS);
    const granted = { place: "standing_granted", case: of, edition: 1, holder: "The Union", reason: why } as const;
    assert.equal(await w.refused("bo", prepareEntry, granted), "counsel_matter");
    const reason = "It was wrong.";
    assert.equal(await w.refused("bo", prepareEntry, { place: "take_back", case: of, entry: 1, reason }), "accepted");
    assert.equal(
      await w.refused("bo", prepareEntry, { place: "withdrawal", case: of, editions: { through: 1 }, reason }),
      "accepted",
    );
    const what = { material: fileOf(MINUTES), from: 1 } as const;
    const deletion = { place: "deletion", case: of, what, ground: { is: "unlawful_to_hold" }, reason } as const;
    assert.equal(await w.refused("bo", prepareEntry, deletion), "accepted");
  },

  // canon:krb8v7 — A published case is revised only as a new edition
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "a later edition is quoted once, and again when the entry that quoted it is taken back": async (state, env) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    const newer = { place: "new_edition", case: of, newer: 2 } as const;
    assert.deepEqual(await unprepared(w, newer), { code: "edition_unknown", tells: [["edition", 2]] });
    assert.deepEqual(await unprepared(w, { ...newer, newer: 1 }), { code: "nothing_owed", tells: [["edition", 1]] });
    const whatChanged = ["We added the lease.", "We took one claim out."];
    await publish(w, { project: TIPS, findings: [finding], whatChanged }, of);
    const quoted = await prepared(w, newer);
    assert.deepEqual(bodyOf(quoted, "new_edition"), { kind: "new_edition", shelf: "listed", newer: 2, whatChanged });
    assert.equal(entryOf(quoted).edition, 1);
    await placedAlone(w, quoted);
    assert.equal(await w.refused("bo", prepareEntry, newer), "nothing_owed");
    const back = await prepared(w, { place: "take_back", case: of, entry: 1, reason: "It was placed too soon." });
    await placedAlone(w, back);
    assert.equal(await w.refused("bo", prepareEntry, newer), "accepted");
    assert.deepEqual(await unprepared(w, { place: "take_back", case: of, entry: 2, reason: "And back again." }), {
      code: "entry_final",
      tells: [
        ["edition", 1],
        ["entry", 2],
      ],
    });

    // Nothing is cut: a statement too long to be quoted is refused, with its size and the bound.
    await publish(w, { project: TIPS, findings: [finding], whatChanged: ["x".repeat(DOCKET_ENTRY_MAX)] }, of);
    const long = await unprepared(w, { ...newer, newer: 3 });
    assert.deepEqual([long.code, long.tells[1]], ["entry_too_long", ["bound", DOCKET_ENTRY_MAX]]);
  },

  // canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
  "a withdrawal of every edition tells each it stamps, and one through an older edition is refused": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    await publish(w, { project: TIPS, findings: [finding] }, of);
    const asked = { place: "withdrawal", case: of, editions: { through: 2 }, reason: "It was wrong." } as const;
    const { told } = await prepared(w, asked);
    assert.deepEqual(
      told.stamps,
      [1, 2].map((edition) => ({ case: of, edition })),
    );
    assert.equal(told.final, true);
    assert.deepEqual(await unprepared(w, { ...asked, editions: { through: 1 } }), {
      code: "entry_stale",
      tells: [["edition", 1]],
    });
  },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  "a deletion names one document of an edition, or the copy an entry carries, and nothing else": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const base = {
      place: "deletion",
      case: of,
      ground: { is: "unlawful_to_hold" },
      reason: "It may not be held by anyone.",
    } as const;
    const material = fileOf(MINUTES);
    const document = await prepared(w, { ...base, what: { material, from: 1 } });
    const { kind, material: named } = bodyOf(document, "document_deletion");
    assert.deepEqual([kind, named, document.told.stamps], ["document_deletion", material, [{ case: of, edition: 1 }]]);
    assert.equal(document.told.final, true);
    const other = fileOf("nobody published this");
    assert.deepEqual(await unprepared(w, { ...base, what: { material: other, from: 1 } }), {
      code: "material_unknown",
      tells: [
        ["edition", 1],
        ["file", other],
      ],
    });
    assert.equal((await unprepared(w, { ...base, what: { material: "no digest", from: 1 } })).code, "material_unknown");

    await placedBeside(w, of, { kind: "disclosure", shelf: "listed", says: "We hold a stake.", captured: null });
    assert.deepEqual(await unprepared(w, { ...base, what: { copyOf: 1 } }), {
      code: "nothing_carried",
      tells: [["entry", 1]],
    });
    const letter = await w.read("We answer in full.\n");
    const captured = {
      sha256: held("We answer in full.\n"),
      sealed: false,
      copy: null,
      origin: "a letter",
      grade: null,
      archived: null,
      carried: true,
    } as const;
    const from = { who: "other", name: "A reader" } as const;
    const response = { kind: "response", shelf: "listed", from, received: w.today(), captured } as const;
    const number = await placedBeside(w, of, response, {}, letter);
    const copy = await prepared(w, { ...base, what: { copyOf: number } });
    assert.equal(bodyOf(copy, "copy_deletion").entry, number);
  },

  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  "an entry bears the day of the docket's last where that is later than today": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const body = { kind: "disclosure", shelf: "listed", says: "We hold a stake.", captured: null } as const;
    // From here on it is the next day already where days begin first, though not yet by the team's own.
    await w.pass(HOUR);
    await placedBeside(w, of, body, { date: DAY_AFTER });
    assert.equal(value(docketEntryAt(w.publicDocket, of, 1)).date, DAY_AFTER);
    const next = await prepared(w, { place: "take_back", case: of, entry: 1, reason: "It was wrong." });
    assert.equal(entryOf(next).date, DAY_AFTER);
  },
});
