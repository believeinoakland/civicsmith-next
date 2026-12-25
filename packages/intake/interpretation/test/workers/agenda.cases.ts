import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { asserted } from "@civicsmith/substrate-ties";
import { casesObject } from "@civicsmith/workers-test/cases";
import { interpretedParts, openPart } from "../../contract.ts";
import { docxOf, pdfOf } from "./files.ts";
import { MINUTE, type World, world } from "./world.ts";

const AT = "https://city.example.org";
const WHOLE = { kind: "document", ref: "the document" };
const HEAD = ["CITY COUNCIL", "Meeting Agenda"];
const item = (subject: string, number: string) => [`Subject: ${subject}`, "Recommendation: Receive", number];

/** Has a part of a document interpreted, and answers how its files stand. */
async function filesOf(w: World, document: string, part = WHOLE) {
  await w.done("ann", openPart, { document, part });
  await w.settle();
  const { items } = await w.done("ann", interpretedParts, { document, after: null, limit: 9 });
  const one = items.find((kept) => kept.part.kind === part.kind);
  return one?.kinds.find(({ kind }) => kind === "agenda_files")?.state;
}
/** Each file the agenda's items have, with the place that says of which item it is. */
async function members(w: World, document: string) {
  const { containment } = await w.done("ann", asserted, { document, limit: 99 });
  return containment.map(({ to, cites, inferred, grade }) => {
    assert.deepEqual([inferred, grade.letter], [true, "C"]);
    return [to, cites[0]?.extent] as const;
  });
}
const pdf = "application/pdf";
/** A file held at an address of the city's. */
const fileAt = (w: World, path: string): Promise<Id<string>> => w.capture(`${AT}${path}`, `the file at ${path}`, pdf);

export const Cases = casesObject({
  // canon:ypddrk — An agenda item's membership in a file derived from positional text is labeled machine work and graded as inferred
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a file linked under an item of a paged agenda is that item's, also once it comes later, and one that two may hold is none's":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const first = [...HEAD, ...item("Street paving", "25-0457"), "View Report"].concat(
        item("Tree planting", "25-0458"),
        "View Report",
      );
      // No subject stands before the second number here, so the map may be of either item.
      const second = [...item("Parking", "25-0459"), "Map", "25-0460", "Drawings"];
      const file = pdfOf([
        { lines: first, links: { 5: `${AT}/paving.pdf`, 9: `${AT}/trees.pdf` } },
        { lines: second, links: { 3: `${AT}/map.pdf`, 5: `${AT}/drawings.pdf` } },
      ]);
      const paving = await fileAt(w, "/paving.pdf");
      const document = await w.bring(file);
      await w.read(document, "pdf", [first.join("\n"), second.join("\n")]);
      const page = { kind: "pdf-page", ref: "p. 1", page: 0 };
      assert.deepEqual(await filesOf(w, document, page), { stands: "done", found: 2, resolved: null });
      const on = (pageOf: number, line: number, words: string, number: string) => {
        const y = 720 - 14 * line;
        return {
          kind: "pdf-page",
          ref: `p. ${pageOf + 1} \u00b7 ${number}`,
          page: pageOf,
          rect: [72, y - 2, 72 + words.length * 6, y + 10],
        };
      };
      assert.deepEqual(await members(w, document), [[paving, on(0, 5, "View Report", "25-0457")]]);
      // A rectangle of the page has the file whose link stands in it, and not the page's other.
      const { rect } = on(0, 9, "View Report", "");
      const table = { ...page, rect: [60, (rect[1] ?? 0) - 4, 300, (rect[3] ?? 0) + 4] };
      const ofTable = async () =>
        (await w.done("ann", interpretedParts, { document, after: null, limit: 9 })).items
          .find(({ part }) => (part as { rect?: unknown }).rect !== undefined)
          ?.kinds.find(({ kind }) => kind === "agenda_files")?.state;
      await w.done("ann", openPart, { document, part: table });
      await w.settle();
      assert.deepEqual(await ofTable(), { stands: "done", found: 1, resolved: null });
      const trees = await fileAt(w, "/trees.pdf");
      await w.settle();
      const both = [
        [paving, on(0, 5, "View Report", "25-0457")],
        [trees, on(0, 9, "View Report", "25-0458")],
      ];
      assert.deepEqual(new Set(await members(w, document)), new Set(both));
      const drawings = await fileAt(w, "/drawings.pdf");
      await fileAt(w, "/map.pdf");
      assert.deepEqual(await filesOf(w, document), { stands: "not_done", why: "links-unread" });
      assert.deepEqual(
        new Set(await members(w, document)),
        new Set([...both, [drawings, on(1, 5, "Drawings", "25-0460")]]),
      );
      // Read again without the second subject, the first report may be of either item, and so is given for neither.
      const again = first.filter((words) => !words.includes("Tree planting"));
      w.clock.advance(MINUTE);
      await w.read(document, "pdf", [again.join("\n"), second.join("\n")], { build: "b2" });
      await w.settle();
      const { containment } = await w.done("ann", asserted, { document, limit: 99 });
      const isStale = new Map(containment.map((one) => [one.to as string, "stale" in one && one.stale !== undefined]));
      assert.deepEqual(
        [paving, trees, drawings].map((file) => isStale.get(file)),
        [true, false, false],
      );
    },
  // canon:07z5wt — Site furniture is a classification on a link, never a deletion
  "a web page's files are those linked from its items, and neither its menus nor what stands after its last number":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const row = (text: string) => `<tr><td>${text}</td></tr>`;
      const linked = (path: string) => row(`<a href="${path}">Staff report</a>`);
      const page = (last: string) =>
        `<!DOCTYPE html><html><head><title>Agenda</title></head><body><nav><a href="/home">Home</a><a href="/about">About</a></nav><main>${HEAD.map((line) => `<p>${line}</p>`).join("")}<table>${item("Street paving", "25-0457").map(row).join("")}${linked("/paving.pdf")}${item("Tree planting", "25-0458").map(row).join("")}${last}</table></main></body></html>`;
      const paving = await fileAt(w, "/paving.pdf");
      const trees = await fileAt(w, "/trees.pdf");
      const read = async (path: string, html: string) => {
        const document = await w.capture(`${AT}${path}`, html);
        await w.readFile(document, "html", html);
        return document;
      };
      const plain = await read("/agenda-1", page(""));
      assert.deepEqual(await filesOf(w, plain), { stands: "done", found: 1, resolved: null });
      assert.deepEqual(await members(w, plain), [[paving, { kind: "doc-para", ref: "¶5", para: 4 }]]);
      const after = await read("/agenda-2", page(linked("/trees.pdf")));
      assert.deepEqual(await filesOf(w, after), { stands: "not_done", why: "links-unread" });
      assert.ok(!(await members(w, after)).some(([to]) => to === trees));
    },
  "an office agenda's files are those linked in the paragraphs of each item": async (state, env) => {
    const w = await world(state, env, { text: true });
    const paving = await fileAt(w, "/paving.pdf");
    const file = docxOf([
      ...HEAD,
      ...item("Street paving", "25-0457"),
      { text: "Staff report", address: `${AT}/paving.pdf` },
      ...item("Tree planting", "25-0458"),
    ]);
    const document = await w.bring(file);
    await w.readFile(document, "docx", file);
    assert.deepEqual(await filesOf(w, document), { stands: "done", found: 1, resolved: null });
    assert.deepEqual(await members(w, document), [[paving, { kind: "doc-para", ref: "¶5", para: 4 }]]);
  },
});
