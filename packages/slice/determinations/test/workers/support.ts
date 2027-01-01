// What the cases do again and again: an event, a norm that binds an office, a published finding; and a determination,
// as a member states one.

import { ruleList } from "@civicsmith/found-jurisdictions";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { lay } from "@civicsmith/slice-norm-answers";
import { recordFact } from "@civicsmith/substrate-money";
import {
  declareBenchmark,
  recordAdoption,
  recordImposition,
  withdrawBinding,
} from "@civicsmith/substrate-norm-binding";
import { declareNorm } from "@civicsmith/substrate-norms";
import { attest, chooseGoverning, holdEvent, holdEventFound, readEvent, setStatus } from "@civicsmith/substrate-time";
import { DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  beginDetermination,
  type DeterminationAsked,
  type FindingAsked,
  type NormAsked,
  type RowAsked,
  readDetermination,
  reevaluate,
  supersede,
} from "../../contract.ts";

/** The zone of the world's team. */
export const ZONE = "America/Halifax";
export const day = (written: string) => ({ value: written, precision: "day", zone: ZONE });

/** An event a member saw, on a day or a span of days, or on none. */
export const event = async (w: World, date: JsonValue) =>
  (
    await w.done("ann", holdEvent, {
      kind: "award",
      status: "scheduled",
      attestation: { testimony: { basis: "I was there.", date } },
      where: null,
      concerns: [],
      within: null,
    })
  ).id as string;
/** An event that a paper states, on the day it gives. */
export const eventOn = (w: World, document: string, date: string) => {
  const passage = { document, extent: paragraph(0) };
  return w.done("ann", holdEventFound, {
    ...{ kind: "award", status: "scheduled", passage, directness: "direct", where: null, concerns: [], within: null },
    date: { passage, kind: "meeting", value: day(date), method: "read" },
  } as never);
};
/** One whose day a paper gives that bo may not see, and a member who was there another; and what has either govern. */
export async function secretly(w: World, papers: string, spoken: string) {
  const { document } = await bring(w, `It was done on ${papers}.`);
  const its = await eventOn(w, document, papers);
  const testimony = { basis: "I was there.", date: day(spoken) };
  const { attestations } = await w.done("ann", attest, { event: its.id, attestation: { testimony } } as never);
  const [paper] = its.attestations;
  const said = attestations.find(({ id }) => id !== paper?.id);
  const govern = (by: "paper" | "said") =>
    w.done("ann", chooseGoverning, {
      ...{ event: its.id, attestation: (by === "paper" ? paper : said)?.id ?? "", reason: "The clerk knows." },
    });
  await govern("paper");
  await limit(w, document, [DUES]);
  return { event: its.id as string, govern };
}
/** Places an event at another day, which a member says governs. */
export async function placed(w: World, its: string, date: JsonValue): Promise<void> {
  const before = await w.done("ann", readEvent, { event: its });
  const held = await w.done("ann", attest, { event: its, attestation: { testimony: { basis: "The clerk.", date } } });
  const known = before.attestations.map(({ id }) => id);
  const added = held.attestations.find(({ id }) => !known.includes(id));
  await w.done("ann", chooseGoverning, { event: its, attestation: added?.id ?? "", reason: "The clerk knows." });
}
/** Says how an event stands now: put off, canceled, or to be held as it was. */
export const stated = (w: World, its: string, status: "scheduled" | "canceled" | "postponed") =>
  w.done("ann", setStatus, { event: its, status, attestation: { testimony: { basis: "The clerk.", date: null } } });

const bound = (date: string | null, document: string) =>
  date === null ? { stated: false } : { stated: true, date: day(date), cites: { document, extent: paragraph(0) } };
/** The one edition there is of each standard. */
const EDITION = "2000";
/** Has a law, in force from an event on, impose a policy on an office. */
export async function imposes(w: World, its: { readonly norm: string }, office: string, from: string): Promise<void> {
  const { document } = await bring(w, "Harbour Act: every port keeps to the league's policy.");
  const cites = { document, extent: paragraph(0) };
  const { id } = await w.done("ann", declareNorm, {
    citation: "Harbour Act s. 4",
    kind: "statute",
    issuer: { name: "The Legislature" },
    held: { state: "text", text: [cites] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: true, event: from }, end: bound("2030-12-31", document) },
    basis: null,
    supersedes: null,
    reason: "It binds the ports.",
    inquiry: null,
    restrictedTo: null,
    detail: null,
  } as never);
  const by = { norm: id, path: null };
  await w.done("ann", recordImposition, {
    takes: { whole: true },
    norm: its.norm,
    body: office,
    by,
    cites,
    reason: "The Act says so.",
  });
}
/** A policy whose text is a document of the team's, in force over the days given, of a league of ports or of the office
 *  given; limited to a project where one is named, and with a text in further documents too where they are. A standard is
 *  one that is paid for, whose text is kept inside the team. */
export async function norm(
  w: World,
  citation: string,
  [from, to]: readonly [string | null, string | null] = ["2000-01-01", "2030-12-31"],
  office: string | null = null,
  only: typeof DUES | null = null,
  kind: "policy" | "standard" = "policy",
  beside: readonly string[] = [],
) {
  const { document } = await bring(w, `${citation}: a lease is put to a vote.`);
  if (only !== null) await limit(w, document, [only]);
  const { id } = await w.done("ann", declareNorm, {
    citation,
    kind,
    issuer: office === null ? { name: "The League of Ports" } : { entity: office },
    held: { state: "text", text: [document, ...beside].map((one) => ({ document: one, extent: paragraph(0) })) },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: bound(from, document), end: bound(to, document) },
    basis: null,
    supersedes: null,
    reason: "The port measures itself by it.",
    inquiry: null,
    restrictedTo: only === null ? null : [only],
    detail:
      kind === "policy"
        ? null
        : { designation: citation, edition: EDITION, editionDate: null, access: "paywalled", target: null },
  } as never);
  return { norm: id as string, document: document as string, kind };
}
/** A policy of the league's that begins at an event, and whose end a paper states. */
export async function begins(w: World, citation: string, start: string, document: string) {
  const text = await bring(w, `${citation}: a lease is put to a vote.`);
  const { id } = await w.done("ann", declareNorm, {
    ...{ citation, kind: "policy", issuer: { name: "The League of Ports" } },
    held: { state: "text", text: [{ document: text.document, extent: paragraph(0) }] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: true, event: start }, end: bound("2030-12-31", document) },
    ...{ basis: null, supersedes: null, reason: "The league revised it.", inquiry: null, restrictedTo: null },
    detail: null,
  } as never);
  return { norm: id as string, document: text.document as string, kind: "policy" as const };
}
/** Declares a norm a benchmark for an office. */
export const compares = (w: World, its: { readonly norm: string }, office: string) =>
  w.done("ann", declareBenchmark, { norm: its.norm, body: office, reason: "We compare by it." });

/** Has an office adopt a policy or a standard, by a resolution of its own, from a day or an event on, and answers what
 *  withdraws that. */
export async function adopts(
  w: World,
  its: { readonly norm: string; readonly kind: "policy" | "standard" },
  office: string,
  from: { readonly date: string } | { readonly event: string } = { date: "2020-01-01" },
) {
  const by = await norm(w, "Resolution 7", undefined, office);
  const { id } = await w.done("ann", recordAdoption, {
    takes: { whole: true },
    norm: its.norm,
    body: null,
    act: { norm: by.norm },
    cites: { document: by.document, extent: paragraph(0) },
    from,
    detail: its.kind === "policy" ? null : { edition: EDITION, localAmendments: [], mode: "voluntary" },
    reason: "The board adopted it.",
  });
  return () => w.done("ann", withdrawBinding, { fact: id, reason: "It was read wrong." });
}

/** A question the team concluded, in a published case of the project's. */
export async function finding(w: World, words = "Was the lease put to a vote?") {
  const paper = await bring(w, `The minutes, on this: ${words}`);
  const its = await concluded(w, words, "It was not", paper.document);
  const about = { project: TIPS, question: its.question as string, papers: [paper], claim: its.claim } as const;
  const publish = (of?: Parameters<typeof published>[2], claim = about.claim) => published(w, { ...about, claim }, of);
  return { question: its.question as string, document: paper.document as string, publish };
}
export { entity };

type Asked = Omit<DeterminationAsked, "project">;
/** What a determination is made of here: each norm shown by one row of its own document beside what shows the act,
 *  where nothing else is said. */
export type Stating = {
  readonly event: string;
  readonly office: string;
  readonly findings: readonly FindingAsked[];
  readonly norms: readonly (Pick<NormAsked, "norm"> & {
    readonly document: string;
    readonly rows?: readonly RowAsked[];
  })[];
};
export async function stating(w: World, { event, office, findings, norms }: Stating): Promise<Asked> {
  const minutes = await passage(w, (await bring(w, `The minutes of ${event}: the lease was signed.`)).document);
  const asked: NormAsked[] = [];
  for (const { norm, document, rows } of norms) {
    const aligned = {
      requires: await passage(w, document, 0),
      did: { piece: minutes },
      note: null,
    } as const;
    asked.push({ norm, portion: null, rows: rows ?? [aligned] });
  }
  return { act: { event, office, shownBy: [minutes] }, findings, norms: asked, cause: null, comparison: null };
}
/** Has a member determine it, or determine it anew in another's place, and answers its id. */
export async function determined(w: World, its: Stating & { readonly inPlaceOf?: string }, who: Who = "ann") {
  const asked = await stating(w, its);
  const { inPlaceOf } = its;
  const { determination } =
    inPlaceOf === undefined
      ? await w.done(who, beginDetermination, { project: TIPS, ...asked })
      : await w.done(who, supersede, { determination: inPlaceOf, by: asked, reason: says("Anew.") });
  return determination as string;
}
export const says = (words: string) => ({ words, drafted: null });

export const seenBy = async (w: World, id: string, who: Who = "ann") =>
  (await w.done(who, readDetermination, { determination: id })).determination;
/** Has a member look at one again, by how it read to them, and answers how it reads then, or why it is refused. */
export async function looked(
  w: World,
  id: string,
  findings: DeterminationAsked["findings"] | null = null,
  who: Who = "ann",
) {
  const { seen } = await seenBy(w, id, who);
  return w.ask(who, reevaluate, { determination: id, seen, findings, reason: says("It is as we found it.") });
}

type Sides = { readonly payer: string; readonly payee: string };
/** A payment read from a document of its own, whose source says how settled it is; limited to a project where one is
 *  given. */
export async function paid(w: World, amount: string, sides: Sides, standing: string, only: typeof DUES | null = null) {
  const { document } = await bring(w, `Paid ${amount} for the dredging, ${standing}.`);
  if (only !== null) await limit(w, document, [only]);
  const passage = { document, extent: paragraph(0) };
  const { fact } = await w.done("ann", recordFact, {
    figure: amount,
    kind: "payment",
    phase: "actual",
    stage: "paid",
    adjusts: null,
    standing: { standing, words: standing, passage },
    basis: "cash",
    period: { period: day("2026-03-01") },
    debtPart: null,
    payer: { stated: true, entity: sides.payer },
    payee: { stated: true, entity: sides.payee },
    balanceClass: null,
    buys: null,
    concerns: [],
    source: { passage },
    method: "typed",
    inquiry: null,
  } as never);
  return fact as string;
}

/** A board that adopted a standard, an act of its, and a published finding, with what a breach of the standard states. */
export async function begun(w: World) {
  const office = await entity(w, "office", "Port Ellery Board");
  const its = await norm(w, "LP 101");
  const withdraw = await adopts(w, its, office);
  const act = await event(w, day("2024-06-03"));
  const found = await finding(w);
  const edition = await found.publish();
  const asked = { from: "published", ...edition, finding: found.question } as const;
  const of = { event: act, office, findings: [asked] };
  const breach = await stating(w, { ...of, norms: [{ ...its }] });
  return { office, its, withdraw, act, found, edition, of, breach };
}

/** The bylaw on contracts of the place of tests, which has a list, in force and adopted by the city; the signing of a
 *  contract at a price, which its paper dates; and a published finding. `asked` is all that a determination of it is made
 *  of; `lays` puts a paragraph of a paper before a question; and by `contracted` and then `certified` the evidence comes
 *  to show that nobody voted on it. The bylaw is limited to projects where some are named. */
export async function bylaw(
  w: World,
  price = "£72,000",
  { only = null }: { readonly only?: readonly (typeof TIPS | typeof DUES)[] | null | undefined } = {},
) {
  const office = await entity(w, "office", "City of Port Ellery");
  const list = ruleList("port-ellery-contracts-over-50000");
  const { rule } = list?.holds as unknown as { readonly rule: { readonly text: string; readonly citation: string } };
  const text = await bring(w, rule.text);
  if (only !== null) await limit(w, text.document, [...only]);
  const cites = { document: text.document, extent: paragraph(0) };
  const held = (value: string) => ({ stated: true, date: day(value), cites });
  const { id } = await w.done("ann", declareNorm, {
    ...{ citation: rule.citation, kind: "policy", issuer: { name: "The Selectboard" } },
    held: { state: "text", text: [cites] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: held("2019-05-01"), end: held("2027-12-31") },
    ...{ basis: null, supersedes: null, reason: "It is the bylaw.", inquiry: null, restrictedTo: only, detail: null },
  } as never);
  await adopts(w, { norm: String(id), kind: "policy" }, office);
  const words = `Signed on 3 March 2026.\n\nThe total price is ${price}.\n\nThe Supplier is a private company.`;
  const { document: paper } = await bring(w, words);
  const its = { document: paper, extent: paragraph(0) };
  const { id: signing } = await w.done("ann", holdEventFound, {
    ...{ kind: "signing", status: "scheduled", passage: its, directness: "direct", where: null, concerns: [] },
    ...{ within: null, date: { passage: its, kind: "signed", value: day("2026-03-03"), method: "read" } },
  } as never);
  const found = await finding(w);
  const edition = await found.publish();
  const at = { from: "published", ...edition, finding: found.question } as const;
  const shows = await passage(w, paper, 1);
  const act = { project: TIPS, event: String(signing), office, norm: String(id), portion: null };
  const asked = {
    act: { event: act.event, office, shownBy: [shows] },
    ...{ findings: [at], norms: [{ norm: act.norm, portion: null, rows: [] }], cause: null, comparison: null },
  };
  type By = { readonly as: string; readonly mark: number; readonly dated?: number };
  const KEEPER = "clerks_certificate";
  const laying = async (document: string, para: number, { as, mark, dated }: By) => ({
    lays: as === KEEPER ? ("keeper" as const) : ("passage" as const),
    of: {
      ...{ document, as, marks: [await passage(w, document, mark)] },
      dated: dated === undefined ? null : await passage(w, document, dated),
    },
    ...{ shows: await passage(w, document, para), day: null, votes: null },
  });
  const lays = async (question: string, document: string, para: number, by: By, who: Who = "ann") =>
    w.done(who, lay, { ...act, question, lays: await laying(document, para, by), drafted: null });
  const signed = { as: "signed_contract", mark: 0 };
  const contracted = async (who: Who = "ann") => {
    await lays("over_limit", paper, 1, signed, who);
    await lays("with_public_body", paper, 2, signed, who);
  };
  const certified = async (who: Who = "ann") => {
    const { document } = await capture(
      w,
      "https://minutes.port-ellery.example/entry/7",
      "10 March 2026.\n\nI certify:\n\nNo vote was taken.\n\nNo emergency order was made.",
    );
    const by = { as: KEEPER, mark: 1, dated: 0 };
    await lays("named_in_order", document, 3, by, who);
    await lays("approved_first", document, 2, by, who);
    return document as string;
  };
  return {
    office,
    act,
    asked,
    found,
    edition,
    paper: paper as string,
    text: text.document,
    laying,
    lays,
    contracted,
    certified,
    signed,
  };
}
