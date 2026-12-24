// The parsers authority's ops take their arguments by, from outside: each checks every argument where it enters and
// returns the op's own arguments, or one of the op's codes.
import { type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { Op } from "@civicsmith/kernel-ops";
import type { Actor, ExpungeGround } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { PROJECT_ID } from "./tables.ts";
import {
  coverOf,
  fieldsOf,
  kindsOf,
  labelOf,
  languageOf,
  optionalRemark,
  parseHandle,
  positiveOf,
  projectNameOf,
  remarkOf,
  sightOf,
  stakeOf,
  workingOf,
} from "./values.ts";

/** The arguments an op takes. */
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

/** The longest text that names an order or a demand, in UTF-16 code units. */
const NAMED_MAX = 2000;

type Malformed = C.ArgumentsMalformed;
const malformed = (): Outcome<never, Malformed> => refuse("arguments_malformed");

const projectOf = (value: unknown): C.ProjectId | null => {
  const parsed = parseId(PROJECT_ID, value);
  return parsed.ok ? parsed.value : null;
};

/** A member named as an argument: any handle the grammar allows; whether one holds it is the op's to answer. */
const memberOf = (value: unknown): Actor | null => {
  const parsed = parseHandle(value);
  return parsed.ok ? parsed.value : null;
};

export function noArgs(input: unknown): Outcome<Record<never, never>, never> {
  void input;
  return accept({});
}

/** Arguments of a stranger's op, every one entering as `unknown` for the op to judge; anything not an object reads as
 *  arguments that are all absent. */
export function unknownArgs<K extends string>(...names: readonly K[]) {
  return (input: unknown): Outcome<{ readonly [P in K]: unknown }, never> => {
    const field = fieldsOf(input);
    return accept(Object.fromEntries(names.map((name) => [name, field?.(name)])) as { readonly [P in K]: unknown });
  };
}

export function coverAndCapabilities(input: unknown): Outcome<ArgsOf<typeof C.inviteMember>, Malformed> {
  const field = fieldsOf(input);
  const cover = coverOf(field?.("cover"));
  const capabilities = workingOf(field?.("capabilities"));
  return cover === null || capabilities === null ? malformed() : accept({ cover, capabilities });
}

export function invitationArg(input: unknown): Outcome<ArgsOf<typeof C.withdrawInvitation>, Malformed> {
  const invitation = fieldsOf(input)?.("invitation");
  return typeof invitation === "string" && /^[0-9a-f]{16}$/u.test(invitation)
    ? accept({ invitation: invitation as C.InvitationId })
    : malformed();
}

export function memberArg(input: unknown): Outcome<{ readonly member: Actor }, Malformed> {
  const member = memberOf(fieldsOf(input)?.("member"));
  return member === null ? malformed() : accept({ member });
}

export function memberAndCapabilities(input: unknown): Outcome<ArgsOf<typeof C.setCapabilities>, Malformed> {
  const field = fieldsOf(input);
  const member = memberOf(field?.("member"));
  const capabilities = workingOf(field?.("capabilities"));
  return member === null || capabilities === null ? malformed() : accept({ member, capabilities });
}

export function deactivationArgs(
  input: unknown,
): Outcome<
  { readonly member: Actor; readonly reason: C.Remark | null; readonly seen: C.PausesSeen | null },
  Malformed
> {
  const field = fieldsOf(input);
  const member = memberOf(field?.("member"));
  const reason = optionalRemark(field?.("reason"));
  const seen = field?.("seen") ?? null;
  return member === null || reason === null || (seen !== null && typeof seen !== "string")
    ? malformed()
    : accept({ member, reason: reason.remark, seen: seen as C.PausesSeen | null });
}

export function labelArg(input: unknown): Outcome<ArgsOf<typeof C.declareExpertise>, Malformed> {
  const label = labelOf(fieldsOf(input)?.("label"));
  return label === null ? malformed() : accept({ label });
}

export function memberAndLabel(input: unknown): Outcome<ArgsOf<typeof C.confirmExpertise>, Malformed> {
  const field = fieldsOf(input);
  const member = memberOf(field?.("member"));
  const label = labelOf(field?.("label"));
  return member === null || label === null ? malformed() : accept({ member, label });
}

export function pairingArgs(input: unknown): Outcome<ArgsOf<typeof C.setPairingPublished>, Malformed> {
  const field = fieldsOf(input);
  const member = memberOf(field?.("member"));
  const published = field?.("published");
  return member === null || typeof published !== "boolean" ? malformed() : accept({ member, published });
}

// The settings given, each left out where it was: one is `undefined` only when it was not given.
export function settingsArgs(
  input: unknown,
): Outcome<ArgsOf<typeof C.setOwnSettings>, Malformed | C.LanguageMalformed> {
  const field = fieldsOf(input);
  const [language, pace, theme, sounds] = ["language", "pace", "theme", "sounds"].map((name) => field?.(name));
  const isPace = pace === "promptly" || pace === "longer";
  const isTheme = theme === "device" || theme === "light" || theme === "dark";
  const isGiven = [language, pace, theme, sounds].some((one) => one !== undefined);
  if (!isGiven || (pace !== undefined && !isPace) || (theme !== undefined && !isTheme)) return malformed();
  if (sounds !== undefined && typeof sounds !== "boolean") return malformed();
  const tag = language === undefined || language === null ? null : languageOf(language);
  if (tag === null && language !== undefined && language !== null) return refuse("language_malformed");
  return accept({
    ...(language !== undefined && { language: tag }),
    ...(isPace && { pace }),
    ...(isTheme && { theme }),
    ...(sounds !== undefined && { sounds }),
  });
}

export function holderArg(input: unknown): Outcome<ArgsOf<typeof C.recordHostingHolder>, Malformed> {
  const holder = remarkOf(fieldsOf(input)?.("holder"));
  return holder === null ? malformed() : accept({ holder });
}

function candidateOf(value: unknown): C.MemberCandidate | C.InviteeCandidate | null {
  const field = fieldsOf(value);
  if (field === null) return null;
  const member = field("member");
  const cover = field("cover");
  if (member !== undefined && cover === undefined) {
    const handle = memberOf(member);
    return handle === null ? null : { member: handle };
  }
  if (cover !== undefined && member === undefined) {
    const label = coverOf(cover);
    return label === null ? null : { cover: label };
  }
  return null;
}

export function candidateArg(input: unknown): Outcome<ArgsOf<typeof C.proposeAdministrator>, Malformed> {
  const candidate = candidateOf(fieldsOf(input)?.("candidate"));
  return candidate === null ? malformed() : accept({ candidate });
}

export function removalArgs(input: unknown): Outcome<ArgsOf<typeof C.voteAdministratorRemoval>, Malformed> {
  const field = fieldsOf(input);
  const member = memberOf(field?.("member"));
  const reason = remarkOf(field?.("reason"));
  return member === null || reason === null ? malformed() : accept({ member, reason });
}

export function websiteKeyArgs(
  input: unknown,
): Outcome<ArgsOf<typeof C.createWebsiteKey>, Malformed | C.CapMalformed | C.TermMalformed> {
  const field = fieldsOf(input);
  const capabilities = workingOf(field?.("capabilities"));
  if (field === null || capabilities === null) return malformed();
  const dailyCap = positiveOf(field("dailyCap"));
  if (dailyCap === null) return refuse("cap_malformed");
  const days = field("invitationDays");
  const invitationDays = days === null || days === undefined ? null : positiveOf(days);
  if (invitationDays === null && days !== null && days !== undefined) return refuse("term_malformed");
  return accept({ capabilities, dailyCap, invitationDays });
}

export function joinLinkArgs(input: unknown): Outcome<ArgsOf<typeof C.setJoinLink>, Malformed | C.CapMalformed> {
  const field = fieldsOf(input);
  const on = field?.("on");
  if (on === false) return accept({ on: false });
  const capabilities = workingOf(field?.("capabilities"));
  if (on !== true || capabilities === null || field === null) return malformed();
  const dailyCap = positiveOf(field("dailyCap"));
  return dailyCap === null ? refuse("cap_malformed") : accept({ on: true, capabilities, dailyCap });
}

export function doorArgs<K extends "key" | "link">(name: K) {
  return (input: unknown): Outcome<{ readonly [P in K | "cover"]: unknown }, Malformed> => {
    const field = fieldsOf(input);
    if (field === null || coverOf(field("cover")) === null) return malformed();
    return accept({ [name]: field(name), cover: field("cover") } as { readonly [P in K | "cover"]: unknown });
  };
}

export function createArgs(input: unknown): Outcome<ArgsOf<typeof C.createProject>, Malformed | C.IdSupplied> {
  const field = fieldsOf(input);
  if (field === null) return malformed();
  // canon:67dsks — The system assigns a project's id
  if (field("project") !== undefined || field("id") !== undefined) return refuse("id_supplied");
  const name = projectNameOf(field("name"));
  const given = field("sight");
  const sight = given === null || given === undefined ? null : sightOf(given);
  const counsel = optionalRemark(field("counselMatter"));
  if (name === null || counsel === null || (sight === null && given !== null && given !== undefined))
    return malformed();
  return accept({ name, sight, counselMatter: counsel.remark });
}

export function forkArgs(input: unknown): Outcome<ArgsOf<typeof C.forkProject>, Malformed> {
  const field = fieldsOf(input);
  const project = projectOf(field?.("project"));
  const name = projectNameOf(field?.("name"));
  const given = field?.("sight");
  const sight = given === null || given === undefined ? null : sightOf(given);
  const counsel = optionalRemark(field?.("counselMatter"));
  if (
    project === null ||
    name === null ||
    counsel === null ||
    (sight === null && given !== null && given !== undefined)
  )
    return malformed();
  return accept({ project, name, sight, counselMatter: counsel.remark });
}

export function projectArg(input: unknown): Outcome<{ readonly project: C.ProjectId }, Malformed> {
  const project = projectOf(fieldsOf(input)?.("project"));
  return project === null ? malformed() : accept({ project });
}

export function sightArgs(input: unknown): Outcome<ArgsOf<typeof C.setProjectSight>, Malformed> {
  const field = fieldsOf(input);
  const project = projectOf(field?.("project"));
  const sight = sightOf(field?.("sight"));
  const reason = optionalRemark(field?.("reason"));
  return project === null || sight === null || reason === null
    ? malformed()
    : accept({ project, sight, reason: reason.remark });
}

export function projectAndReason(input: unknown): Outcome<ArgsOf<typeof C.deactivateProject>, Malformed> {
  const field = fieldsOf(input);
  const project = projectOf(field?.("project"));
  const reason = optionalRemark(field?.("reason"));
  return project === null || reason === null ? malformed() : accept({ project, reason: reason.remark });
}

const groundOf = (value: unknown): ExpungeGround | null => {
  const field = fieldsOf(value);
  const [ground, order, demandKind, demand] = ["ground", "order", "demandKind", "demand"].map((name) => field?.(name));
  const isNamed = (text: unknown): text is string => typeof text === "string" && text.length <= NAMED_MAX;
  if (ground === "unlawful_to_hold" || ground === "confidential") return { ground };
  if (ground === "court_order") return isNamed(order) ? { ground, order } : null;
  if (ground !== "lawful_demand") return null;
  return isNamed(demandKind) && isNamed(demand) ? { ground, demandKind, demand } : null;
};

const wordsItemOf = (value: unknown): C.WordsItem | null => {
  const field = fieldsOf(value);
  const [project, member, votesOn] = [
    projectOf(field?.("project")),
    memberOf(field?.("member")),
    memberOf(field?.("votesOn")),
  ];
  const words = field?.("words");
  if (project === null) return member === null ? null : { member };
  if (typeof words === "string") return { project, words: words as C.WordsId };
  return votesOn === null ? null : { project, votesOn };
};

export function expungeArgs(input: unknown): Outcome<ArgsOf<typeof C.expungeWords>, Malformed> {
  const field = fieldsOf(input);
  const item = wordsItemOf(field?.("item"));
  const ground = groundOf(field?.("ground"));
  return item === null || ground === null ? malformed() : accept({ item, ground });
}

export function counselArgs(input: unknown): Outcome<ArgsOf<typeof C.setCounselMatter>, Malformed> {
  const field = fieldsOf(input);
  const project = projectOf(field?.("project"));
  const counselMatter = field?.("counselMatter");
  const reason = remarkOf(field?.("reason"));
  return project === null || typeof counselMatter !== "boolean" || reason === null
    ? malformed()
    : accept({ project, counselMatter, reason });
}

export function kindsArgs(input: unknown): Outcome<ArgsOf<typeof C.declareKindsOfWork>, Malformed> {
  const field = fieldsOf(input);
  const project = projectOf(field?.("project"));
  const kinds = kindsOf(field?.("kinds"));
  return project === null || kinds === null ? malformed() : accept({ project, kinds });
}

// A stake left out is malformed, never read as clearing the one declared.
export function stakeArgs(input: unknown): Outcome<ArgsOf<typeof C.declareStake>, Malformed> {
  const field = fieldsOf(input);
  const project = projectOf(field?.("project"));
  const given = field?.("stake");
  const stake = stakeOf(given);
  return project === null || (stake === null && given !== null) ? malformed() : accept({ project, stake });
}

export function projectAndMember(input: unknown): Outcome<ArgsOf<typeof C.inviteToProject>, Malformed> {
  const field = fieldsOf(input);
  const project = projectOf(field?.("project"));
  const member = memberOf(field?.("member"));
  return project === null || member === null ? malformed() : accept({ project, member });
}

export function leaveArgs(input: unknown): Outcome<ArgsOf<typeof C.askToLeave>, Malformed> {
  const field = fieldsOf(input);
  const project = projectOf(field?.("project"));
  const comment = remarkOf(field?.("comment"));
  return project === null || comment === null ? malformed() : accept({ project, comment });
}

export function removeArgs(input: unknown): Outcome<ArgsOf<typeof C.removeParticipant>, Malformed> {
  const field = fieldsOf(input);
  const project = projectOf(field?.("project"));
  const member = memberOf(field?.("member"));
  const comment = optionalRemark(field?.("comment"));
  return project === null || member === null || comment === null
    ? malformed()
    : accept({ project, member, comment: comment.remark });
}

export function projectMemberReason(input: unknown): Outcome<ArgsOf<typeof C.voteOwnerRemoval>, Malformed> {
  const field = fieldsOf(input);
  const project = projectOf(field?.("project"));
  const member = memberOf(field?.("member"));
  const reason = remarkOf(field?.("reason"));
  return project === null || member === null || reason === null ? malformed() : accept({ project, member, reason });
}

export function requestArgs(input: unknown): Outcome<ArgsOf<typeof C.requestToJoin>, Malformed> {
  const field = fieldsOf(input);
  const project = projectOf(field?.("project"));
  const comment = optionalRemark(field?.("comment"));
  return project === null || comment === null ? malformed() : accept({ project, comment: comment.remark });
}

export function answerArgs(input: unknown): Outcome<ArgsOf<typeof C.answerRequest>, Malformed> {
  const field = fieldsOf(input);
  const project = projectOf(field?.("project"));
  const member = memberOf(field?.("member"));
  const answer = field?.("answer");
  const comment = optionalRemark(field?.("comment"));
  return project === null || member === null || comment === null || (answer !== "grant" && answer !== "decline")
    ? malformed()
    : accept({ project, member, answer, comment: comment.remark });
}

/** The longest page the directory serves. */
export const DIRECTORY_LIMIT = 100;

export function directoryArgs(input: unknown): Outcome<ArgsOf<typeof C.directory>, Malformed> {
  const field = fieldsOf(input);
  const after = field?.("after");
  const from = after === null ? null : projectOf(after);
  const limit = positiveOf(field?.("limit"));
  return limit === null || (from === null && after !== null) ? malformed() : accept({ after: from, limit });
}
