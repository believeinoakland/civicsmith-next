// The check of a member's own words, in their own hidden project. They are never the team's act: nothing here is kept,
// pointed out for its wording, or told to anybody else.

import { isLocale } from "@civicsmith/found-jurisdictions";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { checked, type SentenceChecked, sessionRefused } from "@civicsmith/slice-filing-facts";
import type { OwnSentence } from "@civicsmith/slice-project-journal";
import { gate } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { type ArgsOf, FILINGS_MAX, PARSE } from "./declare.ts";
import { Eyes } from "./eyes.ts";
import { citesOf, marksJudged } from "./sentences.ts";
import { sentencesOf } from "./splitting.ts";
import { State } from "./state.ts";
import { accept, refuse, sentenceKey, wordsOf } from "./values.ts";

/** Why a project is none that a member's own words are checked in. That they joined it is asked before anything is said
 *  of whose it is. */
function notTheirs(state: State, ctx: CallContext, project: string) {
  const place = gate(state.given.stances, ctx, project);
  if (!place.ok) return place.code;
  if (!place.value.acts.may) return place.value.acts.why;
  return state.given.ownMatter(place.value.project) ? null : ("not_own_hidden" as const);
}
/** How a claim or a position stands to the record. One that cites nothing is borne out by nothing, however it is
 *  stated: it has no fault for that where it is no statement of fact. */
// canon:tanrdb — Civicsmith must not be weaponized by those with a policy agenda; it only assesses whether positions are supported
const standsAs = (faults: SentenceChecked["faults"], cites: readonly unknown[]): OwnSentence["stands"] => {
  if (faults.some((one) => one.code === "sentence_contradicted")) return "contradicted";
  return faults.length > 0 || cites.length === 0 ? "not_supported" : "supported";
};

// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export async function checkOwnWordsRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.checkOwnWords>) {
  const session = sessionRefused(ctx);
  if (session !== null) return refuse(session);
  const refused = notTheirs(state, ctx, args.project);
  if (refused !== null) return refuse(refused);
  const { language } = args;
  if (!isLocale(language)) return refuse("language_malformed");
  const words = wordsOf(args.words, "words", { most: FILINGS_MAX.words, in: "bytes" });
  if (!words.ok) return words;

  const eyes = Eyes.onNone(state, ctx);
  const asked = args.marks.map((one) => ({ ...one, resolved: null }));
  const judged = await marksJudged(eyes, asked, {
    ...{ text: null, stated: words.value, fills: new Map(), language, before: null },
    project: args.project as Id<string>,
  });
  if (!judged.ok) return judged;
  const marks = new Map(judged.value.marks.map((one) => [one.sentence, one] as const));
  const sentences = sentencesOf(state, words.value, language).map((one) => {
    const mark = marks.get(sentenceKey(one));
    return { words: one, as: mark?.as ?? ("fact" as const), cites: mark?.cites ?? [] };
  });
  // Of own words a position is told to be unread too, since each is answered with how it stands.
  const found = await checked(eyes.sight, sentences, language, { unreadIn: "all" });
  const shown = await citesOf(eyes, sentences);
  return accept({
    sentences: sentences.map(({ words: said, as }, at) => {
      const cites = shown[at] ?? [];
      const { faults } = found[at] as SentenceChecked;
      return { words: said, as, cites, faults, stands: standsAs(faults, cites) };
    }),
  });
}

export const ownWordsChecker: typeof C.ownWordsChecker = (handle) => async (ctx, asked) => {
  const args = PARSE.checkOwnWords(asked);
  const checkedNow = args.ok ? await checkOwnWordsRun(State.of(handle), ctx, args.value) : args;
  if (!checkedNow.ok) return checkedNow as unknown as Awaited<ReturnType<ReturnType<typeof C.ownWordsChecker>>>;
  return accept(checkedNow.value.sentences as unknown as readonly OwnSentence[]);
};
