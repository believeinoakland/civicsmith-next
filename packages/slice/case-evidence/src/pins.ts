// What a case rests on of its evidence, as whoever prepares it keeps it and gives it back. A pin holds ids, digests, and
// marks under the project's secret; no words, no name, no source and no instant that can be read out of it.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Carried } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { type Named, standingOf } from "./credit.ts";
import { knowsOf, leftOutRows, lookActOf } from "./said.ts";
import type { State } from "./state.ts";
import { asJson } from "./values.ts";

/** The copy that travels in a document's place, by its digest. */
export const copyOf = (travels: Carried): Sha256Hex | null =>
  travels.as === "photo_copy" || travels.as === "covered_copy"
    ? travels.copy.digest
    : travels.as === "cleaned_copy"
      ? travels.copy
      : null;
export const containerOf = (travels: Carried): Sha256Hex | null =>
  travels.as === "whole" && travels.is === "document" && travels.container?.travels === true
    ? travels.container.capture
    : null;

/** One document or observation: a mark of the acts that last decided what is covered in it, left out of it and said of
 *  how its source knows; the copy and the archive that travel; and a mark of all that is told of its source. */
export type MaterialPin = {
  readonly material: Id<string>;
  readonly act: string;
  readonly copy: Sha256Hex | null;
  readonly container: Sha256Hex | null;
  readonly source: string;
};
/** One contribution: a mark of the act by which its member chose, or of the edition it is kept from. */
export type CreditPin = { readonly of: C.ContributionIn; readonly act: string };
/** `made` is the instant from which what is pinned was read, before any copy was made, under the project's secret, as `carriageLapsed` of `slice/renditions` asks. */
export type Pins = {
  readonly made: string;
  readonly materials: readonly MaterialPin[];
  readonly credits: readonly CreditPin[];
};

/** A mark of the newest acts here on a document: of the act and not of what it says, so a change undone is seen. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const actMark = (state: State, draft: C.DraftHere, material: Id<string>): string =>
  state.sealed(draft.project, "act", [
    material,
    lookActOf(state, draft, material),
    [...leftOutRows(state, draft, material)].map(([what, { act }]) => [what, act]),
    knowsOf(state, draft, material).act,
  ]);
/** A mark of what is told of a source. How the source knows is an act's, above. */
export const sourceMark = (state: State, project: string, source: C.SourceHere): string => {
  const { howTheyKnow: _, ...told } = source;
  return state.sealed(project, "source", told);
};
export const creditMark = (state: State, draft: C.DraftHere, named: Named): string => {
  const { act, stands, kept, level, name } = standingOf(state, draft, named);
  return state.sealed(draft.project, "credit", [named, stands === "chosen" ? act : [act, kept, level, name]]);
};

/** The instant from which a case's evidence was read, crossed with a stream only this project's secret makes; and read back. */
const crossed = (state: State, project: string, salt: string, at: number): number =>
  Number(BigInt(at) ^ BigInt(`0x${state.sealed(project, "made", salt).slice(0, 12)}`));
export function madeFrom(state: State, project: string, now: number): string {
  const salt = state.sealed(project, "salt", now).slice(0, 16);
  return `${salt}${crossed(state, project, salt, now).toString(16).padStart(12, "0")}`;
}
export const madeAt = (state: State, project: string, made: string): number =>
  crossed(state, project, made.slice(0, 16), Number.parseInt(made.slice(16), 16));

const pinned = (pins: Pins): C.EvidencePins => asJson(pins) as C.EvidencePins;
export const pinsOf = (
  state: State,
  draft: C.DraftHere,
  materials: readonly C.MaterialHere[],
  began: number,
): C.EvidencePins =>
  pinned({
    made: madeFrom(state, draft.project, began),
    credits: [],
    materials: materials.flatMap((one) =>
      "own" in one
        ? [
            {
              material: one.material,
              act: actMark(state, draft, one.material),
              copy: copyOf(one.travels),
              container: containerOf(one.travels),
              source: sourceMark(state, draft.project, one.source),
            },
          ]
        : [],
    ),
  });
