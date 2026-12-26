// The words of the codes of `slice/counsel-packets`.
import type * as Packets from "@civicsmith/slice-counsel-packets";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Packets.PacketAsked, "for">
  | At<Packets.PacketShown, "for">
  | At<Packets.PacketShown, "counsel">
  | Packets.PacketMarks
>;

export const counselPackets = vocabulary<Met>()({
  claim: "For a claim of your own",
  defense: "For a defense",
  expunged: "Who was named here was removed for good.",
  for_counsels_review: "Prepared for a lawyer's review",
  no_legal_advice: "This is not legal advice.",
  not_for_filing: "Not for filing",
  privileged: "Between a lawyer and a client",
});
