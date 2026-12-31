// What the cases do again and again: the bylaw on contracts, in force and binding on the city; the signing of a contract,
// dated by a paper; and the papers laid before the questions of its list.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { declareNorm } from "@civicsmith/substrate-norms";
import { askForDate, attest, holdEventFound } from "@civicsmith/substrate-time";
import { TIPS, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { lay, leaveOut, readNormAnswers } from "../../contract.ts";

const ZONE = "America/Halifax";
/** A day, a month or a year in the town's zone; or an instant, as it is written. */
export const day = (written: string) =>
  written.endsWith("Z")
    ? written
    : ({ value: written, precision: written.length === 10 ? "day" : "edtf", zone: ZONE } as const);
/** The words of the bylaw on contracts, letter for letter. */
export const BYLAW =
  "No officer shall sign a contract for more than £50,000 unless the Selectboard has first approved it by a vote at a public sitting. This section does not apply to a contract that an emergency order of the Selectboard named before it was signed. The Town Clerk shall keep a copy of every contract so approved.";
/** A contract, whose first paragraph gives its day, the second its price, the third with whom it is. */
export const contract = (price: string, supplier = "The Supplier is a private company.") =>
  `Signed on 3 March 2026.\n\nThe total price is ${price}.\n\n${supplier}`;

/** An event that the first paragraph of a paper states, on the day it gives. */
export async function eventOn(w: World, document: string, date: string): Promise<string> {
  const its = { document, extent: paragraph(0) };
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind: "award", status: "scheduled", passage: its, directness: "direct", where: null, concerns: [] },
    within: null,
    date: { passage: its, kind: "meeting", value: day(date), method: "read" },
  } as never);
  return String(id);
}
/** Another paper whose first paragraph attests an event held, on the day it gives; or that of a further paper does. */
export async function eventAlso(w: World, event: string, document: string, date: string, by = document) {
  const its = { document, extent: paragraph(0) };
  const fact = await w.done("ann", askForDate, {
    passage: its,
    kind: "meeting",
    value: day(date),
    method: "read",
  } as never);
  const passage_ = { document: by, extent: paragraph(0) };
  return w.done("ann", attest, { event, attestation: { datedFact: fact.id, passage: passage_ } });
}
/** The bylaw as a document holds it, from a day on, until the day that another document says it ends, where one is
 *  named; and as of a day through which another says that the copy is current. `other` is what is declared otherwise. */
export async function declared(
  w: World,
  document: string,
  from: string,
  ends?: { readonly on: string; readonly by: string },
  citation = "P.E.B.L. § 21",
  through?: { readonly on: string; readonly by: string },
  other: {
    readonly start?: object;
    readonly end?: object;
    readonly restrictedTo?: readonly string[];
    readonly supersedes?: string;
    readonly kind?: string;
    readonly text?: object;
    /** A further passage of its text. */
    readonly also?: object;
    readonly issuer?: object;
    readonly basis?: object;
  } = {},
) {
  const cites = { document, extent: paragraph(0) };
  const bound = (date: string) => ({ stated: true, date: day(date), cites });
  const ended =
    ends === undefined
      ? bound("2027-12-31")
      : { stated: true, date: day(ends.on), cites: { document: ends.by, extent: paragraph(0) } };
  const { id: norm } = await w.done("ann", declareNorm, {
    citation,
    kind: other.kind ?? "policy",
    issuer: other.issuer ?? { name: "The Selectboard" },
    held: { state: "text", text: [other.text ?? cites, ...(other.also === undefined ? [] : [other.also])] },
    copy: {
      ...{ declared: through === undefined ? "official" : "codifier", saysOfItself: [] },
      currentThrough:
        through === undefined ? null : { date: through.on, cites: { document: through.by, extent: paragraph(0) } },
    },
    period: { start: other.start ?? bound(from), end: other.end ?? ended },
    basis: other.basis ?? null,
    supersedes: other.supersedes ?? null,
    reason: "The city measures itself by it.",
    inquiry: null,
    restrictedTo: other.restrictedTo ?? null,
    detail: null,
  } as never);
  return String(norm);
}
/** The bylaw on answers to complaints, letter for letter. */
export const COMPLAINTS = {
  citation: "P.E.B.L. § 22",
  text: "The Town Clerk shall answer a written complaint within 10 business days after the day it is received. The answer shall be sent promptly to the person who complained. No answer is needed where the complaint was withdrawn.",
};
/** The city as an office, the bylaw in force and adopted by it, and the signing of a contract that a paper dates. */
export async function begun(
  w: World,
  paper: string = contract("£72,000"),
  date = "2026-03-03",
  repeal: string | null = null,
  rule: {
    readonly text: string;
    readonly citation?: string;
    readonly through?: { on: string; by: string };
    readonly takes?: object;
  } = {
    text: BYLAW,
  },
) {
  const office = await entity(w, "office", "City of Port Ellery");
  const { document: text } = await bring(w, rule.text);
  const { document: adoption } = await bring(w, "The city adopts the bylaw on contracts on 1 May 2019.");
  const adopted = await eventOn(w, adoption, "2019-05-01");
  const by = repeal === null ? null : (await bring(w, repeal)).document;
  const ends = by === null ? undefined : { on: "2026-02-01", by };
  const norm = await declared(w, text, "2019-05-01", ends, rule.citation, rule.through);
  await w.done("ann", recordAdoption, {
    takes: rule.takes ?? { whole: true },
    norm,
    body: office,
    cites: { document: adoption, extent: paragraph(0) },
    act: { event: adopted },
    from: { event: adopted },
    detail: null,
    reason: "The minutes say so.",
  } as never);
  const { document } = await bring(w, paper);
  const event = await eventOn(w, document, date);
  const of = { project: TIPS as string, event, office, norm: String(norm), portion: null };
  return {
    of,
    contract: document as string,
    text: text as string,
    adoption: adoption as string,
    repeal: by as string | null,
  };
}
/** Has an office adopt a norm, or a part of it, by minutes of its own, on 1 May 2019. */
export async function adopts(w: World, norm: string, office: string, part: string | null = null): Promise<void> {
  const what = part === null ? norm : `${part} of ${norm}`;
  const { document } = await bring(w, `Minutes of 1 May 2019: the city adopts ${what}.`);
  const event = await eventOn(w, document, "2019-05-01");
  await w.done("ann", recordAdoption, {
    takes: part === null ? { whole: true } : { whole: false, path: part },
    ...{ norm, body: office, act: { event }, from: { event }, detail: null, reason: "The minutes say so." },
    cites: { document, extent: paragraph(0) },
  });
}
/** The things of a project as they are held in another. */
export const inProject = <O extends { readonly project: string }>(of: O, project: string): O => ({ ...of, project });
export type Of = Awaited<ReturnType<typeof begun>>["of"];
/** A passage of a document as it is laid. */
export const laying = async (w: World, document: string, as: string, para: number, marks: readonly number[] = []) => ({
  lays: "passage" as const,
  of: { document, as, marks: await Promise.all(marks.map((one) => passage(w, document, one))), dated: null },
  shows: await passage(w, document, para),
  day: null,
  votes: null,
});
export type Lays = Awaited<ReturnType<typeof laying>>;
export const laid = async (w: World, of: Of, question: string, lays: Lays, who: Who = "ann") => {
  return w.done(who, lay, { ...of, question, lays, drafted: null });
};
export const read = async (w: World, of: Of, who: Who = "ann") => {
  return (await w.done(who, readNormAnswers, of)).norm;
};
/** The reading of one question. */
export const questionOf = (norm: Awaited<ReturnType<typeof read>>, question: string) =>
  norm.answers.find((one) => one.question === question);
/** What a member writes, with no draft behind it. */
export const says = (words: string) => ({ words, drafted: null });
export const leaving = (of: Of, question: string, what: object, why: string, words = "It says so itself.") =>
  ({ ...of, question, what, why, says: says(words), shownBy: [] }) as never;
/** What a refusal to leave something out tells: its code, the documents it names, and its facts by their names. */
export async function foundThere(w: World, args: never) {
  const answer = await w.ask("ann", leaveOut, args);
  assert.ok(!answer.ok);
  const facts = Object.fromEntries((answer.facts ?? []).map(({ name, value, code }) => [name, value ?? code ?? null]));
  return [answer.code, (answer.items ?? []).map(String), facts] as const;
}
/** Why a question isn't known, `null` where it is or that is withheld. */
export const whyOf = (norm: Awaited<ReturnType<typeof read>>, question: string) =>
  questionOf(norm, question)?.reads?.why ?? null;
/** The clerk's own certificate, that no vote was taken and no emergency order made, as what the keeper wrote. */
export async function certified(w: World) {
  const { document } = await capture(
    w,
    "https://minutes.port-ellery.example/entry/7",
    "10 March 2026.\n\nI certify:\n\nNo vote was taken.\n\nNo emergency order was made.",
  );
  const its = async (para: number) => {
    const lays = await laying(w, document, "clerks_certificate", para, [1]);
    return { ...lays, lays: "keeper", of: { ...lays.of, dated: await passage(w, document, 0) } } as never as Lays;
  };
  return { document: document as string, noVote: await its(2), noOrder: await its(3) };
}
/** Removes a document from the record for good. */
export const expunge = (w: World, document: string) =>
  w.done("ann", expungeDocument, {
    document,
    ground: { ground: "unlawful_to_hold" },
    reason: "It may not be held.",
  } as never);

/** The table of the store that holds a declared one. */
export function tableIn(state: DurableObjectState, name: string): string {
  const rows = [...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table'")].map((row) =>
    String(row.name),
  );
  const found = rows.filter((one) => one.endsWith(name));
  assert.equal(found.length, 1, `${name}: ${found.join()}`);
  return `"${found[0]}"`;
}
