// The ops of the use of accounts, each with the parser its arguments enter by. A parser judges only that each argument is
// of its type; what it holds is the op's.
import type { ProjectId } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import type * as C from "../../contract.ts";
import { type ArgsOf, act, look, OWN_SETTINGS, SENT_OUTSIDE } from "../ops.ts";
import { day, either, flag, list, oneOf, orNull, type Read, record, text } from "../shapes.ts";
import { account } from "../words.ts";

/** The most items one argument lists. */
const ITEMS_MAX = 1000;

export const USE_OPS = {
  answerExploring: act<typeof C.answerExploring>(
    "answer_ai_exploring",
    record({ account, question: text as Read<Id<string>>, day, explore: flag }),
  ),
  markAttentionSeen: act<typeof C.markAttentionSeen>(
    "mark_ai_attention_seen",
    record({ items: list(account as unknown as Read<C.AttentionItem>, ITEMS_MAX) }),
    OWN_SETTINGS,
  ),
  shareCounts: act<typeof C.shareCounts>("share_ai_counts", record({ on: flag }), SENT_OUTSIDE),
  myAi: look<typeof C.myAi>("my_ai", record({ project: orNull(text as Read<ProjectId>) })),
  aiUse: look<typeof C.aiUse>(
    "ai_use",
    record({
      of: either<ArgsOf<typeof C.aiUse>["of"]>(
        record<{ readonly kind: "mine" }>({ kind: oneOf(["mine"]) }),
        record<{ readonly kind: "account"; readonly account: C.AiAccountId }>({ kind: oneOf(["account"]), account }),
      ),
      from: day,
      to: day,
    }),
  ),
  aiAttention: look<typeof C.aiAttention>("ai_attention", record({})),
};
