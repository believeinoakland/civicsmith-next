// What the cases do again and again: a finding a project concluded on; a draft whose case rests on it, with what a
// member does before a case has a text; and that case composed.
import assert from "node:assert/strict";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import { writeDraft } from "@civicsmith/slice-case-drafts";
import { checkHomeDetails, chooseCredit, homeDetails } from "@civicsmith/slice-case-evidence";
import { importRegister, planImport } from "@civicsmith/slice-register-imports";
import { nameRegister } from "@civicsmith/slice-register-list";
import { citeRow, searchRegisters } from "@civicsmith/slice-registers";
import { type SoldText, saySoldText, soldTextSaid, type ToCover } from "@civicsmith/slice-renditions";
import { draftFor } from "@civicsmith/slice-review-copies";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { declareTable } from "@civicsmith/substrate-datasets";
import { declareNorm } from "@civicsmith/substrate-norms";
import { at, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { draftOn, reviewCopiesOf } from "@civicsmith/world-drafts";
import { concludedFor } from "@civicsmith/world-stances/cases";
import * as C from "../../contract.ts";
import type { State } from "../../src/state.ts";
import { soldTextOf } from "../../src/unfree.ts";
import { checksOf } from "./world.ts";

/** Ends one storage operation, which the platform allows thirty seconds, as requests in production are apart. */
export const pause = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

/** What a leg rests on, as a citation names it; a document alone is cited whole. */
export type Rests = string | Parameters<typeof cited>[2];

/** A picture of one point. */
export const PIXEL = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="),
  (letter) => letter.charCodeAt(0),
);
/** A question that rests on what is named and answers it with a claim, on which the project draws and concludes. */
export async function finding(
  w: World,
  rests: readonly Rests[],
  given: NonNullable<Parameters<typeof opened>[2]> = {},
  claim = "The lease was approved without a vote",
): Promise<string> {
  await pause();
  const question = await opened(w, "Was the lease put to a vote?", given);
  for (const one of rests) await cited(w, question, typeof one === "string" ? { document: one, place: null } : one);
  await accepted(w, question, claim);
  await pause();
  await concludedFor(w, TIPS, question);
  await w.settle();
  return question;
}
/** A draft over these findings, of a new case or of the next edition of the one given (`of`), each supporting unless said to be relied on, whose publisher says to be credited by the team, with its documents looked through:
 *  what is found of a person in one is said to be nobody's, or, with `covers`, is covered, with the places `marked` besides;
 *  and, with `lists`, each that wasn't public to list private persons. */
export async function drafted(
  w: World,
  questions: readonly string[],
  documents: readonly string[],
  {
    role = "supporting",
    covers = false,
    marked = [],
    lists = false,
    of = null,
    who = "ann",
  }: {
    readonly role?: "relied_on" | "supporting";
    readonly covers?: boolean;
    readonly marked?: readonly ToCover[];
    readonly lists?: boolean;
    readonly of?: string | null;
    readonly who?: Who;
  } = {},
): Promise<string> {
  const draft = await draftOn(
    w,
    questions.map((question) => ({ question, role })),
    of,
    who,
  );
  const on = { project: TIPS, draft };
  for (const document of documents) {
    await pause();
    const { shown, found } = await w.done(who, homeDetails, { ...on, document });
    const notPersonal = covers ? [] : found.map(({ key }) => key);
    await w.done(who, checkHomeDetails, { ...on, document, shown, notPersonal, marked, lists, publicAt: null });
  }
  const credit = { level: "team" } as const;
  await w.done(who, chooseCredit, { on: { ...on, for: "publishing" }, credit, reason: "It is the team's." });
  await w.settle();
  await pause();
  return draft;
}
/** The case of a draft, composed in a member's sight; with `words`, as though its owner had written these parts so. */
export async function composed(
  w: World,
  draft: string,
  over: Partial<C.CaseAsked> = {},
  who: Who = "ann",
  words: Readonly<Record<string, unknown>> = {},
) {
  const ctx = await w.as(who);
  const { draft: whole } = value(draftFor(reviewCopiesOf(w), ctx, TIPS, draft)) as {
    readonly draft: C.CaseAsked["draft"];
  };
  const parts = Object.fromEntries(
    Object.entries(whole.parts).map(([part, one]) => [part, part in words ? { ...one, words: words[part] } : one]),
  ) as unknown as C.CaseAsked["draft"]["parts"];
  return value(
    await C.composeCase(checksOf(w), ctx, {
      draft: { ...whole, parts },
      opens: "closed",
      as: null,
      attested: null,
      at: at(w.clock.now()) as Instant,
      ...over,
    }),
  );
}
/** Has an owner write these parts of a draft, as its screen sends them. */
export async function written(w: World, draft: string, words: Readonly<Record<string, unknown>>): Promise<void> {
  const { draft: whole } = value(draftFor(reviewCopiesOf(w), await w.as("ann"), TIPS, draft));
  const parts = Object.entries(words).map(([part, its]) => ({
    part,
    words: its,
    over: (whole.parts as Readonly<Record<string, { readonly stamp: string }>>)[part]?.stamp,
    began: null,
  }));
  await w.done("ann", writeDraft, { project: TIPS, draft, parts } as never);
  await w.settle();
}
/** What a case still wants, by name; of a part that couldn't be read, which. That its marking is confirmed is left out:
 *  every case with a text wants it (`marking.cases.ts`). */
export const wants = (one: C.CaseComposed): readonly string[] =>
  one.wants
    .filter(({ want }) => want !== "marking_confirmed")
    .map((want) => (want.want === "readable" ? `readable ${want.part}` : want.want))
    .sort();
/** Has the owner who prepares a draft's case confirm how it is marked, as it stands. */
export async function markingConfirmed(w: World, draft: string): Promise<void> {
  const want = (await composed(w, draft)).wants.find((one) => one.want === "marking_confirmed");
  if (want?.want !== "marking_confirmed") throw new Error("the marking isn't wanted");
  const act = { project: TIPS, draft, shown: want.shown as string, of: { marking: true } } as const;
  await w.done("ann", C.acknowledgeForCase, act);
  await w.settle();
  await w.pass(SECOND);
}
export type { Id };
/** The words a draft's case needs to pass, each sentence resting on a finding. */
export function worded(question: string): Readonly<Record<string, unknown>> {
  const says = (text: string, as = "fact") => [{ text, cites: [{ to: "finding", question }], as, framedBy: null }];
  return {
    title: "The lease of the berth",
    addressed: { to: "The Harbor Board", for: "An answer in public" },
    area: "Harbors",
    says: says("The lease was approved without a vote."),
    why_this_subject: says("We chose it since nobody had asked.", "own_reason"),
    scope: says("It covers the one lease.", "own_reason"),
    acknowledgment: says("We could be wrong about the vote.", "opinion"),
    account: says("The lease was approved without a vote."),
    left_out: { sentences: says("We left out the rent.", "own_reason"), exclusions: [] },
  };
}
/** The rules that a draft's owners would have put into its case, beside these words. */
export const choosing = (rules: readonly RuleOf[], words: Readonly<Record<string, unknown>> = {}) => ({
  ...words,
  rules: rules.map((rule, n) => ({ key: `rule-${n}`, rule })),
});
export const judged = async (w: World, of: C.CaseComposed | C.CaseKept, who: Who = "ann"): Promise<C.CaseJudged> =>
  value(await C.judgeCase(checksOf(w), await w.as(who), of));
/** A case composed as the package that prepares it keeps it, under an id where it has none yet. */
export function kept({ asked, document, text, pins, evidencePins, wants: wants_ }: C.CaseComposed): C.CaseKept {
  if (document === null || text === null) throw new Error(`the case has no text: ${JSON.stringify(wants_)}`);
  const { project, draft, stands } = asked.draft;
  const as = { case: document.case, edition: document.edition };
  return { draft: { project, draft, stands }, text, as, opens: asked.opens, pins, evidencePins, at: asked.at };
}

// ---- what a leg names that is no document ----

export const period = { value: "2025", precision: "edtf", zone: "America/Los_Angeles" };
/** A column of a table, as its declaration names it. */
export const column = (name: string, type = "string", more: object = {}) => ({
  name,
  type,
  role: null,
  resolves: null,
  unit: null,
  combinedMeasure: false,
  locale: null,
  ...more,
});
/** Has a member bring in a sheet of columns, or capture it from the site that serves it, and declare it a table. */
export async function sheet(
  w: World,
  name: string,
  columns: readonly object[],
  rows: readonly string[],
  isServed = false,
) {
  const header = columns.map((one) => (one as { readonly name: string }).name);
  const text = `${[header.join(","), ...rows].join("\r\n")}\r\n`;
  const { document, bytes } = isServed
    ? await capture(w, `https://port.example.gov/${name}`, text)
    : await bring(w, text, { name, mediaType: "text/csv" });
  const { key } = await w.done("ann", declareTable, {
    capture: sha256(bytes),
    extent: { whole: "file" },
    columns,
    header,
    vintage: null,
    focus: null,
  });
  return { document, capture: sha256(bytes), ref: { table: key } };
}
/** A calculation a member made. */
export const calculated = async (w: World, given: object): Promise<Id<"CALC">> =>
  (
    await w.done("ann", createCalculation, {
      question: "How many were paid?",
      terms: { counts: "vendors", population: null, definition: null, measuresOn: null },
      period,
      kind: "count",
      recipe: null,
      threshold: null,
      methodNote: null,
      evidenceOf: [],
      focus: null,
      ...given,
    } as never)
  ).id;

export const CODE = "Pier Code 7, edition of 2020.\n\nEvery pier is inspected each year.\n\nEvery lamp is lit at dusk.";
/** A norm whose text is a document the team captured. */
export async function normOf(w: World, given: object, text = CODE) {
  const { document } = await capture(w, "https://port.example.gov/code", text);
  return { document, norm: await normIn(w, document, given) };
}
/** What a standard that is sold is declared as, or one that may be had otherwise. */
export const standard = (access: string | null = "paywalled") => ({
  ...{ kind: "standard", citation: "PC 7-2020", issuer: { name: "Pier Institute" } },
  detail: { designation: "PC 7", edition: "2020", editionDate: null, access, target: null },
});
/** A norm declared from the first paragraphs of a document held. */
export async function normIn(w: World, document: string, given: object, paragraphs = 3): Promise<Id<"STD">> {
  const { id } = await w.done("ann", declareNorm, {
    citation: "Port Ellery Municipal Code 1.01",
    kind: "ordinance",
    issuer: { name: "City of Port Ellery" },
    held: {
      state: "text",
      text: Array.from({ length: paragraphs }, (_, para) => ({ document, extent: paragraph(para) })),
    },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: false }, end: { stated: false } },
    basis: null,
    supersedes: null,
    reason: "It is what the port is measured by.",
    inquiry: null,
    restrictedTo: null,
    detail: null,
    ...given,
  } as never);
  return id;
}

/** What a docket is told of the text of each of these: whether a case would hold it back, whether a whole copy of a
 *  standard that is sold is in it, and what is to be opened with it. Each is an outsider's that has `sent` these there
 *  before, nothing where it isn't given, or the team's, for the docket of a case. */
export function textsAsked(
  w: World,
  documents: readonly string[],
  by: { readonly sent: readonly string[] } | { readonly case: string } = { sent: [] },
) {
  const whose = "sent" in by ? { sentHere: () => by.sent as readonly Id<string>[] } : { case: by.case as Id<"CASE"> };
  const asked = documents.map((document) => ({ document: document as Id<string>, itself: true, ...whose }));
  return soldTextOf(checksOf(w) as unknown as State)(asked);
}
export const textsKnown = (w: World, documents: readonly string[]) =>
  textsAsked(w, documents).map(({ heldBack, whole }) => [heldBack, whole]);
/** Says in ann's name what is in a document's file, or in it and these beside it, or without what is `lacking`. */
export async function sold(
  w: World,
  says: SoldText,
  of: string | { readonly document: string; readonly lacking: string | null },
  ...beside: readonly string[]
): Promise<void> {
  const { document, lacking } = typeof of === "string" ? { document: of, lacking: null } : of;
  const opened = async (one: string) => {
    const { capture } = await w.done("ann", soldTextSaid, { document: one, beside: [], lacking: null });
    return { document: one, capture: capture ?? assert.fail("no file") };
  };
  const others = [];
  for (const one of beside) others.push(await opened(one));
  await w.done("ann", saySoldText, { ...(await opened(document)), beside: others, lacking, says });
}

// ---- a register ----

/** Where a site serves its register of licenses. */
export const LICENSES_AT = "https://board.example.gov/licenses.txt";
export const LICENSES = {
  kind: "licenses",
  name: "Dock licenses",
  source: "The harbor board",
  address: "https://board.example.gov/licenses",
  access: "open",
  useLimit: { law: "The board's terms", words: "For the board's own records only." },
  read: {
    files: [{ name: "all", address: LICENSES_AT, inside: null }],
    form: {
      as: "delimited",
      encoding: null,
      delimiter: "pipe",
      headings: { stand: "given", headings: ["NO", "WHO", "FEE"] },
    },
    columns: [
      { heading: "NO", role: { holds: "identifier", is: "license", space: null } },
      { heading: "WHO", role: { holds: "organization" } },
      { heading: "FEE", role: { holds: "amount", currency: "USD" } },
    ],
    key: ["NO"],
  },
};
const NO_FILTER = {
  names: null,
  organizations: null,
  identifiers: null,
  amount: null,
  days: null,
  places: null,
  entryKinds: null,
};
/** A register brought in from a document the team holds, and its first row, cited. */
export async function rowFrom(w: World, document: string) {
  const { register } = await w.done("ann", nameRegister, LICENSES as never);
  const from = { at: "document", document };
  const covers = { covers: "as_it_stands" };
  const stated = [{ part: "all", covers, date: null, standing: null }];
  const asked = { register, parts: null, filter: NO_FILTER, from, for: "team", stated, by: "count" };
  const { plan } = await w.done("ann", planImport, asked as never);
  await w.settle();
  await w.done("ann", importRegister, { plan, confirmed: [{ part: "all", covers }], reason: null } as never);
  await w.settle();
  const { items } = await w.done("ann", searchRegisters, {
    registers: null,
    filter: NO_FILTER,
    standing: false,
    order: "as_filed",
    after: null,
    limit: 10,
  } as never);
  const [row] = items as unknown as readonly { readonly row: string }[];
  const its = row?.row ?? assert.fail("no row came in");
  return { ...(await w.done("ann", citeRow, { row: its, document: null })), row: its };
}

/** A TAR archive of these texts, each under its name. */
export function tarred(files: Readonly<Record<string, string>>): Uint8Array {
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
