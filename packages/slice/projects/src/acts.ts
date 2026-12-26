// What an act writes: one file each, in the project's one bundle. The words members wrote stand here and nowhere else.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { Actor, ExpungeGround } from "@civicsmith/kernel-store";
import type { InvestigationSource } from "@civicsmith/slice-operations";
import type { ActId } from "@civicsmith/slice-project-stances";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { Text } from "./values.ts";

export type NeedHeld = C.Need & { readonly key: C.NeedKey };
/** What was missing as a project was closed, with the ids of all that the condition was read from, by which a later
 *  reader is told how it stood or not; `null` where they were too many to keep, and nobody is told. */
export type LeftHeld = C.LeftUnknown & { readonly from: readonly Id<string>[] | null };
/** The most ids kept of what a reading was made from: some 400 KB, which a file and a row can each hold. */
const FROM_MAX = 10_000;
export const fromKept = (from: readonly Id<string>[]): readonly Id<string>[] | null =>
  from.length > FROM_MAX ? null : from;

export type Body =
  | {
      readonly did: "objective_stated";
      readonly statement: Text;
      readonly why: Text | null;
      readonly about: readonly EntityId[];
      readonly from: string | null;
      readonly to: string | null;
    }
  /** With no need, the project has no condition from then on. */
  | { readonly did: "condition_set"; readonly needs: readonly NeedHeld[]; readonly why: Text }
  | {
      readonly did: "closed";
      readonly as: C.ClosedAs;
      readonly why: Text | null;
      readonly supersededBy: Id<string> | null;
      readonly left: LeftHeld;
      readonly lifecycle: Instant | null;
    }
  | { readonly did: "reopened"; readonly why: Text; readonly lifecycle: Instant | null }
  /** `why` is `null` where another act changed what is watched or ended it, whose reason it is. */
  | {
      readonly did: "watched";
      readonly on: boolean;
      readonly why: Text | null;
      readonly sources: readonly InvestigationSource[];
    }
  | { readonly did: "begun_from_another"; readonly from: Id<string>; readonly done: boolean; readonly why: Text }
  /** `events` are the names of what the member was shown under the flag, which this settles. */
  | { readonly did: "flag_looked_at"; readonly note: Text; readonly events: readonly string[] }
  | {
      readonly did: "expunged";
      readonly ground: ExpungeGround["ground"];
      readonly acts: readonly ActId[];
      readonly why: Text;
    };
export type Did = Body["did"];
export type BodyOf<D extends Did> = Extract<Body, { readonly did: D }>;
/** An act as it is held: its place in the project's order, its id, by whom and when, and what it wrote. */
export type Held<D extends Did = Did> = {
  readonly n: number;
  readonly act: ActId;
  readonly by: Actor;
  readonly at: Instant;
  readonly body: BodyOf<D>;
};

/** What an act is on: of two acts on one thing, the second names the first. */
export type Subject = "objective" | "condition" | "life" | "watch" | "start" | "flag" | "expunging";
export const SUBJECT_OF: Readonly<Record<Did, Subject>> = Object.freeze({
  objective_stated: "objective",
  condition_set: "condition",
  closed: "life",
  reopened: "life",
  watched: "watch",
  begun_from_another: "start",
  flag_looked_at: "flag",
  expunged: "expunging",
});
/** What the index says of an act beside who, when and what it is on (`ACT`). */
export const indexedOf = (body: Body): { readonly word: string | null; readonly lifecycle: Instant | null } => {
  switch (body.did) {
    case "closed":
      return { word: body.as, lifecycle: body.lifecycle };
    case "reopened":
      return { word: null, lifecycle: body.lifecycle };
    case "watched":
      return { word: body.on ? "on" : "off", lifecycle: null };
    default:
      return { word: null, lifecycle: null };
  }
};

/** What a need names. */
export const namedByNeed = (need: C.Need): Id<string> => (need.needs === "flow" ? need.of : need.question);
/** What a gap names, by which it is shown or left out. */
export const namedByGap = (gap: C.Gap): readonly Id<string>[] => {
  switch (gap.lacks) {
    case "stage":
      return [gap.of, ...gap.stage.placed];
    case "connection":
      return gap.weakest === null ? [gap.of] : [gap.of, gap.weakest];
    case "evidence":
      return [gap.question];
    case "any_instance":
      return [gap.of];
  }
};
/** Every id an act's file names, but the acts. */
export function namedBy(body: Body): readonly Id<string>[] {
  switch (body.did) {
    case "objective_stated":
      return body.about;
    case "condition_set":
      return body.needs.map(namedByNeed);
    case "closed":
      return [...(body.supersededBy === null ? [] : [body.supersededBy]), ...(body.left.from ?? [])];
    case "watched":
      return body.sources.map(({ document }) => document);
    case "begun_from_another":
      return [body.from];
    default:
      return [];
  }
}
