// The notice of what to keep outside Civicsmith: put together and stamped here, and kept nowhere. The member sends it.
import { isLocale } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { actionOf } from "@civicsmith/slice-action";
import { type LitigationHold, litigationHoldOf } from "@civicsmith/slice-litigation-holds";
import type * as C from "../contract.ts";
import { accusedBeside } from "./accusing.ts";
import { type ArgsOf, FILINGS_MAX } from "./declare.ts";
import { stampFor } from "./disclosures.ts";
import { Eyes } from "./sight.ts";
import { sentencesOf } from "./splitting.ts";
import { type State, sessionRefused } from "./state.ts";
import { accept, asJson, must, refuse, utf8 } from "./values.ts";
import { wordingOf } from "./wording.ts";

/** The project of what a hold is on, `null` for an action of none. */
function projectOf(state: State, { on }: LitigationHold): Id<string> | null {
  if (!("action" in on)) return on.project;
  return must(actionOf(state.given.actions, state.given.whole(), on.action), "the action a hold is on").project;
}
// canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
export async function holdNoticeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.holdNotice>) {
  const session = sessionRefused(ctx);
  if (session !== null) return refuse(session);
  const found = litigationHoldOf(state.given.holds, ctx, args.hold);
  if (!found.ok) return found;
  const hold = found.value;
  if (hold.released !== null) return refuse("hold_over");
  const { language } = args;
  if (!isLocale(language)) return refuse("language_malformed");
  if (args.words === null) return accept({ hold, file: null });
  const says = wordingOf(args.words, "words", { most: FILINGS_MAX.words, in: "bytes" });
  if (!says.ok) return says;
  const { words, drafted } = says.value;
  const eyes = Eyes.onNone(state, ctx);
  const accuses = accusedBeside(eyes, words) ?? [];
  if (accuses.length > 0) {
    const found = sentencesOf(state, words, language).filter((one) => (accusedBeside(eyes, one) ?? []).length > 0);
    // Words that only the end of one sentence and the next make together are told themselves.
    const told = found.length > 0 ? found : accuses;
    return refuse("words_accuse", { facts: told.map((value) => ({ name: "sentence", value }) as const) });
  }
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  const text = canonicalJson(asJson({ format: "civicsmith-hold-notice/1", words, language, drafted }));
  const stamp = stampFor(state as unknown as C.Filings, ctx, projectOf(state, hold), utf8(text), args.credit);
  return stamp.ok ? accept({ hold, file: { text, stamp: stamp.value, drafted } }) : stamp;
}
