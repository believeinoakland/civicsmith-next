// What these tests say again and again: a packet stated whole, with what one test changes of it.
import type { Id } from "@civicsmith/kernel-grammar";
import { createAction } from "@civicsmith/slice-action";
import { type ArgsOf, TIPS, type Who, type World } from "@civicsmith/world";
import { assemblePacket, type PacketAsked, type PacketShown } from "../../contract.ts";

export const wrote = (words: string) => ({ words, drafted: null });
export const LAWYER = { name: "Robin Vance", of: "Vance & Bell", contact: null };

export const asking = (over: Partial<PacketAsked>): PacketAsked => ({
  ...{ packet: null, seen: null, action: null, project: null, for: "claim", about: [], challenged: [], pressure: [] },
  ...{ counsel: null, theories: [], brief: null, reason: wrote("The team asks its lawyer.") },
  ...over,
});
/** The next version of a packet, over the one that was read. */
export const next = (of: PacketShown, over: Partial<PacketAsked>): PacketAsked =>
  asking({ packet: of.packet, seen: of.version, action: of.action, project: of.project, for: of.for, ...over });
export const assembled = async (w: World, over: Partial<PacketAsked>, who: Who = "ann"): Promise<PacketShown> =>
  (await w.done(who, assemblePacket, asking(over))).packet;
/** What a version holds, for a call that sees it whole. */
export const holdsOf = (packet: PacketShown) => {
  if (packet.holds === null) throw new Error("the packet is read by its head alone");
  return packet.holds;
};
export const theory = (says: string, over: Partial<PacketAsked["theories"][number]> = {}) => ({
  ...{ says: wrote(says), remedy: null, norms: [], proposal: null },
  ...over,
});

/** An action toward an office, that rests on nothing yet. */
export const acting = async (
  w: World,
  over: Partial<ArgsOf<typeof createAction>> & { readonly kind: string; readonly office: string },
): Promise<Id<"ACTN">> => {
  const { office, ...more } = over;
  const { action } = await w.done("ann", createAction, {
    ...{ project: TIPS, name: wrote("The lease"), asks: null, to: { is: "office", office }, rests: [] },
    ...{ claimsBreach: false, override: null, replyOwed: null, follows: null, forStep: null },
    ...more,
  });
  return action.action as Id<"ACTN">;
};
