// What the package declares: its tables, and its ops with the parsers their arguments enter by. A parser judges only that
// each argument is of its type; what it holds is the op's.
import type { ProjectId } from "@civicsmith/kernel-authority";
import type { Id } from "@civicsmith/kernel-grammar";
import type { HeadScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as Accounts from "@civicsmith/slice-ai-accounts";
import type * as C from "../contract.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { type ArgsOf, act, look, OWN_SETTINGS, REVERSIBLE, SENT_OUTSIDE, TERMINAL } from "./ops.ts";
import { day, either, flag, list, monthsBack, oneOf, orNull, type Read, record, text } from "./shapes.ts";
import { TABLES } from "./tables.ts";
import { account } from "./words.ts";

// canon:6f95mq — The head: who is asking, what they may see, and the lists every call needs
export const AI_USE_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "head",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      ...["grammar", "store", "ops", "members", "authority", "credentials", "scheduler", "instance", "notice"].map(
        (name) => `kernel-${name}`,
      ),
      "slice-ai-catalog",
      "slice-ai-accounts",
    ].map((name) => named(`@civicsmith/${name}`)),
  ),
}) as PackageDeclaration<HeadScope>;

/** The most items one argument lists. */
const ITEMS_MAX = 1000;

export const OPS = {
  answerExploring: act<typeof C.answerExploring>(
    "answer_ai_exploring",
    record({ account, question: text as Read<Id<string>>, day, explore: flag }),
    TERMINAL,
  ),
  markAttentionSeen: act<typeof C.markAttentionSeen>(
    "mark_ai_attention_seen",
    record({ items: list(account as unknown as Read<C.AttentionItem>, ITEMS_MAX) }),
    OWN_SETTINGS,
  ),
  shareCounts: act<typeof C.shareCounts>("share_ai_counts", record({}), SENT_OUTSIDE),
  // Nothing leaves by it, so it is an op of its own: a weight is an op's, whatever its arguments.
  stopSharingCounts: act<typeof C.stopSharingCounts>("stop_sharing_ai_counts", record({}), REVERSIBLE),
  myAi: look<typeof C.myAi>("my_ai", record({ project: orNull(text as Read<ProjectId>) })),
  aiUse: look<typeof C.aiUse>(
    "ai_use",
    record({
      of: either<ArgsOf<typeof C.aiUse>["of"]>(
        record<{ readonly kind: "mine" }>({ kind: oneOf(["mine"]) }),
        record<{ readonly kind: "account"; readonly account: Accounts.AiAccountId }>({
          kind: oneOf(["account"]),
          account,
        }),
      ),
      from: day,
      to: day,
    }),
  ),
  aiLooksCost: look<typeof C.aiLooksCost>("ai_looks_cost", record({ account, back: monthsBack })),
  aiAttention: look<typeof C.aiAttention>("ai_attention", record({})),
};
