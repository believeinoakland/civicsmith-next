// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type { exportPacket, PacketShown, setTheoryAside } from "../contract.ts";

/** What an op takes. */
type Takes<O> = O extends Op<infer Input, infer _Answer, infer _Refusal, infer _Class> ? Input : never;
/** What an op does: looks, proposes or is a member's own act. */
type Does<O> = O extends Op<infer _Input, infer _Answer, infer _Refusal, infer Nature> ? Nature : never;

/** A packet leaves only through a caller who was told that it can't be called back. */
// canon:v97yv2 — At the export and the grant, the member is told what leaves cannot be revoked, and the grant can
// @ts-expect-error `told` is required
export const untold: Takes<typeof exportPacket> = {} as Omit<Takes<typeof exportPacket>, "told">;
/** What a reader may not see of a packet is withheld whole. */
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
export const withheld: PacketShown["holds"] = null;

/** Every packet carries its three marks, a head without the rest among them. */
// canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
export const marks: Omit<PacketShown, "holds">["marked"] = ["for_counsels_review", "no_legal_advice", "not_for_filing"];
// canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
// @ts-expect-error none may be left off
export const fileable: PacketShown["marked"] = ["for_counsels_review", "no_legal_advice"];

/** A proposed theory is set aside by a member's own act. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const settingAside: Does<typeof setTheoryAside> = "authored";
