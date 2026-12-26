// What the cases do again and again: a case prepared from a draft, what its owner's key signs, and the signing of it.
import { NS_RATIFY } from "@civicsmith/found-signatures";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { hasFile } from "@civicsmith/kernel-store";
import { type CaseDocument, writeFinding } from "@civicsmith/slice-case-document";
import { startDraft } from "@civicsmith/slice-case-drafts";
import type { CaseDay, DividedFrom } from "@civicsmith/slice-case-facts";
import { drawCaseId, editionsOf } from "@civicsmith/slice-publication";
import { id, TIPS, bytesOf as utf8, value, type World } from "@civicsmith/world";
import { type Key, keyOf, sign } from "@civicsmith/world/keys";
import { publicationOf, publishedFamilyOf } from "@civicsmith/world/slice-publication";
import { clearingEdition, type Paper, paperOf, soundCase } from "@civicsmith/world-published/publishers";
import * as C from "../../contract.ts";
import type { Case } from "./stand-in/case-preparation.ts";
import { preparingOf } from "./world.ts";

export const MINUTES = "INFO-2026-aaaaaaaaaaaaaaaa";

/** Papers of their own, by a word that tells one test's from another's. */
export function papersOf(many: number, word = "paper"): readonly [Paper, ...Paper[]] {
  const [first, ...rest] = Array.from({ length: many }, (_, n) => {
    const core = Array.from(`${word} ${n}`, (one) => (/[a-z0-9]/.test(one) ? one : "x")).join("");
    return paperOf(id(`INFO-2026-${core.padEnd(16, "a").slice(-16)}`));
  });
  if (first === undefined) throw new Error("a case rests on a paper");
  return [first, ...rest];
}
/** Something that waits, so that the case may not go out. */
export const WAITS = { faults: [{ told: "owners", check: "withdrawal_waiting", name: null, hour: null } as never] };
type Listed = CaseDocument["materials"][number];
/** Material whose every moment is told by the day. */
const byDay = (one: Listed, day: CaseDay): Listed =>
  JSON.parse(JSON.stringify(one, (field, held) => (field === "at" ? day : held)));
/** Material as a letter from somebody unnamed, that came in on a day. */
const letter = ({ sha256: digest, document, title }: Listed, day: CaseDay): Listed =>
  ({
    is: "member_document",
    sha256: digest,
    document,
    title,
    text: null,
    custody: [{ who: { withheld: true, reason: "They asked." }, did: "handed it over", day }],
    travels: { as: "cleaned_copy", copy: digest, nothingToClean: true },
    author: { named: "City Clerk" },
    source: {
      withheld: true,
      reason: "They asked.",
      knows: { notSafeToSay: true },
      genuine: { by: "issuer", who: "the City Clerk", how: "It is on their own site." },
      receipts: [],
    },
    origin: null,
    archivedCopy: null,
    attestations: [{ by: "project", day }],
    selfAttested: { by: { level: "team" }, day, reason: "There is no archive of it" },
    captureGrade: "B",
    releases: [],
    sealed: false,
    earlierTimestamp: "none",
  }) as never;

/** What a case says otherwise where all its papers but the first are letters from somebody unnamed, that came in on a day: every moment of
 *  that day is told by the day alone. */
export const unnamedOn =
  (day: CaseDay) =>
  ({ materials, searched, ties }: CaseDocument): Partial<CaseDocument> => ({
    preparedAt: day,
    bar: null,
    ties: ties.map((one) => ({ ...one, at: day })),
    searched: {
      ...searched,
      at: day,
      levels: Object.fromEntries(
        Object.entries(searched.levels).map(([level, one]) => [level, { ...one, lastLooked: day }]),
      ) as never,
    },
    materials: materials
      .map((one, nth) => (nth === 0 ? byDay(one, day) : letter(one, day)))
      .sort((a, b) => (a.sha256 < b.sha256 ? -1 : 1)),
  });

export type Its = {
  readonly by?: string;
  readonly project?: Id<string>;
  readonly of?: Id<"CASE">;
  /** The question it answers, else one of its own; and what that was divided from, as the text says it. */
  readonly question?: string;
  readonly dividedFrom?: DividedFrom;
  readonly papers?: readonly [Paper, ...Paper[]];
  readonly text?: (sound: CaseDocument) => Partial<CaseDocument>;
  readonly over?: Partial<Case>;
};
/** A case whose one finding was divided from another question, as its text says that. */
function dividing(document: CaseDocument, dividedFrom: DividedFrom): CaseDocument {
  const chain = document.chain.map((one) => ({ ...one, dividedFrom }));
  const findings = document.findings.map((one, nth) => {
    const its = chain[nth];
    return its === undefined ? one : { ...one, sha256: sha256(writeFinding(its, document.format)) };
  });
  return { ...document, chain, findings };
}
/** A case prepared from a draft of its own, or the next edition of the one given. */
export async function prepared(w: World, its: Its = {}): Promise<Case> {
  const { by = "ann", project = TIPS, papers = [paperOf(id(MINUTES))], text, over = {} } = its;
  const all = { ...publishedFamilyOf(w), clock: w.clock, team: w.team() };
  const { publication } = all;
  const out = its.of !== undefined && editionsOf(publication, its.of).length > 0;
  const { draft } = await w.done(by, startDraft, { project, case: out ? (its.of ?? null) : null, title: null });
  // A question of its own, by its first paper, so that no finding of one case is an edition of another's.
  const about = { project, question: id(its.question ?? papers[0].document.replace("INFO", "INQ")), papers };
  const of = its.of ?? value(drawCaseId(publication));
  const sound = soundCase(all, of, about);
  const stated = text === undefined ? sound : soundCase(all, of, about, text(sound));
  const document = its.dividedFrom === undefined ? stated : dividing(stated, its.dividedFrom);
  const ctx = await w.as(by);
  // Has the public docket know of which bytes each document is, as the record of a team would say it.
  await clearingEdition(all, { ctx, member: ctx.caller, key: await keyOf(w, by) }, document);
  return preparingOf(w).prepare(ctx, draft, document, over);
}
export const named = ({ project, preparation }: Case) => ({ project, preparation });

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
export async function toSign(w: World, its: Case, by = "ann") {
  const told = await w.done(by, C.whatToSign, named(its));
  if (!told.ready) throw new Error(`nothing to sign: ${JSON.stringify(told)}`);
  return { ...named(its), signing: told.signing as string, signatures: await signatures(w, told.statements, by) };
}
export const signed = async (w: World, its: Case) => w.done("ann", C.signCase, await toSign(w, its));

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
