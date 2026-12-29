// A filing as members see it: what keeps it from being published, whom it is shown to, and the pages of the team's
// own shelf.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { markPhoto } from "@civicsmith/slice-renditions";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS } from "@civicsmith/world-docket";
import {
  arrivalsToName,
  type DocketPageOf,
  type FilingShown,
  type FilingStated,
  filings,
  filingsOwed,
  readFiling,
} from "../../contract.ts";
import { type World, world } from "./world.ts";

const WORDS = { words: "A neighbor writes that the lease was never put to a vote.", drafted: null };
const none = { is: "none" } as const;
/** A picture of one point. */
const PHOTO = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="),
  (one) => one.charCodeAt(0),
);
/** Files it, and answers what bars it. */
async function bars(w: World, states: FilingStated, document: string | null): Promise<readonly string[]> {
  const { filing } = await w.file(states, w.on(document));
  return [...(await w.shown(filing)).bars].sort();
}
const list = (case_: string | null, over: object = {}) => ({
  case: case_,
  stands: null,
  after: null,
  limit: 50,
  ...over,
});

export const Cases = casesObject({
  // canon:41fn5w — A public "Reactions elsewhere" entry shows date, source, links and a summary in the team's words, never the article whole
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
  "a filing says everything that keeps it from being published for what it states": async (state, env) => {
    const w = await world(state, env);
    let pages = 0;
    const page = (saved = false) => w.fetched(`page-${++pages}`, w.letter(), saved);
    const saved = await page(true);
    const post = await page();
    assert.deepEqual(await bars(w, w.states("reaction"), post), ["archive_copy_missing", "summary_missing"]);
    const { filing } = await w.file(w.states("reaction", { summary: WORDS }), w.on(saved));
    const whole = await w.shown(filing);
    assert.deepEqual(whole.bars, []);
    assert.match(whole.archived ?? "", /^https:\/\/web\.archive\.org\//);
    assert.ok(whole.grade !== null);

    assert.deepEqual(await bars(w, w.states("disclosure"), null), []);
    // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
    // A page that anybody could open goes as it is, whatever is said of it or not.
    for (const is of [null, "to_cover", "private_list"] as const)
      assert.deepEqual(await bars(w, w.states("outcome", { printed: is && { is } }), await page()), []);
    // By a link that holds a key: nothing shows that it was public.
    const given = () => w.fetched(`page-${++pages}?sig=1`, w.letter());
    assert.deepEqual(await bars(w, w.states("disclosure", { printed: null }), await given()), ["home_not_looked_for"]);
    assert.deepEqual(await bars(w, w.states("disclosure", { printed: none }), await given()), []);
    assert.deepEqual(await bars(w, w.states("outcome", { printed: { is: "to_cover" } }), await given()), [
      "home_to_cover",
    ]);
    assert.deepEqual(await bars(w, w.states("outcome", { printed: { is: "private_list" } }), await given()), [
      "private_list",
    ]);
    // It is no redacted copy, so nothing in it is covered.
    assert.deepEqual(await bars(w, w.states("outcome", { printed: { is: "covered" } }), await given()), [
      "home_to_cover",
    ]);
    const copy = await w.redacted(await page(), "identity", "The page, the address left out.\n");
    const covered = await bars(w, w.states("outcome", { printed: { is: "covered" } }), copy);
    assert.equal(covered.includes("home_to_cover"), false);

    const letter = await w.read(w.letter());
    assert.deepEqual(await bars(w, w.states("response"), letter), []);
    const telling = w.states("response", { namesPrivatePerson: true, homeDetails: "not_to_show" });
    const tells = ["names_private_person", "tells_home_details"];
    assert.deepEqual(await bars(w, telling, await w.read(w.letter())), tells);
    const arrival = { came: "given", from: "a neighbor", where: null } as const;
    const nowhere = await w.read(w.letter(), { arrival });
    assert.deepEqual(await bars(w, w.states("response"), nowhere), ["origin_missing"]);
    assert.deepEqual(
      await bars(w, w.states("response", { origin: "A letter to the team" }), await w.read(w.letter())),
      [],
    );
  },

  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what a document holds of a standard that is sold bars a filing by its kind, and where it can't be told a member looks":
    async (state, env) => {
      const w = await world(state, env);
      const about: readonly string[] = ["holds_whole_standard", "holds_unfree_text", "standard_not_looked_for"];
      const text = w.letter();
      const kinds = [
        ["response", await w.read(text)],
        ["statement", await w.fetched("said", w.letter())],
        ["outcome", await w.fetched("came", w.letter())],
        ["disclosure", await w.fetched("told", w.letter())],
        ["reaction", await w.fetched("post", w.letter())],
      ] as const;
      const filed = new Map<string, string>();
      for (const [kind, document] of kinds) filed.set(kind, (await w.file(w.states(kind), w.on(document))).filing);
      const told = async (heldBack: boolean | null, whole: boolean | null) => {
        for (const [, document] of kinds) w.sold(document, { heldBack, whole });
        const { items } = await w.done("ann", filings, list(w.edition.case) as never);
        const owed = await filingsOwed(w.docket, await w.as("bo"), w.edition.case, null, 50);
        const bars = new Map([...items, ...owed.items].map((one) => [one.filing as string, one.bars]));
        return kinds.map(([kind]) => {
          const one = filed.get(kind) ?? "";
          const its = items.find(({ filing }) => filing === one)?.bars;
          assert.deepEqual(bars.get(one), its);
          return its?.filter((bar) => about.includes(bar)).join() ?? "not there";
        });
      };
      const [sent, unfree, untold] = about as [string, string, string];
      assert.deepEqual(await told(false, false), ["", "", "", "", ""]);
      // A quotation goes in what others said, however exact, and not in what the team adds.
      assert.deepEqual(await told(true, false), ["", "", unfree, unfree, ""]);
      assert.deepEqual(await told(true, null), [untold, untold, unfree, unfree, ""]);
      assert.deepEqual(await told(null, null), [untold, untold, untold, untold, ""]);
      assert.deepEqual(await told(true, true), [sent, sent, unfree, unfree, ""]);
      // Nobody is asked to look in a file that is out of use.
      await w.hold(text);
      assert.deepEqual((await told(true, true))[0], sent);
      assert.deepEqual((await told(null, null))[0], "");
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:yz1ber — There are no confidential docket entries
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "a filing says at each reading what became of its document": async (state, env) => {
    const w = await world(state, env);
    // Nobody has said who gave it, which bars what the team would add of it, and not what was sent to be shown.
    const text = w.letter();
    const letter = await w.read(text);
    const { filing: response } = await w.file(w.states("response"), w.on(letter));
    const { filing: disclosure } = await w.file(w.states("disclosure", { printed: none }), w.on(letter));
    assert.deepEqual((await w.shown(response)).bars, []);
    assert.ok((await w.shown(disclosure)).bars.includes("source_protected"));

    await w.limit(letter, [TIPS]);
    assert.deepEqual((await w.shown(response)).bars, ["document_limited"]);
    await w.hold(text);
    assert.deepEqual([...(await w.shown(response)).bars].sort(), ["document_limited", "document_not_in_use"]);

    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document: letter, ground, reason: "it may not be held" } as never);
    const gone = await w.shown(response, "bo");
    assert.deepEqual(gone.bars, ["document_gone"]);
    assert.deepEqual([gone.grade, gone.archived, gone.states?.reason], [null, null, "It answers what the case says."]);
    // It is seen by whoever could see the document as it last was.
    assert.equal(await w.refused("dee", readFiling, { filing: response }), "filing_unknown");
  },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "a photo that the team adds waits until a member checked it, and is covered only where its copy covers something":
    async (state, env) => {
      const w = await world(state, env);
      const photo = await w.brought(PHOTO, { name: "sign.png", mediaType: "image/png" });
      await w.settle();
      const { filing } = await w.file(w.states("disclosure", { printed: { is: "covered" } }), w.on(photo));
      const told = async () => (await w.shown(filing)).bars.filter((bar) => bar !== "source_protected").sort();
      assert.deepEqual(await told(), ["home_to_cover", "photo_unchecked"]);
      await w.done("ann", markPhoto, { document: photo, areas: [], lists: false, publicAt: null });
      assert.deepEqual(await told(), ["home_to_cover"]);
      const area = { box: [0, 0, 1, 1], shows: "person", reason: null } as const;
      await w.done("ann", markPhoto, { document: photo, areas: [area], lists: false, publicAt: null });
      assert.deepEqual(await told(), []);
    },

  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  // canon:eft97f — A response whose sender nobody recorded may be published, and the owner is told first that a withdrawal couldn't be seen
  "a response tells whether its sender withdrew it, with the day, or that this can't be told, and is owed all the same":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read(w.letter());
      const { filing } = await w.file(w.states("response"), w.on(document));
      const told = async () => {
        const { withdrawn, senderUntold, bars: barred, owed } = await w.shown(filing);
        return { withdrawn, senderUntold, barred, owed };
      };
      assert.deepEqual(await told(), { withdrawn: null, senderUntold: true, barred: [], owed: true });
      const { arrivals } = await w.done("ann", arrivalsToName, { document });
      const source = await w.gave(document, arrivals[0]?.at ?? "");
      assert.deepEqual(await told(), { withdrawn: null, senderUntold: false, barred: [], owed: true });
      await w.pass(DAY);
      await w.withdrew(source);
      const withdrawn = { withdrawn: w.today(), senderUntold: false, barred: ["sender_withdrew"], owed: true };
      await w.pass(DAY);
      assert.deepEqual(await told(), withdrawn);
      // Of anything but a response nothing is said of it.
      const { filing: other } = await w.file(w.states("statement"), w.on(await w.fetched("said", w.letter())));
      assert.equal((await w.shown(other)).senderUntold, false);
    },

  // canon:cn9keg — The docket has three shelves
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "the shelf is read in pages, newest first, without what rests on a document the caller may not see": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const made: string[] = [];
    const documents: string[] = [];
    for (const on of ["public", "record_only", "public", "record_only", "public"] as const) {
      const document = await w.fetched(`shelf-${made.length}`, w.letter());
      documents.push(document);
      made.push((await w.file(w.states("reaction", { where: { on } }), w.on(document))).filing);
    }
    const [one, two, three, four, five] = made as [string, string, string, string, string];
    await w.limit(documents[2] as string, [DUES]);
    /** What a member reads, page after page of two. */
    async function pages(who: "ann" | "bo" | "helper", over: object = {}): Promise<readonly (readonly string[])[]> {
      const all: string[][] = [];
      for (let after: string | null = null; ; ) {
        const page: DocketPageOf<FilingShown> = await w.done(who, filings, {
          ...list(w.edition.case, over),
          after,
          limit: 2,
        } as never);
        all.push(page.items.map(({ filing }) => filing));
        after = page.next;
        if (after === null) return all;
      }
    }
    assert.deepEqual(await pages("ann"), [[five, four], [three, two], [one]]);
    // Nothing tells that one was left out, a page that is short least of all.
    assert.deepEqual(await pages("bo"), [
      [five, four],
      [two, one],
    ]);
    assert.deepEqual(await pages("helper", { stands: "to_place" }), [[five, one]]);
    assert.equal(await w.refused("bo", readFiling, { filing: three }), "filing_unknown");
    assert.equal((await w.shown(five, "helper")).kind, "reaction");

    const { next } = await w.done("ann", filings, list(null, { limit: 1 }) as never);
    assert.equal(
      await w.refused("ann", filings, list(null, { after: next, stands: "placed" }) as never),
      "position_malformed",
    );
    assert.equal(await w.refused("ann", filings, list("CASE-2026-zzzzzzzzzzzzzzzz") as never), "case_unknown");
    assert.equal((await w.done("ann", filings, list(null, { limit: 0.5 }) as never)).items.length, 1);
  },
});
