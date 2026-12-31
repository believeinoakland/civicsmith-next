// What the cases do again and again: a case prepared from what a project concluded on, what its owner's key signs, and
// the signing of it.
import { NS_RATIFY } from "@civicsmith/found-signatures";
import { knock, pullItem } from "@civicsmith/intake-inbox";
import { answerAsSource, recordConsent, sayKnowsSource, sourcesOf } from "@civicsmith/intake-sources";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { hasFile } from "@civicsmith/kernel-store";
import { acknowledgeForCase } from "@civicsmith/slice-case-checks";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { readDraft, writeDraft } from "@civicsmith/slice-case-drafts";
import {
  checkHomeDetails,
  chooseCredit,
  homeDetails,
  readyEvidence,
  sayHowTheyKnow,
} from "@civicsmith/slice-case-evidence";
import { checkCase, type PreparedShown, prepareCase, preparedFor } from "@civicsmith/slice-case-preparation";
import { suggestVersion } from "@civicsmith/slice-citing";
import { editionsOf } from "@civicsmith/slice-publication";
import { type ArgsOf, aiIn, at, SECOND, STRANGER, TIPS, bytesOf as utf8, value, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { type Key, keyOf, sign } from "@civicsmith/world/keys";
import { paragraph } from "@civicsmith/world/slice-content";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { draftOn } from "@civicsmith/world-drafts";
import { concludedFor } from "@civicsmith/world-stances/cases";
import { checkedText } from "../../../case-checks/test/workers/checked-text.ts";
import * as C from "../../contract.ts";
import { hooksOf, preparationOf } from "./world.ts";

/** Ends one storage operation, which the platform allows thirty seconds, as requests in production are apart. */
export const pause = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));
const on = (draft: string) => ({ project: TIPS, draft });

/** A document the team captured, whose text no other has. */
export const paper = async (w: World, word: string, text = `The Board approved the lease: ${word}.`) =>
  (await capture(w, `https://port.example.gov/${encodeURIComponent(word)}`, text)).document;
/** Who gave the letters of a world, each somebody unnamed. */
const givers = new WeakMap<World, string[]>();
const unnamedOf = (w: World): readonly string[] => givers.get(w) ?? [];
function gave(w: World, source: string | null): string {
  if (source === null) throw new Error("nobody gave it");
  givers.set(w, [...unnamedOf(w), source]);
  return source;
}
/** A document that somebody unnamed gave a member, whose source a case then withholds. */
export async function letter(w: World, word: string): Promise<string> {
  const { document } = await bring(w, `A clerk told us of the lease: ${word}.`);
  gave(w, await givenBySomeone(w, document));
  return document;
}
/** A document that somebody handed in at the doorbell, who said that they may be named to the public by a pseudonym; and
 *  what they do to take that back, which waits in the inbox from then on. */
export async function handedIn(w: World, word: string) {
  const material = { text: `The lease was never put to a vote: ${word}.` };
  const { receipt, secret } = await w.done(STRANGER, knock, {
    material,
    note: null,
    contact: null,
    secret: "make_one",
  });
  await w.settle();
  const stated = {
    evidence: "document",
    letter: "C",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: null,
  };
  const pulls = { item: receipt, stated, reason: "It bears on the lease." };
  const { filed } = await w.done("ann", pullItem, pulls as unknown as ArgsOf<typeof pullItem>);
  const { document } = filed as { readonly document: string };
  await w.settle();
  const [arrival] = (await w.done("ann", sourcesOf, { document })).arrivals;
  const source = gave(w, arrival?.source ?? null);
  await w.pass(SECOND);
  const consents = {
    source,
    to: { detail: "pseudonym", audience: "public" },
    given: at(w.clock.now()),
    evidence: { words: "They told me.", cites: null },
  };
  await w.done("ann", recordConsent, consents as unknown as ArgsOf<typeof recordConsent>);
  const withdraw = () => w.done(STRANGER, answerAsSource, { secret: secret ?? "", ask: null, answer: "withdraw" });
  return { document, withdraw };
}
/** Has a question that rests on something be answered by a claim, on which the project draws and concludes. */
export async function answered(w: World, question: string): Promise<void> {
  await pause();
  await accepted(w, question, "The lease was approved without a vote");
  await pause();
  await concludedFor(w, TIPS, question);
  await w.settle();
}
/** A question of its own that rests on a document and is answered. */
async function concludedOn(w: World, document: string) {
  await pause();
  const question = await opened(w, "Was the lease put to a vote?");
  await checkedText(w, document, paragraph(0));
  await cited(w, question, { document, place: paragraph(0) });
  await answered(w, question);
  return { question, document };
}

/** Writes the words that a case needs to pass, each sentence resting on a finding. */
async function writeWords(
  w: World,
  draft: string,
  question: string,
  word: string,
  isNext: boolean,
  by: string,
): Promise<void> {
  const says = (text: string, as = "fact") => [{ text, cites: [{ to: "finding", question }], as, framedBy: null }];
  const words = {
    title: "The lease of the berth",
    addressed: { to: "The Harbor Board", for: "An answer in public" },
    area: "Harbors",
    says: says("The lease was approved without a vote."),
    why_this_subject: says("We chose it since nobody had asked.", "own_reason"),
    scope: says("It covers the one lease.", "own_reason"),
    acknowledgment: says(`We could be wrong about the vote, of ${word} too.`, "opinion"),
    account: says("The lease was approved without a vote."),
    left_out: { sentences: says(`We left out the rent, of ${word} too.`, "own_reason"), exclusions: [] },
    ...(isNext ? { what_changed: says(`It rests on ${word} now.`) } : {}),
  };
  const { parts } = await w.done(by, readDraft, on(draft));
  const puts = Object.entries(words).map(([part, one]) => ({
    ...{ part, words: one, began: null },
    over: parts[part as keyof typeof parts].stamp,
  }));
  await w.done(by, writeDraft, { ...on(draft), parts: puts } as unknown as ArgsOf<typeof writeDraft>);
}
/** A question the project concluded on, and the document it rests on. */
type Rests = { readonly question: string; readonly document: string };
/** What a case is prepared from; by itself it rests on one captured document, by a question of its own. */
export type Its = {
  readonly by?: string;
  /** The case whose next edition it is. */
  readonly of?: string;
  /** Tells what it rests on from what another case does. */
  readonly word?: string;
  /** What the captured document says. */
  readonly text?: string;
  /** What it relies on, where the project has concluded on that already. */
  readonly rests?: Rests;
  /** What a finding beside it rests on, which only supports the case; a document alone, by a question of its own. */
  readonly beside?: string | Rests;
  readonly opens?: "closed" | "team" | "public";
};
/** A prepared case, as its test knows it. */
export type Case = Pick<PreparedShown, "preparation" | "draft" | "as"> & {
  readonly sha256: Sha256Hex;
  readonly project: Id<string>;
  readonly by: string;
  readonly document: CaseDocument;
  /** What it rests on. */
  readonly rests: Rests;
};
/** Makes a draft of a case that could be prepared, but for what its check still wants. */
async function drafted(w: World, { by = "ann", of, word = "minutes", text, rests, beside }: Its) {
  const on1 = rests ?? (await concludedOn(w, await paper(w, word, text)));
  const second = typeof beside === "string" ? await concludedOn(w, beside) : (beside ?? null);
  const findings = [
    { question: on1.question, role: "relied_on" },
    ...(second === null ? [] : [{ question: second.question, role: "supporting" } as const]),
  ] as const;
  const draft = await draftOn(w, findings, of ?? null, by);
  for (const { document } of second === null ? [on1] : [on1, second]) {
    await pause();
    const { shown, found } = await w.done(by, homeDetails, { ...on(draft), document });
    const notPersonal = found.map(({ key }) => key);
    await w.done(by, checkHomeDetails, {
      ...on(draft),
      document,
      shown,
      notPersonal,
      marked: [],
      lists: false,
      publicAt: null,
    });
  }
  await credited(w, draft, "publishing", by);
  await writeWords(w, draft, on1.question, word, of !== undefined, by);
  await w.done(by, readyEvidence, { ...on(draft), after: null });
  return { draft, rests: on1 };
}
export const credited = (
  w: World,
  draft: string,
  what: "publishing" | { readonly attested: string },
  by: string,
  level: "team" | "name" = "team",
) => w.done(by, chooseCredit, { on: { ...on(draft), for: what }, credit: { level }, reason: "So it is to be told." });
/** Answers each thing that a case is found to want, as an owner does. */
async function answerWants(w: World, draft: string, opens: string, by: string): Promise<void> {
  const { wants } = await w.done(by, checkCase, { ...on(draft), opens } as ArgsOf<typeof checkCase>);
  for (const want of wants)
    if (want.want === "self_attested_acknowledged") {
      const says = { selfAttested: want.document, reason: "The Board publishes nothing else." };
      await w.done(by, acknowledgeForCase, { ...on(draft), shown: want.shown, of: says });
    } else if (want.want === "how_they_know")
      await w.done(by, sayHowTheyKnow, { ...on(draft), material: want.material, knows: { notSafeToSay: true } });
    else if (want.want === "knows_source")
      for (const source of unnamedOf(w)) await w.done(by, sayKnowsSource, { source, knows: true });
    // Vouched for by the team alone, a source who isn't named would bear out no finding by itself.
    else if (want.want === "credit" && typeof want.for === "object" && "attested" in want.for)
      await credited(w, draft, { attested: want.for.attested }, by, "name");
}
/** A case prepared from a draft of its own, as an owner prepares one. */
export async function prepared(w: World, its: Its = {}): Promise<Case> {
  const { by = "ann", opens = "closed" } = its;
  const { draft, rests } = await drafted(w, its);
  await pause();
  await answerWants(w, draft, opens, by);
  await w.settle();
  await w.pass(SECOND);
  const made = await prepare(w, { draft, rests, opens, by });
  await w.pass(SECOND);
  return made;
}
/** Prepares the case of a draft that lacks nothing. */
export async function prepare(
  w: World,
  {
    draft,
    rests,
    opens = "closed",
    by = "ann",
  }: Pick<Case, "rests"> & Pick<Its, "opens" | "by"> & { readonly draft: string },
): Promise<Case> {
  await pause();
  // Whoever prepares it confirms how it is marked, once nothing else is wanted.
  // canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
  const marking = (await w.done(by, checkCase, { ...on(draft), opens })).wants.find(
    (one) => one.want === "marking_confirmed",
  );
  await pause();
  if (marking?.want === "marking_confirmed")
    await w.done(by, acknowledgeForCase, { ...on(draft), shown: marking.shown as string, of: { marking: true } });
  await pause();
  const { over, faults, wants } = await w.done(by, checkCase, { ...on(draft), opens });
  if (faults.length + wants.length > 0) throw new Error(`it isn't ready: ${JSON.stringify([faults, wants])}`);
  await pause();
  const made = await w.done(by, prepareCase, { ...on(draft), opens, over, noUndeclaredTie: true });
  const { document, sha256 } = value(preparedFor(preparationOf(w), await w.as(by), TIPS, made.preparation));
  const { preparation, as } = made;
  return { preparation, as, sha256, draft: made.draft, project: TIPS, by, document, rests };
}
export const named = ({ project, preparation }: Pick<Case, "project" | "preparation">) => ({ project, preparation });

/** Signs each statement as its owner's key does. */
export async function signatures(w: World, statements: C.Statements, by = "ann", key?: Key): Promise<C.Signatures> {
  const its = key ?? (await keyOf(w, by));
  const over = (statement: string) => sign(its, NS_RATIFY, utf8(statement));
  const findings = [];
  for (const one of statements.findings) findings.push({ finding: one.finding, signature: await over(one.statement) });
  const evidence = [];
  for (const one of statements.evidence)
    evidence.push({ material: one.material, signature: await over(one.statement) });
  return { case: await over(statements.case), findings, evidence };
}
/** What `signCase` takes, made of what `whatToSign` told. */
export async function toSign(w: World, its: Case) {
  await pause();
  const told = await w.done(its.by, C.whatToSign, named(its));
  if (!told.ready) throw new Error(`nothing to sign: ${JSON.stringify(told)}`);
  return { ...named(its), signing: told.signing as string, signatures: await signatures(w, told.statements, its.by) };
}
export async function signed(w: World, its: Case): Promise<C.SigningShown> {
  const signing = await toSign(w, its);
  await pause();
  return w.done(its.by, C.signCase, signing);
}

export const isOut = (w: World, { as, sha256: text }: Case): boolean =>
  editionsOf(publicationOf(w), as.case).some((one) => one.edition === as.edition && one.sha256 === text);
/** Whether the public store holds a file. */
export const holds = (w: World, digest: Sha256Hex) => hasFile(w.files("published"), digest);
/** Every file the case brings. */
export const filesOf = ({ document }: Case): readonly Sha256Hex[] =>
  document.materials.flatMap((one) => (one.text === null ? [one.sha256] : [one.sha256, one.text]));
/** How many rows of this package's still say that something is to be done, or hold a file or a signature. */
export const left = (w: World): number =>
  ["owing", "carried", "signature"]
    .map((table) => {
      const { sql } = w.state.storage;
      const [its] = sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE ?", `%case_signing%${table}`)
        .toArray();
      return Number(sql.exec(`SELECT count(*) AS n FROM "${String(its?.name)}"`).one().n);
    })
    .reduce((sum, n) => sum + n, 0);

/** Runs an act once, as the public store is asked for a file for the nth time from now. A case of one
 *  document brings two files, for each of which it is asked once before it is put, and once more as the edition is
 *  made ready. */
export function atFile(w: World, nth: number, act: () => unknown): void {
  let asked = 0;
  hooksOf(w).files = async (asks, key) => {
    if (asks !== "head" || !key.includes("/published/")) return;
    asked += 1;
    if (asked !== nth) return;
    hooksOf(w).files = undefined;
    await act();
  };
}
/** Has the AI, all of whose reading everybody may see, suggest another answer to the question that a case relies on, and
 *  answers the suggestion's id. */
export async function answeredOtherwise(w: World, { rests: { question, document } }: Case): Promise<string> {
  w.here.seesRuns = () => true;
  const legs = [{ rests: { document, place: paragraph(0) }, role: "supports", note: null, limited: false }] as const;
  const account = { question, derivedFrom: null, name: "Voted on", description: "What the minutes show.", legs };
  const sent = { request: null, proposal: { ...account, claim: "The lease was put to a vote" } };
  const { proposal } = await w.done(aiIn(TIPS as Id<string>), suggestVersion, sent);
  if (proposal === null) throw new Error("nothing was held");
  return proposal;
}
/** Whether the public store can be written to. */
export function storeStands(w: World, isUp: boolean): void {
  hooksOf(w).files = isUp
    ? undefined
    : (asks, key) => {
        if (asks === "put" && key.includes("/published/")) throw new Error("the store is away");
      };
}
