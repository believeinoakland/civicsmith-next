// The shapes that cross between the main program and the worker, as each side checks them when they enter. The two may
// be of builds that differ, so what is not in its shape is told from what is.

import type {
  AiAsked,
  CallTold,
  CallToldNow,
  Halt,
  Leave,
  OneAnswered,
  OwnSearchMade,
  Presents,
  StepOrder,
  Tool,
  Unread,
} from "../contract.ts";
import { type Fields, isFields, isText } from "./values.ts";

type Test = (value: unknown) => boolean;
const isTextOrNull: Test = (value) => value === null || isText(value);
const isAmount: Test = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0;
const all =
  (test: Test): Test =>
  (value) =>
    Array.isArray(value) && value.every(test);
/** The members of a type, by a table that fails to compile until it names them all. */
const among =
  <W extends string>(table: { readonly [M in W]: true }) =>
  (value: unknown): value is W =>
    isText(value) && Object.hasOwn(table, value);

export const isHalt = (value: unknown): value is Halt => isFields(value) && value.halt === true;

export const isPresents = (value: unknown): value is Presents => {
  if (!isFields(value)) return false;
  switch (value.by) {
    case "gateway":
      return isText(value.place);
    case "keyholder":
      return isText(value.provider) && isText(value.connection);
    case "program": {
      const { signIn } = value;
      return (
        isText(value.program) &&
        isFields(signIn) &&
        isText(signIn.signIn) &&
        isText(signIn.member) &&
        isText(signIn.holder)
      );
    }
    case "federated":
      return isText(value.name);
    case "reference":
      return isFields(value.reference) && isText(value.reference.store) && isText(value.reference.name);
    default:
      return value.by === "built_in";
  }
};

const isOpeningFor = among<NonNullable<Leave["opening"]>["for"]>({ one_member: true, group_of_members: true });

export const isLeave = (value: unknown): value is Leave =>
  isFields(value) &&
  isPresents(value.presents) &&
  typeof value.connecting === "number" &&
  (value.opening === null ||
    (isFields(value.opening) && isOpeningFor(value.opening.for) && isText(value.opening.statement))) &&
  isAmount(value.mostWritten) &&
  isAmount(value.mostSearches);

export const isAi = (value: unknown): value is AiAsked =>
  isFields(value) &&
  isText(value.model) &&
  isFields(value.adapter) &&
  isText(value.adapter.name) &&
  value.adapter.settings !== undefined &&
  isTextOrNull(value.address) &&
  (isTextOrNull(value.door) || (isFields(value.door) && isText(value.door.gateway))) &&
  isTextOrNull(value.endUser);

const isTool = (value: unknown): value is Tool =>
  isFields(value) &&
  isText(value.name) &&
  isText(value.purpose) &&
  value.takes !== undefined &&
  typeof value.whole === "boolean";

const isStepName = among<StepOrder["name"]>({ plan: true, look: true, compose: true, mend: true, transcribe: true });

export const isOrder = (value: unknown): value is StepOrder =>
  isFields(value) &&
  isText(value.step) &&
  isText(value.part) &&
  isStepName(value.name) &&
  isAi(value.ai) &&
  isText(value.told) &&
  value.asked !== undefined &&
  Array.isArray(value.soFar) &&
  all(isTool)(value.tools) &&
  value.answer !== undefined;

const isUnreadWhat = among<Unread["what"]>({
  credential_refused: true,
  no_credit: true,
  down: true,
  model_gone: true,
  limit: true,
  too_long: true,
  form_refused: true,
});
export const isUnread = (value: unknown): value is Unread =>
  isFields(value) && isUnreadWhat(value.what) && (value.what !== "limit" || isTextOrNull(value.until));

const isCame = among<OwnSearchMade["came"]>({ answered: true, refused: true, failed: true });
const isSearch: Test = (value) =>
  isFields(value) && isTextOrNull(value.words) && isTextOrNull(value.engine) && isCame(value.came);
const isResult: Test = (value) => isFields(value) && isText(value.address) && isText(value.title) && isText(value.says);
const isSearchNow: Test = (value) =>
  isSearch(value) && ((value as Fields).results === null || all(isResult)((value as Fields).results));

const METERED = ["input", "output", "cache_read", "cache_write", "cache_write_long", "search"] as const;
const isEnded = among<CallTold["ended"]>({ answered: true, cut_short: true, refused: true, failed: true });
const isCharged = among<CallTold["charged"]>({ account: true, gateway_credits: true, not_said: true });

export const isTold = (value: unknown): value is CallTold => {
  if (!isFields(value)) return false;
  const { metered, cost, opening, trouble } = value;
  return (
    isText(value.call) &&
    typeof value.connecting === "number" &&
    isText(value.at) &&
    isFields(metered) &&
    METERED.every((name) => metered[name] === null || isAmount(metered[name])) &&
    (cost === null || (isFields(cost) && isText(cost.amount) && isText(cost.currency))) &&
    isTextOrNull(value.answeredBy) &&
    isEnded(value.ended) &&
    isCharged(value.charged) &&
    (opening === null ||
      (isFields(opening) &&
        isOpeningFor(opening.for) &&
        isTextOrNull(opening.reply) &&
        typeof opening.objected === "boolean")) &&
    all(isSearch)(value.searched) &&
    (trouble === null || isUnread(trouble))
  );
};
export const isToldNow = (value: unknown): value is CallToldNow => isTold(value) && all(isSearchNow)(value.searched);

const isStopped = among<Extract<OneAnswered["answer"], { readonly stopped: string }>["stopped"]>({
  finished: true,
  calls: true,
  length: true,
  length_unknown: true,
  refused: true,
});
export const isOneAnswered = (value: unknown): value is OneAnswered =>
  isFields(value) &&
  value.ok === true &&
  all(isTold)(value.calls) &&
  isFields(value.answer) &&
  (isUnread(value.answer) ||
    (isText(value.answer.text) && isStopped(value.answer.stopped) && isTextOrNull(value.answer.model)));
