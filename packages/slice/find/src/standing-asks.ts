// Searches and finds asked again for one member who may be away, by the package that keeps their standing questions.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type {
  FindAsk,
  Finding,
  FindRefused,
  FoundInThis,
  NotForAMember,
  PositionMalformed,
  SearchAnswer,
  SearchAsk,
  SearchRefused,
} from "../contract.ts";
import { foundIn } from "./find-in.ts";
import { refuse } from "./outcome.ts";
import { answered } from "./search.ts";
import { FindState } from "./state.ts";

/** Whether a call is one member's own, made by them or for them. */
// canon:xrdpye — A member's standing question that runs without a member's act only reads
const isMembers = (ctx: CallContext): boolean => ctx.class === "interface";

export const searchStanding = (
  finding: Finding,
  ctx: CallContext,
  asked: { readonly ask: SearchAsk; readonly after: string | null; readonly limit: number },
): Outcome<SearchAnswer, SearchRefused | PositionMalformed | NotForAMember> =>
  isMembers(ctx) ? answered(FindState.of(finding), ctx, asked) : refuse("not_for_a_member");

export const findStanding = (
  finding: Finding,
  ctx: CallContext,
  asked: { readonly ask: FindAsk; readonly after: string | null; readonly limit: number },
): Outcome<FoundInThis, FindRefused | NotForAMember> =>
  isMembers(ctx) ? foundIn(FindState.of(finding), ctx, asked) : refuse("not_for_a_member");
