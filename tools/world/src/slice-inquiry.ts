import { registerPurposeWords } from "@civicsmith/intake-interpretation";
import { registerRestingReader } from "@civicsmith/intake-withholding";
import { registerQuestionCheck } from "@civicsmith/kernel-credentials";
import type { Id } from "@civicsmith/kernel-grammar";
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import { citeLeg, concludeQuestion, moveVersion, readVersion, writeVersion } from "@civicsmith/slice-citing";
import { registerCited } from "@civicsmith/slice-content";
import { openQuestion, receiveDrawings } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { eventsOutside } from "@civicsmith/substrate-time";
import { QUESTION_FAMILY_RESTING, startQuestionFamily } from "@civicsmith/world-questions";
import { interpretingOf, textKeepingOf } from "./intake-acquisition.ts";
import { capturingOf, reviewingOf, withholdingOf } from "./intake-capture.ts";
import { sourcesOf } from "./intake-sources.ts";
import { credentialsOf } from "./kernel-credentials.ts";
import { dimensionOf, everyDimension } from "./kernel-dimension.ts";
import { provenanceOf } from "./kernel-provenance.ts";
import { biasOf } from "./slice-bias.ts";
import { contentsOf } from "./slice-content.ts";
import { publicationOf } from "./slice-publication.ts";
import { analysisOf } from "./substrate-analysis.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { moneyOf } from "./substrate-money.ts";
import { obligationsOf } from "./substrate-obligations.ts";
import { organisationsOf } from "./substrate-organisations.ts";
import { normsOf } from "./substrate-policies.ts";
import { timeOf } from "./substrate-time.ts";
import { type ArgsOf, actor, at, SCHEDULER, starter, value, type Who, type World } from "./world.ts";

/** Inquiry and the packages that share its work, with what they make for the packages beneath registered. */
const started = starter("slice-inquiry", (w) => {
  const { authority } = w;
  const family = startQuestionFamily({
    holds: (of) => w.holds(of),
    recordOf: (of, types) => w.holds(of).record(types),
    dimensionOf: (of) => dimensionOf(w, of),
    workOf: (of, kinds) => w.holds(of).work(kinds),
    itemsOf: (of, kinds) => w.holds(of).items(kinds),
    dimensions: everyDimension(w),
    contents: contentsOf(w),
    capturing: capturingOf(w),
    reviewing: reviewingOf(w),
    provenance: provenanceOf(w),
    text: textKeepingOf(w),
    interpreting: interpretingOf(w),
    sources: sourcesOf(w),
    bias: biasOf(w),
    publication: publicationOf(w),
    entities: entitiesOf(w),
    organisations: organisationsOf(w),
    norms: normsOf(w),
    obligations: obligationsOf(w),
    money: moneyOf(w),
    time: timeOf(w),
    analysis: analysisOf(w),
    rows: { EVT: (asked) => eventsOutside(timeOf(w), asked) },
    contribute: authority.contribute,
    position: authority.position,
    fence: authority.fence,
    hidden: authority.hidden,
    owners: authority.owners,
    everyProject: authority.everyProject,
    activeMember: authority.activeMember,
    ownMatter: authority.ownMatter,
    demandKinds: w.demandKinds,
    jurisdiction: w.jurisdiction,
    clock: w.clock,
    randomness: w.randomness,
    whole: w.whole,
  });
  for (const name of QUESTION_FAMILY_RESTING)
    if (w.resting.includes(name)) value(registerRestingReader(withholdingOf(w), name, family.resting));
  value(registerQuestionCheck(credentialsOf(w).root, family.questionCheck));
  value(registerPurposeWords(interpretingOf(w), family.purposeWords));
  value(registerCited(contentsOf(w), family.cited));
  return family;
});
/** Questions: asking one, and what the team does with it as a whole. */
export const inquiriesOf = (w: World) => started(w).inquiries;
/** What a question is worth, and what a member reads of it. */
export const questionReadingOf = (w: World) => started(w).reading;
/** What members do with a question's evidence. */
export const citingOf = (w: World) => started(w).citing;
/** Makes a package's hold on the questions it opens, by its declared name. Asked once for each package. */
export const openerOf = (w: World, owner: PackageDeclaration["name"]) => started(w).openerOf(owner);

/** Has a member ask a question, in a project or in none, and answers its id. */
export const opened = async (
  w: World,
  question: string,
  given: Partial<ArgsOf<typeof openQuestion>> = {},
  who: Who = "ann",
) =>
  (
    await w.done(who, openQuestion, {
      question,
      project: null,
      about: [],
      requirement: null,
      acknowledged: [],
      drafted: null,
      ...given,
    })
  ).question;

/** Has a member cite something to a question, and answers the leg: a document whole as `{ document, place: null }`, and
 *  one of its paragraphs with `place: paragraph(0)` of `slice-content.ts`. */
export const cited = async (
  w: World,
  question: string,
  rests: ArgsOf<typeof citeLeg>["rests"],
  given: Partial<ArgsOf<typeof citeLeg>> = {},
  who: Who = "ann",
) =>
  (
    await w.done(who, citeLeg, {
      question,
      rests,
      role: "supports",
      stated: { capture: null, connection: null },
      hunch: false,
      note: null,
      drafted: null,
      limited: false,
      ...given,
    })
  ).leg.leg;

/** Has a member write a version of the question's own legs that states a claim, and the team accept it; answers its
 *  digest. */
export async function accepted(w: World, question: string, claim: string, name = "first", who: Who = "ann") {
  const { basis, seen } = await w.done(who, readQuestion, { question });
  await w.done(who, writeVersion, {
    question,
    seen,
    derivedFrom: null,
    name,
    description: "the account as it stands",
    claim,
    legs: basis.legs.map((one) => one.leg),
    grounds: [],
    regroupedWhy: null,
    drafted: null,
  });
  await w.done(who, moveVersion, { question, version: name, to: "accepted", reason: "It is how it stands." });
  await w.settle();
  return (await w.done(who, readVersion, { question, version: name })).digest;
}

/** A question the team concluded: asked, resting on the document given, its one version accepted and concluded on. */
export async function concluded(
  w: World,
  words: string,
  claim: string,
  document: string,
  given: Partial<ArgsOf<typeof openQuestion>> = {},
  who: Who = "ann",
) {
  const question = await opened(w, words, given, who);
  await cited(w, question, { document, place: null }, {}, who);
  const digest = await accepted(w, question, claim, "first", who);
  const { seen } = await w.done(who, readQuestion, { question });
  await w.done(who, concludeQuestion, {
    question,
    seen,
    version: "first",
    falsifier: { none: true },
    drafted: null,
    againstOffice: { against: false },
  });
  await w.settle();
  return { question, version: "first", digest, claim } as const;
}

let told = 0;
/** Has a project draw on a question, and stand on a version of it and conclude so where one is given; as
 *  `slice/understanding` tells inquiry. */
export async function draws(
  w: World,
  project: Id<string>,
  question: string,
  on: { readonly version: string; readonly digest: string; readonly claim: string } | null = null,
  by = "ann",
): Promise<void> {
  told += 1;
  const drawing = {
    draws: true,
    stands: on === null ? null : { version: on.version, digest: on.digest as never },
    concluded: on === null ? null : { claim: on.claim, by: actor(by), at: at(w.clock.now()) },
  };
  const change = { message: `m-${told}`, project, question: question as Id<string>, order: told, drawing };
  value(receiveDrawings(inquiriesOf(w), await w.as(SCHEDULER), [change]));
  await w.settle();
}
