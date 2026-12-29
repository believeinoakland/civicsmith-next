// What the contract's types must take and must refuse. The compiler is the test: a line below that starts to compile
// where it is expected not to fails the type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type { WorkKind } from "@civicsmith/kernel-work";
import type { ASKED_PARTS, AskedFor, DraftField, ToolGiven, WorkTaken } from "../contract.ts";

type Same<A, B> = [A, B] extends [B, A] ? true : false;

// What is asked for has a part of its own, but where the part is its field's or its kind's.
export const allHaveAPart: Same<keyof typeof ASKED_PARTS, Exclude<AskedFor["is"], "draft" | "request">> = true;

type Args = { readonly question: string; readonly why: string | null };
type Answer = { readonly held: readonly string[] };
declare const look: Op<Args, Answer, "question_unknown", "look">;
declare const propose: Op<Args, Answer, "question_unknown", "propose">;
declare const authored: Op<Args, Answer, "question_unknown", "authored">;
declare const kind: WorkKind<Args, Answer>;

// An op and a kind of work are given by their owner's own handle, with no cast.
// canon:rzqj80 — Every use of another package names an item of its contract
export const looks: ToolGiven["op"] = look;
export const proposes: ToolGiven["op"] = propose;
export const taken: WorkTaken["kind"] = kind;

// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
// @ts-expect-error an act that is a member's own is no tool
export const accepts: ToolGiven["op"] = authored;

// A field of such an act may still be drafted, for the member who makes it.
export const drafted: DraftField = { op: authored, field: "why", part: "draft" };

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
// @ts-expect-error a draft is of the drafting part or of a case's account
export const drafts: DraftField = { op: authored, field: "why", part: "ask" };

// An op is given for a use of its own nature, with what that use must say.
type Given<U extends ToolGiven["use"]> = Extract<ToolGiven, { readonly use: U }>;
declare const reads: Given<"read">["reads"];
declare const made: Given<"propose_step">["proposes"];
export const reading: ToolGiven = { op: look, parts: null, use: "read", reads, proposes: null };
export const proposing: ToolGiven = { op: propose, parts: ["check"], use: "propose_step", reads, proposes: made };

// canon:xrdpye — A member's standing question that runs without a member's act only reads
// @ts-expect-error an op that proposes is not given as one that reads, or a run that only reads would be offered it
export const disguised: ToolGiven = { op: propose, parts: ["check"], use: "read", reads, proposes: null };

// canon:trqgam — Partial results survive, and a resumed run continues from its own log
// @ts-expect-error an op that proposes says what it proposed, and how one sent before a stop is found
export const untold: ToolGiven = { op: propose, parts: ["check"], use: "propose_step", reads, proposes: null };

// canon:hjk254 — The assistant never reads material under a keep-away limit
// @ts-expect-error an op that reads the record says whose words its answer holds
export const unsaid: ToolGiven = { op: look, parts: null, use: "read", reads: null, proposes: null };
