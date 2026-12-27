// What the cases do again and again: a project that draws on a question with evidence, stands on an account of it and
// concludes; and a statement of its own lens in force.
import { adoptBiasSet, createBiasSet, moveBiasSet, readBiasSet, type StatementRef } from "@civicsmith/slice-bias";
import { expungeFromQuestion, moveVersion, writeVersion } from "@civicsmith/slice-citing";
import { reopenQuestion, rewordQuestion, setQuestionAside } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { createEntity } from "@civicsmith/substrate-entities";
import { type ArgsOf, MINE, SECOND, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { conclude, drawOn, readStance } from "../../contract.ts";

export const PAGE = { after: null, limit: 50 } as const;
export const CLAIM = "The lease was approved without a vote";

/** A question that rests on one paragraph of a document, whose bearing the member says, with an accepted version `first`
 *  that states the claim. */
export async function question(w: World, words = "Was the lease put to a vote?") {
  const { document } = await bring(w, `The minutes of the Port Board, on this: ${words}`);
  const its = await opened(w, words);
  const says = { stated: { capture: null, connection: "D" }, note: "It says so of this very matter." } as const;
  const leg = await cited(w, its, { document, place: paragraph(0) }, says);
  const digest = await accepted(w, its, CLAIM);
  return { question: its as string, document: document as string, leg: leg as string, digest };
}
/** A question that rests on another, with an accepted version `first`. */
export async function resting(w: World, beneath: string, words = "Did the Board keep its own rules?") {
  const its = await opened(w, words);
  const leg = await cited(w, its, { target: { kind: "inquiry", inquiry: beneath } } as never);
  await accepted(w, its, "The Board let the pier with no vote");
  return { question: its as string, leg: leg as string };
}
const reason = "We go on with the lease first.";
/** Writes an account of a question that a member doesn't have accepted. */
export async function wrote(
  w: World,
  question: string,
  name: string,
  claim: string | null,
  who = "ann",
): Promise<void> {
  const { basis, seen } = await w.done(who, readQuestion, { question });
  await w.done(who, writeVersion, {
    ...{ question, seen, derivedFrom: null, name, description: "another account", claim },
    ...{ legs: basis.legs.map(({ leg }) => leg), grounds: [], regroupedWhy: null, drafted: null, limited: true },
  });
}
/** Sets a question aside for the team, or takes it up again. */
export async function asideForAll(w: World, question: string, isAside: boolean): Promise<void> {
  const { seen } = await w.done("ann", readQuestion, { question });
  const given = { question, seen, reason: "Nobody has the minutes." };
  if (isAside) await w.done("ann", setQuestionAside, { ...given, to: "deferred" });
  else await w.done("ann", reopenQuestion, { ...given, acknowledged: [] });
  await w.settle();
  await w.pass(SECOND);
}

/** Rewords a question for the team, by which the record flags every stance on it and which is no other cause. */
export async function reworded(w: World, question: string): Promise<void> {
  const { seen, question: words } = await w.done("ann", readQuestion, { question });
  const more = { words: `${words} And when?`, reason: "It asks that too.", acknowledged: [], drafted: null };
  await w.done("ann", rewordQuestion, { question, seen, ...more });
}
/** A document that one project alone sees. */
export const limitedPaper = async (w: World, words = "What Mrs Vole gave us.") =>
  (await bring(w, words, { limitedTo: [MINE] })).document as string;
/** Cites on the live basis of a question of the team's a document that is limited. */
export async function citedLimited(w: World, question: string, document: string): Promise<string> {
  const says = { stated: { capture: null, connection: "D" }, note: "She was there." } as const;
  const rests = { document, place: null } as Parameters<typeof cited>[2];
  return (await cited(w, question, rests, { ...says, limited: true })) as string;
}
/** Has an account of a question expunged where it is held. */
export async function expungeVersion(w: World, question: string, version = "first"): Promise<void> {
  const { seen } = await w.done("ann", readQuestion, { question });
  const ground = { ground: "confidential" } as const;
  const asked = { question, seen, places: [{ at: "version", version }], ground, reason: "It names her." };
  await w.done("ann", expungeFromQuestion, asked as never);
}
/** Cites on a question of the team's a document limited to one project, in an account `second` that is accepted. */
export async function restingOnLimited(w: World, question: string) {
  const document = await limitedPaper(w);
  const leg = await citedLimited(w, question, document);
  await wrote(w, question, "second", CLAIM);
  const version = "second";
  await w.done("ann", moveVersion, { question, version, to: "accepted", reason, limited: true });
  return { document, leg };
}

export const on = (question: string, project = TIPS) => ({ project, question });
/** The last act on a stance, as a member who reads it is given it. */
export const last = async (w: World, question: string, who: Who = "ann"): Promise<string> =>
  (await w.done(who, readStance, { ...on(question), ...PAGE })).stance.act;

/** What `conclude` is given where a case says nothing else. */
export const concluding = (question: string, was: string, more: Partial<ArgsOf<typeof conclude>> = {}) => ({
  ...on(question),
  version: "first",
  falsifier: { none: true } as const,
  falsifierDrafted: null,
  againstOffice: { against: false } as const,
  comment: null,
  limited: false,
  seen: null,
  was,
  ...more,
});
/** Has the project draw on a question and conclude on its accepted version. */
export async function concludedOn(w: World, question: string, who: Who = "ann") {
  const { stance } = await w.done(who, drawOn, on(question));
  return (await w.done(who, conclude, concluding(question, stance.act))).stance;
}
/** Puts a statement in force for the project, and answers how it is named. */
export async function inForce(
  w: World,
  given: { readonly kind?: "scrutiny" | "inference"; readonly effect?: "blocks" | "licenses" | null } = {},
): Promise<StatementRef> {
  const { kind = "scrutiny", effect = null } = given;
  const { entity: subject } = await w.done("ann", createEntity, {
    kind: "office",
    label: `The Port Attorney, ${kind}`,
    aliases: [],
  } as never);
  const content = {
    title: `How we read (${kind})`,
    opening: null,
    statements: [
      {
        ...{ id: null, kind, effect, subject, text: "Read their minutes against the tape." },
        ...{ justification: "They were revised twice.", citations: [], overrides: null, locked: false, measure: null },
        drafted: { text: null, justification: null },
      },
    ],
    doesNotEnforce: "It checks no headline.",
    source: null,
    drafted: { title: null, opening: null, doesNotEnforce: null },
  };
  const { set } = await w.done("ann", createBiasSet, { project: TIPS, content, standsAt: "proposed" } as never);
  await w.done("ann", moveBiasSet, { set, revision: 1, to: "adopted", reason: "We hold to it." } as never);
  await w.done("ann", adoptBiasSet, { set, revision: 1, project: TIPS, reason: "It is how we read." } as never);
  const read = await w.done("ann", readBiasSet, { set, revision: null } as never);
  return { set, statement: read.content.statements[0]?.id } as StatementRef;
}
