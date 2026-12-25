// The parsers authority's ops take their arguments by, from outside: each checks every argument where it enters and
// returns the op's own arguments, or one of the op's codes.
import { type Outcome, parseId } from "@civicsmith/kernel-grammar";
import { parseHandle } from "@civicsmith/kernel-members";
import type { Op } from "@civicsmith/kernel-ops";
import { type Actor, type ExpungeGround, parseActor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { PROJECT_ID } from "./tables.ts";
import { fieldsOf, kindsOf, optionalRemark, positiveOf, projectNameOf, remarkOf, sightOf, stakeOf } from "./values.ts";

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

/** A member named as an argument: any handle a member may hold, the founder's `admin` among them; whether one holds it is
 *  the op's to answer. */
// canon:7xvwe8 — The id admin is reserved for the founder
const memberOf = (value: unknown): Actor | null => {
  const parsed = parseHandle(value);
  if (parsed.ok) return parsed.value;
  const founder = parsed.code === "handle_reserved" ? parseActor(value) : parsed;
  return founder.ok ? founder.value : null;
};

export function noArgs(input: unknown): Outcome<Record<never, never>, never> {
  void input;
  return accept({});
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
  const [project, votesOn] = [projectOf(field?.("project")), memberOf(field?.("votesOn"))];
  const words = field?.("words");
  if (project === null) return null;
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
