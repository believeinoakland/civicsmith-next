// The documents a case states otherwise than as a page the team fetched: a photo, one released from a hold, one from a
// source who may be named, a register's row, and one that holds a text not free to publish.
import assert from "node:assert/strict";
import { releaseHold, standingHolds } from "@civicsmith/intake-file-safety";
import {
  beginUpload,
  captureAddress,
  fileOnItsOwn,
  filesInArchive,
  partsOf,
  putUploadPart,
} from "@civicsmith/intake-gathering";
import { heldDocument } from "@civicsmith/intake-review";
import { recordDisclosure } from "@civicsmith/intake-sources";
import { unreadOf } from "@civicsmith/intake-text";
import {
  approveRedaction,
  expungeDocument,
  openToTeam,
  redactDocument,
  redactionsOf,
} from "@civicsmith/intake-withholding";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { moveVersion, writeVersion } from "@civicsmith/slice-citing";
import { conclude, drawOn } from "@civicsmith/slice-project-stances";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { markPhoto, type SoldText, soldTextSaid } from "@civicsmith/slice-renditions";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, TIPS, value, type World } from "@civicsmith/world";
import { carried, placed, published } from "@civicsmith/world/editions";
import { bring, capture, gatheringOf } from "@civicsmith/world/intake-capture";
import { pagesOf } from "@civicsmith/world/intake-fetch";
import { threatsOf } from "@civicsmith/world/intake-file-safety";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { paragraph } from "@civicsmith/world/slice-content";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import type { State } from "../../src/state.ts";
import { unfreeAmong } from "../../src/unfree.ts";
import {
  calculated,
  column,
  composed,
  drafted,
  finding,
  judged,
  LICENSES,
  LICENSES_AT,
  normIn,
  rowFrom,
  sheet,
  sold,
  standard,
  textsAsked,
  textsKnown,
  wants,
} from "./support.ts";
import { checksOf, world } from "./world.ts";

/** A picture of one point. */
const PIXEL = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="),
  (letter) => letter.charCodeAt(0),
);
/** The one material a composed case states, a document. */
function documentOf(made: Awaited<ReturnType<typeof composed>>) {
  const [one] = made.evidence.facts.materials ?? assert.fail(`no material: ${wants(made).join(", ")}`);
  return one === undefined || one.is === "observation" ? assert.fail("no document") : one;
}

const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);
/** Words that say nothing, others each time: in one run they would be taken for the digits of a file. */
const prose = (length: number): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(length)), (one, at) =>
    at % 9 === 8 ? " " : String.fromCharCode(97 + (one % 26)),
  ).join("");
/** A PDF of one page that says this, with a file embedded in it, or, for `null`, a link to a place that it doesn't have. */
function pdfWith(says: string, embedded: string | null): Uint8Array {
  const stream = (text: string, more = "") => `<< ${more} /Length ${text.length} >>\nstream\n${text}\nendstream`;
  const objects = [
    `<< /Type /Catalog /Pages 2 0 R ${embedded === null ? "" : "/Names << /EmbeddedFiles << /Names [(code.txt) 6 0 R] >> >>"} >>`,
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R ${embedded === null ? "/Annots [<< /Type /Annot /Subtype /Link /Rect [0 0 9 9] /Dest (gone) >>]" : ""} /Resources << /Font << /F1 5 0 R >> >> >>`,
    stream(`BT /F1 12 Tf 72 700 Td (${says}) Tj ET`),
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /ToUnicode 8 0 R >>",
    embedded === null ? "null" : "<< /Type /Filespec /F (code.txt) /EF << /F 7 0 R >> >>",
    embedded === null ? "null" : stream(embedded, "/Type /EmbeddedFile"),
    stream(
      "begincmap 1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange endcmap",
    ),
  ];
  let file = "%PDF-1.4\n";
  const places = objects.map((object, at) => {
    const place = file.length;
    file += `${at + 1} 0 obj\n${object}\nendobj\n`;
    return `${String(place).padStart(10, "0")} 00000 n \n`;
  });
  const table = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${places.join("")}`;
  return bytesOf(
    `${file}${table}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${file.length}\n%%EOF\n`,
  );
}
/** Has a member capture what an address serves. */
async function fetched(w: World, address: string, type: string, body: Uint8Array): Promise<Id<string>> {
  pagesOf(w).set(address, { type, body });
  const ended = await w.done("ann", captureAddress, {
    ...{ address, page: "as_served", archiveSave: "declined", signIn: null },
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
  });
  if (ended.outcome !== "captured") assert.fail(ended.outcome);
  await w.settle();
  return ended.document;
}

/** A TAR archive of these texts, each under its name. */
function tarred(files: Readonly<Record<string, string>>): Uint8Array {
  const block = (text: string, size = 512) => {
    const bytes = new Uint8Array(Math.ceil(text.length / size) * size);
    bytes.set(new TextEncoder().encode(text));
    return bytes;
  };
  const octal = (n: number, width: number) => `${n.toString(8).padStart(width - 1, "0")}\0`;
  const all = Object.entries(files).flatMap(([name, text]) => {
    const [before, after] = [
      `${name.padEnd(100, "\0")}${octal(0o644, 8)}${octal(0, 8)}${octal(0, 8)}${octal(text.length, 12)}${octal(0, 12)}`,
      `0${"\0".repeat(100)}ustar\x0000`.padEnd(512 - 156, "\0"),
    ];
    const sum = [...`${before}        ${after}`].reduce((total, letter) => total + letter.charCodeAt(0), 0);
    return [block(`${before}${octal(sum, 7)} ${after}`), block(text)];
  });
  return new Uint8Array([...all, new Uint8Array(1024)].flatMap((one) => [...one]));
}
/** Has a member capture an archive, and answers the documents its files are held as, in their order. */
async function unpacked(w: World, files: Readonly<Record<string, string>>): Promise<readonly Id<string>[]> {
  const archive = await fetched(w, "https://port.example.gov/files.tar", "application/x-tar", tarred(files));
  const { entries } = value(filesInArchive(gatheringOf(w), archive, null, 10));
  return entries.items.map(({ state }) =>
    "document" in state ? (state.document as Id<string>) : assert.fail("not cut"),
  );
}
/** Has a member bring a redacted copy that they made of a document, and approve it. */
async function redacted(w: World, document: string, text: string): Promise<Id<string>> {
  const bytes = new TextEncoder().encode(text);
  const { upload } = await w.done("ann", beginUpload, {
    ...{ sha256: sha256(bytes), bytes: bytes.length, name: "copy.txt", mediaType: null },
    arrival: { came: "given", from: "made by hand", where: null },
    ...{ evidence: "document", letter: "B", limitedTo: null },
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
  } as never);
  await w.done("ann", putUploadPart, { upload, index: 0, bytes });
  const place = { at: "metadata", field: "Author" } as const;
  const removals = [{ place, class: "identity", reason: "It is not for everybody." }] as const;
  await w.done("ann", redactDocument, { document, removals, copy: { made: "by_member", upload } });
  await w.settle();
  const { redactions } = await w.done("ann", redactionsOf, { document });
  const made = redactions.find((one) => one.approved === null) ?? assert.fail("no copy");
  const approving = { redaction: made.redaction, copyTo: "team", reason: "The rest can be read." } as const;
  const { approved } = await w.done("ann", approveRedaction, approving);
  await w.settle();
  return approved?.document ?? assert.fail("not approved");
}

/** A question on a policy that isn't public, answered and concluded on by a project that may see it, each act knowingly. */
async function policyFinding(w: World, norm: string): Promise<string> {
  const question = await opened(w, "May anyone board at night?");
  const leg = await cited(w, question, { target: { kind: "standard", norm, portion: null } } as never, {
    limited: true,
  });
  const { seen } = await w.done("ann", readQuestion, { question });
  const version = {
    ...{
      question,
      seen,
      derivedFrom: null,
      name: "first",
      description: "the account",
      claim: "Nobody may board at night",
    },
    ...{ legs: [leg], grounds: [], regroupedWhy: null, drafted: null, limited: true },
  };
  await w.done("ann", writeVersion, version as never);
  const moving = { question, version: "first", to: "accepted", reason: "It is how it stands.", limited: true };
  await w.done("ann", moveVersion, moving as never);
  await w.settle();
  const { stance } = await w.done("ann", drawOn, { project: TIPS, question } as never);
  const concluding = {
    ...{ project: TIPS, question, version: "first", falsifier: { none: true }, falsifierDrafted: null },
    againstOffice: { against: false },
    ...{ comment: null, limited: true, seen: null, was: stance.act },
  };
  await w.done("ann", conclude, concluding as never);
  await w.settle();
  return question;
}

export const Cases = casesObject({
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "a document that holds a text that is sold goes along as its passages, whatever brings it in and whichever copy it is, though no leg names the standard":
    async (state, env) => {
      const w = world(state, env);
      const at = "https://institute.example/pc-7";
      const { document: earlier } = await capture(w, at, "Pier Code 7.\n\nEvery pier is inspected.\n\nDraft.");
      await w.pass(SECOND);
      const { document: code } = await capture(w, at, "Pier Code 7.\n\nEvery pier is inspected.\n\nFinal.");
      const copy = await redacted(w, code, "Pier Code 7.\n\nEvery pier is inspected.\n\n[removed]");
      const paid = await sheet(w, "loads.csv", [column("pier")], ["1", "2"], true);
      const [cover, inside] = await unpacked(w, {
        "a-cover.txt": "The Board's papers on piers.",
        "b-code.txt": "Lamp Code 3.\n\nEvery lamp is lit.\n\nFinal.",
      });
      if (cover === undefined || inside === undefined) assert.fail("the archive is empty");
      const calculation = await calculated(w, {
        inputs: [{ name: "loads", ref: paid.ref }],
        recipe: {
          ...{ method: "bio-calc/2", inputs: [{ name: "loads", kind: "table" }], output: "count" },
          steps: [{ as: "count", op: "count", from: "loads" }],
        },
      });
      const documents = [earlier, copy, paid.document, cover];
      const question = await finding(w, [
        { document: earlier, place: paragraph(1) },
        { document: copy, place: paragraph(1) },
        { target: { kind: "calculation", calculation } } as never,
        cover,
      ]);
      const draft = await drafted(w, [question], [...documents, inside], { role: "relied_on" });
      const travelling = async () => {
        const made = await composed(w, draft);
        const materials = made.evidence.facts.materials ?? assert.fail(wants(made).join(", "));
        const how = documents.map((document) => materials.find((one) => one.document === document)?.travels.as);
        return { made, materials, how };
      };
      const before = await travelling();
      assert.deepEqual(before.how, ["whole", "whole", "whole", "whole"]);
      assert.ok(before.made.files.some(({ is }) => is === "container"));
      const archive = before.materials.flatMap(({ travels }) =>
        travels.as === "whole" && travels.container !== null ? [travels.container] : [],
      )[0];
      assert.ok(archive !== undefined && !JSON.stringify(before.made.pins).includes(String(archive)));
      const { cutFrom } = await w.done("ann", heldDocument, { document: cover });
      const asked = [earlier, copy, paid.document, cover, cutFrom ?? assert.fail("cut from an archive")];
      const mayNot = async () => textsKnown(w, asked).map(([heldBack]) => heldBack);
      assert.deepEqual(await mayNot(), [false, false, false, false, false]);

      const norm = await normIn(w, code, standard());
      const text = [{ document: paid.document, extent: { kind: "document", ref: "the whole document" } }];
      await normIn(w, paid.document, { ...standard("reading_room"), held: { state: "text", text } });
      await normIn(w, inside, standard(null));
      await w.pass(SECOND);
      const { made, materials, how } = await travelling();
      assert.deepEqual(await mayNot(), [true, true, true, false, true]);
      assert.deepEqual(how, ["passages_only", "passages_only", "passages_only", "whole"]);
      // The archive holds the third text, so that the document cut from it goes without it.
      assert.deepEqual(
        materials.flatMap(({ travels }) => (travels.as === "whole" ? [travels.container] : [])),
        [null],
      );
      assert.deepEqual(
        made.files.filter(({ is }) => is !== "attestation").map((one) => ["material" in one && one.material, one.is]),
        [
          [cover, "original"],
          [cover, "text"],
        ],
      );
      const [input] = made.evidence.facts.calculations?.[0]?.inputs ?? [];
      const stated = (document: string) => materials.find((one) => String(one.document) === document)?.sha256;
      const table = stated(paid.document);
      assert.deepEqual([input?.carried, input?.sha256], [{ notCarried: table }, null]);
      const legs = made.evidence.facts.chain?.[0]?.legs ?? [];
      assert.deepEqual(
        legs.slice(0, 2).map((leg) => ("passages" in leg ? leg.passages.map(({ quoted }) => quoted) : null)),
        [["Every pier is inspected."], ["Every pier is inspected."]],
      );
      const told = (await judged(w, made)).notices.flatMap((one) =>
        one.notice === "passages_only" ? [[one.document, one.citedAs, one.access]] : [],
      );
      assert.deepEqual(told, [
        [earlier, stated(earlier), "undetermined"],
        [copy, "PC 7-2020", "paywalled"],
        [paid.document, "PC 7-2020", "reading_room"],
      ]);

      // What tells which of these texts each document holds can be tried by nobody without the project's secret.
      const textsOf = ({ pins }: typeof made) => (pins as unknown as { readonly texts: string }).texts;
      assert.equal(textsOf((await travelling()).made), textsOf(made));
      const [secrets] = state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%checks%kept'")
        .toArray();
      state.storage.sql.exec(`DELETE FROM "${secrets?.name}" WHERE name = 'secret'`);
      assert.notEqual(textsOf((await travelling()).made), textsOf(made));

      // Once the mark is corrected each copy goes along as it did.
      await normIn(w, code, { ...standard("free"), supersedes: norm, corrects: true });
      assert.deepEqual((await travelling()).how.slice(0, 2), before.how.slice(0, 2));
    },

  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  // canon:8ghvb1 — Undetermined is a first-class answer
  "once the document that a sold standard was declared from is expunged, its text goes along whole in no other copy, and the case doesn't say that one is a copy":
    async (state, env) => {
      const w = world(state, env);
      const at = "https://institute.example/pc-7";
      const words = "Pier Code 7.\n\nEvery pier is inspected.\n\nThe names are removed.";
      const { document: original } = await capture(w, at, "Pier Code 7.\n\nEvery pier is inspected.\n\nBy A. Reed.");
      const code = await redacted(w, original, words);
      await normIn(w, code, standard());
      const ground = { ground: "confidential" } as const;
      await w.done("ann", expungeDocument, { document: code, ground, reason: "It was given in confidence." });
      await w.settle();
      const { document: again } = await bring(w, words, { name: "again.txt" });
      const copy = await redacted(w, original, "Pier Code 7.\n\nEvery pier is inspected.\n\n[removed]");
      const relaid = "PIER CODE 7.\n\nEvery pier\nis inspected.\n\nThe names are\nremoved.";
      const { document: retyped } = await bring(w, relaid, { name: "retyped.txt" });
      await w.pass(SECOND);
      const { document: later } = await capture(w, at, "Pier Code 7.\n\nEvery pier is inspected.\n\nAnother day.");
      const { document: apart } = await bring(w, "Pier Code 9.\n\nEvery pier is lit.", { name: "apart.txt" });
      const documents = [again, copy, retyped, later, apart];
      const question = await finding(
        w,
        documents.map((document) => ({ document, place: paragraph(1) })),
      );
      const made = await composed(w, await drafted(w, [question], documents));
      const materials = made.evidence.facts.materials ?? assert.fail(wants(made).join(", "));
      const told = documents.map((document) => {
        const one = materials.find((material) => material.document === document) ?? assert.fail(document);
        if (one.travels.as !== "passages_only") return one.travels.as;
        const { access, citedAs } = one.travels;
        return [access, citedAs === String(one.sha256) ? "itself" : citedAs, one.text];
      });
      const itself = (citedAs: string) => ["undetermined", citedAs, null];
      const held = [itself("again.txt"), itself("itself"), itself("retyped.txt"), itself("itself")];
      assert.deepEqual(told, [...held, "cleaned_copy"]);
    },

  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a text that is sold is known in a file that sets pages in it, in an archive's and beside another text, and what is declared free from its address goes along whole":
    async (state, env) => {
      const w = world(state, env);
      const [first, second, third] = [
        "Pier Code 7. Every pier is inspected before the winter by an engineer whom the port names.",
        "What the engineer finds is written down on the day, and is kept for as long as the pier stands.",
        "A pier found unsound is closed at once, and stays closed until a second engineer has passed it.",
      ];
      const beside = "The Board's reader for new members gives the code below, with leave, and says how it came to be.";
      const at = "https://institute.example/pc-7";
      // The standard is some paragraphs of what it is declared from.
      const { document: reader } = await capture(
        w,
        at,
        [first, second, third, beside, beside.toUpperCase()].join("\n\n"),
      );
      const old = await normIn(w, reader, standard());
      const paged = [first, "1", second, "Pier Institute 2", third, "3"].join("\n\n");
      const { document: again } = await bring(w, paged, { name: "paged.txt" });
      const minutes = "The Board heard the engineer. He read the rule on closing out, and nobody spoke against it.";
      const [cover] = await unpacked(w, {
        "a-minutes.txt": minutes,
        "b-code.txt": `${paged}\n\nPrinted for the Board.`,
      });
      if (cover === undefined) assert.fail("the archive is empty");
      await w.pass(SECOND);
      const { document: free } = await capture(
        w,
        at,
        [first, second, "It is free to all from this year on."].join("\n\n"),
      );
      const now = { ...standard("free"), citation: "PC 7-2023", supersedes: old, corrects: false };
      const norm = await normIn(w, free, now);
      await w.done("ann", expungeDocument, {
        document: reader,
        ground: { ground: "confidential" },
        reason: "It has to be.",
      });
      await w.settle();
      const documents = [again, cover, free];
      const question = await finding(w, [
        ...documents.map((document) => ({ document, place: paragraph(0) })),
        { target: { kind: "standard", norm, portion: null } } as never,
      ]);
      const made = await composed(w, await drafted(w, [question], documents));
      const materials = made.evidence.facts.materials ?? assert.fail(wants(made).join(", "));
      const told = documents.map((document) => {
        const one = materials.find((material) => material.document === document) ?? assert.fail(document);
        if (one.travels.as === "passages_only") return [one.travels.access, one.travels.citedAs];
        return [one.travels.as, "container" in one.travels ? one.travels.container : null];
      });
      assert.deepEqual(told, [
        ["undetermined", "paged.txt"],
        ["whole", null],
        ["whole", null],
      ]);
    },

  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
  "an archive that a case relies on itself stays behind once a file in it is known to hold a text that is sold, and is cited as itself":
    async (state, env) => {
      const w = world(state, env);
      const relaid = "PIER CODE 7.\n\nEvery pier\nis inspected.\n\nFinal.";
      const inside = await unpacked(w, { "a-cover.txt": "The Board's papers on piers.", "b-code.txt": relaid });
      const { cutFrom } = await w.done("ann", heldDocument, { document: inside[0] ?? assert.fail("it is empty") });
      const archive = cutFrom ?? assert.fail("cut from no archive");
      const draft = await drafted(w, [await finding(w, [archive])], [archive, ...inside]);
      const travelling = async () => {
        const made = await composed(w, draft);
        const { travels, sha256: stated } = documentOf(made);
        const { texts } = made.pins as unknown as { readonly texts: string };
        const files = made.files.flatMap(({ is }) => (is === "attestation" ? [] : [is]));
        return { travels, stated, texts, files, mayNot: textsKnown(w, [archive])[0]?.[0] };
      };
      const before = await travelling();
      assert.deepEqual([before.travels.as, before.files, before.mayNot], ["whole", ["original"], false]);
      const words = "Pier Code 7.\n\nEvery pier is inspected.\n\nFinal.";
      const { document: code } = await capture(w, "https://institute.example/pc-7", words);
      await normIn(w, code, standard());
      const now = await travelling();
      assert.ok(now.travels.as === "passages_only");
      assert.deepEqual([now.travels.access, now.travels.citedAs], ["undetermined", now.stated]);
      assert.deepEqual([now.files, now.mayNot], [[], true]);
      assert.notEqual(now.texts, before.texts);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a file with others in it, or whose words nobody read, waits for the word of a member who opened it, only where the team holds a standard that is sold, and again once another is declared":
    async (state, env) => {
      const w = world(state, env);
      const mail = (body: string) =>
        ["From: a@port.example", "To: b@port.example", "Subject: The code", "MIME-Version: 1.0", "", body].join("\r\n");
      const port = "https://port.example.gov";
      const [held, letter] = [
        await fetched(w, `${port}/notice.pdf`, "application/pdf", pdfWith("The pier is closed.", "Every pier")),
        await fetched(w, `${port}/letter.eml`, "message/rfc822", bytesOf(mail("Here it is."))),
      ];
      const page = "<!doctype html><title>Piers</title><p>The pier is closed.</p><img src='/pier.png' alt=''>";
      const web = await fetched(w, `${port}/page`, "text/html", bytesOf(page));
      const files = await unpacked(w, { "a-cover.txt": "The Board's papers on piers.", "b.eml": mail("And there.") });
      const inside = files[1] ?? assert.fail("the archive is empty");
      const { cutFrom } = await w.done("ann", heldDocument, { document: inside });
      const archive = cutFrom ?? assert.fail("cut from no archive");
      const documents = [held, letter, archive, web];
      const draft = await drafted(w, [await finding(w, documents)], [...documents, ...files]);
      const standing = async () => {
        const made = await composed(w, draft);
        const how = (made.evidence.facts.materials ?? []).map(({ document, travels }) => [document, travels.as]);
        const open = made.wants.flatMap((one) => (one.want === "sold_text_check" ? [[one.document, one.told]] : []));
        const { texts } = made.pins as unknown as { readonly texts: string };
        return { how: documents.map((document) => how.find(([one]) => one === document)?.[1]), open, texts };
      };
      const before = await standing();
      assert.deepEqual([before.how, before.open], [["whole", "whole", "whole", "whole"], []]);
      // All that the PDF says itself is read.
      const { items: unread } = await w.done("ann", unreadOf, { document: held, after: null, limit: 9 });
      assert.deepEqual(unread, []);
      const nothing = [false, false];
      assert.deepEqual(textsKnown(w, documents), [nothing, nothing, nothing, nothing]);

      const { document: code } = await capture(w, "https://institute.example/pc-7", "Pier Code 7.\n\nAll.\n\nEnd.");
      await normIn(w, code, standard());
      await w.pass(SECOND);
      const wanted = [held, letter, inside].map((document) => [document, "members"]);
      const now = await standing();
      assert.deepEqual([now.open, now.texts === before.texts], [wanted, false]);
      const untold = [null, null];
      assert.deepEqual(textsKnown(w, documents), [untold, untold, untold, nothing]);
      const say = (document: string, says: SoldText) => sold(w, says, document);
      // Whoever opened the archive opened what is in it.
      for (const [document, says] of [
        [held, "none"],
        [letter, "quoted"],
        [archive, "none"],
      ] as const)
        await say(document, says);
      const opened = await standing();
      assert.deepEqual([opened.how, opened.open], [["whole", "passages_only", "whole", "whole"], []]);
      assert.notEqual(opened.texts, now.texts);
      assert.deepEqual(textsKnown(w, documents), [nothing, [true, false], nothing, nothing]);
      await say(held, "whole");
      assert.deepEqual(textsKnown(w, [held])[0], [true, true]);

      await w.pass(SECOND);
      const { document: next } = await capture(w, "https://institute.example/lc-3", "Lamp Code 3.\n\nAll.\n\nEnd.");
      await normIn(w, next, { ...standard("reading_room"), citation: "LC 3-2021" });
      const after = await standing();
      // What was found in a file is in it still: only that nothing was is asked again.
      assert.deepEqual([after.open, after.texts === opened.texts], [[[inside, "members"]], false]);
      assert.deepEqual(textsKnown(w, documents), [[true, true], [true, null], untold, nothing]);
      // Nor does a word on the archive undo what somebody found in a file there.
      await say(inside, "whole");
      await w.pass(SECOND);
      await say(archive, "none");
      assert.deepEqual(textsKnown(w, [archive])[0], [true, true]);
    },

  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  "a standard that is sold is known again in chapters: in the files of an archive, and, for a member to say, in what one sender sends after what is public of theirs, while a quotation goes":
    async (state, env) => {
      const w = world(state, env);
      const chapters = Array.from({ length: 5 }, () => prose(1500));
      const code = chapters.join("");
      const { document: source } = await capture(w, "https://institute.example/pc-7", chapters.join("\n\n"));
      await normIn(w, source, standard(), 5);
      await w.pass(SECOND);
      const port = "https://port.example.gov";
      const tar = (name: string, files: Readonly<Record<string, string>>) =>
        fetched(w, `${port}/${name}.tar`, "application/x-tar", tarred(files));
      const named = (texts: readonly string[]) => Object.fromEntries(texts.map((text, at) => [`${at}.txt`, text]));
      const [all, some, one] = [
        await tar("all", named(chapters.map((text) => `${text}\n\n${prose(9000)}`))),
        await tar("some", named(chapters.slice(0, 3))),
        await tar("one", { "0.txt": `${chapters[0]}\n\n${prose(9000)}`, "1.txt": "The Board's papers." }),
      ];
      assert.deepEqual(textsKnown(w, [all, some, one]), [
        [true, true],
        [true, null],
        [false, false],
      ]);
      const say = (document: string, says: SoldText) => sold(w, says, document);
      await say(some, "quoted");
      await say(all, "none");
      assert.deepEqual(textsKnown(w, [all, some]), [
        [true, true],
        [true, false],
      ]);

      // One after another on a docket: what brings what is public there to nearly all is looked at with that, once.
      const sent: Id<string>[] = [];
      for (const [at, text] of chapters.entries())
        sent.push((await capture(w, `${port}/chapter-${at}`, text)).document as Id<string>);
      const [last, ...before] = [sent[4] ?? "", ...sent.slice(0, 4)];
      const { document: letter } = await capture(w, `${port}/letter`, `${prose(3000)}${code.slice(20, 220)}`);
      const { document: thanks } = await capture(w, `${port}/thanks`, "Thank you for the list.");
      const asked = (document: string, there: readonly string[]) => {
        const [one] = textsAsked(w, [document], { sent: there });
        return [one?.whole, one?.lookWith];
      };
      assert.deepEqual(asked(last, before), [null, before]);
      const goes = [false, []];
      // Not what stays short of that, what adds nothing to what is public, or what comes once nearly all is.
      assert.deepEqual([asked(sent[3] ?? "", sent.slice(0, 3)), asked(letter, before)], [goes, goes]);
      assert.deepEqual(asked(letter, sent), goes);
      await sold(w, "quoted", last, ...before);
      assert.deepEqual([asked(last, before), asked(last, [...before, thanks])], [goes, goes]);
      await sold(w, "whole", last, ...before);
      assert.deepEqual(asked(last, before), [true, []]);
      // That is said of these together, and of none of them.
      for (const one of sent) assert.deepEqual(asked(one, []), goes);
      assert.deepEqual(asked(before[0] ?? "", before.slice(1)), goes);

      // What a member alone found in a file nobody could read can't be added up.
      const mail = "From: a@port.example\r\nTo: b@port.example\r\nSubject: The code\r\n\r\nHere it is.";
      const scan = await fetched(w, `${port}/letter.eml`, "message/rfc822", bytesOf(mail));
      assert.deepEqual(
        [asked(scan, [thanks]), asked(scan, [last, thanks])],
        [
          [null, []],
          [null, [last]],
        ],
      );
      await sold(w, "quoted", scan, last);
      assert.deepEqual(asked(scan, [last]), goes);
      await sold(w, "quoted", scan);
      assert.deepEqual(
        [asked(scan, [thanks]), asked(thanks, [scan]), asked(before[0] ?? "", [scan])],
        [goes, goes, [null, [scan]]],
      );
    },

  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  "what the team publishes of one case is one publication: its documents together, those of its other editions, and those on its docket, and another case is another":
    async (state, env) => {
      const w = world(state, env);
      const chapters = Array.from({ length: 5 }, () => prose(1500));
      const code = chapters.join("");
      const { document: held } = await capture(w, "https://institute.example/pc-7", chapters.join("\n\n"));
      await normIn(w, held, standard(), 5);
      await w.pass(SECOND);
      const parts: { readonly document: Id<string>; readonly bytes: Uint8Array }[] = [];
      for (const from of [0, 2100, 4200]) {
        const text = `${prose(6000)}\n\n${code.slice(from, from + 2100)}`;
        const { document, bytes } = await capture(w, `https://port.example.gov/part-${from}`, text);
        parts.push({ document: document as Id<string>, bytes });
      }
      const documents = parts.map(({ document }) => document);
      const [first, second, third] = parts as [(typeof parts)[0], (typeof parts)[0], (typeof parts)[0]];
      const travels = async (among: readonly Id<string>[], of: string | null = null) => {
        const made = await composed(w, await drafted(w, [await finding(w, among)], among, { of }));
        return (made.evidence.facts.materials ?? []).map((one) => one.travels.as).sort();
      };
      assert.deepEqual(await travels([first.document]), ["whole"]);
      assert.deepEqual(await travels(documents), ["passages_only", "passages_only", "whole"]);
      const unfree = (draft: Parameters<typeof unfreeAmong>[2]) =>
        unfreeAmong(checksOf(w) as unknown as State, documents, draft);
      assert.equal(unfree(null).size, 2);

      const question = await finding(w, [first.document]);
      const edition = await published(w, { project: TIPS, question, papers: [first] });
      const minutes = await capture(w, "https://port.example.gov/minutes", "The Board met.");
      const paper = { document: minutes.document as Id<string>, bytes: minutes.bytes };
      const other = await published(w, { project: TIPS, question, papers: [paper] });
      const barred = (of: string) => textsAsked(w, documents, { case: of }).map(({ heldBack }) => heldBack);
      // What is public already adds nothing.
      assert.deepEqual(
        [barred(edition.case), barred(other.case)],
        [
          [false, true, true],
          [false, false, false],
        ],
      );
      assert.deepEqual(await travels([first.document, second.document], edition.case), ["passages_only", "whole"]);
      assert.deepEqual([...unfree({ stands: { as: "next_edition", ...edition } } as never)].length, 2);
      const captured = {
        ...{ sha256: carried(third.bytes), sealed: false, copy: null, origin: "https://port.example.gov/part" },
        ...{ grade: null, archived: null, carried: true },
      } as const;
      const on = new Date(w.clock.now()).toISOString().slice(0, 10);
      const body = { kind: "outcome", shelf: "listed", outcome: "cure", on, says: "It was mended.", captured } as const;
      await placed(w, other, body, third.document);
      assert.deepEqual(barred(other.case), [true, true, false]);
    },

  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  "a public file that can't be told counts, with whatever it was looked at and though nobody looked, until a member says that nothing is in it":
    async (state, env) => {
      const w = world(state, env);
      const port = "https://port.example.gov";
      const scan = (name: string) =>
        fetched(
          w,
          `${port}/${name}.eml`,
          "message/rfc822",
          bytesOf(`From: a@port.example\r\nSubject: ${name}\r\n\r\n.`),
        );
      const early = await scan("early");
      const code = prose(7500);
      const { document: source } = await capture(w, "https://institute.example/pc-7", code);
      await normIn(w, source, standard(), 1);
      await w.pass(SECOND);
      const pages: Id<string>[] = [];
      for (const from of [0, 1500]) {
        const { document } = await capture(
          w,
          `${port}/page-${from}`,
          `${prose(3000)}\n\n${code.slice(from, from + 1500)}`,
        );
        pages.push(document as Id<string>);
      }
      const [page = "", next = ""] = pages;
      const zip = await fetched(
        w,
        `${port}/zip.tar`,
        "application/x-tar",
        tarred({ "a.pdf": new TextDecoder().decode(pdfWith("The papers.", "The rest.")) }),
      );
      const second = await scan("second");
      const asked = (document: string, sent: readonly string[]) => {
        const [one] = textsAsked(w, [document], { sent });
        return [one?.whole, one?.lookWith];
      };
      assert.deepEqual(asked(page, [early]), [null, [early]]);
      await sold(w, "quoted", second, page);
      assert.deepEqual(asked(second, [page]), [false, []]);
      await sold(w, "quoted", zip);
      const there = [page, second, zip];
      assert.deepEqual(
        [asked(early, there), asked(next, there)],
        [
          [null, there],
          [null, there],
        ],
      );
      await sold(w, "quoted", next, ...there);
      assert.deepEqual(asked(next, there), [false, []]);
      for (const one of [early, second, zip]) await sold(w, "none", one);
      assert.deepEqual(
        [asked(next, [early, ...there]), asked(early, there)],
        [
          [false, []],
          [false, []],
        ],
      );

      // So it is of what the team published of a case, each file by itself.
      const shot = await scan("shot");
      const question = await finding(w, [page]);
      const paper = { document: shot, bytes: bytesOf("From: a@port.example\r\nSubject: shot\r\n\r\n.") };
      const edition = await published(w, { project: TIPS, question, papers: [paper] });
      const barred = () =>
        textsAsked(w, [page], { case: edition.case }).map(({ heldBack, lookWith }) => [heldBack, lookWith]);
      assert.deepEqual(barred(), [[null, [shot]]]);
      const draft = await drafted(w, [question], [page], { of: edition.case });
      const made = await composed(w, draft);
      assert.deepEqual(
        made.wants.flatMap((one) => (one.want === "sold_text_check" ? [one.document] : [])),
        [shot],
      );
      await sold(w, "quoted", shot);
      assert.deepEqual(barred(), [[true, []]]);
      await sold(w, "none", shot);
      assert.deepEqual(barred(), [[false, []]]);
    },

  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what is public and was expunged from the record since can't be told: it holds what the team adds, and a sender's next is looked at":
    async (state, env) => {
      const w = world(state, env);
      const code = prose(7500);
      const { document: source } = await capture(w, "https://institute.example/pc-7", code);
      await normIn(w, source, standard(), 1);
      await w.pass(SECOND);
      const parts: { readonly document: Id<string>; readonly bytes: Uint8Array }[] = [];
      for (const from of [0, 900, 1800]) {
        const text = `${prose(3000)}\n\n${code.slice(from, from + 900)}`;
        const { document, bytes } = await capture(w, `https://port.example.gov/part-${from}`, text);
        parts.push({ document: document as Id<string>, bytes });
      }
      const [first, second, third] = parts as [(typeof parts)[0], (typeof parts)[0], (typeof parts)[0]];
      const question = await finding(w, [first.document]);
      const edition = await published(w, { project: TIPS, question, papers: [first] });
      const asked = () => [
        ...textsAsked(w, [second.document], { case: edition.case }),
        ...textsAsked(w, [second.document], { sent: [first.document] }),
      ];
      const goes = { heldBack: false, whole: false, lookWith: [], lacking: null };
      assert.deepEqual(asked(), [goes, goes]);
      // A word on the next file alone, given before the first was gone, doesn't answer for the two.
      await sold(w, "none", second.document);
      await w.pass(SECOND);
      const ground = { ground: "confidential" } as const;
      await w.done("ann", expungeDocument, { document: first.document, ground, reason: "It was given in confidence." });
      await w.pass(SECOND);
      assert.deepEqual(asked(), [
        { ...goes, heldBack: true },
        { ...goes, whole: null, lacking: asked()[1]?.lacking },
      ]);
      const { document } = second;
      const beside = (...sent: readonly string[]) => textsAsked(w, [document], { sent })[0] ?? assert.fail("not told");
      const { lacking } = beside(first.document);
      assert.ok(lacking !== null);
      // Nor does one given since on that file alone, as for another docket: it is given with what nobody can open.
      await sold(w, "quoted", document);
      assert.deepEqual(beside(first.document), { ...goes, heldBack: true, whole: null, lacking });
      await sold(w, "quoted", { document, lacking });
      assert.deepEqual(beside(first.document), { ...goes, heldBack: true });
      // Once another of them was purged, which leaves no time, the word on the rest is asked for once more.
      const both = [first.document, third.document];
      assert.deepEqual([beside(...both).lookWith, beside(...both).lacking], [[third.document], lacking]);
      await sold(w, "quoted", { document, lacking }, third.document);
      assert.deepEqual(beside(...both), { ...goes, heldBack: true });
      await w.purge(third.document);
      const now = beside(...both);
      assert.deepEqual([now.whole, now.lookWith, now.lacking === lacking], [null, [], false]);
      await sold(w, "quoted", { document, lacking: now.lacking });
      assert.deepEqual(beside(...both), { ...goes, heldBack: true });
    },

  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  "a law that a standard repeats is free to quote from any file, and counts for nothing of what is the standard's own":
    async (state, env) => {
      const w = world(state, env);
      const port = "https://port.example.gov";
      const [law, own] = [prose(6000), prose(3000)];
      const { document: free } = await capture(w, `${port}/law`, law);
      await normIn(w, free, {}, 1);
      const { document: code } = await capture(w, "https://institute.example/pc-7", `${law}\n\n${own}`);
      await normIn(w, code, standard(), 2);
      await w.pass(SECOND);
      const letters: string[] = [];
      for (const [at, text] of [law, own, `${law}${own.slice(0, 600)}`].entries())
        letters.push((await capture(w, `${port}/letter-${at}`, `${prose(3000)}\n\n${text}`)).document);
      assert.deepEqual(textsKnown(w, letters), [
        [false, false],
        [true, true],
        [false, false],
      ]);
    },

  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a look goes by the bytes and tells of no document that is hidden, and a policy, a free standard or one cited alone that is gone asks for none":
    async (state, env) => {
      const w = world(state, env);
      const mail = "From: a@port.example\r\nTo: b@port.example\r\nSubject: The code\r\n\r\nHere it is.";
      const file = { name: "letter.eml", mediaType: "message/rfc822", limitedTo: [TIPS] };
      const { document: secret } = await bring(w, bytesOf(mail), file as never);
      const open = await fetched(w, "https://port.example.gov/letter.eml", "message/rfc822", bytesOf(mail));
      assert.notEqual(secret, open);
      const { document: text } = await capture(w, "https://institute.example/pc-7", "Pier Code 7.\n\nAll.\n\nEnd.");
      const cited = {
        ...standard(),
        citation: "PC 6-2010",
        held: { state: "cited", citedBy: { document: text, extent: paragraph(0) } },
      };
      for (const given of [{ kind: "policy", citation: "PP 1" }, { ...standard("free"), citation: "PC 5" }, cited])
        await w.purge(await normIn(w, text, given));
      assert.deepEqual(textsKnown(w, [open]), [[false, false]]);
      await normIn(w, text, standard());
      await w.pass(SECOND);
      assert.deepEqual(textsKnown(w, [open]), [[null, null]]);
      await sold(w, "none", secret);
      assert.deepEqual(textsKnown(w, [open]), [[false, false]]);
      const word = async (who: "ann" | "cy") =>
        (await w.done(who, soldTextSaid, { document: open, beside: [], lacking: null })).word?.says;
      assert.deepEqual([await word("ann"), await word("cy")], ["none", undefined]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  "what a member found in a file whose words are all read holds it back, whatever is declared since; that they found nothing answers no more though that standard is gone; a link that leads nowhere is no file; and a page or a text waits only where a file is in it, or may be":
    async (state, env) => {
      const w = world(state, env);
      const port = "https://port.example.gov";
      const pdf = (name: string, body: Uint8Array) => fetched(w, `${port}/${name}.pdf`, "application/pdf", body);
      const holding = await pdf("holding", pdfWith("The pier is closed.", "Every pier"));
      const linking = await pdf("linking", pdfWith("The pier is open.", null));
      const xml = await fetched(
        w,
        `${port}/pier.xml`,
        "application/xml",
        bytesOf("<pier><say>It is closed.</say></pier>"),
      );
      const { document: read } = await capture(w, `${port}/note`, "The pier is closed.\n\nBy the Board.");
      const page = (name: string, more: string) =>
        fetched(w, `${port}/${name}`, "text/html", bytesOf(`<!doctype html><title>Pier</title><p>Closed.</p>${more}`));
      const plain = await page("plain", "<a href='/gone'>More</a>");
      const packed = btoa(new TextDecoder().decode(pdfWith("Every pier", null)));
      const paged = await page("paged", `<embed src="data:application/pdf;base64,${packed}">`);
      let last = 1;
      const drawn = () => String.fromCharCode(((last = (last * 1_103_515_245 + 12_345) % 2_147_483_648) >> 16) & 255);
      const digits = btoa(Array.from({ length: 9000 }, drawn).join(""));
      const { document: unread } = await capture(w, `${port}/digits`, `The pier is closed.\n\nData: ${digits}`);
      const documents = [holding, linking, xml, read, plain, paged, unread];
      const { document: code } = await capture(w, "https://institute.example/pc-7", "Pier Code 7.\n\nAll.\n\nEnd.");
      await normIn(w, code, standard());
      await w.pass(SECOND);
      const [nothing, untold] = [
        [false, false],
        [null, null],
      ];
      const pages = [nothing, untold, untold];
      assert.deepEqual(textsKnown(w, documents), [untold, nothing, nothing, nothing, ...pages]);
      for (const [document, says] of [
        [holding, "none"],
        [read, "quoted"],
      ] as const)
        await sold(w, says, document);
      assert.deepEqual(textsKnown(w, documents), [nothing, nothing, nothing, [true, false], ...pages]);
      const made = await composed(w, await drafted(w, [await finding(w, [read])], [read]));
      assert.equal(documentOf(made).travels.as, "passages_only");

      await w.pass(SECOND);
      const { document: next } = await capture(w, "https://institute.example/lc-3", "Lamp Code 3.\n\nAll.\n\nEnd.");
      await w.purge(await normIn(w, next, { ...standard("reading_room"), citation: "LC 3-2021" }));
      assert.deepEqual(textsKnown(w, documents), [untold, nothing, nothing, [true, false], ...pages]);
    },

  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "a picture served with a page that a sold standard was declared from may not go whole, whoever asks and though the page is expunged":
    async (state, env) => {
      const w = world(state, env);
      const [at, picture] = ["https://institute.example/pc-7", "https://institute.example/fig-1.png"];
      pagesOf(w).set(picture, { type: "image/png", body: PIXEL });
      const words = `<!doctype html><p>Pier Code 7.</p><p>Every pier is inspected.</p><img src="${picture}">`;
      const weighing = { classification: "fact", criticality: "supporting" } as const;
      pagesOf(w).set(at, { type: "text/html", body: new TextEncoder().encode(words) });
      const page = await w.done("ann", captureAddress, {
        ...{ address: at, page: "as_served", archiveSave: "declined", signIn: null, weighing },
        purpose: { question: null, project: null },
      });
      if (page.outcome !== "captured") assert.fail(page.outcome);
      await w.settle();
      const { items } = await w.done("ann", partsOf, { document: page.document, after: null, limit: 9 });
      const part = items[0]?.held?.capture ?? assert.fail("the picture isn't held");
      const { document } = await w.done("ann", fileOnItsOwn, { page: page.document, part, weighing });
      const mayNot = async () => {
        const [held] = [await w.done("bo", heldDocument, { document })];
        return [held.servedWith, textsKnown(w, [document])[0]?.[0]];
      };
      assert.deepEqual(await mayNot(), [page.document, false]);
      await normIn(w, page.document, standard(), 2);
      assert.deepEqual(await mayNot(), [page.document, true]);
      const ground = { ground: "confidential" } as const;
      await w.done("ann", expungeDocument, { document: page.document, ground, reason: "It was given in confidence." });
      await w.settle();
      assert.deepEqual(await mayNot(), [null, true]);
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:8b69f1 — A case published from that project carries whole every policy document a relied-on finding rests on, the source withheld
  "a policy that isn't public changes nothing of a document that holds it where no leg names it, and goes along whole in a case of its project":
    async (state, env) => {
      const w = world(state, env);
      const text = "Order 9.\n\nNobody boards after dusk.\n\nSigned.";
      const { document } = await bring(w, text, { name: "order.txt", limitedTo: [TIPS] });
      const citation = "Harbor Police Order 9";
      const norm = await normIn(w, document, { kind: "policy", citation, restrictedTo: [TIPS] });
      await w.done("ann", openToTeam, { documents: [document], reason: "It may be shared." });
      await w.settle();
      const quoted = await finding(w, [{ document, place: paragraph(1) }]);
      const draft = await drafted(w, [quoted], [document]);
      const made = await composed(w, draft);
      assert.equal(documentOf(made).travels.as, "cleaned_copy");
      const all = JSON.stringify([made.evidence.facts, (await judged(w, made)).notices]);
      for (const hidden of [citation, norm]) assert.ok(!all.includes(hidden));
      const named = await policyFinding(w, norm);
      const next = await composed(w, await drafted(w, [named], [document]));
      assert.equal(documentOf(next).travels.as, "cleaned_copy");
    },

  // canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  "a register's row goes along as an extract, with the file it was read from and the limit on its use": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document: file, bytes } = await capture(w, LICENSES_AT, "7|Harbor Tugs|10.00\n8|Quay Cranes|20.00\n");
    const { document, address } = await rowFrom(w, file);
    const target = { kind: "content", document, address };
    const draft = await drafted(w, [await finding(w, [{ target } as never])], []);
    const { travels, source, custody } = documentOf(await composed(w, draft));
    assert.deepEqual(source, { named: "board.example.gov", basis: "published_it" });
    assert.deepEqual(
      custody.map(({ who }) => who),
      [{ named: "board.example.gov" }, { named: "Civicsmith" }],
    );
    const row = (travels.as === "register_extract" ? travels.rows[0] : null) ?? assert.fail("no row");
    assert.deepEqual(
      row.cells.map(({ heading, written }) => [heading, written]),
      [
        ["NO", "7"],
        ["WHO", "Harbor Tugs"],
        ["FEE", "10.00"],
      ],
    );
    assert.deepEqual([row.file.sha256, row.useLimit], [sha256(bytes), LICENSES.useLimit]);
    assert.equal("address" in row.file.origin && row.file.origin.address, LICENSES_AT);
  },

  // canon:wzpvt6 — Every photo a case carries is checked by members before signing, and one whose format can't be covered stops the signing
  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "a photo waits for a member to check it, and then goes as its copy": async (state, env) => {
    const w = world(state, env);
    const { document, bytes } = await bring(w, PIXEL, { name: "sign.png" });
    const draft = await drafted(w, [await finding(w, [document])], []);
    assert.ok(wants(await composed(w, draft)).includes("photo_check"));
    await w.done("ann", markPhoto, { document, areas: [] });
    await w.pass(SECOND);
    const made = await composed(w, draft);
    const one = documentOf(made);
    assert.deepEqual([one.is, one.travels.as, one.text], ["photo", "photo_copy", null]);
    assert.ok(!made.files.some(({ sha256: digest }) => digest === sha256(bytes)));
  },

  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  "a document released from a hold says what was found and why two members released it, naming neither": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const text = "The Board approved the lease.";
    threatsOf(w).set(sha256(text), ["Heuristics.Macro"]);
    const { document } = await capture(w, "https://port.example.gov/minutes", text);
    const [hold] = (await w.done("ann", standingHolds, { after: null, limit: 1 })).items;
    const reasons = { ann: "It is the clerk's own macro.", bo: "I opened it, and it does nothing." };
    for (const who of ["ann", "bo"] as const)
      await w.done(who, releaseHold, { hold: hold?.hold ?? "", reason: reasons[who] });
    await w.settle();
    const made = await composed(w, await drafted(w, [await finding(w, [document])], [document]));
    const [released] = documentOf(made).releases;
    if (released?.how !== "members") assert.fail("not released by members");
    assert.deepEqual([...released.reasons], [reasons.ann, reasons.bo]);
    assert.deepEqual(
      released.found.map(({ name }) => name),
      ["Heuristics.Macro"],
    );
  },

  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "a source whose name the public can read already is named, with where, and how the document came is told": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await bring(w, "Nobody voted on the lease.");
    const source = (await givenBySomeone(w, document)) ?? assert.fail("no source");
    const address = "https://paper.example/lind";
    await w.done("ann", recordDisclosure, {
      source,
      revealed: { kind: "name", value: "Rosa Lind" },
      revealing: { how: "source" },
      knownTo: "public",
      publicAt: { address },
      evidence: { words: "She told the paper that she gave it.", cites: null },
      readers: ["ann"],
      supersedes: null,
      confirms: null,
    });
    const made = await composed(w, await drafted(w, [await finding(w, [document])], [document]));
    const one = documentOf(made);
    assert.deepEqual(one.source, { named: "Rosa Lind", basis: "already_public", citation: address });
    assert.deepEqual(
      one.custody.map(({ who, did }) => [who, did]),
      [
        [{ named: "Rosa Lind" }, "gave it to the team"],
        [{ member: { level: "team" } }, "brought it into the team's record"],
      ],
    );
    assert.deepEqual(made.withheld, []);
  },
});
