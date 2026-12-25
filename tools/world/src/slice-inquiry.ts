import { registerPurposeWords } from "@civicsmith/intake-interpretation";
import { registerRestingReader } from "@civicsmith/intake-withholding";
import { registerQuestionCheck } from "@civicsmith/kernel-credentials";
import type { Id } from "@civicsmith/kernel-grammar";
import {
  citeLeg,
  concludeQuestion,
  moveVersion,
  readVersion,
  VERSION_WORK,
  writeVersion,
} from "@civicsmith/slice-citing";
import { registerCited } from "@civicsmith/slice-content";
import {
  INQUIRY_ITEMS,
  INQUIRY_PACKAGE,
  INQUIRY_TYPES,
  openQuestion,
  receiveDrawings,
  startInquiry,
} from "@civicsmith/slice-inquiry";
import {
  citedReader,
  purposeWordsReader,
  questionCheck,
  readQuestion,
  restingReader,
} from "@civicsmith/slice-question-reading";
import { interpretingOf, textKeepingOf } from "./intake-acquisition.ts";
import { capturingOf, reviewingOf, withholdingOf } from "./intake-capture.ts";
import { sourcesOf } from "./intake-sources.ts";
import { credentialsOf } from "./kernel-credentials.ts";
import { dimensionOf, everyDimension } from "./kernel-dimension.ts";
import { biasOf } from "./slice-bias.ts";
import { contentsOf } from "./slice-content.ts";
import { publicationOf } from "./slice-publication.ts";
import { analysisOf } from "./substrate-analysis.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { obligationsOf } from "./substrate-obligations.ts";
import { normsOf } from "./substrate-policies.ts";
import { type ArgsOf, actor, at, SCHEDULER, starter, value, type Who, type World } from "./world.ts";

export const inquiriesOf = starter("slice-inquiry", (w) => {
  const own = w.holds(INQUIRY_PACKAGE);
  const inquiries = value(
    startInquiry({
      store: own.store,
      ops: own.ops,
      record: own.record(INQUIRY_TYPES),
      scheduler: own.scheduler,
      work: own.work([VERSION_WORK]),
      items: own.items(INQUIRY_ITEMS),
      dimension: dimensionOf(w, INQUIRY_PACKAGE),
      dimensions: everyDimension(w),
      contents: contentsOf(w),
      capturing: capturingOf(w),
      reviewing: reviewingOf(w),
      text: textKeepingOf(w),
      interpreting: interpretingOf(w),
      sources: sourcesOf(w),
      bias: biasOf(w),
      publication: publicationOf(w),
      entities: entitiesOf(w),
      norms: normsOf(w),
      obligations: obligationsOf(w),
      analysis: analysisOf(w),
      contribute: w.authority.contribute,
      position: w.authority.position,
      fence: w.authority.fence,
      hidden: w.authority.hidden,
      owners: w.authority.owners,
      activeMember: w.authority.activeMember,
      ownMatter: w.authority.ownMatter,
      demandKinds: w.demandKinds,
      jurisdiction: w.jurisdiction,
      clock: w.clock,
      randomness: w.randomness,
      whole: w.whole,
    }),
  );
  if (w.resting.includes(INQUIRY_PACKAGE.name))
    value(registerRestingReader(withholdingOf(w), INQUIRY_PACKAGE.name, restingReader(inquiries)));
  value(registerQuestionCheck(credentialsOf(w).root, questionCheck(inquiries)));
  value(registerPurposeWords(interpretingOf(w), purposeWordsReader(inquiries)));
  value(registerCited(contentsOf(w), citedReader(inquiries)));
  return inquiries;
});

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
  await w.done(who, concludeQuestion, { question, seen, version: "first", falsifier: { none: true }, drafted: null });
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
