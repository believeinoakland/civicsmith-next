// What waits for whoever owns an account, and what they are told once: each with its own act, or the way to it.

import { codeWord } from "@civicsmith/edge-words";
import type { AccountLine, RemovedAccount } from "@civicsmith/slice-ai-accounts";
import type { AiAttention } from "@civicsmith/slice-ai-use";
import {
  type Ask,
  act,
  called,
  day,
  each,
  identifier,
  layout,
  link,
  look,
  moment,
  type Phrase,
  type Reading,
  row,
  said,
  screenAddress,
  strong,
  taken,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import {
  type AnyAccount,
  againAt,
  clearing,
  freeUse,
  isWhole,
  openingShown,
  payingPast,
  warningDue,
} from "./accounts.ts";
import { quotedTerm, standingShown } from "./listed.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  aiNamed,
  estimateShown,
  type Known,
  limitUse,
  loanUse,
  memberNamed,
  moneyOf,
  ownerNamed,
  planNamed,
  type Standings,
  sentences,
  space,
} from "./parts.ts";

/** What something that waits names by its id alone: a question's words, or where the reader stands in a project. */
type Named = { readonly question: string; readonly words: string } | { readonly standing: Answer<"projectStanding"> };
/** What waits for the reader, with what was asked of each question and project it names. */
export type Waits = { readonly given: readonly AiAttention[]; readonly each: readonly Reading<Named>[] };

/** The questions and projects that what waits names, each once. */
function namedIn(all: readonly AiAttention[]): {
  readonly questions: readonly string[];
  readonly projects: readonly string[];
} {
  const questions = all.flatMap((one) => (one.about === "exploring" ? [String(one.question)] : []));
  const projects = all.flatMap((one) =>
    one.about === "loan_limit"
      ? [String(one.loan.project)]
      : one.about === "project_without"
        ? [String(one.project)]
        : one.about === "left_list" && one.list.kind === "project"
          ? [String(one.list.project)]
          : [],
  );
  return { questions: [...new Set(questions)], projects: [...new Set(projects)] };
}
/** Asks what waits for the reader, and the questions and projects it names. */
export const askWaits = (): Ask<Waits> =>
  each(look(OPS.aiAttention, {}), (all): readonly Ask<Named>[] => {
    const { questions, projects } = namedIn(all);
    return [
      ...questions.map((question) =>
        taken(look(OPS.readQuestion, { question }), ({ words }): Named => ({ question, words })),
      ),
      ...projects.map((project) => taken(look(OPS.projectStanding, { project }), (standing): Named => ({ standing }))),
    ];
  });
/** Where the reader stands in the projects named, as names of projects are drawn from. */
export const standingsOf = ({ each }: Waits): Standings =>
  each.flatMap((one) =>
    one.is === "read" && "standing" in one.value ? [{ is: "read" as const, value: one.value.standing }] : [],
  );

/** Whether something that waits is of an account, and of which. */
const accountOf = (one: AiAttention): string | null => ("account" in one ? one.account : null);

/** Accounts of one owner, and those removed of them. */
type Theirs = {
  readonly accounts: readonly (AnyAccount | AccountLine)[];
  readonly removed: readonly RemovedAccount[] | null;
};
/** Whether something that waits is of one of these accounts: of itself, or of an AI or a plan that one of them has. */
export function isOfOne(one: AiAttention, { accounts, removed }: Theirs): boolean {
  const all = [...accounts, ...(removed ?? [])].map(({ account }) => String(account));
  switch (one.about) {
    case "ai_ending":
    case "another_model":
      return accounts.some(({ ais }) => ais.includes(one.ai));
    case "plan_ending":
    case "term":
      return accounts.some(({ plan }) => plan === one.plan);
    case "account_removed":
      return all.includes(one.removed.account);
    default: {
      const account = accountOf(one);
      return account !== null && all.includes(account);
    }
  }
}
/** What is of the team's AI and of no account. */
const OF_THE_TEAM: ReadonlySet<AiAttention["about"]> = new Set([
  "gateway_name",
  "left_at_gateway",
  "list_old",
  "no_list",
  "test_done",
  "retests_off",
]);
/** Whether something that waits is of the team's AI, given the team's accounts. An account that was stopped is, whoever's
 *  it is, since an administrator alone lets it go on. */
// canon:a77h97 — AI providers
// canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
export const isTeams = (one: AiAttention, team: Theirs): boolean =>
  one.about === "stopped" ||
  OF_THE_TEAM.has(one.about) ||
  (one.about === "left_list" ? one.list.kind === "team" : isOfOne(one, team));

/** What tells one that waits from another. */
const keyOf = (one: AiAttention): string =>
  "item" in one
    ? one.item
    : [
        one.about,
        accountOf(one),
        ...("limit" in one ? [one.limit.covers, one.limit.counts, one.limit.per, one.limit.amount.in] : []),
        "member" in one ? one.member : null,
        "loan" in one ? one.loan.project : null,
        "question" in one ? `${one.question}${one.day}` : null,
        "ai" in one ? one.ai : null,
      ].join(" ");

const NEEDS_LOOK: ReadonlySet<AiAttention["about"]> = new Set([
  "limit",
  "loan_limit",
  "free_amount_used",
  "limit_unmeasurable",
  "reconnect",
  "warning_changed",
  "no_credit",
  "stopped",
  "objection",
  "no_list",
]);

/** Everything given that waits, or is told once, a row for each. `accounts` are those of the page, the removed
 *  among them, which name an account and hold what is set on it; `administers` says whether the reader is an administrator. */
// canon:a77h97 — AI providers
export const attentionShown = (
  all: readonly AiAttention[],
  waits: Waits,
  accounts: readonly (AnyAccount | RemovedAccount)[],
  administers: boolean,
  known: Known,
): View =>
  layout(
    "sheet",
    ...all.map((one) => {
      const named = accounts.find((held) => held.account === accountOf(one)) ?? null;
      const account = named !== null && "owner" in named ? named : null;
      return row({
        key: keyOf(one),
        mark: withIcon(NEEDS_LOOK.has(one.about) ? "flagged" : "noticed"),
        words: [
          strong(said(codeWord("ai-use.ai-attention.about", one.about))),
          named === null ? null : [space, called(named.name)],
        ],
        beneath: account?.owner.kind === "project" ? ownerNamed(known, account.owner) : null,
        says: layout("stack", layout("small", saysOf(one, waits, known)), actsOf(one, account, administers, known)),
      });
    }),
  );

const since = (at: string): View => together(said("screen.ai.since-when"), space, moment(at), called("."));

/** What is said of one. */
function saysOf(one: AiAttention, waits: Waits, known: Known): ViewPart {
  const { language } = known;
  switch (one.about) {
    case "exploring":
      return layout(
        "stack",
        questionNamed(one.question, waits),
        layout("small", said("screen.ai.would-take"), space, estimateShown(one.estimate, language)),
        said("screen.ai.exploring-silence"),
      );
    case "limit":
    case "alert":
    case "limit_unmeasurable":
      return layout(
        "stack",
        "member" in one && one.member !== null
          ? layout("small", said("screen.ai.used-by"), space, memberNamed(one.member))
          : null,
        limitUse(one.limit, language),
        one.about === "limit" ? said("screen.ai.limit-do") : null,
        one.about === "limit_unmeasurable" ? said("screen.ai.limit-set-again") : null,
      );
    case "loan_limit":
      return layout("stack", loanUse(one.loan, known), said("screen.ai.limit-do"));
    case "free_amount_used":
      return freeUse(one.free, language);
    case "objection":
      return openingShown(one.opening);
    case "reconnect":
    case "warning_changed":
    case "retests_off":
      return since(one.since);
    case "looks_on":
      return said("screen.ai.looks-on-says");
    case "no_credit":
      return sentences(since(one.since), said("screen.ai.no-credit-do"));
    case "stopped":
      return sentences(
        one.whose === "another_owner" ? said("screen.ai.stopped-others") : null,
        one.stop.charged === null
          ? null
          : said({ key: "screen.ai.charged", values: { amount: moneyOf(one.stop.charged, language) } }),
        since(one.stop.since),
      );
    case "ai_ending":
      return sentences(
        together(called(aiNamed(known, one.ai)), called(": "), standingShown(one.standing) ?? null),
        one.on === null ? null : together(said("screen.ai.ends-on"), space, day(one.on)),
      );
    case "plan_ending":
      return together(called(planNamed(known, one.plan)), called(": "), standingShown(one.standing) ?? null);
    case "another_model":
      return sentences(
        said({ key: "screen.ai.answered-by", values: { ai: aiNamed(known, one.ai), model: one.answeredBy } }),
        since(one.since),
      );
    case "term":
      return layout("stack", called(planNamed(known, one.plan)), quotedTerm(one.term));
    case "left_list":
      return together(
        said(one.list.kind === "project" ? "screen.ai.left-list-project" : "screen.ai.left-list"),
        space,
        ownerNamed(known, one.list),
        called("."),
      );
    case "project_without":
      return together(
        said("screen.ai.project-without"),
        space,
        ownerNamed(known, { kind: "project", project: one.project }),
        called("."),
      );
    case "account_removed":
      return sentences(
        said({ key: "screen.ai.removed-with-ai", values: { name: one.removed.name, ai: one.aiName } }),
        moment(one.removed.removed),
      );
    case "gateway_name":
      return called(aiNamed(known, one.ai));
    case "left_at_gateway":
      return together(called(one.aiName), called(": "), identifier(one.gateway));
    case "list_old":
      return one.fetched === null
        ? said("screen.ai.list-shipped")
        : together(said("screen.ai.list-fetched"), space, moment(one.fetched));
    case "no_list":
      return said("screen.ai.list-none-says");
    case "test_done":
      return said("screen.ai.test-done-says");
  }
}

/** What is done about one, here or where. */
function actsOf(one: AiAttention, account: AnyAccount | null, administers: boolean, known: Known): ViewPart {
  if (one.about === "warning_changed") return account !== null && isWhole(account) ? warningDue(account, known) : null;
  const acts: ViewPart[] = [];
  const answer = (label: Phrase, explore: boolean) =>
    one.about === "exploring"
      ? act(OPS.answerExploring, {
          key: `${keyOf(one)}${explore}`,
          label,
          reason: "none",
          args: () => ({ account: one.account, question: one.question, day: one.day, explore }),
        })
      : null;
  switch (one.about) {
    case "exploring":
      acts.push(answer("screen.ai.explore-it", true), answer("screen.ai.explore-not", false));
      break;
    case "free_amount_used":
      // Only an administrator agrees to pay past it, and for the team's account alone.
      if (administers && account?.owner.kind === "team") acts.push(payingPast(one.account, one.free));
      break;
    case "reconnect":
      if (account !== null) acts.push(againAt(account));
      break;
    case "stopped":
      if (administers) acts.push(clearing(one.account));
      break;
    case "gateway_name":
      acts.push(toTest(one.ai, "screen.ai.give-name"));
      break;
    case "test_done":
      acts.push(toTest(null, "screen.ai.see-test"));
      break;
    case "retests_off":
      acts.push(
        act(OPS.switchRetests, {
          key: "retests",
          label: "screen.ai.retests-on",
          reason: "none",
          args: () => ({ on: true }),
        }),
      );
      break;
  }
  if ("item" in one) {
    const { item } = one;
    acts.push(act(OPS.markAttentionSeen, { key: item, args: () => ({ items: [item] }) }));
  }
  return acts.every((each) => each === null) ? null : layout("acts", ...acts);
}
const toTest = (ai: string | null, words: Phrase): View =>
  link(screenAddress(AT.test, ai === null ? {} : { subject: ai }), said(words), { as: "button" });

/** A question by its words, which lead to it; or that they can't be read. */
function questionNamed(id: string, { each }: Waits): View {
  const held = each.flatMap((one) =>
    one.is === "read" && "question" in one.value && one.value.question === id ? [one.value.words] : [],
  )[0];
  if (held === undefined) return undetermined(said("screen.ai.question-unread"));
  return thing({ kind: "question", id, name: written(held), card: [written(held)] });
}
