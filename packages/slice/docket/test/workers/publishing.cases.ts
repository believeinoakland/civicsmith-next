// Whether something may be published now: by what is known of its sender's withdrawal, by its document and what became of
// it since it was weighed, and what an entry then states of it.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { inbox, knock, pullItem } from "@civicsmith/intake-inbox";
import { beginOwnBrowserFetch } from "@civicsmith/intake-member-sign-ins";
import {
  answerAsSource,
  recordAnswer,
  recordConsent,
  recordDisclosure,
  recordWithdrawal,
} from "@civicsmith/intake-sources";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import { type EntryBody, letInAgain } from "@civicsmith/slice-public-docket";
import { markPhoto, originalShown, saySoldText, soldTextSaid } from "@civicsmith/slice-renditions";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, bytesOf, type CallerName, DUES, TIPS, value } from "@civicsmith/world-docket";
import { held } from "@civicsmith/world-published/publishers";
import {
  arrivalsToName,
  type FilingStated,
  filingsFitting,
  type MayPublish,
  mayPublish,
  readFiling,
  receiptFits,
  restateFiling,
  type ToPublish,
  type WeighedToPublish,
  weigh,
} from "../../contract.ts";
import { ARCHIVE, UNCOVERED, type World, world } from "./world.ts";

const none = { is: "none" } as const;
const SECRET = "the harbor bell rings at noon";
type As = "whole" | "receipt" | "withdrawn";

const weighing = async (w: World, what: ToPublish, who: CallerName = "bo"): Promise<WeighedToPublish> =>
  value(await weigh(w.docket, await w.as(who), what));
const judging = async (w: World, weighed: WeighedToPublish, who: CallerName = "bo"): Promise<MayPublish> =>
  mayPublish(w.docket, await w.as(who), weighed);
const judge = async (w: World, what: ToPublish): Promise<MayPublish> => judging(w, await weighing(w, what));
/** What stands in the way, each by its code; none where it may go. */
const whyNot = (answer: MayPublish): readonly string[] =>
  answer.may
    ? []
    : answer.why.map((one) => ("bar" in one ? one.bar : "unlawful" in one ? "unlawful" : "weigh_again")).sort();
type Goes = Extract<MayPublish, { readonly may: true }>;
const goes = (answer: MayPublish): Goes => (answer.may ? answer : assert.fail(JSON.stringify(answer.why)));

/** A photo that says who made it. */
const SIGN = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACnRFWHRBdXRob3IAQW5u98X+7wAAAA1JREFUeNpjZPjPUA8AA4YBgFo0fWsAAAAASUVORK5CYII=",
  ),
  (one) => one.charCodeAt(0),
);

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a filing fits an entry as it was stated only where the summary and the origin that the entry carries are its own":
    async (state, env) => {
      const w = await world(state, env);
      const summary = { words: "The Post says the lease was fair.", drafted: null };
      const states = w.states("reaction", { summary, origin: "the Post's front page" });
      const document = await w.fetched("post", w.letter(), true);
      const { filing } = await w.file(states, w.on(document));
      const { captured } = goes(await judge(w, { filing, as: "whole" }));
      const linked = captured as Extract<EntryBody, { kind: "reaction" }>["captured"];
      const { from, received } = states;
      const entry = { kind: "reaction", shelf: "reactions", from, received, summary: summary.words } as const;
      const fits = async (body: EntryBody) =>
        filingsFitting(w.docket, await w.as("bo"), w.edition.case, await w.placed(body, document));
      const as = (fits: string) => ({ listed: null, fit: [{ filing, fits }] });
      assert.deepEqual(await fits({ ...entry, captured: linked }), as("as_stated"));
      const worded = { ...entry, captured: linked, summary: "The Post praises the lease." };
      assert.deepEqual(await fits(worded), as("stated_otherwise"));
      const elsewhere = { ...entry, captured: { ...linked, origin: "the Post's back page" } };
      assert.deepEqual(await fits(elsewhere), as("stated_otherwise"));
    },

  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  // canon:eft97f — A response whose sender nobody recorded may be published, and the owner is told first that a withdrawal couldn't be seen
  "what is known of a withdrawal says what may go of a response: itself, its receipt, or that it was withdrawn": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    /** What goes of it as each, and whether it is said that a withdrawal couldn't be seen. */
    async function told(
      filing: string,
    ): Promise<Readonly<Record<As, readonly string[]>> & { readonly untold: boolean }> {
      const [whole, receipt, withdrawn] = await Promise.all(
        (["whole", "receipt", "withdrawn"] as const).map((as) => judge(w, { filing, as })),
      );
      assert.ok(whole !== undefined && receipt !== undefined && withdrawn !== undefined);
      if (whole.may && receipt.may) assert.equal(whole.senderUntold, receipt.senderUntold);
      if (withdrawn.may) {
        const day = (await w.shown(filing)).withdrawn;
        assert.notEqual(day, null);
        const nothing = { brings: null, captured: null, file: null, senderUntold: false, withdrawnOnce: false };
        assert.deepEqual(withdrawn, { may: true, ...nothing, withdrawn: day });
      }
      const untold = receipt.may && receipt.senderUntold;
      return { whole: whyNot(whole), receipt: whyNot(receipt), withdrawn: whyNot(withdrawn), untold };
    }
    const LISTED = { whole: [], receipt: [], withdrawn: ["not_withdrawn"], untold: false };
    const barred = (bar: string) => ({ ...LISTED, whole: [bar], receipt: [bar] });
    const WITHDRAWN = { ...barred("sender_withdrew"), withdrawn: [] };

    // Fetched, no person gave it.
    const page = await w.fetched("reply", w.letter());
    assert.deepEqual(await told((await w.file(w.states("response"), w.on(page))).filing), LISTED);

    // Which of two sendings it is, nobody can tell.
    const text = w.letter();
    const twice = await w.read(text);
    await w.pass(1000);
    await w.read(text);
    const { filing: either } = await w.file(w.states("response"), w.on(twice, "not_told"));
    assert.deepEqual(await told(either), { ...LISTED, untold: true });

    // Nobody has said who gave it; then somebody did, takes it back, and agrees anew.
    const words = w.letter();
    const letter = await w.read(words);
    const { filing } = await w.file(w.states("response"), w.on(letter));
    assert.deepEqual(await told(filing), { ...LISTED, untold: true });
    const { arrivals } = await w.done("ann", arrivalsToName, { document: letter });
    const source = await w.gave(letter, arrivals[0]?.at ?? "");
    assert.deepEqual(await told(filing), LISTED);
    await w.pass(2 * DAY);
    await w.withdrew(source);
    assert.deepEqual(await told(filing), WITHDRAWN);
    await w.pass(DAY);
    const evidence = { words: "They told me to go on.", cites: null };
    const given = new Date(w.clock.now()).toISOString();
    const { entry } = await w.done("ann", recordDisclosure, {
      source,
      revealed: { kind: "name", value: null },
      revealing: { how: "source" },
      knownTo: "team",
      publicAt: null,
      evidence,
      readers: ["ann"],
      supersedes: null,
      confirms: null,
    });
    await w.done("ann", recordConsent, { source, to: { detail: { entry }, audience: "public" }, given, evidence });
    assert.deepEqual(await told(filing), LISTED);
    await w.pass(DAY);
    await w.withdrew(source);
    assert.deepEqual(await told(filing), WITHDRAWN);
    // A withdrawal of an earlier day comes to light, and it is weighed again.
    const before = await weighing(w, { filing, as: "withdrawn" });
    assert.equal((await judging(w, before)).may, true);
    const earlier = new Date(w.clock.now() - 3 * DAY).toISOString();
    await w.done("ann", recordWithdrawal, { source, of: "everything", given: earlier, evidence });
    assert.deepEqual(whyNot(await judging(w, before)), ["weigh_again"]);
    assert.deepEqual(await told(filing), WITHDRAWN);

    // The same letter comes once more, and nobody has said from whom: it may be listed, and both are said of it.
    await w.pass(1000);
    await w.read(words);
    const second = (await w.done("ann", arrivalsToName, { document: letter })).arrivals.at(-1);
    const came = { of: letter, at: second?.at ?? "" };
    const { filing: again } = await w.file(w.states("response"), w.on(letter, came));
    assert.deepEqual(await told(again), { ...LISTED, untold: true });
    for (const as of ["whole", "receipt"] as const)
      assert.equal(goes(await judge(w, { filing: again, as })).withdrawnOnce, true);
    assert.deepEqual([(await w.shown(again)).withdrawnOnce, (await w.shown(filing)).withdrawnOnce], [true, false]);

    // Of one that the docket doesn't owe nothing says that it came.
    const from = { who: "other", name: "Kim Lee" } as const;
    const other = await w.read(w.letter());
    const { filing: unowed } = await w.file(w.states("response", { from }), w.on(other));
    const { arrivals: its } = await w.done("ann", arrivalsToName, { document: other });
    const giver = await w.gave(other, its[0]?.at ?? "");
    await w.pass(1000);
    await w.withdrew(giver);
    assert.deepEqual(await told(unowed), barred("sender_withdrew"));

    // Taken back by its sender's secret, it is held until a member records that.
    const sent = { material: { text: w.letter() }, note: null, contact: null, secret: { own: SECRET } } as const;
    const { receipt: item } = await w.done("guest-1", knock, sent);
    const stated = {
      evidence: "document",
      letter: "B",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      limitedTo: null,
    } as const;
    const pulled = await w.done("ann", pullItem, { item, stated, reason: "It answers the case." } as never);
    await w.settle();
    const { document } = pulled.filed;
    const { filing: secret } = await w.file(w.states("response", { origin: "The docket's inbox" }), w.on(document));
    assert.deepEqual(await told(secret), LISTED);
    await w.pass(1000);
    await w.done("guest-1", answerAsSource, { secret: SECRET, ask: null, answer: "withdraw" });
    assert.deepEqual(await told(secret), barred("source_protected"));
    const waits = { kind: null, status: "new", order: "received", descending: true, after: null, limit: 1 } as const;
    const { items } = await w.done("ann", inbox, waits);
    await w.done("ann", recordAnswer, { item: items[0]?.item ?? "", reason: "They took it back." });
    assert.deepEqual(await told(secret), WITHDRAWN);
  },

  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  // canon:yq4kcs — Only the submitter redacts its own material
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  "an entry states of a document what goes: as it was sent, the copy a case would carry, or its fingerprint alone":
    async (state, env) => {
      const w = await world(state, env);
      const document = async (text: string, by: "read" | "fetched", saved = false, key = "") => {
        const path = `page-${sha256(bytesOf(text))}${key}`;
        const its = by === "read" ? await w.read(text) : await w.fetched(path, text, saved);
        return { document: its, sha256: sha256(bytesOf(text)), bytes: bytesOf(text).length };
      };
      const sent = await document(w.letter(), "read");
      const { filing: response } = await w.file(w.states("response", { origin: "A letter" }), w.on(sent.document));
      const whole = goes(await judge(w, { filing: response, as: "whole" }));
      const { sha256: digest, bytes } = sent;
      assert.deepEqual(whole, {
        may: true,
        brings: sent.document,
        captured: {
          sha256: digest,
          sealed: false,
          copy: null,
          origin: "A letter",
          grade: (await w.shown(response)).grade,
          archived: null,
          carried: true,
        },
        file: { sha256: digest, bytes, signedIn: false, supplied: true, publicBy: null },
        senderUntold: true,
        withdrawnOnce: false,
        withdrawn: null,
      });
      const receipt = goes(await judge(w, { filing: response, as: "receipt" }));
      assert.deepEqual([receipt.brings, receipt.captured, receipt.file], [null, null, null]);

      // What the team fetched goes whole, with the address it was captured at.
      const page = await document(w.letter(), "fetched");
      const { filing: statement } = await w.file(w.states("statement"), w.on(page.document));
      const said = goes(await judge(w, { filing: statement, as: "whole" }));
      assert.equal(said.captured?.origin, `https://city.example.org/page-${page.sha256}`);
      assert.deepEqual(said.file, {
        sha256: page.sha256,
        bytes: page.bytes,
        signedIn: false,
        supplied: false,
        publicBy: null,
      });

      // Of a photo that says who made it its copy goes, under a fingerprint by which the photo can't be found.
      w.pages.set("https://city.example.org/sign.png", { type: "image/png", body: SIGN });
      const photo = await w.fetchedAt("https://city.example.org/sign.png");
      const owners = { document: photo, case: w.edition.case, by: actor("bo"), origin: null, printed: none };
      // It was public, so nobody has to look at it.
      await w.pass(1000);
      const pictured = goes(await judge(w, owners));
      const shows = await w.done("ann", originalShown, { document: photo });
      const { captured, file } = pictured;
      assert.ok(captured?.copy?.as === "photo_copy" && file !== null);
      assert.deepEqual([captured.sealed, captured.sha256, captured.carried], [true, shows.fingerprint, true]);
      assert.deepEqual([file.sha256, file.sha256 === sha256(SIGN)], [captured.copy.copy, false]);

      // Of a reaction nothing goes; one that wasn't public and tells of a person, or may, is named by a sealed fingerprint
      // alone, and by no link that opens it.
      const words = { words: "A neighbor writes of the lease.", drafted: null };
      const reaction = async (text: string, key = "") => {
        const { document: on, sha256: its } = await document(text, "fetched", true, key);
        const { filing } = await w.file(w.states("reaction", { summary: words }), w.on(on));
        const answer = goes(await judge(w, { filing, as: "whole" }));
        assert.equal(answer.file, null);
        assert.deepEqual([answer.captured?.carried, answer.captured?.copy], [false, null]);
        assert.match(answer.captured?.archived ?? "", /^https:\/\/web\.archive\.org\//);
        assert.equal(answer.captured?.sealed, answer.captured?.sha256 !== its);
        assert.equal(answer.captured?.origin.includes("a private link"), answer.captured?.sealed);
        return answer.captured?.sealed;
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
      const inside = await w.read(w.letter(), { arrival });
      const { filing: own } = await w.file(w.states("response"), w.on(inside, "not_told"));
      const signed = goes(await judge(w, { filing: own, as: "whole" }));
      assert.deepEqual([signed.file?.signedIn, signed.file?.supplied], [true, true]);
      const copy = await w.redacted(inside, "security", "Dear team, no key here.\n");
      await w.settle();
      const keyless = await w.file(w.states("statement", { origin: "Their page" }), w.on(copy));
      const its = goes(await judge(w, { filing: keyless.filing, as: "whole" }));
      assert.deepEqual([its.file?.signedIn, its.file?.supplied], [true, true]);

      // The team holds these bytes openly, and they came once more in a limited archive that is gone: how that was
      // fetched can't be told any more.
      const open = await w.read(UNCOVERED);
      const { filing: plain } = await w.file(w.states("response"), w.on(open));
      const signedIn = async () => goes(await judge(w, { filing: plain, as: "whole" })).file?.signedIn;
      const given = { came: "given", from: "a neighbor", where: null };
      const zip = { name: "letters.zip", mediaType: "application/zip", arrival: given, limitedTo: [TIPS] };
      const archive = await w.brought(ARCHIVE, zip as never);
      await w.settle();
      assert.equal(await signedIn(), false);
      const going = { document: archive, ground: { ground: "unlawful_to_hold" }, reason: "it may not be held" };
      await w.done("ann", expungeDocument, going as never);
      assert.equal(await signedIn(), true);
    },

  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  "what is known of a standard that is sold is asked anew as a filing is placed, and says whether a receipt is for it":
    async (state, env) => {
      const w = await world(state, env);
      const { filing } = await w.file(w.states("response"), w.on(await w.read(w.letter())));
      const document = await w.read(w.letter());
      const { filing: other } = await w.file(w.states("response"), w.on(document));
      const [whole, receipt] = [
        await weighing(w, { filing: other, as: "whole" }),
        await weighing(w, { filing: other, as: "receipt" }),
      ];
      const page = await w.fetched("stake", w.letter());
      const owners = await weighing(w, {
        document: page,
        case: w.edition.case,
        by: actor("bo"),
        origin: null,
        printed: none,
      });
      const now = async () => [
        ...[whole, receipt, owners].map(async (one) => whyNot(await judging(w, one)).join()),
        receiptFits(w.docket, await w.as("bo"), receipt),
      ];
      const told = async () => Promise.all(await now());
      assert.deepEqual(await told(), ["", "", "", false]);
      for (const one of [document, page]) w.sold(one, { heldBack: null, whole: null });
      const untold = "standard_not_looked_for";
      assert.deepEqual(await told(), [untold, "", untold, null]);
      for (const one of [document, page]) w.sold(one, { heldBack: true, whole: true });
      assert.deepEqual(await told(), ["holds_whole_standard", "", "holds_unfree_text", true]);

      // Listed as received, it goes on fitting its entry once the text is free, and what never was may be it too.
      const { from, received } = w.states("response");
      const reason = "A standard that is sold came with it.";
      const entry = await w.placed({ kind: "receipt", shelf: "listed", from, received, reason });
      w.sold(document, { heldBack: false, whole: false });
      const { fit } = filingsFitting(w.docket, await w.as("bo"), w.edition.case, entry);
      const as = (one: string) => ({ filing: one, fits: "as_far_as_held" });
      assert.deepEqual(fit, [as(filing), as(other)]);
    },

  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a document is judged beside what its sender has in public on that docket, by whichever part they are named, and the team's beside what it published of the case; and a member is shown which to open together":
    async (state, env) => {
      const w = await world(state, env);
      let pages = 0;
      const sent = async (kind: "response" | "outcome", over: object = {}) => {
        const text = w.letter();
        held(text);
        const document = await w.fetched(`page-${++pages}`, text);
        const { filing } = await w.file(w.states(kind, over), w.on(document));
        return { document, filing };
      };
      const { from: subject, received } = w.states("response");
      const other = { who: "other", name: subject.name } as const;
      const listed = async (from: typeof subject | typeof other) => {
        const { document, filing } = await sent("response", { from });
        const { captured } = goes(await judge(w, { filing, as: "whole" }));
        await w.placed({ kind: "response", shelf: "listed", from, received, captured } as EntryBody, document);
        return document;
      };
      const [asSubject, asOther] = [await listed(subject), await listed(other)];
      const last = await sent("response", { from: other });
      await sent("response", { from: other });
      const stranger = await sent("response", { from: { who: "other", name: "Kim Lee" } });
      const came = await sent("outcome");
      const page = await w.fetched("own", w.letter());
      for (const { filing } of [last, stranger, came]) await judge(w, { filing, as: "whole" });
      await judge(w, { document: page, case: w.edition.case, by: actor("bo"), origin: null, printed: none });
      assert.deepEqual(
        [last, stranger, came, { document: page }].map(({ document }) => w.whose(document)),
        [[asSubject, asOther], [], w.edition.case, w.edition.case],
      );
      w.sold(last.document, { heldBack: null, whole: null }, [asSubject, asOther]);
      const shown = await w.done("ann", readFiling, { filing: last.filing });
      assert.deepEqual([shown.bars, shown.lookWith], [["standard_not_looked_for"], [asSubject, asOther]]);
    },

  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a member is told why a word given before doesn't answer, and that another has to look where they can't see all of it, and one expunged is among what is public":
    async (state, env) => {
      const w = await world(state, env);
      const { from, received } = w.states("response");
      const sent = async (name: string) => {
        const text = w.letter();
        held(text);
        const document = await w.fetched(name, text);
        return { document, filing: (await w.file(w.states("response"), w.on(document))).filing };
      };
      const listed = async (name: string) => {
        const { document, filing } = await sent(name);
        const { captured } = goes(await judge(w, { filing, as: "whole" }));
        await w.placed({ kind: "response", shelf: "listed", from, received, captured } as EntryBody, document);
        return document;
      };
      const [first, second] = [await listed("first"), await listed("second")];
      const last = await sent("last");
      const told = async (who: CallerName) => {
        const { lookWith, lookTold } = await w.done(who, readFiling, { filing: last.filing });
        return [lookWith, lookTold];
      };
      w.sold(last.document, { heldBack: null, whole: null }, [first, second]);
      assert.deepEqual(await told("ann"), [[first, second], []]);
      const { capture } = await w.done("ann", soldTextSaid, { document: last.document, beside: [], lacking: null });
      await w.done("ann", saySoldText, {
        document: last.document,
        capture: capture ?? "",
        beside: [],
        lacking: null,
        says: "quoted",
      });
      assert.deepEqual(await told("ann"), [[first, second], ["said_before"]]);
      await w.limit(first, [DUES]);
      assert.deepEqual(await told("bo"), [[second], ["said_before", "one_not_yours"]]);
      assert.deepEqual(await told("ann"), [[first, second], ["said_before"]]);
      await w.purged(first);
      await told("ann");
      assert.deepEqual(w.whose(last.document), [first, second]);
      const mark = sha256("one that nobody can open");
      w.sold(last.document, { heldBack: null, whole: null }, [second], mark);
      const { lookLacking, lookTold } = await w.done("ann", readFiling, { filing: last.filing });
      assert.deepEqual([lookLacking, lookTold], [mark, ["said_before", "one_nobodys"]]);
      w.sold(last.document, { heldBack: false, whole: false }, [first, second]);
      assert.deepEqual(await told("ann"), [[], []]);
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:yz1ber — There are no confidential docket entries
  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  "what was weighed is judged as things stand now, and everything that stands in the way is told": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const text = w.letter();
    const document = await w.fetched("notice", text);
    held(text);
    const { filing } = await w.file(w.states("statement", { namesPrivatePerson: true }), w.on(document));
    const what = { filing, as: "whole" } as const;
    assert.deepEqual(whyNot(await judge(w, what)), ["names_private_person"]);
    assert.deepEqual(whyNot(await judge(w, { filing, as: "receipt" })), []);
    // Restated since, it is weighed again, as a receipt too.
    const weighed = [await weighing(w, what), await weighing(w, { filing, as: "receipt" })] as const;
    const { seen } = await w.shown(filing);
    const states = w.states("statement") as never;
    await w.done("ann", restateFiling, { filing, seen, states, why: "It names nobody.", copy: null });
    for (const one of weighed) assert.deepEqual(whyNot(await judging(w, one)), ["weigh_again"]);
    // Another copy of a photo would go once an area is marked.
    // A link with a key in it, by which nothing is known to have been public.
    const PHOTO = "https://city.example.org/sign.png?sig=x1";
    const png = atob(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    );
    w.pages.set(PHOTO, { type: "image/png", body: Uint8Array.from(png, (one) => one.charCodeAt(0)) });
    const photo = await w.fetchedAt(PHOTO);
    await w.done("ann", markPhoto, { document: photo, areas: [], lists: false, publicAt: null });
    await w.pass(1000);
    const pictured = await weighing(w, {
      document: photo,
      case: w.edition.case,
      by: actor("bo"),
      origin: null,
      printed: none,
    });
    assert.deepEqual(whyNot(await judging(w, pictured)), []);
    await w.pass(1000);
    const area = { box: [0, 0, 1, 1], shows: "person", reason: null } as const;
    await w.done("ann", markPhoto, { document: photo, areas: [area], lists: false, publicAt: null });
    assert.deepEqual(whyNot(await judging(w, pictured)), ["weigh_again"]);

    // Published under an entry and deleted there as unlawful to hold, it is refused until an owner lets it in again.
    const { captured } = goes(await judge(w, what));
    assert.ok(captured !== null);
    const from = { who: "subject", name: w.states("statement").from.name } as const;
    const entry = await w.placed(
      { kind: "statement", shelf: "listed", from, received: w.today() as never, captured: captured as never },
      document,
    );
    const ground = { is: "unlawful_to_hold" } as const;
    const by = await w.placed({ kind: "copy_deletion", shelf: "listed", entry, ground, reason: "It may not be held." });
    const now = await judge(w, what);
    assert.deepEqual(now, { may: false, why: [{ unlawful: { case: w.edition.case, entry: by } }] });
    assert.deepEqual(
      whyNot(await judge(w, { document, case: w.edition.case, by: actor("bo"), origin: null, printed: none })),
      ["unlawful"],
    );
    assert.deepEqual(whyNot(await judge(w, { filing, as: "receipt" })), []);
    value(letInAgain(w.gives.publicDocket, { case: w.edition.case, entry: by }, actor("bo")));
    const again = await weighing(w, what);
    assert.deepEqual(whyNot(await judging(w, again)), []);

    // Out of use and limited meanwhile, and then removed; to whoever may not see it, it is as one not held.
    await w.limit(document, [TIPS]);
    await w.hold(text);
    assert.deepEqual(whyNot(await judging(w, again)), ["document_limited", "document_not_in_use"]);
    assert.deepEqual(whyNot(await judging(w, again, "dee")), ["document_gone"]);
    assert.equal((await weigh(w.docket, await w.as("dee"), what)).ok, false);
    const unlawful = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document, ground: unlawful, reason: "it may not be held" } as never);
    assert.deepEqual(whyNot(await judging(w, again)), ["document_gone"]);
    assert.deepEqual(whyNot(await judge(w, { filing, as: "receipt" })), ["document_gone"]);
    const owners = { document, case: w.edition.case, by: actor("bo"), origin: null, printed: none };
    assert.deepEqual(await weigh(w.docket, await w.as("bo"), owners), {
      ok: false,
      code: "document_unknown",
      items: [document],
    });
  },

  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  "a document goes as it is once a member says where anybody can get it, with who first said so": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const paper = await w.fetched("roll?sig=1", "Kim Lee, 41, lives at 12 Elm Street.\n");
    const at = (where: object) => ({ is: "public", where }) as never;
    const said = (where: object) => w.states("disclosure", { printed: at(where) });
    const office = { office: "The clerk's counter" };
    for (const where of [
      { address: "the clerk's page" },
      { address: "https://ann:key@city.example.org/roll" },
      { office: " " },
    ])
      assert.equal(await w.filing(said(where), w.on(paper)), "text_malformed");
    const { filing } = await w.file(said(office), w.on(paper));
    assert.deepEqual((await w.shown(filing)).bars, []);
    const publicBy = async () => goes(await judge(w, { filing, as: "whole" })).file?.publicBy;
    assert.deepEqual(await publicBy(), { member: actor("ann"), where: office });
    // Whoever states the rest anew only repeats it; whoever names another place says it anew.
    const restate = async (states: FilingStated) => {
      const { seen } = await w.shown(filing, "bo");
      await w.done("bo", restateFiling, { filing, seen, states: states as never, why: "It says more.", copy: null });
    };
    await restate({ ...said(office), says: "Two of us worked for the Port." });
    assert.deepEqual(await publicBy(), { member: actor("ann"), where: office });
    const page = { address: "https://city.example.org/roll" };
    await restate(said(page));
    assert.deepEqual(await publicBy(), { member: actor("bo"), where: page });

    // Of an owner's own it is the owner's word, and one that can't be kept is not said.
    const owners = (where: object): ToPublish => ({
      ...{ document: paper, case: w.edition.case, by: actor("bo"), origin: null },
      printed: at(where),
    });
    assert.deepEqual(goes(await judge(w, owners(office))).file?.publicBy, { member: actor("bo"), where: office });
    assert.deepEqual(whyNot(await judge(w, owners({ office: "" }))), ["home_not_looked_for"]);
    // That an office gives it opens no private link to the original, where a copy goes in its place; the very link that a
    // member says is open to anybody is given.
    const link = "https://city.example.org/sign.png?sig=1";
    w.pages.set(link, { type: "image/png", body: SIGN });
    const photo = await w.fetchedAt(link);
    for (const place of [office, { address: link }]) {
      await w.done("ann", markPhoto, { document: photo, areas: [], lists: null, publicAt: place });
      await w.pass(1000);
      const { captured, file } = goes(await judge(w, { ...owners(office), document: photo } as ToPublish));
      assert.deepEqual([captured?.sealed, file?.publicBy], [true, { member: actor("ann"), where: place }]);
      assert.equal(captured?.origin.includes("a private link"), place === office);
      assert.equal(captured?.origin.includes("sig=1"), place !== office);
    }
    // The record's own finding goes before anybody's word.
    const open = { ...owners(office), document: await w.fetched("open", w.letter()) } as ToPublish;
    assert.equal(goes(await judge(w, open)).file?.publicBy, null);
  },
});
