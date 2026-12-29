// The links a page carries: what each is told as, the verdicts on the version it pointed at, the edges of the record
// that they are, and what the log of looks is told of; and what becomes of all this as a document is limited, opened,
// removed or has its address cut back.
import assert from "node:assert/strict";
import { addressServings, setDocumentEdge } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { dependentsOf, readBundle } from "@civicsmith/kernel-record";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { takeCopy } from "@civicsmith/workers-test/copies";
import {
  adjacentFrontier,
  captureAccounts,
  classifyLink,
  companionOf,
  documentStanding,
  linkFrontier,
  linksOf,
  linkVerdicts,
  registerWatchedReader,
  releaseDocuments,
  restoreDocuments,
  retireDocument,
  setAsideDocuments,
} from "../../contract.ts";
import { codeOf, DAY, DUES, MINUTE, TIPS, value, type Who, type World, world } from "./world.ts";

const SITE = "https://city.example.org";
const PAGE = `${SITE}/minutes/may`;
const PLAN = `${SITE}/plan`;

async function site(state: DurableObjectState, env: Parameters<typeof world>[1]) {
  const w = await world(state, env);
  w.stamping.answers = true;
  return w;
}
const linksIn = async (w: World, document: string, who: Who = "ann") =>
  (await w.done(who, linksOf, { document, after: null, limit: 200 })).items;
const verdictsOn = async (w: World, document: string, who: Who = "ann", index = 0) =>
  (await w.done(who, linkVerdicts, { document, index })).map((one) => [one.verdict, one.basis]);
/** The pages whose edges name a document, as a member sees them. */
const linking = async (w: World, document: Id<string>, who: Who = "ann") =>
  value(dependentsOf(w.record, await w.as(who), document))
    .filter(({ edge }) => edge.kind === w.linksTo && edge.status !== "severed")
    .map(({ from }) => from);
const captureOf = (w: World, document: Id<string>) => addressServings(w.hold, { document })[0]?.capture;

export const Cases = casesObject({
  // canon:2c79mb — Every link is put in one of four partitions
  // canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
  // canon:6ptqqv — Whether a deferred link's target is held is decided at read time
  // canon:07z5wt — Site furniture is a classification on a link, never a deletion
  "a page's links are told in its order, each with what is held for it now": async (state, env) => {
    const w = await site(state, env);
    const body =
      '<nav><a href="/">home</a></nav><img src="/seal.png"><a href="#votes">votes</a><a href="../plan?b=2&amp;a=1#top">plan</a>' +
      '<a href="/seal.png">seal</a><a href="mailto:clerk@example.org">write</a>';
    w.pages.set(`${SITE}/seal.png`, { type: "image/png", body: new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1]) });
    const page = await w.fetched("ann", PAGE, body);
    await w.settle();
    const all = await linksIn(w, page);
    assert.deepEqual(
      all.map((one) => [one.written, one.address, one.partition, one.refused, one.furniture.furniture, one.target]),
      [
        ["/", `${SITE}/`, "deferred", null, true, null],
        ["#votes", PAGE, "inside", null, false, page],
        ["../plan?b=2&a=1#top", `${SITE}/plan?a=1&b=2`, "deferred", null, false, null],
        ["/seal.png", `${SITE}/seal.png`, "alongside", null, false, null],
        ["mailto:clerk@example.org", null, "refused", "refused_scheme", false, null],
      ],
    );
    const first = await w.done("bo", linksOf, { document: page, after: null, limit: 3 });
    const rest = await w.done("bo", linksOf, { document: page, after: first.next, limit: 3 });
    assert.deepEqual([...first.items, ...rest.items], all);
    assert.equal(rest.next, null);

    // The target comes, spelled another way.
    const plan = await w.fetched("ann", `${SITE}/plan?a=1&b=2`, "the plan");
    assert.equal((await linksIn(w, page, "bo"))[2]?.target, plan);

    // A member says otherwise, and the system's word is kept for the next to say so.
    const said = { document: page, index: 0, furniture: false, reason: "It is what the page is about." };
    assert.equal(await w.refused("dee", classifyLink, said), "capability_missing");
    assert.equal(await w.refused("ann", classifyLink, { ...said, index: 9 }), "link_unknown");
    assert.equal(await w.refused("ann", classifyLink, { ...said, reason: " " }), "words_malformed");
    const told = await w.done("ann", classifyLink, said);
    assert.deepEqual([told.furniture, told.basis, told.by], [false, "member", "ann"]);
    assert.deepEqual((await linksIn(w, page, "bo"))[0]?.furniture, told);

    // Two that are longer than is told, and differ only after that.
    const long = `${SITE}/${"a".repeat(9000)}`;
    const two = await w.fetched("ann", `${PAGE}/long`, `<main><a href="${long}1">1</a><a href="${long}2">2</a></main>`);
    await w.settle();
    await w.done("ann", classifyLink, { ...said, document: two });
    assert.deepEqual(
      (await linksIn(w, two)).map((one) => [one.written, one.writtenCut, one.address, one.furniture.basis]),
      [
        [long.slice(0, 8192), true, `${long}1`, "member"],
        [long.slice(0, 8192), true, `${long}2`, null],
      ],
    );
    const after = `${"0".repeat(16)}${"00".repeat(200_000)}`;
    assert.equal(await w.refused("ann", linksOf, { document: two, after, limit: 1 }), "position_malformed");
  },

  // canon:07z5wt — Site furniture is a classification on a link, never a deletion
  "where nothing on a page is marked, a link that several of the site's pages carry is the site's": async (
    state,
    env,
  ) => {
    const w = await site(state, env);
    const bodyOf = (n: number) => `<div><a href="/all">all pages</a></div><p>${n}</p><a href="/only/${n}">one</a>`;
    const page = await w.fetched("ann", `${SITE}/1`, bodyOf(1));
    await w.bring("ann", `<!doctype html>${bodyOf(2)}`, { limitedTo: [TIPS] });
    await w.fetched("ann", `${SITE}/2`, `${bodyOf(2)}<p>x</p>`);
    await w.settle();
    const told = async () => (await linksIn(w, page)).map((one) => [one.furniture.furniture, one.furniture.basis]);
    assert.deepEqual(await told(), [
      [null, null],
      [null, null],
    ]);
    await w.fetched("ann", `${SITE}/3`, bodyOf(3));
    await w.settle();
    assert.deepEqual(await told(), [
      [true, "pages"],
      [false, "pages"],
    ]);
  },

  // canon:c3bj1m — Contemporaneity is established by four routes, strongest first
  // canon:216a0t — Whether the held target is the version the page pointed at has three answers
  // canon:59fezs — Verdicts are dated and appended, never overwritten
  // canon:nqys0w — A superseded link offers the capture the record holds, labeled as a different version
  "whether the version held is the one pointed at rests on the strongest that shows it": async (state, env) => {
    const w = await site(state, env);
    const watched: { answer: (from: Instant, to: Instant) => boolean | null } = { answer: () => null };
    value(
      registerWatchedReader(w.reviewing, (address, from, to) => (address === PLAN ? watched.answer(from, to) : null)),
    );
    assert.equal(codeOf(registerWatchedReader(w.reviewing, () => null)), "watched_reader_registered");
    w.stamping.answers = false;
    const page = await w.fetched("ann", PAGE, `<a href="/plan">plan</a>`);
    w.use(page, null);
    const served = addressServings(w.hold, { document: page })[0]?.at as Instant;
    w.wait(DAY);
    const after = await w.fetched("ann", PLAN, "the plan, as amended");
    await w.settle();
    assert.deepEqual(await verdictsOn(w, page), [["undetermined", null]]);

    watched.answer = (from) => (from === served ? false : null);
    w.use(after, null);
    await w.settle();
    assert.deepEqual((await verdictsOn(w, page)).at(-1), ["superseded", "watched"]);
    assert.equal((await linksIn(w, page))[0]?.target, after, "it offers what is held");
    // Nobody can tell of the watch any more, and what it showed stands.
    watched.answer = () => null;
    w.use(after, null);
    await w.settle();
    assert.equal((await verdictsOn(w, page)).length, 2);

    watched.answer = () => true;
    w.use(after, null);
    await w.settle();
    const all = await w.done("bo", linkVerdicts, { document: page, index: 0 });
    assert.deepEqual(
      all.map((one) => [one.verdict, one.basis, one.rests]),
      [
        ["undetermined", null, []],
        ["superseded", "watched", [captureOf(w, after)]],
        ["contemporaneous", "watched", [captureOf(w, after)]],
      ],
    );
    assert.deepEqual((await linksIn(w, page))[0]?.verdict, all.at(-1));

    // What a watch found changed on the way to a page is not what that page pointed at, though a timestamp stands over
    // it, and though the same bytes came back later.
    w.stamping.answers = true;
    await w.settle();
    w.wait(DAY);
    const second = await w.fetched("ann", `${PAGE}/second`, `<p>2</p><a href="/plan">plan</a>`);
    watched.answer = () => false;
    await w.settle();
    assert.deepEqual(await verdictsOn(w, second), [["undetermined", null]]);
    w.wait(DAY);
    assert.equal(await w.fetched("ann", PLAN, "the plan, as amended"), after);
    await w.settle();
    assert.deepEqual(await verdictsOn(w, second), [
      ["undetermined", null],
      ["superseded", "watched"],
    ]);

    // Nor where the change was found on the way to the page alone, and nobody can tell of what came after it.
    w.wait(DAY);
    const third = await w.fetched("ann", `${PAGE}/third`, `<p>3</p><a href="/plan">plan</a>`);
    const thirdServed = addressServings(w.hold, { document: third })[0]?.at as Instant;
    watched.answer = (_, to) => (to === thirdServed ? false : null);
    await w.settle();
    w.wait(DAY);
    assert.equal(await w.fetched("ann", PLAN, "the plan, as amended"), after);
    await w.settle();
    assert.deepEqual(await verdictsOn(w, third), [["undetermined", null]]);
  },

  // canon:c3bj1m — Contemporaneity is established by four routes, strongest first
  // canon:8fe7av — Showing a link's version by a web archive's copy is not built
  "the same bytes on either side show it, a timestamp shows it better, and an archive's copy never does": async (
    state,
    env,
  ) => {
    const w = await site(state, env);
    w.stamping.answers = false;
    const before = await w.fetched("ann", PLAN, "the plan");
    const page = await w.fetched("ann", PAGE, `<a href="/plan">plan</a>`);
    await w.settle();
    assert.deepEqual(await verdictsOn(w, page), [["undetermined", null]]);
    assert.equal(await w.fetched("ann", PLAN, "the plan"), before);
    const newest = await w.fetched("ann", PLAN, "the plan, as amended");
    await w.settle();
    assert.deepEqual((await verdictsOn(w, page)).at(-1), ["contemporaneous", "both_sides"]);
    assert.equal((await linksIn(w, page))[0]?.target, before, "not the newest, but the one pointed at");
    assert.deepEqual(await linking(w, before), [page]);
    assert.deepEqual(await linking(w, newest), []);

    w.stamping.answers = true;
    const other = `${SITE}/budget`;
    const stamped = await w.fetched("ann", other, "the budget");
    await w.settle();
    const later = await w.fetched("ann", `${PAGE}/later`, `<a href="/budget">budget</a>`);
    await w.settle();
    const [told] = await w.done("bo", linkVerdicts, { document: later, index: 0 });
    assert.deepEqual(
      [told?.verdict, told?.basis, told?.rests],
      ["contemporaneous", "timestamp", [captureOf(w, stamped)]],
    );
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:xaka4d — The references of every document are held as edges between documents
  // canon:gse9ge — Retirement is refused while a live edge cites the item
  "a link is an edge of the record once both are in use, and names nothing to who may not see it": async (
    state,
    env,
  ) => {
    const w = await site(state, env);
    const page = await w.fetched("ann", PAGE, `<a href="/plan">plan</a><a href="/lease">lease</a>`);
    await w.settle();
    const plan = await w.fetched("ann", PLAN, "the plan, as posted");
    w.use(plan, "awaiting_scan");
    await w.settle();
    assert.deepEqual(await linking(w, plan), []);
    w.use(plan, null);
    await w.settle();
    assert.deepEqual(await linking(w, plan), [page]);

    // A page of a project's own may name what is open, or its own.
    const own = await w.bring("ann", `<!doctype html><a href="${PLAN}">plan</a><a href="${SITE}/lease">x</a>`, {
      limitedTo: [TIPS],
    });
    await w.settle();
    assert.deepEqual([...(await linking(w, plan))].sort(), [page, own].sort());
    assert.deepEqual(await linking(w, plan, "cy"), [page]);

    const release = { documents: [{ document: plan, seen: null }], reason: "I read it.", alike: null };
    await w.done("ann", releaseDocuments, release);
    // Cy may not see the page of the other project, whose link goes all the same.
    await w.done("cy", retireDocument, { document: plan, reason: "The clerk withdrew it." });
    await w.settle();
    assert.deepEqual(await linking(w, plan), []);
    const { fields } = value(readBundle(w.record, await w.as("ann"), own));
    assert.equal(fields.reeval_pending, false, "a page that only linked to it is marked by nothing");
    w.use(plan, null);
    await w.settle();
    assert.deepEqual(await linking(w, plan), [], "one that is retired is named by no link again");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:vw1p27 — A link the source made is kept apart from a citation a member makes
  "a page that is limited goes on linking to what is open, for those alone who may see it": async (state, env) => {
    const w = await site(state, env);
    const plan = await w.fetched("ann", PLAN, "the plan");
    const own = await w.bring("ann", `<!doctype html><a href="${PLAN}">plan</a><a href="b">b</a>`);
    await w.settle();
    assert.deepEqual(await linking(w, plan, "cy"), [own]);
    // It came with no address, so where a link leads that leans on one can't be told.
    const [, leaning] = await linksIn(w, own);
    assert.deepEqual([leaning?.address, leaning?.refused], [null, "unresolvable"]);
    value(await w.limit("ann", [own], [TIPS]));
    await w.settle();
    assert.deepEqual([await linking(w, plan, "cy"), await linking(w, plan, "bo")], [[], [own]]);
    assert.equal((await linksIn(w, own, "bo"))[0]?.target, plan);
    assert.equal(codeOf(await w.ask("cy", linksOf, { document: own, after: null, limit: 9 })), "document_unknown");
    await w.open("ann", [own]);
    await w.settle();
    assert.deepEqual(await linking(w, plan, "cy"), [own]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a page's link keeps nobody from limiting what it leads to, not even one they may not see": async (state, env) => {
    const w = await site(state, env);
    const given = await w.bring("cy", "a clerk's own notes");
    const pages = [
      await w.bring("ann", "<!doctype html>tips", { limitedTo: [TIPS] }),
      await w.bring("ann", "<!doctype html>dues", { limitedTo: [DUES] }),
    ] as const;
    for (const page of pages)
      await w.inOne("ann", (tx, ctx) => {
        setDocumentEdge(w.hold, tx, ctx, page, w.linksTo, given, true, null);
        return { ok: true, value: true } as const;
      });
    assert.deepEqual(await linking(w, given, "cy"), [pages[1]]);
    value(await w.limit("cy", [given], [DUES]));
    assert.deepEqual(await linking(w, given), [pages[1]]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a page shared with more projects names what isn't until that is shared too": async (state, env) => {
    const w = await site(state, env);
    const plan = await w.fetched("ann", PLAN, "the plan");
    const page = await w.fetched("ann", PAGE, '<a href="/plan">plan</a>');
    await w.settle();
    await w.restrict(page, [TIPS]);
    await w.restrict(plan, [TIPS]);
    assert.deepEqual(await linking(w, plan), [page]);
    await w.open("ann", [page], [DUES]);
    await w.settle();
    assert.deepEqual(await linking(w, plan), [], "Cy would read there what is kept from them");
    await w.open("ann", [plan], [DUES]);
    await w.settle();
    assert.deepEqual(await linking(w, plan, "cy"), [page]);

    // Shared together, they go on as they were, and no history tells that anything was done.
    const [led, leading] = [`${SITE}/led`, `${SITE}/leading`];
    const pair = [
      await w.fetched("ann", led, "led"),
      await w.fetched("ann", leading, '<a href="/led">led</a>'),
    ] as const;
    await w.settle();
    for (const one of pair.toReversed()) await w.restrict(one, [TIPS]);
    const ann = await w.as("ann");
    const version = () => value(readBundle(w.record, ann, pair[1])).version;
    const before = version();
    await w.open("ann", pair, [DUES]);
    await w.settle();
    assert.deepEqual([await linking(w, pair[0], "cy"), version()], [[pair[1]], before]);
  },

  // canon:0jk819 — The frontier has two sources: derived and authored
  // canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
  "the log is told of what held pages link to, and of what lies beside a held document": async (state, env) => {
    const w = await site(state, env);
    w.index.originals = [PAGE, `${SITE}/minutes/june`, `${SITE}/minutes/april`];
    w.index.stands = "unreachable";
    const page = await w.askedFor("ann", PAGE, '<a href="/plan">plan</a><a href="/a">a</a>');
    await w.bring("ann", `<!doctype html><a href="${SITE}/secret">s</a><a href="${PLAN}">p</a>`, { limitedTo: [TIPS] });
    await w.settle();
    const [linked, beside] = [linkFrontier(w.reviewing), adjacentFrontier(w.reviewing)];
    const read = async (source: typeof linked, who: Who, limit = 10) => {
      const found: (readonly [string, string | null])[] = [];
      for (let after: string | null = null; ; ) {
        const part: { items: readonly { subject: unknown; foundIn: string | null }[]; next: string | null } = value(
          source.page(await w.as(who), after, limit),
        );
        for (const one of part.items) found.push([(one.subject as { address: string }).address, one.foundIn]);
        if (part.next === null) return found;
        after = part.next;
      }
    };
    assert.deepEqual(await read(linked, "cy", 1), [
      [`${SITE}/a`, page],
      [PLAN, page],
    ]);
    assert.deepEqual(
      (await read(linked, "bo", 2)).map(([address]) => address),
      [`${SITE}/a`, PLAN, `${SITE}/secret`],
    );
    const subject = (address: string) => ({ kind: "address", address }) as const;
    const known = async (who: Who) =>
      value(linked.known(await w.as(who), [subject(`${SITE}/secret`), subject(PLAN)])).map((one) => one !== null);
    assert.deepEqual(
      [await known("cy"), await known("bo")],
      [
        [false, true],
        [true, true],
      ],
    );
    w.use(page, "awaiting_scan");
    assert.deepEqual(await read(linked, "cy"), []);
    w.use(page, null);

    // The archive answers only later, and is asked no more once its index was read whole.
    assert.deepEqual(await read(beside, "cy"), []);
    // A member meets the page again in a call of their own, and it is read by the act that captured it.
    assert.equal(await w.fetchedAs("ann", PAGE), page);
    w.index.stands = null;
    await w.pass(2 * 60 * MINUTE);
    assert.deepEqual(await read(beside, "cy"), [
      [`${SITE}/minutes/april`, page],
      [`${SITE}/minutes/june`, page],
    ]);
    const asked = w.sent.length;
    w.use(page, null);
    await w.pass(DAY);
    assert.deepEqual(
      w.sent.slice(asked).filter((one) => one.address.includes("/cdx/")),
      [],
    );
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:59fezs — Verdicts are dated and appended, never overwritten
  // canon:m3nb22 — A count is a disclosure
  "what is removed takes with it all that was said and worked out of it, and a verdict that rested on it leaves no gap and is told to nobody":
    async (state, env) => {
      const w = await site(state, env);
      const plan = await w.fetched("ann", PLAN, "the plan");
      await w.settle();
      const page = await w.fetched("ann", PAGE, `<a href="/plan">plan</a><a href="/x">x</a>`);
      await w.settle();
      await w.done("ann", classifyLink, { document: page, index: 1, furniture: true, reason: "It is a footer." });
      await w.done("bo", setAsideDocuments, { documents: [plan], reason: "Not needed." });
      await w.account("ann", plan, "I saved it.");
      assert.deepEqual(await verdictsOn(w, page), [["contemporaneous", "timestamp"]]);
      await w.expunge(plan);
      assert.deepEqual(await verdictsOn(w, page), []);
      // The verdict is the page's and stays with it: its number leaves no gap, and of the plan it has the bare id.
      const copy = takeCopy(kernelStore, state, w.store, "@civicsmith/slice-export");
      const rowsOf = (name: string) => Object.entries(copy.rows).find(([table]) => table.endsWith(name))?.[1] ?? [];
      assert.deepEqual(
        [rowsOf("verdict"), rowsOf("verdict_rests")].map((rows) => rows.map((row) => [row.document, Number(row.n)])),
        [[[page, 1]], [[page, 1]]],
      );
      assert.deepEqual(
        rowsOf("verdict_rests").map((row) => [row.held, row.capture]),
        [[plan, null]],
      );
      await w.settle();
      assert.deepEqual(await verdictsOn(w, page), [], "judged anew, it is told to nobody still");
      const [link] = await linksIn(w, page);
      assert.deepEqual([link?.target, link?.verdict], [null, null]);
      assert.equal(await w.refused("ann", captureAccounts, { document: plan }), "document_unknown");
      await w.settle();
      await w.expunge(page);
      await w.settle();
      assert.equal(codeOf(await companionOf(w.reviewing, await w.as("ann"), page)), "document_unknown");
      assert.deepEqual(await w.filesDerived(), []);
      assert.deepEqual(value(linkFrontier(w.reviewing).page(await w.as("ann"), null, 9)).items, []);
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a page whose address was cut back keeps its own words, and nothing of what was cut": async (state, env) => {
    const w = await site(state, env);
    const paid = `${SITE}/search/the-mayor/results?q=lease`;
    const kept = `${SITE}/search`;
    w.index.originals = [`${SITE}/search/the-mayor/other`];
    w.pages.set(`${SITE}/search/the-mayor/seal.png`, {
      type: "image/png",
      body: new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1]),
    });
    const page = await w.fetched(
      "ann",
      paid,
      '<img src="seal.png"><a href="item/1">one</a><a href="/plan">plan</a><a href="?q=lease&amp;page=2">next</a><a href="#top">top</a>',
    );
    await w.settle();
    const linker = await w.fetched("ann", PAGE, `<a href="${paid.replace("&", "&amp;")}">found</a>`);
    await w.settle();
    assert.equal((await linksIn(w, page))[0]?.address, `${SITE}/search/the-mayor/item/1`);
    const [found] = await linksIn(w, linker);
    assert.deepEqual([found?.target, found?.verdict?.basis], [page, "timestamp"]);
    await w.done("bo", setAsideDocuments, { documents: [page], reason: ` ${paid} ` });
    await w.done("bo", restoreDocuments, { documents: [page], reason: `It is ${paid}.` });

    await w.cutBack(page, kept);
    await w.settle();
    const links = await linksIn(w, page);
    assert.deepEqual(
      links.map((one) => [one.written, one.address, one.partition, one.refused]),
      [
        ["item/1", null, "refused", "unresolvable"],
        ["/plan", PLAN, "deferred", null],
        ["?q=lease&page=2", null, "refused", "unresolvable"],
        ["#top", kept, "inside", null],
      ],
    );
    const shown = value(await companionOf(w.reviewing, await w.as("bo"), page));
    assert.ok(!shown.html.includes("the-mayor") && !shown.html.includes("address-not-known"), shown.html);
    const [led] = await linksIn(w, linker);
    assert.deepEqual([led?.target, led?.verdict], [null, null], "no link leads to it from then on");
    assert.deepEqual(await verdictsOn(w, linker), []);
    // Words that are the address alone are cut with it, and a sentence that holds it is its author's.
    const [standing] = await w.done("bo", documentStanding, { documents: [page] });
    const said = (standing ?? []).flatMap((one) => ("reason" in one ? [one.reason] : []));
    assert.deepEqual(said.slice(-2), [kept, `It is ${paid}.`]);
    const { items } = value(linkFrontier(w.reviewing).page(await w.as("bo"), null, 50));
    assert.ok(items.every((one) => one.foundIn !== page || !JSON.stringify(one).includes("the-mayor")));
  },
});
