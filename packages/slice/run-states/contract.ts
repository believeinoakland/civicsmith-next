// The contract of `slice/run-states`: how a run of the assistant stands. The conditions it was formed under, what it is
// doing, what it waits for, how it ended, and what stood in the way where an account was refused.
//
// It is pure: types alone, without a table, an op or a line of code. `slice/assistant` moves a run from one state to
// another, holds the table of what moves it, and answers all of this; whoever shows or tells of a run takes the words
// for it from here. "Rule" below is a rule at the head of that package's contract.

import type { Bound, StepName } from "@civicsmith/fleet-agent";
import type { AiPart } from "@civicsmith/found-ai-gate";
import type { SourcePlace } from "@civicsmith/intake-fetch";
import type { AiCredentialId, SecretUnreadable } from "@civicsmith/kernel-credentials";
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ForeignCode, RunId } from "@civicsmith/kernel-ops";
import type { AccountAbsent, AccountLine, AccountOwner, AiAccountId } from "@civicsmith/slice-ai-accounts";
import type { AiId, Estimate, Recipient } from "@civicsmith/slice-ai-catalog";
import type { ChooseCode, ChooseDetail } from "@civicsmith/slice-ai-use";
import type { Bar } from "@civicsmith/slice-basis";
import type { LensStamp } from "@civicsmith/slice-bias";

/** The conditions a run was formed under: its part, and the version of the instructions its AI was told, one but where
 *  the main program was renewed while the run went on, and then each in turn, as of a question asked as a job each job by its
 *  name and version; with the digest of what an asking package
 *  had its AI told in their place; the lens in force; the question as it stood, for a run over one, by a digest of its
 *  words that only this copy can make again, so that two runs show whether it was the same; the bar of the project,
 *  `null` where it has none, and `withheld` from a member who may no longer read the project; the run it does again; and
 *  the credential it was opened under. */
// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
// canon:mfjdra — An AI run records the lens it was formed under
export type RunConditions = {
  readonly part: AiPart;
  readonly instructions: readonly string[];
  readonly told: Sha256Hex | null;
  readonly lens: LensStamp;
  readonly question: Sha256Hex | null;
  readonly bar: Bar | "withheld" | null;
  readonly remakes: RunId | null;
  readonly credential: AiCredentialId;
};

/** What stood in the way as an account was chosen or was to pay for a call, as the refusal of `slice/ai-use` told it
 *  then: its code; the account; whose that is, who set what it serves and its limits, `null` where that is a project
 *  hidden from the member, now or then; and the limit reached, without how much it is. With `limit_reached` no limit is the provider's own, which nobody here can
 *  change. It is told to the run's own member alone, and a team's copy leaves it out. */
// canon:7h7gk4 — When the AI can't go on
// canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
// canon:m8v6tg — A refusal never names a project the caller cannot see
export type StoppedBy = {
  readonly code: ChooseCode | AccountAbsent | SecretUnreadable;
  readonly account: AiAccountId;
  readonly payer: AccountOwner | null;
  readonly limit: NonNullable<ChooseDetail["limit"]> | null;
};

/** Why a run waits. Nothing done is lost meanwhile, and nothing more is spent.
 *
 *  - `estimate`: a member handed a request over and is still to see what it would take.
 *  - `payer`: another owner's account would pay from here on, and the member has not agreed; with what it would add.
 *  - `recipient`: what is sent would go to somebody the member was not told of.
 *  - `provider_down`: it is down or very slow. The member may wait, pick another account, or set an instant after which
 *    the run moves by itself if it is still down. Of each other account, `payerAgreed` says that its owner may pay
 *    with nothing more asked of the member (`AccountsForWork.others` of `slice/ai-use`).
 *  - `member`: nobody is there, and the provider of each account named rules out unattended work on it, in the words
 *    given, and no other account serves the run. It goes on by itself once its member is there again (`attendRun`).
 *  - `until`: a limit or a free amount ends then, or, where no instant is known, room is held by other steps or an
 *    account is to be found anew; `by` is the account that was refused for that, `null` where none was.
 *  - `captures`: requests the run made in its last look are still to end; its next step waits for all of them.
 *  - `login`: a source asks for a sign-in, at `address`, which is `null` while what may have shown it is what the member
 *    may not see now (rule: what is held of a run's words). `directed` is the place the member directed the run to use, which their open
 *    page then opens for it with no more asked of them (`openRunLogin`); `null` where they directed none
 *    (`directRunLogin`).
 *  - `paused`: nobody waits for the run, and it goes on by itself once its provider answers. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
export type RunWait =
  | { readonly for: "estimate" }
  | {
      readonly for: "payer";
      readonly next: { readonly account: AiAccountId; readonly payer: AccountOwner; readonly adds: Estimate };
    }
  | { readonly for: "recipient"; readonly recipient: Recipient }
  | {
      readonly for: "provider_down";
      readonly others: readonly {
        readonly account: AccountLine;
        readonly ai: AiId;
        readonly adds: Estimate;
        readonly payerAgreed: boolean;
        readonly recipientToTell: Recipient | null;
      }[];
      readonly movesAt: Instant | null;
    }
  | { readonly for: "member"; readonly ruledOut: NonNullable<ChooseDetail["ruledOut"]> }
  | { readonly for: "until"; readonly until: Instant | null; readonly by: StoppedBy | null }
  | { readonly for: "captures"; readonly until: Instant }
  | { readonly for: "login"; readonly address: string | null; readonly directed: SourcePlace | null }
  | { readonly for: "paused" };

/** How a run ended: it did what it was asked; another pass would have added nothing; a bound stopped it, which it
 *  names; its member stopped it; its AI's answers could not be read; its AI declined to answer, by rules of its own;
 *  more was to be sent than its AI takes, or its provider did not take the form it was asked in, neither of which is
 *  the account's fault or the member's; no account served it, or something it rests on was withdrawn, by the code,
 *  with the account whose setting or limit it was (`by`), `null` where it was none's; it gave no sign of life; or
 *  its credential ended or its member left. A bound names one that was spent, `null` where the call may not see all
 *  that it counted (rule: what a call may see of a run), and `at` the step it was in. */
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
export type RunEnd =
  | {
      readonly why:
        | "finished"
        | "nothing_new"
        | "stopped"
        | "unreadable"
        | "declined"
        | "too_long"
        | "form_refused"
        | "no_sign_of_life"
        | "credential_ended";
    }
  | { readonly why: "bound"; readonly bound: Bound | null; readonly at: RunStepName }
  | { readonly why: "refused"; readonly code: ForeignCode; readonly by: StoppedBy | null };

/** What a run is doing, in the words of its table. */
export type RunStepName = Exclude<StepName, "transcribe">;

/** Where a run stands: at work, with the step and the pass; waiting, since when; between two readings of a standing
 *  question, since the last; or ended, when and how. */
export type AssistantRunState =
  | { readonly state: "working"; readonly step: RunStepName; readonly pass: number }
  | { readonly state: "between_readings"; readonly since: Instant }
  | { readonly state: "waiting"; readonly wait: RunWait; readonly since: Instant }
  | { readonly state: "ended"; readonly at: Instant; readonly end: RunEnd };

/** Where a run stands as anybody who sees it is told: neither what it waits for nor by what code it was refused, which
 *  tell who pays, who receives and where a sign-in is asked. */
// canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
export type RunStanding =
  | Exclude<AssistantRunState, { readonly state: "waiting" | "ended" }>
  | { readonly state: "waiting"; readonly since: Instant }
  | {
      readonly state: "ended";
      readonly at: Instant;
      readonly end: Exclude<RunEnd, { readonly why: "refused" }> | { readonly why: "refused" };
    };

/** What an item about a run that waits says. */
export type RunWaitsCode = Exclude<RunWait["for"], "captures" | "paused" | "until">;
/** What an item about a run that ended says. */
export type RunEndedCode = RunEnd["why"];
