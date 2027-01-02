import assert from "node:assert/strict";
import { addressServings, documentFacts, documentsSeen, holdingOf, madeFrom } from "@civicsmith/intake-capture";
import { openUploads } from "@civicsmith/intake-gathering";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  approveRedaction,
  documentsGone,
  expungeDocument,
  flagForRedaction,
  giveWayToCopy,
  limitToProjects,
  openToTeam,
  passOverCandidates,
  type Removal,
  redactDocument,
  redactionsOf,
  WITHHOLDING_READINGS,
} from "../../contract.ts";
import { zip } from "./archive.ts";
import { NAME, nameIn, redactorOf } from "./redactor.ts";
import { bytesOf, DUES, stream, TIPS, value, type Who, type World, world } from "./world.ts";

const WORDS = `The plan is by ${NAME}, and by others.`;
const COVERED = "The plan is by [removed], and by others.";
const HERE = { made: "here", stays: [] } as const;
const others: Removal = { place: { at: "page", page: 0 }, class: "other", reason: "It names others." };

const seen = async (w: World, who: Who, document: string) =>
  documentsSeen(w.captureHold, await w.as(who), [document as Id<string>])[0] ?? null;
const redact = (w: World, who: Who, document: string, copy: Parameters<typeof made>[3] = HERE) =>
  w.ask(who, redactDocument, { document, removals: [nameIn(WORDS)], copy });
const made = async (
  w: World,
  who: Who,
  document: string,
  copy:
    | { readonly made: "here"; readonly stays: readonly string[] }
    | { readonly made: "by_member"; readonly upload: string } = HERE,
) => value(await redact(w, who, document, copy));
const approve = (w: World, who: Who, redaction: string, copyTo: "team" | "as_original" = "team") =>
  w.ask(who, approveRedaction, { redaction, copyTo, reason: "I looked at it." });
const approved = async (w: World, who: Who, redaction: string, copyTo?: "team" | "as_original") =>
  value(await approve(w, who, redaction, copyTo)).approved?.document ?? assert.fail("not approved");
const remove = (w: World, document: string, ground: "confidential" | "unlawful_to_hold" = "unlawful_to_hold") =>
  w.done("ann", expungeDocument, { document, ground: { ground }, reason: "It may not be held." });
const told = (w: World, who: Who, document: string) => w.done(who, redactionsOf, { document });

export const Cases = casesObject({
  // canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
  "a flagged place stands until a member takes it up or passes it over, and a machine doesn't bring it up again":
    async (state, env) => {
      const w = await world(state, env, { redactor: redactorOf().redactor });
      const document = await w.bring("ann", WORDS);
      const flag = (who: Who, ...removals: readonly Removal[]) => w.ask(who, flagForRedaction, { document, removals });
      const flagged = async (who: Who) =>
        (await told(w, who, document)).candidates.map(({ candidate, class: kind, byAssistant }) => [
          candidate,
          kind,
          byAssistant,
        ]);
      assert.deepEqual(value(await flag("assistant", nameIn(WORDS), others, others)), { flagged: 2 });
      assert.deepEqual(value(await flag("dee", others)), { flagged: 1 });
      assert.deepEqual(await flagged("dee"), [
        [1, "identity", true],
        [2, "other", true],
      ]);
      const passed = { document, candidates: [2, 9] };
      assert.equal(await w.refused("dee", passOverCandidates, passed), "capability_missing");
      assert.deepEqual(await w.done("bo", passOverCandidates, passed), { passed: 1 });
      assert.deepEqual(await w.done("bo", passOverCandidates, passed), { passed: 0 });
      assert.deepEqual(value(await flag("assistant", others)), { flagged: 0 });
      assert.deepEqual(value(await flag("dee", others)), { flagged: 1 });
      await made(w, "ann", document);
      assert.deepEqual(await flagged("ann"), [[4, "other", false]]);

      w.heldFor.set(document, "awaiting_scan");
      assert.deepEqual(await flag("ann", others), {
        ok: false,
        code: "document_not_in_use",
        items: [document],
        heldFor: "awaiting_scan",
      });
      await remove(w, document);
      assert.equal(w.keeps("candidate"), 0);
    },

  // canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
  // canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
  "why no copy was made is told to whoever asked for it, until one is": async (state, env) => {
    const { redactor, next } = redactorOf();
    const w = await world(state, env, { redactor });
    const document = await w.bring("ann", WORDS);
    const shownAt = [{ paragraph: 4 }];
    const stands = [{ key: "jdoe", says: "J. Doe", mayStay: true, at: [0], many: 1 }];
    next.refuses = { code: "still_shown", detail: "still_shown", place: 0, shownAt, stands };
    assert.deepEqual(await redact(w, "ann", document), { ok: false, code: "still_shown" });
    assert.deepEqual((await told(w, "ann", document)).refused, {
      at: w.now(),
      why: "still_shown",
      detail: "still_shown",
      place: 0,
      shownAt,
      stands,
    });
    assert.equal((await told(w, "bo", document)).refused, null);
    // A later try that ends for another reason is the last one, and it is not the redactor that refused it.
    next.refuses = null;
    const nothing: Removal = { place: { at: "metadata", field: "Author" }, class: "other", reason: "It may name her." };
    const unchanged = { document, removals: [nothing], copy: HERE };
    assert.equal(await w.refused("ann", redactDocument, unchanged), "copy_unchanged");
    assert.equal((await told(w, "ann", document)).refused, null);
    const copy = await made(w, "ann", document, { made: "here", stays: ["jdoe"] });
    assert.deepEqual(next.stays, ["jdoe"]);
    assert.deepEqual(copy.told, { leftOut: ["file_details"], unsought: [], stillShown: [], unread: [], followed: [0] });
    assert.deepEqual(await told(w, "ann", document), { candidates: [], redactions: [copy], refused: null });
  },

  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  // canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
  "a copy waits until it is judged, becomes a document once it is approved, and goes with its original's record":
    async (state, env) => {
      const w = await world(state, env, { redactor: redactorOf().redactor });
      const document = await w.bring("ann", WORDS, { weighing: { classification: "fact", criticality: "crucial" } });
      const digest = sha256(bytesOf(COVERED));
      w.heldFor.set(digest, "awaiting_scan");
      const waiting = await made(w, "bo", document);
      assert.deepEqual([waiting.copy, waiting.heldFrom, waiting.approved], [digest, "awaiting_scan", null]);
      const row = w.rows("redaction")[0] ?? assert.fail("no redaction");
      const reading = WITHHOLDING_READINGS.tables.redaction;
      const names = () => reading?.read((w.rows("redaction")[0] ?? row) as never, { scope: "corpus" } as never)?.names;
      assert.deepEqual(names(), [{ held: "file", files: "captured", sha256: digest, size: COVERED.length }]);
      assert.deepEqual(await approve(w, "ann", waiting.redaction), {
        ok: false,
        code: "copy_not_in_use",
        heldFor: "awaiting_scan",
      });
      w.heldFor.clear();
      assert.deepEqual(await approve(w, "dee", waiting.redaction), { ok: false, code: "capability_missing" });
      const copy = await approved(w, "ann", waiting.redaction);
      assert.deepEqual(names(), []);
      const said = (await seen(w, "dee", copy)) ?? assert.fail("not seen");
      assert.deepEqual(
        [said.capture, said.name, said.state, said.weighing, said.grade.letter, said.redactedFrom, said.redacted],
        [
          digest,
          "minutes.txt",
          "collected",
          { classification: "fact", criticality: "crucial", by: "ann" },
          "B",
          document,
          {
            withheld: [{ class: "identity", reason: "It names a private person." }],
            made: "here",
            leftOut: ["file_details"],
          },
        ],
      );
      assert.equal((await approve(w, "ann", waiting.redaction)).ok, false);
      const [redaction] = (await told(w, "dee", document)).redactions;
      assert.deepEqual([redaction?.by, redaction?.approved?.by, redaction?.approved?.document], ["bo", "ann", copy]);

      // What is held here says what the copy held, so that goes with the copy. The original stays, and with it that it
      // was redacted, where, why and by whom, of which a hold on the copy says nothing.
      await remove(w, copy);
      assert.deepEqual((await told(w, "ann", document)).redactions, []);
      assert.deepEqual([w.keeps("redaction"), w.keeps("approval")], [1, 0]);
      const [log] = w.rows("redaction");
      assert.deepEqual([log?.state, log?.copy, log?.bytes, log?.told], ["gone", null, null, null]);
      assert.deepEqual([log?.removals, log?.by_actor], [JSON.stringify([nameIn(WORDS)]), "bo"]);
      assert.deepEqual(names(), []);
      // With the original go the copies that wait; one that is a document stays with its approval, and says what it is.
      const second = await approved(w, "ann", (await made(w, "bo", document)).redaction);
      await made(w, "bo", document);
      await remove(w, document);
      assert.equal(w.keeps("redaction"), 0);
      assert.deepEqual(
        w.rows("approval").map((one) => one.document),
        [second],
      );
      assert.equal((await seen(w, "dee", second))?.redacted?.made, "here");
      assert.equal(
        await w.refused("ann", approveRedaction, { redaction: "none", copyTo: "team", reason: "x" }),
        "redaction_unknown",
      );
    },

  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "as many removals as an act takes make a copy and its document, and more than can be kept are refused": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const document = await w.bring("ann", WORDS);
    const asked = (letters: number) => {
      const more = Array.from({ length: 999 }, () => ({ ...others, reason: "\u00e9".repeat(letters) }));
      return { document, removals: [nameIn(WORDS), ...more], copy: HERE };
    };
    assert.equal(await w.refused("ann", redactDocument, asked(2000)), "arguments_malformed");
    const { redaction } = await w.done("ann", redactDocument, asked(210));
    const copy = await approved(w, "ann", redaction);
    assert.equal((await seen(w, "bo", copy))?.redacted?.withheld.length, 1000);
  },

  "a member's own copy is taken from an upload, which is spent, and is none where it is the original's bytes": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.bring("ann", WORDS);
    assert.deepEqual(await redact(w, "ann", document), { ok: false, code: "kind_not_redacted" });
    assert.equal((await told(w, "ann", document)).refused?.detail, "format");
    const same = { made: "by_member", upload: await w.uploaded("ann", WORDS) } as const;
    assert.deepEqual(await redact(w, "ann", document, same), { ok: false, code: "copy_unchanged" });
    const upload = await w.uploaded("ann", COVERED);
    const copy = { made: "by_member", upload } as const;
    assert.deepEqual(await redact(w, "bo", document, copy), { ok: false, code: "upload_unknown" });
    const { made: by, told: said, redaction } = await made(w, "ann", document, copy);
    assert.deepEqual([by, said], ["by_member", null]);
    assert.equal((await told(w, "ann", document)).refused, null);
    assert.deepEqual(
      (await w.done("ann", openUploads, {})).map((one) => one.upload),
      [same.upload],
    );
    assert.deepEqual(await redact(w, "ann", document, copy), { ok: false, code: "upload_unknown" });
    // Whoever made it may have left by the time another member approves it.
    w.active.delete("ann");
    assert.equal((await seen(w, "bo", await approved(w, "bo", redaction)))?.redacted?.made, "by_member");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a copy of limited material opens only by whoever could open that, and tells nothing of it": async (state, env) => {
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const document = await w.bring("ann", WORDS, { limitedTo: [TIPS] });
    const { redaction } = await made(w, "bo", document);
    assert.equal((await approve(w, "cy", redaction)).ok, false);
    assert.deepEqual(await approve(w, "bo", redaction), { ok: false, code: "not_the_receiver" });
    const open = await approved(w, "ann", redaction);
    const said = (await seen(w, "cy", open)) ?? assert.fail("not seen");
    assert.deepEqual([said.name, said.note, said.redactedFrom, said.weighing.by], [null, null, null, "ann"]);
    assert.equal(addressServings(w.captureHold, { document: open }).length, 0);

    // The same bytes are open now, so a copy of them can't stay limited.
    const again = await made(w, "bo", document);
    assert.deepEqual(await approve(w, "bo", again.redaction, "as_original"), {
      ok: false,
      code: "held_openly",
      items: [open],
    });
    // Where they came to be one document's, both redactions name it.
    assert.equal(await approved(w, "ann", again.redaction), open);
    const [one] = (await told(w, "bo", document)).redactions;
    assert.equal(one?.approved?.document, open);

    const mine = await w.bring("cy", `For dues. ${WORDS}`, { limitedTo: [DUES] });
    const asked = { document: mine, removals: [nameIn(`For dues. ${WORDS}`)], copy: HERE };
    const kept = await approved(w, "cy", (await w.done("cy", redactDocument, asked)).redaction, "as_original");
    assert.deepEqual(
      [documentFacts(w.capturing, [kept])[0]?.limitedTo, holdingOf(w.captureHold, kept).holder],
      [[DUES], "cy"],
    );
  },

  // canon:rwrmga — Every submission carries its classification and its criticality
  "a copy of limited material that no member weighed says that none did": async (state, env) => {
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const archive = await w.bring("ann", zip({ "plan.txt": WORDS }), { name: "a.zip", limitedTo: [TIPS] });
    await w.settle();
    const [file] = madeFrom(w.capturing, archive);
    const { redaction } = await made(w, "bo", file?.document ?? assert.fail("no file"));
    const copy = await approved(w, "bo", redaction, "as_original");
    assert.equal((await seen(w, "bo", copy))?.weighing.by, null);
  },

  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "a copy of a file whose archive is kept from the caller is refused to them, and made by who sees both": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const archive = await w.bring("ann", zip({ "plan.txt": WORDS }), { name: "a.zip", limitedTo: [TIPS, DUES] });
    await w.settle();
    const file = madeFrom(w.capturing, archive)[0]?.document ?? assert.fail("no file");
    await w.done("ann", openToTeam, { documents: [file], reason: "They let me." });
    await w.done("ann", limitToProjects, { documents: [file], projects: [TIPS], reason: "In confidence." });
    w.keptAway.set("bo", [DUES]);
    const { redaction } = await made(w, "bo", file);
    const refused = { ok: false, code: "document_unknown" };
    assert.deepEqual(await approve(w, "bo", redaction, "as_original"), refused);
    const ground = { ground: "confidential" } as const;
    const way = {
      document: file,
      ground,
      reason: "It names her.",
      removed: { class: "other", reason: "A name." },
    } as const;
    const copy = stream(bytesOf("the rest"));
    assert.deepEqual(await giveWayToCopy(w.withholding, await w.as("bo"), way, copy, () => {}), refused);
    assert.ok(await approved(w, "ann", redaction, "as_original"));
  },

  "a redaction is not told to who may no longer see its copy": async (state, env) => {
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const document = await w.bring("bo", WORDS);
    const copy = await approved(w, "bo", (await made(w, "bo", document)).redaction);
    const only = { documents: [copy], projects: [TIPS], reason: "In confidence." };
    assert.deepEqual((await w.done("bo", limitToProjects, only)).limited, [copy]);
    assert.equal((await told(w, "ann", document)).redactions.length, 1);
    assert.deepEqual((await told(w, "cy", document)).redactions, []);
  },

  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a waiting copy that holds a removed document's bytes is told of by its original, then by what it became": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const document = await w.bring("ann", WORDS);
    const { redaction } = await made(w, "ann", document);
    const same = await w.bring("ann", COVERED, { limitedTo: [TIPS] });
    await remove(w, same);
    const holders = () => documentsGone(w.withholding, null, 9).gone[0]?.stillHeld;
    assert.deepEqual(holders(), [document]);
    const copy = await approved(w, "ann", redaction);
    assert.deepEqual(holders(), [copy]);
  },
});
