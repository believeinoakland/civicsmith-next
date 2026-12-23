// The closed lists of the contract, and the readers of the values built of them that arguments and lists share.
import { type KeyholderLimit, keyholderLimits } from "@civicsmith/fleet-keyholder";
import { type ProviderWords, programCatalog } from "@civicsmith/fleet-provider-programs";
import { ABILITIES, AI_PARTS, type AiPart } from "@civicsmith/found-ai-gate";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { METERED, money } from "./money.ts";
import { day, either, list, oneOf, orNull, type Read, record, said, whole } from "./shapes.ts";

export { ABILITIES, AI_PARTS as PARTS };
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

// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
export const CHECKS: readonly C.PrivacyCheck[] = Object.freeze([
  "no_training",
  "no_human_reading",
  "retention_stated",
  "place_and_law_stated",
  "no_onward_passing",
  "limits_and_notice_hold",
  "developer_origin",
]);
export const WAYS: readonly C.ConnectWay[] = Object.freeze([
  "key",
  "key_at_gateway",
  "federated",
  "program",
  "program_key",
  "keyholder",
  "keyholder_token",
  "reference",
  "built_in",
]);
/** The ways by which the gateway holds a key of the provider's and adds it, so that a call goes by the plan's door. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
const AT_GATEWAY = Object.freeze(["key", "key_at_gateway"] as const);
export type KeyWay = (typeof AT_GATEWAY)[number];
export const isAtGateway = (way: C.ConnectWay): way is KeyWay => (AT_GATEWAY as readonly C.ConnectWay[]).includes(way);
/** The ways by which what a person signs in with, or enters, passes a small program of Civicsmith's. */
const BY_OUR_PROGRAMS: readonly C.ConnectWay[] = Object.freeze([
  "key",
  "program",
  "program_key",
  "keyholder",
  "keyholder_token",
]);

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const wayLimits = (way: C.ConnectWay): readonly KeyholderLimit[] =>
  BY_OUR_PROGRAMS.includes(way) ? keyholderLimits : [];

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const doubtfulWords = (signIn: C.PlanSignIn | null): readonly ProviderWords[] =>
  signIn?.by === "program" ? (programCatalog.find((one) => one.program === signIn.program)?.words ?? []) : [];

/** Whether a caller was told all there is to tell of a way before giving anything by it. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
export const isTold = (way: C.ConnectWay, told: readonly KeyholderLimit[]): boolean =>
  wayLimits(way).every((limit) => told.includes(limit));

/** What is said of unattended work where no terms were read. */
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
export const NOT_READ = { answer: "not_clear", because: "not_read", words: [] } as const satisfies C.Unattended;

/** The longest id, name or address this package takes from outside where the contract states no limit of its own. */
export const ID_MAX = 200;
export const ADDRESS_MAX = 2000;

export const id: Read<string> = said(ID_MAX);
export const aiId = id as Read<C.AiId>;
export const planId = id as Read<C.AiPlanId>;
export const account = id as Read<C.AiAccountId>;
export const recipient: Read<C.Recipient> = record<C.Recipient>({
  provider: id as Read<C.AiProviderId>,
  host: id as Read<C.AiProviderId>,
});

/** The address of a page a fact was read on. */
export const page: Read<string> = (value) =>
  typeof value === "string" && value.length <= ADDRESS_MAX && /^https:\/\/[^\s"<>]+$/.test(value) ? value : undefined;

export const priceLine: Read<C.PriceLine> = record<C.PriceLine>({
  metered: oneOf(METERED),
  units: whole(1),
  price: money,
  aboveInput: orNull(whole(0)),
});

/** The most characters of a check's words, of an exception and of a basis, and the most exceptions of one answer. */
export const WORDS_MAX = 2000;
const EXCEPTIONS_MAX = 100;

/** An answer to a check, whose exceptions are there exactly where it says that it has some. */
// canon:ahzmz7 — For each suggested check, Civicsmith shows what the provider says, and the team judges whether that is enough
export const checkAnswer: Read<C.CheckAnswer> = (value) => {
  const read = record<C.CheckAnswer>({
    met: oneOf(["yes", "with_exceptions", "no"]),
    exceptions: list(said(WORDS_MAX), EXCEPTIONS_MAX),
  })(value);
  return read === undefined || (read.met === "with_exceptions") !== read.exceptions.length > 0 ? undefined : read;
};

/** A fact as an administrator states one of the team's own AI: whoever is named, the statement is the team's. */
// canon:jg6v82 — Test an AI that isn't listed
export const teamFact = <T extends JsonValue>(value: Read<T>): Read<C.Fact<T>> => {
  const known = record<Extract<C.Fact<T>, { readonly known: true }>>({
    known: (held) => (held === true ? held : undefined),
    value,
    by: (held) => (held === "team" ? held : undefined),
    page: orNull(page),
    read: day,
    quote: orNull(said(ADDRESS_MAX)),
  });
  const unknown = record<{ readonly known: false }>({ known: (held) => (held === false ? held : undefined) });
  return either<C.Fact<T>>(known, unknown);
};
