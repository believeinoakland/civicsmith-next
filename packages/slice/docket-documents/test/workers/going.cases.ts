// What an entry states of a document that goes, by as what it goes and by how it came; and what keeps a photo from going
// until a member has checked it.
import assert from "node:assert/strict";
import { beginOwnBrowserFetch } from "@civicsmith/intake-member-sign-ins";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import { markPhoto, originalShown } from "@civicsmith/slice-renditions";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, TIPS } from "@civicsmith/world-docket";
import { ARCHIVE, fetchedAt, redacted, UNCOVERED } from "@civicsmith/world-docket/cases";
import { SIGN, world } from "./world.ts";

const from = (origin: string) => ({ origin, printed: null });
/** A picture of one point. */
const PHOTO = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="),
  (one) => one.charCodeAt(0),
);

export const Cases = casesObject({
  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  // canon:yq4kcs — Only the submitter redacts its own material
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  "an entry states of a document what goes: as it was sent, the copy a case would carry, or its fingerprint alone":
    async (state, env) => {
      const w = await world(state, env);
      let letters = 0;
      const letter = () => `Dear team, this is letter ${++letters} about the lease.\n`;
      const document = async (text: string, by: "read" | "fetched", saved = false, key = "") => {
        const path = `page-${sha256(bytesOf(text))}${key}`;
        const its = by === "read" ? await w.read(text) : await w.fetched(path, text, saved);
        return { document: its, sha256: sha256(bytesOf(text)), bytes: bytesOf(text).length };
      };
      const sent = await document(letter(), "read");
      const { captured: whole, brings, file: its } = await w.goes(sent.document, "response", from("A letter"));
      const { sha256: digest, bytes } = sent;
      assert.equal(brings, sent.document);
      assert.match(String(whole.grade), /^[A-D]$/);
      const plain = { sha256: digest, sealed: false, copy: null, origin: "A letter", archived: null, carried: true };
      // What kind of file it is stands there as its own bytes say it, whatever it was called.
      const stated = { ...plain, kind: "txt" };
      assert.deepEqual(whole, { ...stated, grade: whole.grade });
      assert.deepEqual(its, { sha256: digest, bytes, signedIn: false, supplied: true, publicBy: null });

      // What the team fetched goes whole, with the address it was captured at.
      const page = await document(letter(), "fetched");
      const said = await w.goes(page.document, "statement");
      assert.equal(said.captured.origin, `https://city.example.org/page-${page.sha256}`);
      assert.deepEqual(said.file, {
        sha256: page.sha256,
        bytes: page.bytes,
        signedIn: false,
        supplied: false,
        publicBy: null,
      });

      // Of a photo that says who made it its copy goes, under a fingerprint by which the photo can't be found.
      w.pages.set("https://city.example.org/sign.png", { type: "image/png", body: SIGN });
      const photo = await fetchedAt(w, "https://city.example.org/sign.png");
      // It was public, so nobody has to look at it.
      await w.pass(1000);
      const { captured, file } = await w.goes(photo, "disclosure");
      const shows = await w.done("ann", originalShown, { document: photo });
      assert.ok(captured.copy?.as === "photo_copy" && file !== null);
      assert.deepEqual([captured.sealed, captured.sha256, captured.carried], [true, shows.fingerprint, true]);
      assert.deepEqual([file.sha256, file.sha256 === sha256(SIGN)], [captured.copy.copy, false]);

      // Of a reaction nothing goes; one that wasn't public and tells of a person, or may, is named by a sealed fingerprint
      // alone, and by no link that opens it.
      const reaction = async (text: string, key = "") => {
        const { document: on, sha256: plain } = await document(text, "fetched", true, key);
        const answer = await w.goes(on, "reaction");
        assert.equal(answer.file, null);
        assert.deepEqual([answer.captured.carried, answer.captured.copy], [false, null]);
        assert.match(answer.captured.archived ?? "", /^https:\/\/web\.archive\.org\//);
        assert.equal(answer.captured.sealed, answer.captured.sha256 !== plain);
        assert.equal(answer.captured.origin.includes("a private link"), answer.captured.sealed);
        return answer.captured.sealed;
      };
      assert.equal(await reaction("The lease was never put to a vote, a neighbor writes.\n"), false);
      assert.equal(await reaction("Call Kim Lee at home, (510) 555-0143, she says.\n"), false);
      assert.equal(await reaction("Call Kim Lee at her home, (510) 555-0143.\n", "?sig=1"), true);

      // Read in a member's own browser, signed in, it may hold a key to that session, and so may its copy.
      const { ticket } = await w.done("ann", beginOwnBrowserFetch, {
        address: "https://city.example.org/members-only" as never,
        costsShown: ["source_sees_your_address", "source_sees_your_sign_in", "record_names_you"],
      });
      const arrival = { came: "own_browser", ticket, means: "saved_file", signedInAs: "member" } as const;
      const inside = await w.read(letter(), { arrival });
      const signed = await w.goes(inside, "response");
      assert.deepEqual([signed.file?.signedIn, signed.file?.supplied], [true, true]);
      const copy = await redacted(w, inside, "security", "Dear team, no key here.\n");
      await w.settle();
      const keyless = await w.goes(copy, "statement", from("Their page"));
      assert.deepEqual([keyless.file?.signedIn, keyless.file?.supplied], [true, true]);

      // The team holds these bytes openly, and they came once more in a limited archive that is gone: how that was
      // fetched can't be told any more.
      const open = await w.read(UNCOVERED);
      const signedIn = async () => (await w.goes(open, "response", from("A letter"))).file?.signedIn;
      const given = { came: "given", from: "a neighbor", where: null };
      const zip = { name: "letters.zip", mediaType: "application/zip", arrival: given, limitedTo: [TIPS] };
      const archive = await w.brought(ARCHIVE, zip as never);
      await w.settle();
      assert.equal(await signedIn(), false);
      const going = { document: archive, ground: { ground: "unlawful_to_hold" }, reason: "it may not be held" };
      await w.done("ann", expungeDocument, going as never);
      assert.equal(await signedIn(), true);
    },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "a photo that the team adds waits until a member checked it, and is covered only where its copy covers something":
    async (state, env) => {
      const w = await world(state, env);
      const photo = await w.brought(PHOTO, { name: "sign.png", mediaType: "image/png" });
      await w.settle();
      const covered = { origin: "A photo by mail", printed: { is: "covered" } } as const;
      const told = async () => (await w.bars(photo, "disclosure", covered)).filter((bar) => bar !== "source_protected");
      assert.deepEqual(await told(), ["home_to_cover", "photo_unchecked"]);
      await w.done("ann", markPhoto, { document: photo, areas: [], lists: false, publicAt: null });
      assert.deepEqual(await told(), ["home_to_cover"]);
      const area = { box: [0, 0, 1, 1], shows: "person", reason: null } as const;
      await w.done("ann", markPhoto, { document: photo, areas: [area], lists: false, publicAt: null });
      assert.deepEqual(await told(), []);
    },

  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  "an entry gives no address by which somebody sent the document, and asks where it came from until the team fetched it":
    async (state, env) => {
      const w = await world(state, env);
      const text = "Dear team, this is our answer about the lease.\n";
      const where = { address: "https://files.example.org/Jane/answer" };
      const sent = await w.read(text, { arrival: { came: "given", from: "Jane, a friend", where, gave: "person" } });
      assert.deepEqual(await w.whyNot(sent, "response"), ["origin_missing"]);
      assert.equal((await w.goes(sent, "response", from("A letter"))).captured.origin, "A letter");
      assert.equal(await w.fetched("answer", text), sent);
      assert.equal((await w.goes(sent, "response")).captured.origin, "https://city.example.org/answer");
    },
});
