// The words of the codes of `slice/counsel-packets`.
import type * as Packets from "@civicsmith/slice-counsel-packets";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Packets.PacketAsked, "for">
  | At<Packets.PacketShown, "for">
  | At<Packets.PacketShown, "counsel">
  | At<Packets.PacketStatement, "why">
  | Packets.PacketMarks
>;

/** Which argument is at fault, or which part of one, as a refusal tells it. The contract has no type of it. */
type Told =
  | "project"
  | "action"
  | "about"
  | "challenged"
  | "statement"
  | "findings"
  | "pressure"
  | "counsel"
  | "theories"
  | "says"
  | "remedy"
  | "norms"
  | "brief"
  | "reason"
  | "why";

export const counselPackets = vocabulary<Met | Told>()({
  claim: "For a claim of your own",
  defense: "For a defense",
  expunged: "Who was named here was removed for good.",
  for_counsels_review: "Prepared for a lawyer's review",
  no_legal_advice: "This is not legal advice.",
  not_for_filing: "Not for filing",
  not_live: "The determination doesn't stand now.",
  not_stated: "Civicsmith states no outcome of this rule.",
  withheld: "Something it rests on is withheld from you.",
  cure_withdrawn:
    "What was linked as putting this right goes by an event that was withdrawn as recorded by mistake. So Civicsmith states nothing of it here until a member brings that event back, or ends the link on the page of the act, in Matter.",
  not_publishable:
    "What may be told outside your team doesn't show an outcome by itself: a document it rests on, or one that shows what put the act right, is limited to a project, or nobody said who gave it, or its giver may not be told, or something that bears on it is unread, was removed, or gives no exact day.",
  privileged: "Between a lawyer and a client. Ask the lawyer before you share this with anybody outside.",
  project: "The project",
  action: "The action",
  about: "What it is about",
  challenged: "The statements challenged",
  statement: "A statement challenged",
  findings: "What a statement rests on",
  pressure: "The pressure received",
  counsel: "The lawyer",
  theories: "The theories",
  says: "What a theory says",
  remedy: "The remedy a theory would seek",
  norms: "The rules a theory rests on",
  brief: "The briefing",
  reason: "The reason",
  why: "Why it is proposed",
});
