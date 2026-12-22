// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type {
  Approval,
  approveText,
  Exhibit,
  exportPacket,
  PacketShown,
  prepareText,
  proposeForFilings,
  StatedAs,
  TemplateUse,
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
