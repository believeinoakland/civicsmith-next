// What a member is shown before a text is prepared for an action.

import { languageWords } from "@civicsmith/found-jurisdictions";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type AccountPoint,
  blankTold,
  givenFor,
  mayPrepare,
  noticesFor,
  placeRefused,
} from "@civicsmith/slice-filing-facts";
import { templatesFor } from "@civicsmith/slice-filing-templates";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { Eyes } from "./eyes.ts";
import { givenSeen, whoseIn } from "./from-record.ts";
import { sentencesOf } from "./splitting.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** The templates offered now that the act is chosen. At the highest risk counsel drafts, and none is. */
// canon:qjcerb — A template is offered only after a member has chosen the act
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
function offered(eyes: Eyes, purpose: C.TextPurpose) {
  const { action, state } = eyes;
  if (action === null || action.tier.governs === "not_without_counsel") return [];
  return templatesFor(state.given.templates, { use: "send", kind: action.kind, purpose: purpose.for });
}

type PointShown = AccountPoint & { readonly sentences: readonly string[] };
/** The language of the place, whose words tell where a sentence ends. */
function languageHere(state: State): string {
  const held = languageWords(state.given.profiles().view);
  return held.ok ? held.words.language : "en";
}
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export async function beforePreparingRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.beforePreparing>) {
  const eyes = Eyes.on(state, ctx, args.action);
  if (eyes === null || eyes.action === null) return refuse("action_unknown");
  // Asked first, since it may write.
  state.secret();
  // Before what is waited for, so that a passage read later than this is one that the act takes no more.
  const seen = givenSeen(eyes);
  const { blanks, points, ...given } = await givenFor(eyes.sight, whoseIn(state));
  const place = placeRefused(state.facts, ctx, eyes.action);
  return accept({
    templates: offered(eyes, args.purpose),
    blanks: blanks.map(blankTold),
    points: points.map((one): PointShown => ({ ...one, sentences: sentencesOf(state, one.says, languageHere(state)) })),
    ...given,
    notices: noticesFor(eyes.sight, { namesBallot: false, profiles: null, documents: [] }),
    refusedFor: [
      ...(place === null || place === "not_a_session" ? [] : [place]),
      ...mayPrepare(eyes.sight, args.purpose),
    ],
    withheld: eyes.withheld,
    seen,
  });
}
