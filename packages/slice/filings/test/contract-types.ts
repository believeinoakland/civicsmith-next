// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type { OwnSentence } from "@civicsmith/slice-project-journal";
import type {
  Approval,
  approveText,
  beforePreparing,
  checkOwnWords,
  Exhibit,
  exportPacket,
  holdNotice,
  PacketShown,
  prepareText,
  proposeForFilings,
  recordTextSent,
  retireTemplate,
  reviewTemplate,
  StatedAs,
  setFilingsProposalAside,
  TemplateUse,
  TemplateVersion,
  TextListed,
  TextShown,
  useTemplate,
  writeTemplate,
} from "../contract.ts";

/** What an op takes. */
type Takes<O> = O extends Op<infer Input, infer _Answer, infer _Refusal, infer _Class> ? Input : never;
/** What an op refuses with. */
type Refuses<O> = O extends Op<infer _Input, infer _Answer, infer Refusal, infer _Class> ? Refusal : never;
/** What an op does: looks, proposes or is a member's own act. */
type Does<O> = O extends Op<infer _Input, infer _Answer, infer _Refusal, infer Nature> ? Nature : never;

/** Approving is the act of the member who sends, and no refusal waits for another member. */
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
export const approving: Does<typeof approveText> = "authored";
// canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
// @ts-expect-error no second approval is asked for
export const second: Refuses<typeof approveText> = "second_approval_needed";

/** A contradicted statement of fact is refused, and nothing in the approval's arguments lets it through. */
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
export const contradicted: Refuses<typeof approveText> = "sentence_contradicted_held";
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
export const through: Exclude<keyof Takes<typeof approveText>, "text" | "seen" | "credit"> extends never
  ? true
  : false = true;
/** One the record merely doesn't support refuses nothing. */
// canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
// @ts-expect-error it is pointed out, and approved all the same
export const unsupported: Refuses<typeof approveText> = "sentence_unsupported";
/** What the team itself is doing is stated as that, and needs no evidence. */
// canon:ens6rx — Claims about a body rest on published, held or accepted findings, or on the team's own dated correspondence
export const ownDoing: StatedAs = "own_doing";

/** At the highest risk no text is prepared, and a template is a briefing. */
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
export const counsel: Refuses<typeof prepareText> = "counsel_drafts";
// canon:w37m75 — At tier 3 counsel drafts and files, and tier 3 filing templates are excluded from evidence packages
export const briefing: [TemplateUse, Refuses<typeof writeTemplate>] = ["brief", "counsel_only"];
/** Nothing is refused for its grade: a venue whose standard nobody states reads so. */
// canon:q23br9 — The venue sets the standard of evidence, and no action is refused for its evidence grade
export const unstated: Exhibit["atVenue"] = "undetermined";

/** The machine proposes and approves nothing. */
// canon:rdgm2h — The machine may find, compare, compute, propose and draft, labeled, and never files or sends
export const proposing: Does<typeof proposeForFilings> = "propose";
/** An approval always carries its stamp. */
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// @ts-expect-error `stamp` is required
export const unstamped: Approval = {} as Omit<Approval, "stamp">;
/** A packet leaves only through a caller who was told that it can't be called back. */
// canon:v97yv2 — At the export and the grant, the member is told what leaves cannot be revoked, and the grant can
// @ts-expect-error `told` is required
export const untold: Takes<typeof exportPacket> = {} as Omit<Takes<typeof exportPacket>, "told">;
/** What a reader may not see of a packet is withheld whole. */
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
export const withheld: PacketShown["holds"] = null;

/** A sending names the version that went, and the document that holds what was sent, never an account of it. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
// @ts-expect-error `version` is required
export const versionless: Pick<Takes<typeof recordTextSent>, "text" | "version" | "document"> = {
  text: "",
  document: "",
};
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
export const accounted: "held" extends keyof Takes<typeof recordTextSent>["sent"] ? false : true = true;
/** Whether what went is what was approved is told, and never told as "no" from bytes that can't be read. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
export const scanned: NonNullable<TextListed["sent"]>["asApproved"] = "undetermined";

/** A notice that began as a machine's draft carries the mark in, and out with the file. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// @ts-expect-error bare words would lose the mark
export const unmarked: Takes<typeof holdNotice>["words"] = "Keep every letter.";
/** What an op answers. */
type Answers<O> = O extends Op<infer _Input, infer Answer, infer _Refusal, infer _Class> ? Answer : never;
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const labeled: "drafted" extends keyof NonNullable<Answers<typeof holdNotice>["file"]> ? true : false = true;

/** A pointing is resolved on its text, whoever sent it, and is not set aside instead. */
// canon:v0sc9r — The member resolves each sentence pointed out, and nothing is refused for wording alone
export const pointing: Refuses<typeof setFilingsProposalAside> = "pointing_stands";
/** A member's own words are checked in their own hidden project, and nothing in them is pointed out for its wording. */
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export const elsewhere: Refuses<typeof checkOwnWords> = "not_own_hidden";
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export const keptWhole: OwnSentence = {} as Answers<typeof checkOwnWords>["sentences"][number];
// canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
export const wording: "pointed" extends keyof Answers<typeof checkOwnWords>["sentences"][number] ? false : true = true;

/** Every packet carries its three marks, a head without the rest among them. */
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
export const marks: Omit<PacketShown, "holds">["marked"] = ["for_counsels_review", "no_legal_advice", "not_for_filing"];
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
// @ts-expect-error none may be left off
export const fileable: PacketShown["marked"] = ["for_counsels_review", "no_legal_advice"];

/** A starter template is refused by a code of its own, since the library lists it. */
// canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
export const starter: Refuses<typeof useTemplate> & Refuses<typeof retireTemplate> & Refuses<typeof writeTemplate> =
  "template_starter";

/** A starter version nobody has reviewed is offered with its label, told wherever a template is, and the label is no
 *  reason to refuse a text. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export const unreviewed: Pick<TemplateVersion, "reviews" | "approvedBy" | "needsReview"> = {
  reviews: [],
  approvedBy: null,
  needsReview: true,
};
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export const offered: Answers<typeof beforePreparing>["templates"][number]["versions"] = [
  { version: 1, needsReview: true },
];
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// @ts-expect-error a text prepared from a template says whether that version still needs a lawyer's review
export const untoldLabel: NonNullable<TextShown["template"]> = { template: "", version: 1, since: "current" };
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// @ts-expect-error whoever records a review says whether it was made as a lawyer
export const unsaidLawyer: Takes<typeof reviewTemplate> = {} as Omit<Takes<typeof reviewTemplate>, "asLawyer">;
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// @ts-expect-error whoever records a review says whether it was of the whole version
export const unsaidWhole: Takes<typeof reviewTemplate> = {} as Omit<Takes<typeof reviewTemplate>, "whole">;
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
// @ts-expect-error the label stops nothing
export const held: Refuses<typeof prepareText> | Refuses<typeof approveText> = "template_not_reviewed";
