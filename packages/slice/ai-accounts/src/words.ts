// The closed lists of the contract, and the readers of the values built of them that arguments and lists share.
import type { KeyholderLimit } from "@civicsmith/fleet-keyholder";
import { AI_PARTS, type AiPart } from "@civicsmith/found-ai-gate";
import type * as Catalog from "@civicsmith/slice-ai-catalog";
import { wayLimits } from "@civicsmith/slice-ai-catalog";
import type * as C from "../contract.ts";
import { type Read, record, said } from "./shapes.ts";

export { AI_PARTS as PARTS };
/** The parts a member asks for: every one but exploring. */
export const ASKED_PARTS = Object.freeze(AI_PARTS.filter((part) => part !== "explore")) as readonly Exclude<
  AiPart,
  "explore"
>[];
export const USES: readonly C.AiUse[] = Object.freeze([
  ...AI_PARTS,
  "standing",
  "suggestion",
  "reply",
  "connection_test",
]);
export const PAID_USES = Object.freeze([
  ...ASKED_PARTS,
  "standing",
  "suggestion",
  "reply",
]) as readonly (keyof C.AccountUses)[];

/** The ways by which the gateway holds a key of the provider's and adds it, so that a call goes by the plan's door. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
const AT_GATEWAY = Object.freeze(["key", "key_at_gateway"] as const);
export type KeyWay = (typeof AT_GATEWAY)[number];
export const isAtGateway = (way: Catalog.ConnectWay): way is KeyWay =>
  (AT_GATEWAY as readonly Catalog.ConnectWay[]).includes(way);
/** Whether a caller was told all there is to tell of a way before giving anything by it. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const isTold = (way: Catalog.ConnectWay, told: readonly KeyholderLimit[]): boolean =>
  wayLimits(way).every((limit) => told.includes(limit));

/** The longest name an account has, which a plan's name is cut to. */
export const ACCOUNT_NAME_MAX = 80;
/** The longest id or name this package takes from outside where the contract states no limit of its own. */
export const ID_MAX = 200;

export const id: Read<string> = said(ID_MAX);
export const aiId = id as Read<Catalog.AiId>;
export const planId = id as Read<Catalog.AiPlanId>;
export const account = id as Read<C.AiAccountId>;
export const recipient: Read<Catalog.Recipient> = record<Catalog.Recipient>({
  provider: id as Read<Catalog.AiProviderId>,
  host: id as Read<Catalog.AiProviderId>,
});

/** Whether what the list says of an AI or a plan ends it. */
export const hasEnded = (standing: Catalog.ListedStanding["standing"]): boolean =>
  standing === "lapsed" || standing === "retired";
