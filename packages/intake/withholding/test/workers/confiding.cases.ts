import assert from "node:assert/strict";
import { documentFacts, holdingOf, type InformationId } from "@civicsmith/intake-capture";
import { admitPulled, admitRegisterPart, archiveEntries, type FileStated } from "@civicsmith/intake-gathering";
import { setAsideDocuments } from "@civicsmith/intake-review";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import * as storeContract from "@civicsmith/kernel-store";
import { parsePackageName } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack } from "@civicsmith/workers-test/copies";
import {
  approveRedaction,
  expungeDocument,
  handOver,
  heldInConfidence,
  heldInProject,
  heldToShare,
  limitedDocuments,
  limitToProjects,
  openToTeam,
  type RestingReader,
  redactDocument,
  registerRestingReader,
  shareWithProjects,
  whoMayOpen,
} from "../../contract.ts";
import { zip } from "./archive.ts";
import { NAME, nameIn, redactorOf } from "./redactor.ts";
import { actor, bytesOf, codeOf, DUES, HIDDEN, stream, TIPS, value, type Who, type World, world } from "./world.ts";

const REASON = "It was told me in confidence.";
const PLAN = `The plan is by ${NAME}.`;
const limitedTo = (w: World, document: Id<string>) => documentFacts(w.capturing, [document])[0]?.limitedTo;
const holder = (w: World, document: Id<string>) => holdingOf(w.captureHold, document).holder;
const limit = (w: World, who: Who, documents: readonly string[], projects: readonly string[] = [TIPS]) =>
  w.ask(who, limitToProjects, { documents, projects, reason: REASON });
const open = (w: World, who: Who, ...documents: readonly string[]) =>
  w.done(who, openToTeam, { documents, reason: "They let me." });
const share = (w: World, who: Who, projects: readonly string[], ...documents: readonly string[]) =>
  w.ask(who, shareWithProjects, { documents, projects, reason: "It bears on their question." });
const hand = (w: World, who: Who, to: string, ...documents: readonly string[]) =>
  w.done(who, handOver, { documents, to: actor(to), reason: "I am leaving." });
const codes = (answers: readonly { readonly outcome: { readonly ok: boolean; readonly code?: string } }[]) =>
  answers.map(({ outcome }) => codeOf(outcome) ?? "done");
const mayOpen = async (w: World, who: Who, document: Id<string>) =>
  value(whoMayOpen(w.withholding, await w.as(who), document));
/** What a member is told of the limited documents, or of those they hold: each with the projects told. */
const listed = async (w: World, who: Who, mine = false) => {
  const { items } = await w.done(who, limitedDocuments, { document: null, mine, after: null, limit: 10 });
  return items.map(({ document, limitedTo, mayOpen }) => [document, limitedTo, mayOpen]);
};
/** The pieces a member could share now, each with what goes along and the projects of each. */
const pieces = async (w: World, who: Who) =>
  heldToShare(w.withholding, await w.as(who)).map(({ document, goes }) => [
    document,
    Object.fromEntries(goes.map((one) => [one.document, one.limitedTo])),
  ]);
const held = (w: World, who: string) => heldInConfidence(w.withholding)(actor(who));
/** The documents an archive's files are held as, by their names. */
async function files(w: World, archive: string): Promise<Readonly<Record<string, InformationId>>> {
  const { entries } = await w.done("ann", archiveEntries, { document: archive, state: null, after: null, limit: 20 });
  return Object.fromEntries(
    entries.items.map(({ name, state }) => [
      name,
      "document" in state && state.document !== null ? state.document : assert.fail(`${name} isn't held`),
    ]),
  );
}
/** A copy with the name taken out, approved for the team. */
async function covered(w: World, who: Who, document: string, copyTo: "team" | "as_original" = "team") {
  const asked = { document, removals: [nameIn(PLAN)], copy: { made: "here", shownElsewhere: "refuse" } } as const;
  const { redaction } = await w.done(who, redactDocument, asked);
  const { approved } = await w.done(who, approveRedaction, { redaction, copyTo, reason: "I looked at it." });
  return approved?.document ?? assert.fail("not approved");
}

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "an archive is limited with its files and their open copies, whoever made them, and opened with its files": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const inner = zip({ "deep.txt": "words within" });
    const archive = await w.bring("ann", zip({ "plan.txt": PLAN, "inner.zip": inner }), { name: "a.zip" });
    await w.settle();
    const { "plan.txt": plan, "inner.zip": within } = await files(w, archive);
    assert.ok(plan && within);
    const { "deep.txt": deep } = await files(w, within);
    assert.ok(deep);
    const copy = await covered(w, "bo", plan);

    const done = value(await limit(w, "ann", [archive]));
    const all = [archive, plan, within, deep, copy];
    assert.deepEqual([[...done.limited].sort(), done.othersMayHaveRead], [[...all].sort(), true]);
    for (const one of all) assert.deepEqual([limitedTo(w, one), holder(w, one)], [[TIPS], "ann"]);
    // canon:wtjztg — The evidence stays shared, with named exceptions
    const list = { document: null, mine: false, after: null, limit: 10 };
    assert.deepEqual(await w.done("cy", limitedDocuments, list), { items: [], next: null });
    assert.deepEqual(
      (await w.done("bo", limitedDocuments, list)).items.map((one) => [one.mayOpen, one.receivedBy, one.holder]),
      [copy, archive, plan, within, deep].map((one) => [false, one === copy ? "bo" : "ann", "ann"]),
    );
    assert.equal(codeOf(whoMayOpen(w.withholding, await w.as("cy"), plan)), "document_unknown");
    assert.deepEqual(await mayOpen(w, "bo", plan), { caller: false, ask: "ann" });
    assert.deepEqual(await mayOpen(w, "ann", archive), { caller: true, ask: "ann" });
    // The archive with its files, and the copy, which is none of them.
    assert.equal(await held(w, "ann"), 2);

    // A file named beside its archive is answered as if it were named alone.
    const [whole, alone] = await open(w, "ann", archive, plan);
    assert.ok(whole?.outcome.ok && alone?.outcome.ok);
    assert.deepEqual([...whole.outcome.value.opened].sort(), [archive, plan, within, deep].sort());
    assert.deepEqual(alone.outcome.value.opened, [plan]);
    assert.deepEqual(limitedTo(w, copy), [TIPS]);
    assert.equal(await mayOpen(w, "cy", plan), null);
    assert.equal(await held(w, "ann"), 1);
  },

  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  // canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
  "what is handed on is its new holder's alone to open, and an archive waits for whoever holds a file of it": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const inside = { name: "a.zip", limitedTo: [TIPS] };
    const archive = await w.bring("ann", zip({ "plan.txt": PLAN, "other.txt": "others" }), inside);
    await w.settle();
    const { "plan.txt": plan, "other.txt": other } = await files(w, archive);
    assert.ok(plan && other);
    const copy = await covered(w, "bo", plan, "as_original");
    assert.deepEqual([limitedTo(w, copy), holder(w, copy)], [[TIPS], "ann"]);

    assert.deepEqual(codes(await hand(w, "ann", "ann", plan)), ["cannot_hold"]);
    assert.deepEqual(codes(await hand(w, "ann", "cy", plan)), ["cannot_hold"]);
    assert.deepEqual(codes(await hand(w, "bo", "ann", plan)), ["not_the_receiver"]);
    const [handed] = await hand(w, "ann", "bo", plan);
    assert.ok(handed?.outcome.ok);
    assert.deepEqual([...handed.outcome.value.handed].sort(), [plan, copy].sort());
    assert.deepEqual(
      [archive, plan, copy].map((one) => holder(w, one)),
      ["ann", "bo", "bo"],
    );
    assert.deepEqual(await mayOpen(w, "ann", archive), { caller: false, ask: "bo" });
    assert.deepEqual(await pieces(w, "ann"), [[other, { [other]: [TIPS] }]], "the archive isn't hers to share now");
    assert.deepEqual(await pieces(w, "bo"), [[plan, { [plan]: [TIPS], [copy]: [TIPS] }]]);
    const answers = await open(w, "ann", archive, other, plan, "INFO-2026-0000000000000000");
    assert.deepEqual(codes(answers), ["not_the_receiver", "done", "not_the_receiver", "document_unknown"]);
    assert.deepEqual(codes(await open(w, "ann", other)), ["not_limited"]);
    assert.deepEqual([await held(w, "ann"), await held(w, "bo")], [1, 2]);

    // Once its holder has left, the projects' members read it still, and nobody opens it.
    w.active.delete("bo");
    assert.deepEqual(await mayOpen(w, "ann", plan), { caller: false, ask: "nobody" });
    assert.deepEqual(await mayOpen(w, "ann", archive), { caller: false, ask: "nobody" });
    assert.deepEqual(codes(await hand(w, "ann", "bo", archive)), ["cannot_hold"]);
    w.active.add("bo");

    // Whoever it was handed to stands in the giver's place once it is open, too.
    assert.deepEqual(codes(await open(w, "bo", plan)), ["done"]);
    assert.deepEqual(codes(await open(w, "ann", archive)), ["done"]);
    assert.equal(codeOf(await limit(w, "ann", [plan])), "not_the_receiver");
    assert.deepEqual(await limit(w, "ann", [archive]), { ok: false, code: "not_the_receiver", items: [plan] });
    for (const reason of [" ", "https://db.example.com/?q=jane+doe"])
      assert.equal(codeOf(await w.ask("ann", openToTeam, { documents: [archive], reason })), "words_malformed");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:m3nb22 — A count is a disclosure
  "an archive is shared with its files and their copies, each beside its own projects, and its holder alone is told all":
    async (state, env) => {
      const w = await world(state, env, { redactor: redactorOf().redactor });
      const inside = { name: "a.zip", limitedTo: [TIPS] };
      const archive = await w.bring("bo", zip({ "plan.txt": PLAN, "other.txt": "others" }), inside);
      await w.settle();
      const { "plan.txt": plan, "other.txt": other } = await files(w, archive);
      assert.ok(plan && other);
      const copy = await covered(w, "bo", plan, "as_original");

      // Bo is not in the project, which anybody may learn of. A file goes alone.
      assert.deepEqual(codes(value(await share(w, "bo", [DUES], other))), ["done"]);
      assert.deepEqual([limitedTo(w, other), limitedTo(w, archive)], [[TIPS, DUES], [TIPS]]);
      assert.deepEqual(await listed(w, "cy"), [[other, [DUES], false]]);
      const goes = { [archive]: [TIPS], [plan]: [TIPS], [other]: [TIPS, DUES], [copy]: [TIPS] };
      assert.deepEqual(await pieces(w, "bo"), [[archive, goes]]);
      const inEach = [TIPS, DUES].map((one) => heldInProject(w.withholding)(one, actor("bo")));
      assert.deepEqual(inEach, [2, 1], "in the first the archive and the copy, in the other the file");

      const [whole] = value(await share(w, "bo", [TIPS, DUES], archive));
      assert.ok(whole?.outcome.ok);
      assert.deepEqual([...whole.outcome.value.shared].sort(), [archive, plan, copy].sort());
      const all = [archive, plan, other, copy];
      for (const one of all) assert.deepEqual([limitedTo(w, one), holder(w, one)], [[TIPS, DUES], "bo"]);
      assert.equal((await listed(w, "cy")).length, all.length);
      assert.deepEqual(codes(value(await share(w, "bo", [DUES], archive))), ["shared_already"]);
      assert.equal(await held(w, "bo"), 2, "the archive and the copy, as before");

      const anns = await w.bring("ann", "from ann", { limitedTo: [TIPS] });
      assert.deepEqual(codes(value(await share(w, "ann", [DUES], anns))), ["done"]);
      const told = await listed(w, "bo");
      assert.deepEqual(told[0], [anns, [TIPS], false], "a reader is not told that there is another project");
      assert.deepEqual(told.slice(1), await listed(w, "bo", true));
      assert.ok(told.slice(1).every(([, projects, may]) => String(projects) === String([TIPS, DUES]) && may));
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what cannot be shared is refused, and a hidden project alike to an id of nothing": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "in confidence", { limitedTo: [TIPS] });
    const code = async (projects: readonly string[], who: Who = "ann", ...more: readonly string[]) =>
      codeOf(await share(w, who, projects, document, ...more));
    for (const projects of [[], [DUES, DUES], [" "]]) assert.equal(await code(projects), "restriction_malformed");
    for (const unseen of [HIDDEN, "PROJ-2026-0000000000000000"])
      assert.deepEqual(await share(w, "ann", [DUES, unseen], document, "INFO-2026-0000000000000000"), {
        ok: false,
        code: "restriction_unseen",
      });
    assert.equal(await code([DUES], "assistant"), "assistant_fenced");
    const bad = { documents: [document], projects: [DUES], reason: "https://db.example.com/?q=jane+doe" };
    assert.equal(codeOf(await w.ask("ann", shareWithProjects, bad)), "words_malformed");
    assert.deepEqual(limitedTo(w, document), [TIPS], "nothing was shared");

    const open_ = await w.bring("ann", "for all");
    const answers = value(await share(w, "bo", [DUES], document, open_, "INFO-2026-0000000000000000"));
    assert.deepEqual(codes(answers), ["not_the_receiver", "not_limited", "document_unknown"]);

    // Whoever it is handed to stands in the giver's place.
    assert.deepEqual(codes(await hand(w, "ann", "bo", document)), ["done"]);
    assert.deepEqual(codes(value(await share(w, "ann", [DUES], document))), ["not_the_receiver"]);
    assert.deepEqual(codes(value(await share(w, "bo", [DUES], document))), ["done"]);
    assert.deepEqual(codes(await hand(w, "bo", "cy", document)), ["cannot_hold"], "nor is it told that Cy is in it");
    assert.deepEqual(codes(await open(w, "bo", document)), ["done"]);
  },

  "opening tells all that stands beside a document, and nothing that doesn't": async (state, env) => {
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const made: Partial<FileStated> = {
      name: null,
      limitedTo: [TIPS, DUES],
      arrival: {
        came: "in_person",
        madeAt: "2026-12-20T09:00:00.000Z",
        deviceOrSetting: "a phone",
        custody: "in my bag",
        attestation: "I made it.",
      },
    };
    const photo = await w.bring("ann", PLAN, made);
    const archive = await w.bring("ann", zip({ "x.txt": "x" }), { name: "a.zip", limitedTo: [TIPS] });
    await w.settle();
    const told = async (who: Who, document: string) => {
      const { items } = await w.done(who, limitedDocuments, { document, mine: false, after: null, limit: 10 });
      const [one] = items;
      assert.ok(one && items.length === 1);
      return [one.limitedTo, [...one.tells].sort()];
    };
    assert.deepEqual(await told("bo", photo), [[TIPS], ["custody", "receiver", "releases", "setting"]]);
    await w.done("ann", redactDocument, {
      document: photo,
      removals: [nameIn(PLAN)],
      copy: { made: "here", shownElsewhere: "refuse" },
    });
    await w.done("ann", setAsideDocuments, { documents: [archive], reason: "Later." });
    assert.deepEqual(await told("cy", photo), [[DUES], ["custody", "reasons", "receiver", "releases", "setting"]]);
    const given = ["custody", "giver", "name", "receiver", "releases"];
    assert.deepEqual(await told("bo", archive), [[TIPS], [...given, "files", "reasons"].sort()]);
    const { "x.txt": file } = await files(w, archive);
    assert.ok(file);
    assert.deepEqual(await told("bo", file), [[TIPS], [...given, "container"].sort()]);
  },

  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "in a copy put back opening tells of a giver, custody and a note that aren't here, and of a redacted copy no custody":
    async (state, env) => {
      const w = await world(state, env, { redactor: redactorOf().redactor });
      const handed = await w.bring("ann", PLAN, { limitedTo: [TIPS] });
      const copy = await covered(w, "ann", handed, "as_original");
      const words = bytesOf("a stranger's words");
      value(await w.outside.put(sha256(words), words));
      const pulled = {
        capture: sha256(words),
        bytes: words.length,
        receipt: "KNOCK-1",
        note: "Look at page 4.",
        name: null,
        mediaType: null,
        evidence: "document",
        letter: "C",
        weighing: { classification: "fact", criticality: "supporting" },
        purpose: { question: null, project: null },
        limitedTo: [TIPS],
      } as const;
      const sent = value(await w.inOne("ann", (tx, ctx) => admitPulled(w.gathering, tx, ctx, pulled))).document;
      const told = async (of: World) => {
        const { items } = await of.done("bo", limitedDocuments, {
          document: null,
          mine: false,
          after: null,
          limit: 10,
        });
        return [handed, copy, sent].map((document) => {
          const { tells } = items.find((item) => item.document === document) ?? assert.fail("not listed");
          return tells.filter((one) => ["giver", "custody", "note"].includes(one));
        });
      };
      const before = [["giver", "custody"], [], ["custody", "note"]];
      assert.deepEqual(await told(w), before);
      const taken = w.copy();
      const team = state.id.toString();
      await state.storage.deleteAll();
      const back = await world(state, env, { team });
      putBack(storeContract, back.store, "@civicsmith/slice-restore", taken);
      assert.deepEqual(await told(back), before);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "what is public, another's, or held openly elsewhere is not limited, and nothing is changed": async (state, env) => {
    const w = await world(state, env);
    const mine = await w.bring("ann", "mine alone");
    const refused = async (who: Who, document: string, projects?: readonly string[]) => {
      const outcome = await limit(w, who, [document], projects);
      assert.equal(limitedTo(w, document as Id<string>) ?? null, null);
      return outcome.ok ? assert.fail("limited") : outcome;
    };
    assert.equal((await refused("bo", mine)).code, "not_the_receiver");
    assert.equal((await refused("ann", mine, [])).code, "restriction_malformed");
    assert.equal((await refused("bo", await w.bring("bo", "his"), [DUES])).code, "restriction_unseen");
    assert.equal((await refused("ann", "INFO-2026-0000000000000000")).code, "document_unknown");

    const page = "https://city.example.org/minutes.pdf";
    const fetched = await w.fetched("bo", page, "minutes");
    await w.fetched("ann", page, "minutes");
    assert.equal((await refused("ann", fetched)).code, "public_not_limited");

    const both = await w.bring("bo", "handed out to all");
    assert.equal(await w.bring("ann", "handed out to all"), both);
    assert.deepEqual(await refused("ann", both), { ok: false, code: "brought_by_another", items: [both] });

    const archive = await w.bring("ann", zip({ "a.txt": "a file of it" }), { name: "a.zip" });
    await w.settle();
    const { "a.txt": file } = await files(w, archive);
    assert.ok(file);
    assert.deepEqual(await refused("ann", file), { ok: false, code: "held_openly", items: [archive] });
    assert.deepEqual(await limit(w, "ann", [mine, archive]), {
      ok: true,
      value: { limited: [mine, archive, file], othersMayHaveRead: true },
    });
    assert.deepEqual(await limit(w, "ann", [mine]), { ok: false, code: "limited_already", items: [mine] });
  },

  "that another member brought it in too is said only where the caller sees how": async (state, env) => {
    const w = await world(state, env);
    const inside = { name: "b.zip", limitedTo: [DUES] };
    for (const [who, code] of [
      ["ann", "brought_by_another"],
      ["bo", "rests_elsewhere"],
    ] as const) {
      const document = await w.bring(who, `the words of ${who}`);
      const hidden = await w.bring("cy", zip({ "same.txt": `the words of ${who}` }), inside);
      await w.settle();
      assert.deepEqual((await files(w, hidden))["same.txt"], document);
      const items = code === "brought_by_another" ? { items: [document] } : {};
      assert.deepEqual(await limit(w, who, [document]), { ok: false, code, ...items });
    }
  },

  "whom the caller stands for is judged of each document, and an original that is gone tells nothing of who brought it":
    async (state, env) => {
      const w = await world(state, env, { redactor: redactorOf().redactor });
      const handed = await w.bring("ann", "handed on", { limitedTo: [TIPS] });
      assert.deepEqual(codes(await hand(w, "ann", "bo", handed)), ["done"]);
      assert.deepEqual(codes(await open(w, "bo", handed)), ["done"]);
      const both = await w.bring("bo", "brought by both");
      assert.equal(await w.bring("ann", "brought by both"), both);
      const refused = { ok: false, code: "brought_by_another", items: [both] };
      assert.deepEqual(await limit(w, "bo", [both]), refused);
      assert.deepEqual(await limit(w, "bo", [handed, both]), refused);
      assert.ok((await limit(w, "bo", [handed])).ok);

      const original = await w.bring("bo", PLAN);
      const same = await w.bring("ann", PLAN.replace(NAME, "[removed]"));
      assert.equal(await covered(w, "bo", original), same);
      assert.deepEqual(await limit(w, "ann", [same]), { ok: false, code: "brought_by_another", items: [same] });
      const reason = "It may not be held.";
      await w.done("bo", expungeDocument, { document: original, ground: { ground: "unlawful_to_hold" }, reason });
      assert.deepEqual(await limit(w, "ann", [same]), { ok: false, code: "rests_elsewhere" });
    },

  "an open copy of a limited copy goes with the original, and so does a limited copy of an open one": async (
    state,
    env,
  ) => {
    const twice = `${PLAN} It is his.`;
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const copyOf = async (document: string, from: number, copyTo: "team" | "as_original") => {
      const place = { at: "extent", extent: { part: "whole" }, chars: [from, from + 3] } as const;
      const removals = [{ place, class: "other", reason: "It says too much." }] as const;
      const copy = { made: "here", shownElsewhere: "refuse" } as const;
      const { redaction } = await w.done("ann", redactDocument, { document, removals, copy });
      const done = await w.done("ann", approveRedaction, { redaction, copyTo, reason: "I looked at it." });
      return done.approved?.document ?? assert.fail("not approved");
    };
    const document = await w.bring("ann", twice, { limitedTo: [TIPS] });
    const first = await copyOf(document, 0, "as_original");
    const second = await copyOf(first, 12, "team");
    const third = await copyOf(first, 14, "as_original");
    assert.deepEqual(codes(await open(w, "ann", document)), ["done"]);
    assert.deepEqual([...value(await limit(w, "ann", [document])).limited].sort(), [document, second].sort());
    assert.deepEqual(limitedTo(w, second), [TIPS]);

    assert.deepEqual(codes(await open(w, "ann", first)), ["done"]);
    const [handed] = await hand(w, "ann", "bo", document);
    assert.ok(handed?.outcome.ok);
    assert.deepEqual([...handed.outcome.value.handed].sort(), [document, second, third].sort());
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "nothing is limited while something outside the projects may rest on it, and only what the caller sees is named":
    async (state, env) => {
      const NOTES = value(parsePackageName("@civicsmith/notes-stand-in"));
      const w = await world(state, env, { resting: [NOTES] });
      const document = await w.bring("ann", "rested on");
      const rests = async () => {
        const outcome = await limit(w, "ann", [document]);
        assert.equal(codeOf(outcome), "rests_elsewhere");
        assert.equal(limitedTo(w, document), null);
        return "items" in outcome ? outcome.items : null;
      };
      // Whether anything of a package that hasn't said so rests on it can't be told.
      assert.equal(await rests(), null);
      const asked: Parameters<RestingReader>[] = [];
      let answer: () => readonly Id<string>[] | null = () => null;
      const reader: RestingReader = (...args) => {
        asked.push(args);
        return answer();
      };
      const other = value(parsePackageName("@civicsmith/other-stand-in"));
      assert.equal(codeOf(registerRestingReader(w.withholding, other, reader)), "resting_reader_unexpected");
      value(registerRestingReader(w.withholding, NOTES, reader));
      assert.equal(codeOf(registerRestingReader(w.withholding, NOTES, reader)), "resting_reader_registered");
      assert.equal(await rests(), null);
      assert.deepEqual(asked, [[[document], [TIPS], [TIPS, DUES]]]);
      answer = () => {
        throw new Error("it can't");
      };
      assert.equal(await rests(), null);
      const hidden = await w.bring("cy", "for dues", { limitedTo: [DUES] });
      answer = () => [hidden];
      const byBo = await w.bring("bo", "his own");
      const forBo = await limit(w, "bo", [byBo]);
      assert.deepEqual(forBo, { ok: false, code: "rests_elsewhere" });
      assert.deepEqual(await rests(), [hidden]);
      const both = await w.bring("ann", "for both", { limitedTo: [TIPS, DUES] });
      answer = () => [both];
      assert.deepEqual(await limit(w, "bo", [byBo]), forBo, "to Bo it is limited to these projects alone");

      answer = () => [];
      const reading = await w.citing(document);
      assert.deepEqual(await rests(), [reading]);
      // One that the caller may not see is no more told of than what can't be told.
      await w.citing(byBo, [DUES]);
      assert.deepEqual(await limit(w, "bo", [byBo]), { ok: false, code: "rests_elsewhere" });

      const register = await w.bring("ann", "name,amount\nx,1");
      const kept = bytesOf("name\nx");
      const part = {
        route: "register_part",
        locator: { locator: "address", address: "https://city.example.org/gifts.csv" },
        fetch: null,
        servedBy: null,
        fromDocument: register,
        file: sha256(bytesOf("name,amount\nx,1")),
        fileOf: "file",
        inside: null,
        fileAt: w.now(),
        dropped: ["amount"],
      } as const;
      const scheduler = await w.as("scheduler");
      const filed = value(
        await admitRegisterPart(w.gathering, scheduler, part, stream(kept), "gifts.csv", actor("ann")),
      );
      assert.deepEqual(await limit(w, "ann", [register]), {
        ok: false,
        code: "rests_elsewhere",
        items: [filed.document],
      });
      await w.done("ann", expungeDocument, {
        document: filed.document,
        ground: { ground: "confidential" },
        reason: "Not wanted.",
      });
      assert.ok((await limit(w, "ann", [register])).ok);
    },
});
