// How each thing here stands and what moves it, each table once, as data. A text's, an approval's, a sentence's and a
// blank's are those of the contract's head; a template's, its versions' and a proposal's are stated here. Nothing keeps
// a state beside the rows it follows from: each function below reads it off them. Pure.

/** From each state, what each move comes to; a move that is not named there is refused. */
export type Moves<S extends string, M extends string> = Readonly<Record<S, Readonly<Partial<Record<M, S>>>>>;

/** A text (rule: how a text stands). It is sent while the entry of its last sending stands in its action. That the
 *  action has ended closes preparing, revising and approving besides, and is judged with them. */
export type TextState = "not_sent" | "sent";
export type TextMove = "revised" | "approved" | "approval_taken_back" | "sent" | "entry_taken_back";
export const TEXT_MOVES: Moves<TextState, TextMove> = Object.freeze({
  not_sent: { revised: "not_sent", approved: "not_sent", approval_taken_back: "not_sent", sent: "sent" },
  sent: { entry_taken_back: "not_sent" },
});
/** Whether a move is open to a text that stands so. */
export const mayMove = (state: TextState, move: TextMove): boolean => TEXT_MOVES[state][move] !== undefined;

/** One member's approval of one version (rule: how a member's approval of a version stands). What a newer version or a
 *  move of what it rests on leaves as it is, is no move. */
export type ApprovalState = "standing" | "taken_back" | "replaced";
export type ApprovalMove = "taken_back" | "approved_again";
export const APPROVAL_MOVES: Moves<ApprovalState, ApprovalMove> = Object.freeze({
  standing: { taken_back: "taken_back", approved_again: "replaced" },
  taken_back: {},
  replaced: {},
});
/** How each approval stands, of all those of one text in the order given: one is replaced by the same member's next
 *  approval of that version, unless it was taken back before. */
export function approvalStates(
  approvals: readonly { readonly version: number; readonly by: string; readonly takenBack: boolean }[],
): readonly ApprovalState[] {
  return approvals.map((one, at) => {
    if (one.takenBack) return "taken_back";
    const again = approvals.slice(at + 1).some((later) => later.by === one.by && later.version === one.version);
    return again ? "replaced" : "standing";
  });
}

/** A team's template: retired for good, by a member. It is its bundle's state too. */
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
export type TemplateState = "in_use" | "retired";
export const TEMPLATE_MOVES: Moves<TemplateState, "retired"> = Object.freeze({
  in_use: { retired: "retired" },
  retired: {},
});
/** A version of a team's template, while the template is in use. Once its words are expunged it is out for good. */
export type VersionState = "in_use" | "out" | "expunged";
export const VERSION_MOVES: Moves<VersionState, "put_in_use" | "taken_out" | "expunged"> = Object.freeze({
  in_use: { taken_out: "out", expunged: "expunged" },
  out: { put_in_use: "in_use", expunged: "expunged" },
  expunged: {},
});
export const versionState = (row: { readonly inUse: boolean; readonly held: boolean }): VersionState =>
  row.held ? (row.inUse ? "in_use" : "out") : "expunged";

/** Whether a sentence is pointed out (rule: how a sentence stands): it is resolved while each reason there is now stood
 *  as the member resolved it. What the check finds of it is another matter, and no mark moves it. */
export type SentenceState = "clean" | "pointed_out" | "resolved";
export type SentenceMove = "reason_came" | "resolved";
export const SENTENCE_MOVES: Moves<SentenceState, SentenceMove> = Object.freeze({
  clean: { reason_came: "pointed_out" },
  pointed_out: { reason_came: "pointed_out", resolved: "resolved" },
  resolved: { reason_came: "pointed_out", resolved: "resolved" },
});
/** By the keys of the reasons there are now, and of those that stood as it was resolved, `null` where it wasn't. */
export const sentenceState = (now: readonly string[], covered: ReadonlySet<string> | null): SentenceState => {
  if (now.length === 0) return "clean";
  return covered !== null && now.every((reason) => covered.has(reason)) ? "resolved" : "pointed_out";
};

/** A blank of a version, which never changes but by an expunging: what filled it goes, and that blank alone is open
 *  again. Another version may fill it. */
export type BlankState = "open" | "filled" | "expunged";
export const BLANK_MOVES: Moves<BlankState, "expunged"> = Object.freeze({
  open: {},
  filled: { expunged: "expunged" },
  expunged: {},
});
export const blankState = (row: { readonly held: boolean } | null): BlankState =>
  row === null ? "open" : row.held ? "filled" : "expunged";

/** A proposal of sentences: it is open while the latest version has one of them that no member resolved for that reason,
 *  its text is not sent and its action goes on; so it may leave and come back, and nobody sets it aside. */
export type ProposalState = "open" | "settled" | "expunged";
export const proposalState = (now: {
  readonly held: boolean;
  readonly unresolved: boolean;
  readonly revisable: boolean;
}): ProposalState => (now.held ? (now.unresolved && now.revisable ? "open" : "settled") : "expunged");
