// What a member is shown before a text is prepared for an action.
import type { CallContext } from "@civicsmith/kernel-ops";
import { templatesFor } from "@civicsmith/slice-filing-templates";
import type * as C from "../contract.ts";
import { blankTold } from "./blanks.ts";
import type { ArgsOf } from "./declare.ts";
import { Eyes } from "./eyes.ts";
import { givenSeen, whoseIn } from "./from-record.ts";
import { mayPrepare } from "./may-prepare.ts";
import { givenFor, noticesFor } from "./points.ts";
import { placeRefused } from "./sight.ts";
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

// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export async function beforePreparingRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.beforePreparing>) {
  const eyes = Eyes.on(state, ctx, args.action);
  if (eyes === null || eyes.action === null) return refuse("action_unknown");
  // Asked first, since it may write.
  state.secret();
  // Before what is waited for, so that a passage read later than this is one that the act takes no more.
  const seen = givenSeen(eyes);
  const { blanks, ...given } = await givenFor(eyes.sight, whoseIn(state));
  const place = placeRefused(state, ctx, eyes.action);
  return accept({
    templates: offered(eyes, args.purpose),
    blanks: blanks.map(blankTold),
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
