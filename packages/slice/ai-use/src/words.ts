// The closed lists, and the readers of the values built of them, that what is asked and what is answered share.
import { AI_PARTS, type AiPart } from "@civicsmith/found-ai-gate";
import type { AiAccountId, AiUse } from "@civicsmith/slice-ai-accounts";
import type { ConnectWay, ListedStanding } from "@civicsmith/slice-ai-catalog";
import { type Read, said } from "./shapes.ts";

/** The parts a member asks for: every one but exploring. */
export const ASKED_PARTS = Object.freeze(AI_PARTS.filter((part) => part !== "explore")) as readonly Exclude<
  AiPart,
  "explore"
>[];

/** The use by which an AI looks by itself through documents limited to some projects. It is counted as nobody's, and
 *  whoever pays is told its month's sum alone. */
// canon:htd9m6 — An AI looks by itself through material limited to some projects for what bears on another project's question, and tells only its holder
export const LOOK = "limited_look" as const satisfies AiUse;

/** Whether an account's key is the gateway's to add, so that a call goes by the plan's door. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
export const isAtGateway = (way: ConnectWay): boolean => way === "key" || way === "key_at_gateway";

/** The longest id or name this package takes from outside where the contract states no limit of its own. */
export const ID_MAX = 200;

export const id: Read<string> = said(ID_MAX);
export const account = id as Read<AiAccountId>;

/** Whether what the list says of an AI or a plan ends it. */
export const hasEnded = (standing: ListedStanding["standing"]): boolean =>
  standing === "lapsed" || standing === "retired";
