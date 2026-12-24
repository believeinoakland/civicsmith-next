import assert from "node:assert/strict";
import type { FormatKey } from "@civicsmith/found-formats";
import type { FirstFacts } from "@civicsmith/found-reading";
import { arrivalsOf, captureAddress } from "@civicsmith/intake-capture";
import { beginOwnBrowserFetch, OWN_BROWSER_COSTS } from "@civicsmith/intake-fetch";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, SCHEDULER, TIPS } from "@civicsmith/world";
import { capturingOf, limit } from "@civicsmith/world/intake-capture";
import { pagesOf } from "@civicsmith/world/intake-fetch";
import type * as C from "../../contract.ts";
import { compareCaptures, contentOf, contentRead, kindsTold } from "../../contract.ts";
import { putUnread } from "../../src/body.ts";
import { judgeComplete } from "../../src/coverage.ts";
import { judgeProfile, kindEnded, readersNewer, readKind } from "../../src/kinds/index.ts";
import { judge, jurisdictionOf, kindsOf, sourceOf } from "../../src/kinds/judging.ts";
import { isMembersAct, type Source } from "../../src/kinds/source.ts";
import { contentRow, putContent } from "../../src/names.ts";
import { claim, finish, owe, turnsDue } from "../../src/queue.ts";
import { partUnread } from "../../src/reading/pages.ts";
import { textHeld } from "../../src/standing.ts";
import { State } from "../../src/state.ts";
import { type BodyOf, type NewUnit } from "../../src/units.ts";
import { accept } from "../../src/values.ts";
import { came, landed, type Own, paragraph, world } from "./world.ts";

const PLACE = "https://city.example.org/officers";
const COURT = "https://court.marlow-county.example/case/1";

// ---- a document with its text landed by hand, and its kind read ----

const bodyOf = (w: Own, document: string): BodyOf => {
  const held = textHeld(State.of(w.acquiring), document);
  return held.ok ? held.value : assert.fail(held.code);
};
const first = (format: FormatKey): FirstFacts => ({
  detection: { ok: true, format, variant: null, by: "content", declared: "none" } as never,
  ...{ title: null, head: null, pageCount: null, notes: [] },
});
const paragraphs = (text: string, machine = false): readonly NewUnit[] =>
  text
    .split("\n")
    .map((line, i) =>
      paragraph(
        i,
        line,
        machine ? { producers: [{ tier: 3, program: "ocr-worker", build: "o", engine: "e", version: "1" }] } : {},
      ),
    );
/** A claim on a piece of work of the document's, as the ladder holds one while it reads. */
function claimed(state: State, document: Id<string>) {
  state.transact(null, (tx) => accept(owe(state, tx, { document, kind: "first" }) ?? true));
  for (const work of turnsDue(state, "reading")) {
    const held = claim(state, work);
    if (held?.document === document) return held;
  }
  return assert.fail("nothing of the document is due");
}
/** Lands a text and has its kind read as a reading's end does. */
async function readWhole(
  w: Own,
  document: Id<string>,
  units: readonly NewUnit[],
  more: { readonly format?: FormatKey; readonly lost?: boolean; readonly spent?: boolean } = {},
): Promise<void> {
  const state = State.of(w.acquiring);
  const ctx = (await w.as(SCHEDULER)) as CallContext;
  const [arrival] = arrivalsOf(capturingOf(w), document);
  landed(w, document, units, { capture: sha256(`${document} ${arrival?.at}`) });
  const of = bodyOf(w, document);
  const text = { document: units.map((one) => one.text).join("\n") };
  const profile = await judgeProfile(state, ctx, of.document, first(more.format ?? "text"), { text, scope: null });
  state.transact(null, (tx) => {
    putContent(tx, of, { profile, content: null, run: 0, madeBy: null });
    const item = partUnread({
      ...{ code: "part-unreadable", textLost: true, apart: false, misses: [] },
      ...{ part: null, at: null, detail: null, count: null },
    });
    if (more.lost === true) putUnread(tx, of, [{ seq: 99, ...item }]);
    judgeComplete(state, tx, document);
    return accept(true);
  });
  const held = claimed(state, document);
  const read = await readKind(state, ctx, held, of, more.spent === true);
  assert.ok(read !== null && read !== "unreachable");
  state.transact(null, (tx) => {
    kindEnded(state, tx, ctx, of, read);
    return accept(finish(state, tx, held) ?? true);
  });
}
/** A text file a member was given, said to be published at an address. */
const posted = (w: Own, text: string, address = PLACE, mediaType = "text/plain"): Promise<Id<string>> =>
  came(w, text, mediaType, { arrival: { came: "given", from: "the clerk", where: { address } } });
/** A page as the team's browser is served it now, not signed in. */
async function fetched(w: Own, address: string, body: string): Promise<Id<string>> {
  pagesOf(w).set(address, { type: "text/html", body: new TextEncoder().encode(body) });
  const ended = await w.done("ann", captureAddress, {
    ...{ address, page: "as_served", archiveSave: "declined", signIn: null },
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
  });
  await w.settle();
  return ended.outcome === "captured" ? ended.document : assert.fail(ended.outcome);
}
/** A page a member brought from their own browser. */
async function fromBrowser(w: Own, address: string, page: string): Promise<Id<string>> {
  const { ticket } = await w.done("ann", beginOwnBrowserFetch, {
    address: address as never,
    costsShown: OWN_BROWSER_COSTS,
  });
  return came(w, page, "text/html", {
    arrival: { came: "own_browser", ticket, means: "saved_file", signedInAs: "member" },
  });
}
const told = async (w: Own, document: Id<string>, who: Parameters<Own["as"]>[0] = "ann") =>
  kindsTold(w.acquiring, await w.as(who), [document])[0];
const content = (w: Own, document: string, who: Parameters<Own["done"]>[0] = "ann") =>
  w.done(who, contentOf, { document, after: null, limit: 200 });

const OFFICERS = [
  ...["List of Officers", "Ann Ash, Town Reeve", "Bo Birch, Harbour Master", "Cy Cole, Deputy Clerk"],
  ...["Dee Dale, Harbour Master", "Eve Elm, Deputy Clerk", "Fay Fir, Deputy Clerk", "Gus Gum, Harbour Master"],
];
const roster = (...more: readonly string[]): string => [...OFFICERS, ...more].join("\n");
const row = (date: string, words: string, filer: string): string =>
  `<tr><td>${date}</td><td>${words}</td><td>${filer}</td><td>Pleading</td><td><a href="${COURT}?paid=1">View</a></td></tr>`;
const register = (...rows: readonly string[]): string =>
  `<!doctype html><html><head><title>Case</title></head><body><dl><dt>Case Number</dt><dd>RG-2027-001</dd><dt>Case Title</dt><dd>Ash v. Birch</dd></dl><h2>Parties</h2><table><tr><th>Name</th><th>Role</th></tr><tr><td>Ann Ash</td><td>Plaintiff</td></tr></table><h2>Register of Actions</h2><table><tr><th>Date</th><th>Description</th><th>Filed by</th><th>Type</th><th>Document</th></tr>${rows.join("")}</table></body></html>`;
const COMPLAINT = row("01/05/2027", "Complaint filed, call (510) 555-0134", "Ann Ash");
const ANSWER = row("01/09/2027", "Answer filed", "Bo Birch");
const REGISTER_WORDS =
  "Case Number\nRG-2027-001\nCase Title\nAsh v. Birch\nComplaint filed, call (510) 555-0134\nAnswer filed";

export const Cases = casesObject({
  "a roster is named line by line at its places, without telephone numbers, to whoever may see it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await came(w, roster("Hal Holly, on call (510) 555-0134"), "text/plain");
    landed(w, document, paragraphs(roster()));
    assert.equal(await w.refused("ann", contentOf, { document, after: null, limit: 5 }), "text_waiting");
    await readWhole(w, document, paragraphs(roster("Hal Holly, on call (510) 555-0134"), true));
    const read = await content(w, document);
    assert.equal(read.type, "staff_roster");
    assert.equal(read.why, null);
    assert.equal(read.factsMachineRead, true);
    assert.equal(read.items.length, 8);
    const [ann] = read.items;
    assert.equal(ann?.facts.title, "Town Reeve");
    assert.deepEqual(ann?.places, [{ kind: "doc-para", ref: "¶2", para: 1 }]);
    assert.equal(ann?.machineRead, true);
    const last = read.items.at(-1);
    assert.doesNotMatch(JSON.stringify(read), /555/);
    assert.deepEqual(last?.facts.leftOut, ["phone"]);
    const kind = await told(w, document);
    assert.ok(typeof kind === "object" && kind !== null);
    assert.equal(kind.kind.type, "staff_roster");
    assert.equal(kind.entries, "read");
    // Read again after a stop, it comes to the same.
    await readWhole(w, document, paragraphs(roster("Hal Holly, on call (510) 555-0134"), true));
    assert.equal((await content(w, document)).items.length, 8);

    await limit(w, document, [TIPS]);
    assert.equal(await w.refused("dee", contentOf, { document, after: null, limit: 5 }), "document_unknown");
    assert.equal(await told(w, document, "dee"), null);
    const asked = { document, after: null, limit: 5 };
    assert.deepEqual(contentRead(w.acquiring, await w.as("dee"), asked), { ok: false, code: "document_unknown" });
  },

  "an account-gated register is read as one where it came by a member's act, and is a plain page where not": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const page = register(COMPLAINT, ANSWER);
    const units = paragraphs(REGISTER_WORDS);
    const publicly = await fetched(w, COURT, page);
    await readWhole(w, publicly, units, { format: "html" });
    const plain = await content(w, publicly);
    assert.deepEqual([plain.type, plain.why, plain.items], [null, "no_reader", []]);

    const own = await fromBrowser(w, COURT, register(COMPLAINT, ANSWER, row("01/12/2027", "Hearing held", "Clerk")));
    await readWhole(w, own, units, { format: "html" });
    const read = await content(w, own);
    assert.equal(read.type, "ecourt_roa");
    assert.equal(read.items.filter(({ kind }) => kind === "register_entry").length, 3);
    // Neither a telephone number nor the page's address, which a paid page's own links repeat.
    assert.doesNotMatch(JSON.stringify(read), /555|marlow-county/);
    assert.deepEqual(read.items.find(({ kind }) => kind === "party")?.key, null);

    // Fetched for the member signed in, the same page is the same register; unattended or not signed in, it isn't.
    const signedIn = { came: "fetched", by: "ann" as never, signedIn: true } as const;
    assert.equal(isMembersAct([{ ...signedIn, signedIn: false }, signedIn]), true);
    for (const other of [{ signedIn: false }, { signedIn: null }, { by: null }, { came: "given" as const }])
      assert.equal(isMembersAct([{ ...signedIn, ...other }]), false);
    const own_ = State.of(w.acquiring);
    const source = await sourceOf(own_, await w.as("ann"), bodyOf(w, publicly), "html");
    assert.ok(source !== null && source !== "unreachable");
    const format = contentRow(own_, bodyOf(w, publicly))?.profile.format as C.DocumentProfile["format"];
    for (const memberCapture of [true, false]) {
      const given: Source = { ...source, origin: { ...source.origin, memberCapture } };
      assert.equal((await judge(own_, given, format)).kind?.type.key ?? null, memberCapture ? "ecourt_roa" : null);
      const kind = kindsOf(given, jurisdictionOf(own_)).find(({ type }) => type.key === "ecourt_roa");
      assert.equal((await kind?.read?.(given, jurisdictionOf(own_)))?.ok, memberCapture);
    }
  },

  "two registers of one address are compared by their entries only where both came by a member's act": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const units = paragraphs(REGISTER_WORDS);
    const before = await fromBrowser(w, COURT, register(COMPLAINT, ANSWER));
    const after = await fromBrowser(w, COURT, register(COMPLAINT));
    for (const one of [before, after]) await readWhole(w, one, units, { format: "html" });
    const changed = await w.done("ann", compareCaptures, { before, after });
    assert.equal(changed.type, "ecourt_roa");
    // The page doesn't say that it holds the whole register, so an entry not there is not told as gone.
    assert.deepEqual(
      changed.changes.map(({ type }) => type),
      ["possibly_delisted"],
    );
    assert.doesNotMatch(JSON.stringify(changed), /555/);

    const publicly = await fetched(w, COURT, register(ANSWER));
    await readWhole(w, publicly, units, { format: "html" });
    const plain = await w.done("ann", compareCaptures, { before, after: publicly });
    assert.deepEqual([plain.type, plain.changes.map(({ type }) => type)], [null, ["substance_changed"]]);
  },

  "an entry is told as gone only of lists read whole, and sameness only where nothing is missing": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const long = roster("Hal Holly, Deputy Clerk");
    const [before, after, alike, partly] = [
      await posted(w, long),
      await posted(w, roster()),
      await posted(w, `${long} `),
      await posted(w, `${roster()} `),
    ];
    const compare = (one: string, other: string) => w.done("ann", compareCaptures, { before: one, after: other });
    assert.equal((await compare(before, before)).verdict, "identical");
    await readWhole(w, before, paragraphs(long));
    if (textHeld(State.of(w.acquiring), after).ok === false)
      assert.equal(await w.refused("ann", compareCaptures, { before, after }), "text_waiting");
    await readWhole(w, after, paragraphs(roster()));
    await readWhole(w, alike, paragraphs(long));
    await readWhole(w, partly, paragraphs(roster()), { lost: true });

    const gone = await compare(before, after);
    assert.equal(gone.type, "staff_roster");
    assert.equal(gone.changes.length, 1);
    assert.match(gone.changes[0]?.type ?? "", /delisted/);
    assert.equal(gone.confirmed?.kind, "type_confirmed");
    const same = await compare(before, alike);
    assert.deepEqual([same.verdict, same.meaningful], ["unchanged", false]);

    const kind = await told(w, partly);
    assert.equal(typeof kind === "object" && kind?.entries, "in_part");
    const inPart = await compare(before, partly);
    assert.deepEqual(
      inPart.changes.map(({ type }) => type),
      ["substance_changed"],
    );
    const unknown = await compare(after, partly);
    assert.deepEqual([unknown.verdict, unknown.meaningful, unknown.confirmed], ["undetermined", null, null]);

    const elsewhere = await posted(w, "Elsewhere.", "https://city.example.org/other");
    assert.equal(await w.refused("ann", compareCaptures, { before, after: elsewhere }), "addresses_differ");
    const hidden = await came(w, "Not for all.", "text/plain");
    await limit(w, hidden, [TIPS]);
    assert.equal(await w.refused("dee", compareCaptures, { before, after: hidden }), "document_unknown");
  },

  "pictures read in both whose words differ are never told as unchanged, nor as nothing that matters": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const shows = (words: string) =>
      paragraph(0, words, {
        order: [0, 1, 0],
        kind: "picture-words",
        place: { kind: "image", ref: "image 1", part: sha256("a chart"), citedAs: "text" } as never,
      });
    const read = async (text: string, words: string): Promise<Id<string>> => {
      const document = await posted(w, text);
      await readWhole(w, document, [...paragraphs(text.trimEnd()), shows(words)]);
      return document;
    };
    const compare = async (before: string, after: string) => {
      const { verdict, meaningful } = await w.done("ann", compareCaptures, { before, after });
      return [verdict, meaningful];
    };
    const before = await read(roster(), "Parks 40%");
    assert.deepEqual(await compare(before, await read(`${roster()} `, "Parks 40%")), ["unchanged", false]);
    assert.deepEqual(await compare(before, await read(`${roster()}  `, "Parks 60%")), ["undetermined", null]);
    // The list is as it was, and only the words above it changed.
    const headed = `The ${roster()}`;
    assert.deepEqual(await compare(before, await read(headed, "Parks 40%")), ["routine", false]);
    assert.deepEqual(await compare(before, await read(`${headed} `, "Parks 60%")), ["undetermined", null]);
  },

  "what rests on a machine's reading says so in every change": async (state, env) => {
    const w = world(state, env);
    const long = roster("Hal Holly, Deputy Clerk");
    const before = await posted(w, long);
    const after = await posted(w, roster());
    await readWhole(w, before, paragraphs(long, true));
    await readWhole(w, after, paragraphs(roster()));
    const { changes, confirmed } = await w.done("ann", compareCaptures, { before, after });
    assert.equal(changes[0]?.detail.machineRead, true);
    assert.equal((confirmed?.detail as { machineRead?: boolean }).machineRead, true);
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  "a web page's agenda is told by the page's own words, but for a street, and a reader that never ended failed": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const items = ["Fence at 100 Quay Street, for Bo Birch", "Lease of the shed"].flatMap((subject, i) => [
      ...[`M12${i}/27`, `Matter: ${subject}`, "Proposal: Approve it", "Submitted by: Harbour Office"],
    ]);
    const words = ["Order Paper", "Attendance Check", ...items, "Order Paper", "Sheet 2", "Order Paper"];
    const page = `<html><body><main>${words.map((line) => `<p>${line}</p>`).join("")}</main></body></html>`;
    const document = await posted(w, page, PLACE, "text/html");
    await readWhole(w, document, paragraphs(words.join("\n")), { format: "html" });
    const read = await content(w, document);
    assert.equal(read.type, "meeting_agenda");
    assert.deepEqual(
      read.items.map(({ key }) => key),
      ["M120/27", "M121/27"],
    );
    assert.doesNotMatch(JSON.stringify(read), /Quay/);
    assert.deepEqual(
      read.items.flatMap(({ facts }) => facts.leftOut ?? []),
      ["street_address"],
    );
    assert.equal(readersNewer(State.of(w.acquiring), document), false);
    // The assistant is given no more than it may hold, and is told what it isn't given.
    const asked = await content(w, document, aiIn(TIPS));
    assert.equal(asked.items.length, 2);

    await readWhole(w, document, paragraphs(words.join("\n")), { format: "html", spent: true });
    const spent = await content(w, document);
    assert.deepEqual([spent.type, spent.why, spent.items], ["meeting_agenda", "reader_failed", []]);
    const kind = await told(w, document);
    assert.equal(typeof kind === "object" && kind?.entries, "reader_failed");
    // Another version of a reader may be the one that ends it.
    const own = State.of(w.acquiring);
    assert.equal(readersNewer(own, document), false);
    const row_ = contentRow(own, bodyOf(w, document)) ?? assert.fail("it was judged");
    const gave_up = row_.madeBy?.gave_up?.replace(/:\d+/, ":0") ?? assert.fail("what it was given up with is kept");
    own.transact(null, (tx) => {
      putContent(tx, bodyOf(w, document), { ...row_, madeBy: { ...row_.madeBy, gave_up } });
      return accept(true);
    });
    assert.equal(readersNewer(own, document), true);
  },

  "a system's list, a calendar, a budget's lines and a financial report are each read by their own reader": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const events = "https://webapi.legistar.com/v1/ellery/events";
    const event = { EventId: 7, EventBodyId: 1, EventBodyName: "Harbour Board", EventDate: "2027-01-05T00:00:00" };
    const list = await posted(w, JSON.stringify([event]), events, "application/json");
    await readWhole(w, list, paragraphs(JSON.stringify([event])), { format: "json" });
    const listed = await content(w, list);
    assert.deepEqual([listed.type, listed.items[0]?.key], ["legistar_events", "legistar:event:7"]);
    assert.doesNotMatch(JSON.stringify(listed), /webapi/);
    const one = await posted(w, JSON.stringify(event), `${events}/7`, "application/json");
    await readWhole(w, one, paragraphs(JSON.stringify(event)), { format: "json" });
    const single = await told(w, one);
    assert.deepEqual(typeof single === "object" && [single?.kind.watching, single?.entries], ["substance", null]);

    const sitting = (i: number): string =>
      `<tr><td>Harbour Board</td><td>1/${i}/2027</td><td><a href="MeetingDetail.aspx?ID=10${i}&GUID=A${i}">Meeting details</a></td><td><a href="View.ashx?M=A&ID=10${i}&GUID=B${i}">Order Paper</a></td></tr>`;
    const calendar = `<html><body><p>Period Selector</p><table><tr><th>Body</th><th>Date</th><th>Order Paper</th><th>Proceedings</th></tr>${[5, 6].map(sitting).join("")}</table></body></html>`;
    const months = await posted(w, calendar, "https://city.example.org/sittings", "text/html");
    await readWhole(w, months, paragraphs("Period Selector\nHarbour Board\t1/5/2027\nHarbour Board\t1/6/2027"), {
      format: "html",
    });
    const meetings = await content(w, months);
    assert.deepEqual([meetings.type, meetings.items.length], ["meeting_calendar", 2]);

    const csv = "Ledger,Cost Centre,Service,Service Code,Sum\n101-01,2000,Harbour,H1,500\n101-01,2000,Harbour,H1,600\n";
    const lines = await posted(w, csv, "https://city.example.org/lines.csv", "text/csv");
    const rows = paragraph(0, csv.trim().replaceAll(",", "\t"), {
      ...{ kind: "sheet-rows", lineRows: [1, 2, 3], order: [0, 0, 0] },
      place: { kind: "sheet-range", ref: "A1:E3", sheet: "", range: "A1:E3" } as never,
    });
    await readWhole(w, lines, [rows], { format: "delimited" });
    const budget = await content(w, lines);
    assert.deepEqual([budget.type, budget.why, budget.facts.lines], ["budget_lines", null, 2]);
    assert.ok(budget.items.some(({ kind, key }) => kind === "budget_department" && key === "H1"));

    const figures = Array.from(
      { length: 40 },
      (_, i) => `Fund ${String.fromCharCode(65 + (i % 26))}   1,${100 + i}   2,${200 + i}`,
    );
    const title = "Estimates Book 2027";
    const book = await posted(w, "a book", "https://city.example.org/book.pdf");
    const page = (at: number, text: string) =>
      paragraph(at, text, { place: { kind: "pdf-page", ref: `p. ${at + 1}`, page: at, rect: null } as never });
    await readWhole(w, book, [page(0, title), page(1, ["Fund   2026   2027", ...figures].join("\n"))], {
      format: "pdf",
    });
    const read = await content(w, book);
    assert.deepEqual([read.type, read.why], ["budget_book", null]);
    assert.equal(read.items[0]?.kind, "financial_table");
    assert.deepEqual(
      read.items[0]?.places.map((place) => place.kind),
      ["pdf-page"],
    );
  },
});
