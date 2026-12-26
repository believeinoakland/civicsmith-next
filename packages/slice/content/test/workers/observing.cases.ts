// A member's own account: recorded, read, cited as testimony, opened, taken back, and expunged.
import assert from "node:assert/strict";
import { type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { agedFlags, cascadesSetOff, purgedBundle, readBundle, readFile } from "@civicsmith/kernel-record";
import { newDraftId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attestText,
  cite,
  contentNamed,
  contentOfDocument,
  earnedBy,
  expungeObservation,
  memberAccounts,
  myObservations,
  OBSERVATION_MAX,
  type ObservationShown,
  type ObservationStated,
  observationFile,
  observationsExpungedUnderHold,
  observationsNamed,
  observationText,
  openObservation,
  readContent,
  readObservation,
  recordObservation,
  withdrawObservation,
} from "../../contract.ts";
import { DUES, everyRow, id, MINUTE, TIPS, value, type World, world } from "./support.ts";

const SAID = "The gate was chained at noon.\n\nTwo workers said it had been so for a week.";
const stated = (more: Partial<ObservationStated> = {}): ObservationStated => ({
  words: SAID,
  observedAt: "2026-12-20",
  where: "the east gate of the yard",
  basis: "I stood there",
  relays: null,
  project: null,
  draft: null,
  ...more,
});
const record = (
  w: World,
  more: Partial<ObservationStated> = {},
  who: "ann" | "bo" = "ann",
): Promise<ObservationShown> => w.done(who, recordObservation, stated(more));
const PARA = (para: number) => ({ kind: "doc-para", ref: `¶${para + 1}`, para });
const WHY = "I had the wrong day";
/** What is flagged to be looked at again. */
const flagged = (w: World, ctx: CallContext) =>
  agedFlags(w.aboveRecord, ctx, 0, 0, 10).flags.map(({ bundle }) => bundle);

export const Cases = casesObject({
  // canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
  // canon:t1nzme — Record a firsthand observation as testimony
  // canon:4vcan1 — Testimony
  "an account is kept as it was written, with who, when and how they know it, and is cited at D": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const shown = await record(w, { relays: { named: "a foreman" } });
    assert.deepEqual([shown.by, shown.words, shown.grade, shown.keptTo], ["ann", SAID, "D", null]);
    assert.deepEqual(shown.observedAt, { value: "2026-12-20", precision: "day", zone: "America/Halifax" });
    assert.deepEqual(
      [shown.where, shown.basis, shown.relays],
      [stated().where, "I stood there", { named: "a foreman" }],
    );
    const other = await record(w);
    assert.notEqual(other.capture, shown.capture);
    const ctx = await w.as("cy");
    const file = value(readFile(w.aboveRecord, ctx, shown.observation, "account.txt"));
    assert.equal(file.file.sha256, shown.capture);
    assert.equal(sha256(file.text), shown.capture);
    assert.ok(file.text.startsWith(`${shown.observation}\n2026-12-20`));
    assert.ok(file.text.endsWith(`\n\n${SAID}`));
    assert.ok(!file.text.includes("ann"));
    assert.equal(value(readBundle(w.aboveRecord, ctx, shown.observation)).fields.produced_by, "ann");
    const piece = { document: shown.observation, address: shown.address };
    const read = await w.done("run", readContent, piece);
    assert.deepEqual([read.madeBy, read.chain, read.stale, read.current], ["system", null, false, true]);
    assert.deepEqual(read.standing, {
      axis: "testimony",
      document: null,
      cap: { cap: "does_not_apply", why: "own_account" },
      attested: false,
      mayClaim: "D",
    });
    assert.deepEqual(earnedBy(w.contents, ctx, [piece]), [
      { capture: [], testimony: true, withdrawn: false, relaysUnnamed: false, author: "ann" },
    ]);
    const unnamed = await record(w, { relays: "unnamed" });
    const named = { document: unnamed.observation, address: unnamed.address };
    assert.equal(earnedBy(w.contents, ctx, [named])[0]?.relaysUnnamed, true);
  },
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "an account's paragraphs are cited by its own words, and none past them": async (state, env) => {
    const w = await world(state, env);
    const shown = await record(w);
    const ctx = await w.as("bo");
    const second = value(await cite(w.contents, ctx, shown.observation, PARA(1)));
    assert.equal(second.text.words, "Two workers said it had been so for a week.");
    assert.equal(value(await cite(w.contents, ctx, shown.observation, null)).address, shown.address);
    const past = await cite(w.contents, ctx, shown.observation, PARA(2));
    assert.equal(!past.ok && past.code, "place_outside");
    const { items } = await w.done("cy", contentOfDocument, { document: shown.observation, after: null, limit: 5 });
    assert.deepEqual(
      items.map((one) => one.address),
      [shown.address, second.address],
    );
    const judged = value(await readPassage(w.aboveRecord, ctx, { document: shown.observation, extent: PARA(2) }, null));
    assert.equal(judged.bounds.ok, false);
  },
  "an account is refused by name": async (state, env) => {
    const w = await world(state, env);
    const refused = (more: Partial<ObservationStated>) => w.refused("bo", recordObservation, stated(more));
    assert.equal(await refused({ project: DUES }), "project_not_joined");
    assert.equal(await refused({ words: " " }), "account_malformed");
    assert.equal(await refused({ words: "x".repeat(OBSERVATION_MAX + 1) }), "account_malformed");
    for (const observedAt of ["last week", "2026-02-30", { value: 1 }, null, "2026-12-20T10:00Z"] as JsonValue[])
      assert.equal(await refused({ observedAt }), "observed_at_unreadable");
    assert.equal(await refused({ observedAt: "2026-12-23" }), "observed_at_ahead");
    assert.equal(await refused({ basis: "" }), "words_malformed");
    assert.equal(await refused({ relays: { named: " " } }), "words_malformed");
    assert.equal(await refused({ observedAt: "2026-12-22" }), "accepted");
    assert.equal(await refused({ observedAt: { value: "2026-11?", precision: "edtf" } }), "accepted");
    assert.equal(await refused({ observedAt: "2026-12-21T09:15" }), "accepted");
    assert.equal(await w.refused("run", recordObservation, stated()), "assistant_fenced");
    w.here.idle.add("bo");
    assert.equal(await refused({}), "capability_missing");
    const { draft: _, ...undrafted } = stated();
    assert.equal(await w.atDoor("ann", "record_observation", undrafted), "arguments_malformed");
  },
  // canon:wtjztg — The evidence stays shared, with named exceptions
  "an account kept to a project is seen there alone, until its author opens it to the team": async (state, env) => {
    const w = await world(state, env);
    const shown = await record(w, { project: TIPS }, "bo");
    const { observation } = shown;
    assert.equal(shown.keptTo, TIPS);
    assert.equal((await w.done("ann", readObservation, { observation })).keptTo, TIPS);
    assert.equal(await w.refused("cy", readObservation, { observation }), "observation_unknown");
    const { words: _, ...told } = await w.done("ann", readObservation, { observation });
    assert.deepEqual(observationsNamed(w.contents, await w.as("ann"), [observation]), [told]);
    assert.deepEqual(observationsNamed(w.contents, await w.as("cy"), [observation]), [null]);
    assert.equal(
      await w.refused("cy", contentOfDocument, { document: observation, after: null, limit: 5 }),
      "document_unknown",
    );
    // The file a case carries is the one its fingerprint is of.
    const file = observationFile(w.contents, await w.as("ann"), observation);
    assert.ok(file.ok && file.value.includes(SAID) && sha256(file.value) === shown.capture);
    assert.deepEqual(observationFile(w.contents, await w.as("cy"), observation).ok, false);
    const piece = { document: observation, address: shown.address };
    assert.deepEqual(contentNamed(w.contents, await w.as("cy"), [piece]), [null]);
    const asked = { observation, reason: `The project agreed. ${"It did. ".repeat(100)}` };
    assert.equal(await w.refused("cy", openObservation, asked), "observation_unknown");
    assert.equal(await w.refused("ann", openObservation, asked), "not_the_author");
    assert.equal(await w.refused("bo", openObservation, { observation, reason: "" }), "words_malformed");
    assert.equal((await w.done("bo", openObservation, asked)).keptTo, null);
    assert.ok(everyRow(w).includes(asked.reason));
    assert.equal(await w.refused("bo", openObservation, asked), "open_already");
    assert.equal((await w.done("cy", readObservation, { observation })).words, SAID);
  },
  // canon:wtjztg — The evidence stays shared, with named exceptions
  "once an author has left, an owner of the project opens their account, and no other member": async (state, env) => {
    const w = await world(state, env);
    const { observation } = await record(w, { project: TIPS }, "ann");
    const asked = { observation, reason: "The author has left" };
    w.here.left.add("ann");
    assert.equal(await w.refused("bo", openObservation, asked), "not_an_owner");
    const other = await record(w, { project: TIPS }, "bo");
    w.here.left.add("bo");
    assert.equal((await w.done("ann", openObservation, { ...asked, observation: other.observation })).keptTo, null);
  },
  // canon:zqz560 — A member's firsthand observation is evidence, graded as testimony at D
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:1zq178 — A retired object is not citable by any path
  "a withdrawn account keeps its words, earns nothing, flags what cites it, and is cited no more": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const shown = await record(w);
    const { observation } = shown;
    const finding = await w.finding(observation);
    assert.equal(await w.refused("bo", withdrawObservation, { observation, reason: WHY }), "not_the_author");
    assert.equal(await w.refused("ann", withdrawObservation, { observation, reason: " " }), "words_malformed");
    const withdrawn = await w.done("ann", withdrawObservation, { observation, reason: WHY });
    assert.deepEqual([withdrawn.words, withdrawn.withdrawn?.reason], [SAID, WHY]);
    assert.equal(await w.refused("ann", withdrawObservation, { observation, reason: WHY }), "withdrawn_already");
    const ctx = await w.as("ann");
    const piece = { document: observation, address: shown.address };
    const read = await w.done("bo", readContent, piece);
    assert.deepEqual([read.withdrawn?.reason, read.standing.mayClaim, read.text.words], [WHY, null, SAID]);
    assert.equal(contentNamed(w.contents, ctx, [piece])[0]?.withdrawn, true);
    assert.equal(earnedBy(w.contents, ctx, [piece])[0]?.withdrawn, true);
    const again = await cite(w.contents, ctx, observation, null);
    assert.equal(!again.ok && again.code, "observation_withdrawn");
    const passage = await readPassage(
      w.aboveRecord,
      ctx,
      { document: observation, extent: { kind: "document", ref: "all" } },
      null,
    );
    assert.equal(!passage.ok && passage.heldFor, "observation_withdrawn");
    w.clock.advance(MINUTE);
    assert.deepEqual(flagged(w, ctx), [finding]);
    const { cascades } = value(cascadesSetOff(w.aboveRecord, await w.as("scheduler"), "corpus", null, 10));
    assert.deepEqual(
      cascades.map(({ event }) => event),
      [{ cause: "source_status", source: observation }],
    );
  },
  "a member lists their own accounts, the newest first, a page at a time": async (state, env) => {
    const w = await world(state, env);
    const made: string[] = [];
    for (const words of ["one", "two", "three"]) {
      made.unshift((await record(w, { words })).observation);
      w.clock.advance(MINUTE);
    }
    await record(w, {}, "bo");
    const first = await w.done("ann", myObservations, { after: null, limit: 2 });
    const rest = await w.done("ann", myObservations, { after: first.next, limit: 2 });
    assert.deepEqual(
      [...first.items, ...rest.items].map((one) => one.observation),
      made,
    );
    assert.equal(rest.next, null);
    assert.equal(await w.refused("bo", myObservations, { after: first.next, limit: 2 }), "position_malformed");
  },
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an account is neither opened, withdrawn nor removed for a reason that begins with a web address": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { observation } = await record(w, { project: TIPS }, "bo");
    const reason = "https://db.example.com/?q=jane doe";
    const ground = { ground: "unlawful_to_hold" } as const;
    assert.equal(await w.refused("bo", openObservation, { observation, reason }), "words_malformed");
    assert.equal(await w.refused("bo", withdrawObservation, { observation, reason }), "words_malformed");
    assert.equal(await w.refused("bo", expungeObservation, { observation, ground, reason }), "words_malformed");
    await w.done("bo", openObservation, { observation, reason: `Published at ${reason}` });
  },
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an expunged account is gone from every table, and one expunged under a hold is told to whoever keeps the holds":
    async (state, env) => {
      const w = await world(state, env);
      const WORD = "quibblesome";
      const shown = await record(w, { words: `${WORD}\n\nwords`, where: WORD, basis: WORD });
      const { observation } = shown;
      value(await cite(w.contents, await w.as("ann"), observation, PARA(0)));
      const finding = await w.finding(observation);
      const refused = (ground: JsonValue, reason = "it may not be held") =>
        w.refused("bo", expungeObservation, { observation, ground, reason } as never);
      assert.equal(await refused({ ground: "court_order", order: " " }), "ground_incomplete");
      assert.equal(await refused({ ground: "lawful_demand", demandKind: "whim", demand: "x" }), "demand_kind_unlisted");
      assert.equal(await refused({ ground: "unlawful_to_hold" }, ""), "words_malformed");
      w.here.hold = true;
      assert.equal(await refused({ ground: "confidential" }), "hold_in_place");
      w.here.hold = null;
      assert.equal(await refused({ ground: "confidential" }), "hold_unknown");
      const ground = { ground: "lawful_demand", demandKind: "retention", demand: "a letter" } as const;
      const done = await w.done("bo", expungeObservation, { observation, ground, reason: "it may not be held" });
      assert.deepEqual(done, { expunged: observation, ground, underHold: true });
      assert.ok(!everyRow(w).includes(WORD));
      assert.equal(await w.refused("ann", readObservation, { observation }), "observation_unknown");
      w.clock.advance(MINUTE);
      assert.deepEqual(flagged(w, await w.as("ann")), [finding]);
      assert.equal(purgedBundle(w.aboveRecord, observation), false);
      const told = observationsExpungedUnderHold(w.contents, null, 5);
      assert.deepEqual(
        told.expunged.map(({ observation: of, ground: on, by, hold }) => [of, on, by, hold]),
        [[observation, "lawful_demand", "bo", "unknown"]],
      );
      assert.deepEqual(observationsExpungedUnderHold(w.contents, told.next, 5), { expunged: [], next: told.next });
    },
  // canon:a78c7q — A commitment whose only text is a member's own account of what they heard is refused
  // canon:qt2g4j — A recording of an event is primary evidence, and notes are a witness account
  "an observation and a member's notes of an event are a member's account, and a document is not": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { observation } = await record(w, { project: TIPS });
    const notes = await w.read("What was said.", { evidence: "witness_account" });
    const paper = await w.read("The agenda.");
    const check = memberAccounts(w.contents);
    const ctx = await w.as("ann");
    assert.deepEqual(
      [observation, notes, paper].map((one) => check(ctx, id(one))),
      ["member_account", "member_account", null],
    );
    assert.equal(check(await w.as("cy"), observation), null);
  },
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "a search is given an account's words and where, marked where a machine drafted them, and nothing of who said it":
    async (state, env) => {
      const w = await world(state, env);
      const shown = await record(w, { relays: { named: "a foreman" } });
      const text = observationText(w.contents);
      const ctx = await w.as("ann");
      const read = text.read(value(readBundle(w.aboveRecord, ctx, shown.observation)));
      assert.deepEqual(read?.parts, [
        { part: "words", text: SAID, machineWritten: false },
        { part: "where", text: stated().where, machineWritten: false },
      ]);
      assert.ok(!JSON.stringify(read).includes("foreman"));
      const draft = { draft: newDraftId(w.start.randomness), edited: true };
      const drafted = await record(w, { draft });
      assert.deepEqual(drafted.draft, draft);
      const machine = text.read(value(readBundle(w.aboveRecord, ctx, drafted.observation)));
      assert.equal(machine?.parts[0]?.machineWritten, true);
      const piece = { document: drafted.observation, address: drafted.address };
      const opened = await w.done("bo", readContent, piece);
      assert.equal(opened.machineRead, true);
      assert.deepEqual(opened.text.words !== null && opened.text.stretches.map((one) => one.machineRead), [true]);
      const second = value(await cite(w.contents, ctx, drafted.observation, PARA(1)));
      assert.equal(second.text.words !== null && second.text.stretches[0]?.machineRead, true);
      const own = await w.done("bo", readContent, { document: shown.observation, address: shown.address });
      assert.equal(own.machineRead, false);
      const digest = "digest" in own.text ? own.text.digest : "";
      const asked = { document: own.document, address: own.address, shown: digest, compared: "I was there too" };
      assert.equal(await w.refused("bo", attestText, asked), "nothing_to_attest");
    },
});
