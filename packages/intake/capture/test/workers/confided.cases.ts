// Material limited to named projects: handed on by whoever holds it, counted before they leave, and limited after the
// team could see it, while nothing outside those projects rests on it.
import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { bundleHistory } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  approveRedaction,
  archiveEntries,
  corroborateCopy,
  expungeDocument,
  type FileStated,
  handOver,
  heldAt,
  heldInConfidence,
  holdersOf,
  limitedDocuments,
  limitToProjects,
  openToTeam,
  partsOf,
  type RestingReader,
  redactDocument,
  registerRestingReader,
  waitingFiles,
  whoMayOpen,
} from "../../contract.ts";
import { zip } from "./archives.ts";
import {
  actor,
  bytesOf,
  type CallerName,
  DUES,
  GIVEN,
  html,
  id,
  type Options,
  PAGE,
  pkg,
  refusedWith,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const LETTER = "a letter handed over";
const COPY = "a letter [removed]";

const brought = async (
  w: World,
  body: string | Uint8Array = LETTER,
  given: Partial<FileStated> = {},
  who: CallerName = "ann",
): Promise<string> => value(await w.bring(who, body, given)).document;

const limit = (w: World, who: CallerName, documents: readonly string[], projects: readonly string[] = [TIPS]) =>
  w.ask(who, limitToProjects, { documents, projects, reason: "I was asked to keep it close" });

const codesOf = (answers: readonly { readonly outcome: { readonly ok: boolean; readonly code?: string } }[]) =>
  answers.map(({ outcome }) => (outcome.ok ? "done" : outcome.code));
const hand = async (w: World, who: CallerName, document: string, to: string) =>
  codesOf(await w.done(who, handOver, { documents: [document], to: actor(to), reason: "I am leaving" }));
const open = async (w: World, who: CallerName, document: string) =>
  codesOf(await w.done(who, openToTeam, { documents: [document], reason: "it may be read" }));
const held = (w: World, who: string) => heldInConfidence(w.capturing)(actor(who));
const seesIt = async (w: World, who: CallerName, document: string): Promise<boolean> =>
  (await w.ask(who, partsOf, { document, after: null, limit: 1 })).ok;

/** Has a redactor that writes one copy, whatever it is given. */
const REDACTED: Options = {
  redactor: async () => ({
    ok: true,
    value: { bytes: bytesOf(COPY), mediaType: "text/plain", leftOut: [], unsought: [], stillShown: [], unread: [] },
  }),
};
const redacting = (document: string) =>
  ({
    document,
    removals: [{ place: { at: "page", page: 0 }, class: "other", reason: "a private name" }],
    copy: { made: "here", shownElsewhere: "refuse" },
  }) as const;
/** The documents the files of an archive are held as. */
const filesIn = async (w: World, document: string): Promise<readonly string[]> =>
  (await w.done("ann", archiveEntries, { document, state: null, after: null, limit: 9 })).entries.items.flatMap(
    ({ state: one }) => ("document" in one && one.document !== null ? [String(one.document)] : []),
  );
/** A redacted copy of a document, made and approved, answering the copy's own document. */
async function copied(w: World, document: string, copyTo: "team" | "as_original", who: CallerName): Promise<string> {
  const { redaction } = await w.done(who, redactDocument, redacting(document));
  const { approved } = await w.done(who, approveRedaction, { redaction, copyTo, reason: "it is clean" });
  return approved?.document ?? assert.fail("the copy was not approved");
}

export const Cases = casesObject({
  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  "whoever holds limited material hands it to another member of its projects, who alone then opens it, and hands it back":
    async (state, env) => {
      const w = await world(state, env);
      const document = await brought(w, LETTER, { limitedTo: [TIPS, DUES] });
      const listed = async (who: CallerName) =>
        (await w.done(who, limitedDocuments, { after: null, limit: 5 })).items.map((one) => [
          one.receivedBy,
          one.holder,
          one.mayOpen,
        ]);
      assert.deepEqual(await listed("ann"), [["ann", "ann", true]]);
      assert.deepEqual(await hand(w, "bo", document, "bo"), ["not_the_receiver"], "he reads it and holds nothing");
      assert.deepEqual(await hand(w, "ann", document, "ann"), ["cannot_hold"], "it is hers already");
      assert.deepEqual(await hand(w, "ann", document, "adm"), ["cannot_hold"], "she joined none of its projects");
      assert.deepEqual(await hand(w, "ann", document, "nobody"), ["cannot_hold"]);
      w.here.gone.add("bo");
      assert.deepEqual(await hand(w, "ann", document, "bo"), ["cannot_hold"], "he has left");
      w.here.gone.delete("bo");
      refusedWith(
        await w.ask("ann", handOver, { documents: [document], to: actor("bo"), reason: " " }),
        "words_malformed",
      );

      assert.deepEqual(await hand(w, "ann", document, "bo"), ["done"]);
      assert.deepEqual([await listed("ann"), await listed("bo")], [[["ann", "bo", false]], [["ann", "bo", true]]]);
      assert.deepEqual(await open(w, "ann", document), ["not_the_receiver"]);
      assert.deepEqual(await hand(w, "ann", document, "cy"), ["not_the_receiver"], "she takes nothing back");
      // Of the project of his that Bo doesn't see, nothing is told: that Cy reads it by that one is not said.
      assert.deepEqual(await hand(w, "bo", document, "cy"), ["cannot_hold"]);
      assert.deepEqual(await hand(w, "bo", document, "ann"), ["done"]);
      assert.deepEqual(await open(w, "bo", document), ["not_the_receiver"]);
      assert.deepEqual(await open(w, "ann", document), ["done"]);
      assert.deepEqual(await hand(w, "ann", document, "bo"), ["not_limited"]);
      assert.deepEqual(await hand(w, "ann", "INFO-none", "bo"), ["document_unknown"]);
    },

  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  // canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
  "with no hand-off nobody opens what a member who left held, which its readers still read and are told": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await brought(w, LETTER, { limitedTo: [TIPS] }, "bo");
    const may = async (who: CallerName, of = document) =>
      whoMayOpen(w.capturing, await w.as(who), id(of) as Id<string>);
    assert.deepEqual(value(await may("bo")), { caller: true, ask: "bo" });
    assert.deepEqual(value(await may("ann")), { caller: false, ask: "bo" });
    refusedWith(await may("cy"), "document_unknown");
    assert.equal(value(await may("bo", await brought(w, "open"))), null);
    w.here.gone.add("bo");
    assert.deepEqual(value(await may("ann")), { caller: false, ask: "nobody" });
    assert.deepEqual(await open(w, "ann", document), ["not_the_receiver"]);
    const [one] = (await w.done("ann", limitedDocuments, { after: null, limit: 5 })).items;
    assert.deepEqual([one?.receivedBy, one?.holder], ["bo", null]);
    w.here.gone.delete("bo");
    assert.deepEqual(await hand(w, "bo", document, "ann"), ["done"]);
    w.here.gone.add("bo");
    assert.deepEqual(value(await may("ann")), { caller: true, ask: "ann" });
    assert.deepEqual(holdersOf(w.capturing, sha256(LETTER)), [{ document, tell: { member: "ann" } }]);
  },

  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  "an archive is handed on with its files, those cut since and its limited copies included, and counts as one piece":
    async (state, env) => {
      const w = await world(state, env, REDACTED);
      const archive = await brought(w, zip({ name: "a.txt", body: "one" }, { name: "b.txt", body: "two" }), {
        limitedTo: [TIPS],
      });
      assert.deepEqual(await hand(w, "ann", archive, "bo"), ["done"]);
      await w.settle();
      const files = (await w.done("bo", archiveEntries, { document: archive, state: "filed", after: null, limit: 5 }))
        .entries.items;
      const inner = files.map(({ state: one }) => (one.entry === "filed" ? String(one.document) : ""));
      assert.equal(inner.length, 2);
      for (const file of inner)
        assert.deepEqual(value(whoMayOpen(w.capturing, await w.as("bo"), id(file))), { caller: true, ask: "bo" });
      const letter = await brought(w, LETTER, { limitedTo: [TIPS] });
      const copy = await copied(w, letter, "as_original", "bo");
      assert.deepEqual([await held(w, "ann"), await held(w, "bo"), await held(w, "cy")], [2, 1, 0]);
      assert.deepEqual(
        await w.done("ann", handOver, { documents: [letter], to: actor("bo"), reason: "I am leaving" }),
        [{ item: letter, outcome: { ok: true, value: { handed: [letter, copy] } } }],
      );
      assert.deepEqual([await held(w, "ann"), await held(w, "bo")], [0, 3]);
      assert.deepEqual(await hand(w, "bo", archive, "ann"), ["done"]);
      assert.deepEqual([await held(w, "ann"), await held(w, "bo")], [1, 2], "the files went with it");
      assert.deepEqual(await open(w, "ann", archive), ["done"]);
      assert.equal(await held(w, "ann"), 0);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "the member who brought material in limits it afterward, and it is then a document not held to anyone else": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await brought(w, LETTER, {}, "bo");
    assert.equal(await seesIt(w, "cy", document), true);
    refusedWith(await limit(w, "ann", [document]), "not_the_receiver", { items: [document] });
    assert.deepEqual(value(await limit(w, "bo", [document])), { limited: [document], othersMayHaveRead: true });
    assert.deepEqual((await w.heldBy("ann", document)).limitedTo, [TIPS]);
    assert.equal(await seesIt(w, "cy", document), false);
    const at = { capture: sha256(LETTER) };
    assert.deepEqual((await w.done("cy", heldAt, { at, after: null, limit: 5 })).items, []);
    assert.deepEqual(await w.receipts("cy", sha256(LETTER)), []);
    assert.equal((await w.receipts("ann", sha256(LETTER))).length, 1);
    assert.equal(await held(w, "bo"), 1);
    refusedWith(await limit(w, "bo", [document]), "limited_already", { items: [document] });
    // Another who brings the same bytes in has a document of their own, open or not, and learns of none.
    const others = value(await w.bring("cy", LETTER));
    assert.deepEqual([others.outcome, others.document === document], ["captured", false]);

    assert.deepEqual(await open(w, "bo", document), ["done"]);
    refusedWith(await limit(w, "bo", [document]), "held_openly", { items: [others.document] });
    const { releases, restrictions } = value(bundleHistory(w.start.record, await w.as("ann"), id(document), 0, 5));
    assert.deepEqual([releases.length, restrictions.map(({ by }) => by)], [1, ["bo"]]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what was handed on and opened since is limited again by who holds it, and opened again": async (state, env) => {
    const w = await world(state, env);
    const document = await brought(w, LETTER, { limitedTo: [TIPS] });
    assert.deepEqual(await hand(w, "ann", document, "bo"), ["done"]);
    assert.deepEqual(await open(w, "bo", document), ["done"]);
    refusedWith(await limit(w, "ann", [document]), "not_the_receiver");
    value(await limit(w, "bo", [document]));
    assert.deepEqual(await open(w, "bo", document), ["done"]);
    assert.equal((await w.heldBy("cy", document)).limitedTo, null);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "an archive is limited with every file cut from it and every open copy made from any of them, whoever made it":
    async (state, env) => {
      const w = await world(state, env, REDACTED);
      const archive = await brought(w, zip({ name: "a.txt", body: "one" }, { name: "b.txt", body: "two" }));
      await w.settle();
      const entries = (await w.done("ann", archiveEntries, { document: archive, state: null, after: null, limit: 5 }))
        .entries.items;
      const [first = "", second = ""] = entries.map(({ state: one }) =>
        "document" in one ? String(one.document) : "",
      );
      const copy = await copied(w, first, "team", "cy");
      refusedWith(await limit(w, "ann", [first]), "held_openly", { items: [archive] });
      const { limited } = value(await limit(w, "ann", [archive]));
      assert.deepEqual([...limited].sort(), [archive, first, second, copy].sort());
      for (const one of limited) {
        assert.equal(await seesIt(w, "cy", one), false);
        assert.deepEqual(value(whoMayOpen(w.capturing, await w.as("ann"), one)), { caller: true, ask: "ann" });
      }
      assert.equal(await held(w, "ann"), 2, "the archive, and the copy");
      assert.deepEqual(await open(w, "cy", copy), ["document_unknown"], "though she made it");
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "nothing is limited while something outside those projects rests on it, said alike whether or not it is seen": async (
    state,
    env,
  ) => {
    const w = await world(state, env, REDACTED);
    const [team, hidden, within, posted] = [
      await brought(w, "one", {}, "bo"),
      await brought(w, "two", {}, "bo"),
      await brought(w, "three", {}, "bo"),
      await brought(w, "four", {}, "bo"),
    ] as const;
    const asked = w.question(team);
    refusedWith(await limit(w, "bo", [team]), "rests_elsewhere", { items: [asked] });
    w.question(hidden, [DUES]);
    refusedWith(await limit(w, "bo", [hidden]), "rests_elsewhere", { items: [] });
    w.question(within, [TIPS]);
    assert.equal((await limit(w, "bo", [within])).ok, true);
    // What rests on a copy made from it counts as resting on it, and so does an edge of a document's own.
    const letter = await brought(w, LETTER);
    const copy = await copied(w, letter, "team", "ann");
    const rests = w.question(copy);
    refusedWith(await limit(w, "ann", [letter]), "rests_elsewhere", { items: [rests] });
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "four, as posted" });
    const { document: published } = await w.captured("bo", PAGE);
    await w.done("ann", corroborateCopy, { held: posted, posted: published, reason: "I compared both" });
    assert.equal((await limit(w, "bo", [posted])).ok, true, "it rests on the posted copy, not the other way");
    refusedWith(await limit(w, "bo", [team, await brought(w, "five", {}, "bo")]), "rests_elsewhere");
    assert.equal((await w.heldBy("cy", team)).limitedTo, null, "all are limited or none");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what the packages above say rests on a document keeps it open, and so does one that cannot tell": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { resting: ["substrate-norms"] });
    const document = await brought(w);
    const norms = pkg("substrate-norms");
    refusedWith(await limit(w, "ann", [document]), "rests_elsewhere", { items: [] });
    let answer: () => readonly string[] | null = () => null;
    const reader: RestingReader = (documents, within, projects) => {
      told.push([documents, within, projects]);
      return answer() as ReturnType<RestingReader>;
    };
    const told: unknown[] = [];
    refusedWith(registerRestingReader(w.capturing, pkg("slice-other"), reader), "resting_reader_unexpected");
    value(registerRestingReader(w.capturing, norms, reader));
    refusedWith(registerRestingReader(w.capturing, norms, reader), "resting_reader_registered");
    refusedWith(await limit(w, "ann", [document]), "rests_elsewhere", { items: [] });
    assert.deepEqual(told, [[[document], [TIPS], [TIPS, DUES]]]);
    answer = () => {
      throw new Error("its tables cannot be read");
    };
    refusedWith(await limit(w, "ann", [document]), "rests_elsewhere", { items: [] });
    const question = w.question();
    answer = () => [question, "NORM-hidden"];
    refusedWith(await limit(w, "ann", [document]), "rests_elsewhere", { items: [question] });
    answer = () => [];
    assert.equal((await limit(w, "ann", [document])).ok, true);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what was published, or what another member brought in as well, is not limited afterward": async (state, env) => {
    const w = await world(state, env);
    const stated = await brought(w, "one", { arrival: { ...GIVEN, where: { address: PAGE } } as typeof GIVEN });
    refusedWith(await limit(w, "ann", [stated]), "public_not_limited", { items: [stated] });
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "two" });
    const fetched = await w.captured("ann", PAGE);
    refusedWith(await limit(w, "ann", [fetched.document]), "public_not_limited");
    const both = await brought(w, "three");
    assert.equal(value(await w.bring("bo", "three")).outcome, "already_held");
    refusedWith(await limit(w, "ann", [both]), "brought_by_another", { items: [both] });
    // A file of an archive that another brought by itself keeps the archive open.
    await brought(w, "four", {}, "bo");
    const archive = await brought(w, zip({ name: "a.txt", body: "four" }, { name: "b.txt", body: "five" }));
    await w.settle();
    refusedWith(await limit(w, "ann", [archive]), "brought_by_another");
    // One whose bytes are a part of a page the team captured is held openly there.
    const site = "https://records.example.gov";
    w.net.on(`${site}/page`, { headers: { "content-type": "text/html" }, body: html('<img src="/seal.png">') });
    w.net.on(`${site}/seal.png`, { headers: { "content-type": "image/png" }, body: "six" });
    const page = await w.captured("bo", `${site}/page`);
    await w.settle();
    const six = await brought(w, "six");
    refusedWith(await limit(w, "ann", [six]), "held_openly", { items: [page.document] });
    refusedWith(await limit(w, "ann", ["INFO-none"]), "document_unknown");
    const plain = await brought(w, "seven");
    refusedWith(await limit(w, "ann", [plain], []), "restriction_malformed");
    refusedWith(await limit(w, "ann", [plain], ["PROJ-none"]), "restriction_unseen");
    refusedWith(
      await w.ask("ann", limitToProjects, { documents: [plain], projects: [TIPS], reason: "" }),
      "words_malformed",
    );
    assert.equal(
      await w.atDoor("run", "limit_to_projects", { documents: [plain], projects: [TIPS], reason: "x" }),
      "assistant_fenced",
    );
    assert.equal((await w.heldBy("cy", plain)).limitedTo, null);
  },

  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  "nothing is handed to a member who would not read all that goes with it, and what the giver no longer sees stays":
    async (state, env) => {
      const w = await world(state, env, REDACTED);
      const letter = await brought(w);
      const copy = await copied(w, letter, "team", "ann");
      value(await limit(w, "ann", [copy], [DUES]));
      value(await limit(w, "ann", [letter], [TIPS]));
      assert.deepEqual(await hand(w, "ann", letter, "bo"), ["cannot_hold"], "he would not read the copy");
      assert.deepEqual([await held(w, "ann"), await held(w, "bo")], [2, 0], "nothing went");
      assert.deepEqual(await hand(w, "ann", copy, "cy"), ["done"]);
      assert.deepEqual(await hand(w, "ann", letter, "bo"), ["done"]);
      assert.deepEqual([await held(w, "ann"), await held(w, "bo"), await held(w, "cy")], [0, 1, 1]);
      assert.deepEqual([await open(w, "bo", letter), await open(w, "cy", copy)], [["done"], ["done"]]);

      const archive = await brought(w, zip({ name: "a.txt", body: "one" }));
      await w.settle();
      const [file = ""] = await filesIn(w, archive);
      value(await limit(w, "ann", [archive]));
      assert.deepEqual(await open(w, "ann", file), ["done"]);
      value(await limit(w, "ann", [file], [DUES]));
      w.here.leftProject.set("ann", DUES);
      assert.deepEqual(await open(w, "ann", archive), ["not_the_receiver"], "a file of it is out of her sight");
      assert.deepEqual(value(whoMayOpen(w.capturing, await w.as("ann"), id(archive))), {
        caller: false,
        ask: "nobody",
      });
      assert.deepEqual(await hand(w, "ann", archive, "bo"), ["done"]);
      assert.deepEqual([await held(w, "ann"), await held(w, "bo")], [1, 1], "the file stayed, and was not told of");
      assert.deepEqual(await open(w, "bo", archive), ["not_the_receiver"]);
      w.here.leftProject.delete("ann");
      assert.deepEqual([await open(w, "ann", file), await open(w, "bo", archive)], [["done"], ["done"]]);
    },

  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  // canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
  "an archive is not opened, nor a copy of it, while another holds a file of it, and that one is asked": async (
    state,
    env,
  ) => {
    const w = await world(state, env, REDACTED);
    const archive = await brought(w, zip({ name: "a.txt", body: "one" }), { limitedTo: [TIPS] });
    await w.settle();
    const [file = ""] = await filesIn(w, archive);
    assert.deepEqual(await hand(w, "ann", file, "bo"), ["done"]);
    assert.deepEqual(await open(w, "ann", archive), ["not_the_receiver"]);
    assert.deepEqual((await w.heldBy("ann", archive)).limitedTo, [TIPS]);
    const may = async (who: CallerName) => value(whoMayOpen(w.capturing, await w.as(who), id(archive)));
    assert.deepEqual(
      [await may("ann"), await may("bo")],
      [
        { caller: false, ask: "bo" },
        { caller: false, ask: "ann" },
      ],
    );
    const listed = (await w.done("ann", limitedDocuments, { after: null, limit: 5 })).items;
    assert.deepEqual(
      listed.map(({ document, mayOpen }) => [document, mayOpen]),
      [
        [file, false],
        [archive, false],
      ],
    );
    const { redaction } = await w.done("ann", redactDocument, redacting(archive));
    refusedWith(
      await w.ask("ann", approveRedaction, { redaction, copyTo: "team", reason: "it is clean" }),
      "not_the_receiver",
    );
    w.here.gone.add("bo");
    assert.deepEqual(await may("ann"), { caller: false, ask: "nobody" });
    w.here.gone.delete("bo");
    assert.deepEqual(await hand(w, "bo", file, "ann"), ["done"]);
    assert.deepEqual(await open(w, "ann", archive), ["done"]);
    assert.equal((await w.heldBy("cy", file)).limitedTo, null, "its file opened with it");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what rests on a copy that several documents share rests on each of them": async (state, env) => {
    const w = await world(state, env, REDACTED);
    const [first, second] = [await brought(w, "letter one"), await brought(w, "letter two")] as const;
    const copy = await copied(w, first, "team", "ann");
    assert.equal(await copied(w, second, "team", "ann"), copy);
    const asked = w.question(copy);
    refusedWith(await limit(w, "ann", [second]), "rests_elsewhere", { items: [asked] });
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "limiting takes the shared copy, whoever approved it, and never one made from another member's document too": async (
    state,
    env,
  ) => {
    const w = await world(state, env, REDACTED);
    const [first, second] = [await brought(w, "letter one"), await brought(w, "letter two")] as const;
    const copy = await copied(w, first, "team", "cy");
    assert.equal(await copied(w, second, "team", "ann"), copy);
    assert.deepEqual([...value(await limit(w, "ann", [second])).limited].sort(), [copy, second].sort());
    assert.equal(await seesIt(w, "cy", copy), false);
    assert.deepEqual(await w.done("ann", handOver, { documents: [second], to: actor("bo"), reason: "I am leaving" }), [
      { item: second, outcome: { ok: true, value: { handed: [second, copy] } } },
    ]);
    assert.deepEqual([await open(w, "bo", copy), await open(w, "bo", second)], [["done"], ["done"]]);
    refusedWith(await limit(w, "ann", [first]), "not_the_receiver", { items: [copy] });

    const others = await brought(w, "letter three", {}, "cy");
    assert.equal(await copied(w, others, "team", "cy"), copy);
    refusedWith(await limit(w, "bo", [second]), "brought_by_another", { items: [copy] });
    refusedWith(await limit(w, "cy", [others]), "brought_by_another", { items: [copy] });
    assert.equal(await seesIt(w, "adm", copy), true);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what was made from public material stays public, once that is removed too": async (state, env) => {
    const w = await world(state, env, REDACTED);
    w.net.on(PAGE, { headers: { "content-type": "text/plain" }, body: "public minutes" });
    const page = (await w.captured("ann", PAGE)).document;
    await w.settle();
    const copy = await copied(w, page, "team", "ann");
    refusedWith(await limit(w, "ann", [copy]), "public_not_limited", { items: [copy] });
    // An archive stated to be posted at an address, not fetched.
    const posted = { arrival: { ...GIVEN, where: { address: PAGE } } as typeof GIVEN };
    const archive = await brought(w, zip({ name: "a.txt", body: "one" }), posted);
    await w.settle();
    const [file = ""] = await filesIn(w, archive);
    refusedWith(await limit(w, "ann", [file]), "public_not_limited", { items: [file] });
    for (const document of [page, archive])
      value(await w.ask("ann", expungeDocument, { document, ground: { ground: "unlawful_to_hold" }, reason: "x" }));
    for (const one of [copy, file]) refusedWith(await limit(w, "ann", [one]), "public_not_limited", { items: [one] });
    assert.equal((await w.heldBy("cy", copy)).limitedTo, null);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  "an archive is not limited while another holds a file of it that they were handed": async (state, env) => {
    const w = await world(state, env);
    const file = await brought(w, "one", { limitedTo: [TIPS] });
    assert.deepEqual(await hand(w, "ann", file, "bo"), ["done"]);
    assert.deepEqual(await open(w, "bo", file), ["done"]);
    const archive = await brought(w, zip({ name: "a.txt", body: "one" }));
    await w.settle();
    refusedWith(await limit(w, "ann", [archive]), "not_the_receiver", { items: [file] });
    assert.equal((await w.heldBy("cy", archive)).limitedTo, null);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "what was limited afterward is removed as what was limited from the first is": async (state, env) => {
    const w = await world(state, env);
    const document = await brought(w, LETTER, {}, "bo");
    value(await limit(w, "bo", [document]));
    value(await waitingFiles(w.capturing).put(sha256(LETTER), bytesOf(LETTER)));
    const ground = { ground: "confidential" } as const;
    assert.equal((await w.ask("bo", expungeDocument, { document, ground, reason: "asked to" })).ok, true);
    const again = value(await w.bring("cy", LETTER));
    assert.equal(again.outcome, "captured");
  },
});
