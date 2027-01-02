// The contract of `slice/run-kinds`: what the assistant may be asked, and what each kind of run may use. It holds the
// things a member asks for, the part of the assistant that each is, the uses that each part has of the record, the
// web and proposals, and the form in which the composition root gives an op, a kind of work or a field.
//
// It is pure: it keeps nothing, asks nobody, declares no table and no op, and never throws. Runs are opened, moved
// and ended by `slice/assistant`, above, which with the composition root alone uses this package. Whether a tool may
// be used now, by a run's bounds and its standing, is judged there; whether what an AI says may be shown is
// `slice/answer-check`'s.
//
// Rule: the kinds of run. Its part decides which uses a run has, and a row may leave it fewer, never more.
//
// | Opened by | Its uses | Over | Shared |
// |---|---|---|---|
// | `ask`, `explain`, `interview`, `draft` | its part's | anything | no |
// | `note` | its part's | a question | no |
// | `suggest`; `standing`, a standing question's reading | `read` alone | anything | no |
// | `read`, `pursue`, `request` | its part's | anything | yes |
// | `check` | its part's | a question or a project | yes |
// | `objective` | its part's | a project | yes |
// | `step`; `exploring` | its part's | a question | yes |

import type { AiPart } from "@civicsmith/found-ai-gate";
import type { RunContext } from "@civicsmith/kernel-credentials";
import type { Id, JsonValue, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Nature, Op, RunId } from "@civicsmith/kernel-ops";
import type { FreeWords, WorkKind, WorkProposalId } from "@civicsmith/kernel-work";
import type { ReadInRun } from "@civicsmith/slice-answer-check";
import type { LookGiven } from "@civicsmith/slice-looks";
import { ASKED_PARTS as ASKED_PARTSImpl, PART_USES as PART_USESImpl, runKind as runKindImpl } from "./src/kinds.ts";

// ---- what an op is for ----

/** What an op is for, when an AI uses it: a closed list, by which it is decided which parts may use which ops. The
 *  proposing uses are apart, since each reaches members only from a part that is to propose such things. */
export type ToolUse =
  /** A search or a read of the record. */
  | "read"
  /** A search or a page of the open web, or a request that the system capture one. */
  | "web"
  | "capture"
  /** A passage worth citing. */
  | "propose_passage"
  /** That a document held bears on something, and what connects them: a question, a theme, or a case it responds to. */
  | "propose_connection"
  /** What a document says, as a thing the record keeps: a line, a date, an amount, a duty, a body, a norm or a
   *  statement of a policy. */
  | "propose_reading"
  /** A question worth asking, what the system noticed put as one among them. */
  | "propose_question"
  /** Another version of what a question rests on. */
  | "propose_version"
  | "propose_hypothesis"
  /** A step for a member to do. */
  | "propose_step"
  /** Whether two sides contradict, or in what respects they may differ. No part has it, since a run of a part reads
   *  more than the two sides: it is made only as the receiving op of work that asks for it (`WorkTaken`). */
  | "propose_judgment"
  /** What norms require set beside what was done, and passages found for the questions of a norm's list; with no outcome,
   *  and no yes or no. */
  | "propose_comparison"
  /** An option for a plan: how a question might be pursued, or what might be asked of whom. */
  | "propose_option"
  /** What a case's draft may say: its account, what changed in it, or a sentence its evidence does not support. */
  | "propose_account"
  /** What may be stated of an action: the laws that govern it, its legal risk, what a records request seeks, a date it
   *  runs under, or how a reply bears on each claim. */
  | "propose_for_action"
  /** For the words the team sends: a sentence of a text to point out, or a theory for a packet that briefs counsel. */
  | "propose_for_filing"
  /** A standing request, such as a follow, a sweep or a register's alert, for a member to write; and a search of a
   *  register or a match of its row, which come by the same op as its alert. */
  | "propose_standing"
  /** A reading guide. */
  | "propose_guide"
  /** A calculation, or what the columns of a table hold, for a member to run or confirm. */
  | "propose_calculation"
  /** A place in a document that may need redacting. */
  | "propose_redaction";
/** The uses each part has. A part has no other, whatever the member allows, and a kind of run may have fewer
 *  (`runKind`). */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
// canon:px4gjz — In a planning run the assistant drafts no letter
// canon:0gw5ah — A plan of where to look is a proposal, never a fetch
export const PART_USES: { readonly [P in AiPart]: readonly ToolUse[] } = PART_USESImpl;
/** What some words are of, or a proposal names, by which it is judged who may see them: each document; each other thing
 *  the record holds, or a document held no more that was limited to projects, by who could see it as it went; and each
 *  act or thing of a project's own work, by its id, with the project. Where all three are empty, as of a look that found
 *  nothing, they are judged by what the run is over. */
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
// canon:m3nb22 — A count is a disclosure
export type WordsOf = {
  readonly documents: readonly Id<string>[];
  readonly things: readonly Id<string>[];
  readonly work: readonly { readonly project: Id<string>; readonly what: string }[];
};
/** What of a use was proposed, as its holder answers it: a proposal; another thing held, such as a passage, a question
 *  surfaced or a place in a theme; what has no id of its own, such as a place in a document that was flagged, by the
 *  thing it is within, which two of them may share; or `null` where there is none, as of what a member had done
 *  already. */
export type ProposedAs =
  { readonly proposal: WorkProposalId } | { readonly thing: Id<string> } | { readonly within: Id<string> } | null;
/** An op an AI may be offered, by its owner's own handle; what it is for; and what its answer, plain data, can't say of
 *  itself, which the composition root says by a function for each.
 *
 *  - `reads`: everything that some of the answer's words are of (`WordsOf`): of a project's own work, such as its
 *    stances, its journal, its steps or a hypothesis, the project too, whether or not a document is named; a document's
 *    own words, each stretch with the address of its place, where the op gives them, as only `readText` and
 *    `besideText` of `intake/text`, `linksOf` of `intake/review` and `readContent` of `slice/content` do; and the look
 *    it was, for the log, `null` for a plain read.
 *  - `proposes`: what was proposed; everything that what was sent names; and by which look of its owner's one of the
 *    same content that this run sent before a stop is found, `null` only where the owner, given the same again, makes
 *    no second one. An op whose owner does neither is given as no tool until it does. `same` asks `isOurs` of each
 *    that reads alike, by its id and who its owner says proposed it (`null` where it doesn't say), since another run
 *    may have proposed the very same. `quotes` names the fields whose text the owner takes as a document's own words,
 *    letter for letter, wherever in what is sent they stand: such a text is held to what was read, and is no word of
 *    the AI's. `repeats` names those whose text is sentences or names of a text that an answer gave, such as a
 *    letter, or that came with the work handed over, such as a policy, where the op is the one that receives it.
 *    `cells` names those whose text is what one cell of a table on a page holds, and `named` those whose text is what
 *    something is called, or an identifier or a figure, as it is printed (`checkProposed` of `slice/answer-check`). Each is a field's name, with that of the
 *    field it stands within before it where another has the same (`cells.text`), and a list's is its items'. `worded` is
 *    what the AI is told, beside what the op says of itself, of how words sent to it pass the check: true of that op's
 *    own fields, with no example that states what may not be so. `byAi` puts the AI that answered, by its id and its
 *    model, in place of whatever it wrote where the op takes who proposes: an AI isn't asked which it is. `ofAsk` puts
 *    what the work was asked for, by what was asked, in place of whatever the AI wrote, or nothing in place of what
 *    wasn't asked for, where the op receives work for one thing alone, such as a plan, or for things that a member named:
 *    so no run proposes for another. `free` is the owner's own constant that says where the
 *    AI's own words stand in what is proposed (`FreeWords` of `kernel/work`, and the rule of its head): by it a proposal
 *    that is those words is counted to whoever may see all that they rest on alone. It is left out for an owner that tells
 *    them still by what the proposal names.
 *
 *  `parts` are those whose steps are offered it, `null` for every part that has its use, and none for one that comes with
 *  its work alone: a tool is told to an AI at
 *  every call, so a part is given what it needs, and what all its tools tell stays under three quarters of what the
 *  part's usual tokens leave each of its usual calls (`PART_BOUNDS` of `fleet/agent`). The op that receives a run's
 *  work is always offered, and so are those that such work alone allows (`WorkTaken`).
 *
 *  Both are `null` for the two ops of `slice/run-web` and for a request to capture. The type ties the four together: an
 *  op that looks is given for a use that reads, one that proposes for a use that proposes or captures, and neither
 *  without what its use must say. Which of the proposing uses an op is of, the composition root alone says. */
// canon:rzqj80 — Every use of another package names an item of its contract
// canon:trqgam — Partial results survive, and a resumed run continues from its own log
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export type ToolGiven = { readonly parts: readonly AiPart[] | null } & (
  | { readonly op: OpOf<"look">; readonly use: "read"; readonly reads: ReadsOf; readonly proposes: null }
  | { readonly op: OpOf<"look">; readonly use: "web"; readonly reads: null; readonly proposes: null }
  | { readonly op: OpOf<"propose">; readonly use: "capture"; readonly reads: null; readonly proposes: null }
  | {
      readonly op: OpOf<"propose">;
      readonly use: Exclude<ToolUse, "read" | "web" | "capture">;
      readonly reads: ReadsOf;
      readonly proposes: ProposesOf;
    }
);
/** An op of one nature, whatever its arguments, its answer and its refusals. */
type OpOf<N extends Nature> = Op<unknown, JsonValue, string, N>;
/** The condition of a look at `looked_indeterminate` that found nothing in all that it read, and left uncounted the texts
 *  that only members may read, whether or not there is any: so it never says that the thing is not there. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export type MembersOnlyUncounted = "members_only_uncounted";
/** What an answer's words are of, as `reads` says it. */
type ReadsOf = (
  args: JsonValue,
  answer: JsonValue,
) => WordsOf & Pick<ReadInRun, "own"> & { readonly look: LookGiven | null };
/** What was proposed, by the answer and by what was sent, and how it is found again, as `proposes` says it; and
 *  `ofProject`, which puts the run's project, or none, where the op takes one, in place of whatever the AI wrote there:
 *  `null` for an op that takes none. `open.args` is given that project too, since an owner may list what was proposed by
 *  the project it was made for. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
type ProposesOf = {
  readonly ofProject: ((sent: JsonValue, project: Id<string> | null) => JsonValue) | null;
  readonly made: (answer: JsonValue, sent: JsonValue) => ProposedAs;
  readonly quotes?: readonly string[];
  readonly repeats?: readonly string[];
  readonly cells?: readonly string[];
  readonly named?: readonly string[];
  readonly byAi?: (sent: JsonValue, by: { readonly function: string; readonly version: string }) => JsonValue;
  readonly ofAsk?: (sent: JsonValue, ask: JsonValue) => JsonValue;
  readonly worded?: string;
  readonly free?: FreeWords;
  readonly names: (sent: JsonValue) => WordsOf;
  readonly open: {
    readonly op: OpOf<"look">;
    readonly args: (sent: JsonValue, run: RunId, project: Id<string> | null) => JsonValue;
    readonly same: (
      answer: JsonValue,
      sent: JsonValue,
      run: RunId,
      isOurs: (id: string, by: string | null) => boolean,
    ) => { readonly as: ProposedAs } | null;
  } | null;
};

/** A kind of work another package asks for that a run may do, and the part it is. `told` is what that package has an AI
 *  told of it, sent word for word in place of the assistant's own instruction, with its digest, or `null`. `only` are
 *  the ops the run may use, where the asking package allows no others, or `null` for those of the part. Whatever they
 *  are, the kind's receiving op is among them. A kind not given is done by members alone. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:qtt0qv — The judgment sees only the two sides and their immediate context
export type WorkTaken = {
  readonly kind: WorkKind<JsonValue, JsonValue>;
  readonly part: AiPart;
  readonly told: { readonly text: string; readonly digest: Sha256Hex } | null;
  readonly only: readonly ToolGiven["op"][] | null;
};
/** A field a draft may be made for: the op it is an argument of, its name there, and the part that drafting it is, by
 *  which its AI must have passed: a case's account is one of its own. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export type DraftField = {
  readonly op: ToolGiven["op"] | Op<unknown, JsonValue, string, "authored">;
  readonly field: string;
  readonly part: Extract<AiPart, "draft" | "case_account">;
};

// ---- what a member asks for ----

/** What a run is over: a question, which consults no project; a project its member has joined; or the team's record,
 *  for what is asked outside any question and project, which sees what a run over a question sees and consults no
 *  project. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export type RunOver = RunContext;
/** One turn of a conversation as the member's own device kept it: who said it, the words, and the run it was said in.
 *  It is told to the AI as what was said, and nothing in it counts as read or found.
 *
 *  It is told only where its run was the caller's own and over the same thing as this one, or over no project; where
 *  that run's project, if it had one, is not kept from AI; and where every document that run is recorded to have read
 *  may still be read in this one. Any other turn is left out, and `RunQuoted.leavesOut` of `slice/assistant` says how
 *  many are.
 *
 *  `quotes`: the papers' words that an answer of the assistant's rested on, each with its document. They only say where to look: a run
 *  that is asked as a job searches them anew, and no AI is told of one that it doesn't find there. An empty list says that the papers were
 *  asked and that no sentence of theirs stands as its answer. */
// canon:7z23py — Transcripts are internal notes, never in the record
// canon:hjk254 — The assistant never reads material under a keep-away limit
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export type SaidBefore = {
  readonly by: "member" | "assistant";
  readonly words: string;
  readonly run: string;
  readonly quotes?: readonly { readonly document: string; readonly quote: string }[];
};
/** That a question is asked anew to read on. `run`: the one whose answer it goes on from. The assistant's turn of that run stands last in
 *  `before`, without words, and its `quotes` are the sentences as the member left them: the program looks their pages up again, and no
 *  AI is told of them or of this. Where that turn may not be told, this goes too. `papers`: those to look in before others, three at
 *  most, each with the pages read already, counted from 1. One that the run may not read is passed over. `settled`: groups of that
 *  answer's sentences of which the member said that they differ, or that they don't, so that no AI is asked about them again. */
// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
export type ReadOn = {
  readonly run: string;
  readonly papers: readonly { readonly document: string; readonly read: readonly (readonly [number, number])[] }[];
  readonly settled?: readonly (readonly { readonly document: string; readonly quote: string }[])[];
};
/** What a member asks for. Each is one part, by `ASKED_PARTS`, the field's own (`DraftField`) or its kind's
 *  (`WorkTaken`).
 *
 *  - `ask`: a question in plain words, with what was said before it; with `on`, one asked before, to look further into it.
 *  - `explain`: what a charge, a rule or a provision held in the record means, and never whether somebody followed it.
 *    `what` is its id: a fact of money or a duty for a charge, a norm for a rule or a provision, or the document that
 *    states one. The id of any other thing held is taken too; one that the caller or the run may not see is
 *    `subject_absent`, as one of nothing.
 *  - `read`: propose what is worth citing in a document, and what it connects to.
 *  - `check`: read what the run is over adversarially, and raise what is found.
 *  - `pursue`: look for what bears on the question, for and against.
 *  - `objective`: look for what the project's condition still lacks (`gapsOf` of `slice/projects`).
 *  - `step`: do a step that a member hands over (`handToRun` of `slice/steps`).
 *  - `suggest`: what might be done next, on a page the member has open. `about` is the id of what the page is of: what
 *    the run is over, or any one thing of the record that the caller sees and the run may read. A page of no one thing,
 *    such as a list or the settings, has none, and nothing is asked there.
 *  - `interview`: ask the intake interview's questions, one at a time, skipping what was said.
 *  - `draft`: words for one field, from what the member typed, and from the record only where their suggestions are on
 *    (`AssistantStart.suggestions` of `slice/assistant`).
 *  - `note`: a short account of what a document says about a question, and what it does not.
 *  - `request`: work a package asked for, options for a plan among it. It is for `quoteRun` of `slice/assistant` alone:
 *    its run is opened as the member hands it over (`assistantRoute` there), and goes on by `answerRunWait`, or as they
 *    record a reply (`replyRuns`). */
// canon:bg71yn — Four roles name what the machine does when it looks: find, pursue, extract, check
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
// canon:zjwnw1 — A request to the assistant is to find, to create or to act, each with its own ceremony
// canon:ahewj0 — The assistant never chooses the question
// canon:tg1zjb — Let the assistant work my objective
// canon:v21az0 — Open a check run on a question or project
export type AskedFor =
  | {
      readonly is: "ask";
      readonly words: string;
      readonly before: readonly SaidBefore[];
      readonly on?: ReadOn;
    }
  | { readonly is: "explain"; readonly what: string; readonly words: string; readonly before: readonly SaidBefore[] }
  | { readonly is: "read"; readonly document: string }
  | { readonly is: "check" }
  | { readonly is: "pursue"; readonly words: string | null }
  | { readonly is: "objective" }
  | { readonly is: "step"; readonly step: string }
  | { readonly is: "suggest"; readonly about: string }
  | { readonly is: "interview"; readonly before: readonly SaidBefore[] }
  | {
      readonly is: "draft";
      readonly field: { readonly op: string; readonly field: string };
      readonly typed: string;
      readonly wants: string | null;
    }
  | { readonly is: "note"; readonly document: string; readonly question: string }
  | { readonly is: "request"; readonly request: string };
/** The part each thing asked for is, by which its AI must have passed; a field's and a request's stand with them. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
// canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
export const ASKED_PARTS: {
  readonly ask: "ask";
  readonly explain: "explain_rule";
  readonly read: "extract";
  readonly check: "check";
  readonly pursue: "investigate";
  readonly objective: "investigate";
  readonly step: "investigate";
  readonly suggest: "check";
  readonly interview: "interview";
  readonly note: "draft";
} = ASKED_PARTSImpl;

// ---- the kinds of run ----

/** What opens a run: something a member asks for, a standing question's readings, or exploring. */
export type RunOpenedBy = AskedFor["is"] | "standing" | "exploring";
/** A kind of run: the uses it has; what it may be over; and whether teammates who see what it is over are shown it,
 *  unless that is the record alone. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export type RunKind = {
  readonly uses: readonly ToolUse[];
  readonly over: readonly RunOver["kind"][];
  readonly shared: boolean;
};
/** Takes what opens a run and the part it is, and returns its kind, by the table in the head (rule: the kinds of run):
 *  the one place that says so, for the quote, the start, the gate and whoever asks to see a run. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:xrdpye — A member's standing question that runs without a member's act only reads
export const runKind: (by: RunOpenedBy, part: AiPart) => RunKind = runKindImpl;
