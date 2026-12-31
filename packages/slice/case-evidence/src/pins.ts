// What a case rests on of its evidence, as whoever prepares it keeps it and gives it back. A pin holds ids, digests, and
// marks under the project's secret; no words, no name, no source and no instant that can be read out of it.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { type Carried, photoSaid, wasPublic } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { isHeld, type Named, namedIn, standingOf, whose } from "./credit.ts";
import { knowsOf, leftOutRows, lookActOf, lookOf } from "./said.ts";
import type { State } from "./state.ts";
import { CREDIT } from "./tables.ts";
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

/** One document or observation: a mark of the acts that last decided what is covered in it and left out of it, and one of
 *  what was last said of how its source knows; whether a file of it travels, or the case states its fingerprint alone;
 *  the copy and the archive that travel, with a mark of what is covered in each other file of that archive, which holds
 *  its original; whether a determination alone brings it; a mark of all that is told of its source; and one of each detail of a source that the case shows, by which it is told whether each may be shown yet. */
export type MaterialPin = {
  readonly material: Id<string>;
  readonly cover: string;
  readonly knows: string;
  readonly travels: boolean;
  readonly copy: Sha256Hex | null;
  readonly container: Sha256Hex | null;
  readonly beside: readonly { readonly document: Id<string>; readonly cover: string }[];
  readonly uncited: boolean;
  readonly source: string;
  readonly shows: readonly string[];
};
/** One contribution, by its id, or, where only its member tells it from another's, by a mark of that member, since a
 *  pin names nobody; and a mark of the act by which it is credited. */
export type CreditPin = {
  readonly of:
    | Extract<C.ContributionIn, { readonly observation: unknown } | { readonly attested: unknown }>
    | { readonly kind: "publishing" | "everything_else"; readonly who: string };
  readonly act: string;
};
/** `made` is the instant from which what is pinned was read, before any copy was made, under the project's secret, as
 *  `carriageLapsed` of `slice/renditions` asks. */
export type Pins = {
  readonly made: string;
  readonly materials: readonly MaterialPin[];
  readonly credits: readonly CreditPin[];
};

/** A mark of the newest acts here on what is covered in a document or left out of it, of whether the look through it
 *  still counts, of whether the document was public, and of whether it is a photo said to list private persons: of the act and not of what it says, so a change undone is seen. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const coverMark = (state: State, draft: C.DraftHere, material: Id<string>): string => {
  const lists = material.startsWith("OBS") ? null : photoSaid(state.given.renditions, material).lists;
  return state.sealed(draft.project, "cover", [
    material,
    lookActOf(state, draft, material),
    material.startsWith("OBS") ? null : (lookOf(state, draft, material)?.act ?? null),
    material.startsWith("OBS") ? null : wasPublic(state.given.renditions, material),
    [...leftOutRows(state, draft, material)].map(([what, { act }]) => [what, act]),
    ...(lists === true ? ["lists"] : []),
  ]);
};
export const knowsMark = (state: State, draft: C.DraftHere, material: Id<string>): string => {
  const { act, says } = knowsOf(state, draft, material);
  return state.sealed(draft.project, "knows", [material, act, says]);
};
/** A mark of what is told of a source. How the source knows is an act's, above. */
export const sourceMark = (state: State, project: string, source: C.SourceHere): string => {
  const { howTheyKnow: _, ...told } = source;
  return state.sealed(project, "source", told);
};
/** A mark of each detail that may be shown of the sources of a document, with what lets it be shown. */
export const showsMarks = (state: State, project: string, material: Id<string>, source: C.SourceHere) =>
  source.sources.flatMap(({ shown }) => shown.map((one) => state.sealed(project, "shows", [material, one])));
const whoMark = (state: State, project: string, member: Actor): string => state.sealed(project, "who", member);
/** A mark of how a contribution is credited; of none, for one of no member. That its member was asked changes nothing. */
const markOf = (state: State, draft: C.DraftHere, kind: string, who: string, named: Named | null): string => {
  const stands = named === null ? null : standingOf(state, draft, named);
  return state.sealed(draft.project, "credit", [
    kind,
    named === null || named.thing === "" ? who : [named.thing, who],
    stands === null || stands.stands === "none" ? "none" : stands.kept === null ? "chosen" : "kept",
    stands?.act ?? null,
    stands?.newest ?? null,
    stands?.kept ?? null,
  ]);
};
export function creditPin(state: State, draft: C.DraftHere, of: C.ContributionIn): CreditPin {
  // One expunged since is pinned as nothing's: what rests on it stands no longer.
  if (("observation" in of || "attested" in of) && !isHeld(state, draft.project, of)) return { of, act: "" };
  const named = namedIn(state, draft.project, of);
  const who = whoMark(state, draft.project, named.member);
  return {
    of: "observation" in of || "attested" in of ? of : { kind: named.kind as "publishing" | "everything_else", who },
    act: markOf(state, draft, named.kind, who, named),
  };
}
/** The contribution a pin is of; `null` where it is kept here no more; `nobody` where its member never chose, by which
 *  alone a mark of them could be told whose it is. */
export function pinnedOf(state: State, draft: C.DraftHere, { of }: CreditPin): Named | "nobody" | null {
  if ("kind" in of) {
    const { kind, who } = of;
    const chose = state
      .rows(
        draft.project,
        sql`SELECT DISTINCT member FROM ${CREDIT} WHERE project = ${draft.project} AND draft = ${draft.draft} AND kind = ${kind}`,
      )
      .map(({ member }) => String(member) as Actor)
      .find((member) => whoMark(state, draft.project, member) === who);
    return chose === undefined ? "nobody" : { kind, thing: "", member: chose };
  }
  const id = "observation" in of ? of.observation : of.attested;
  return whose(state, draft.project, id) === null ? null : namedIn(state, draft.project, of);
}
/** Whether a contribution is credited as it was when it was pinned. */
export function creditStill(state: State, draft: C.DraftHere, pin: CreditPin): boolean {
  const named = pinnedOf(state, draft, pin);
  if (named === null) return false;
  if (named === "nobody") return "kind" in pin.of && markOf(state, draft, pin.of.kind, pin.of.who, null) === pin.act;
  return markOf(state, draft, named.kind, whoMark(state, draft.project, named.member), named) === pin.act;
}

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
  beside: (document: Id<string>, container: Sha256Hex | null) => readonly Id<string>[],
  isUncited: (document: Id<string>) => boolean,
): C.EvidencePins =>
  pinned({
    made: madeFrom(state, draft.project, began),
    credits: [],
    materials: materials.flatMap((one) =>
      "own" in one
        ? [
            {
              material: one.material,
              cover: coverMark(state, draft, one.material),
              knows: knowsMark(state, draft, one.material),
              travels: one.travels.as === "whole" || copyOf(one.travels) !== null,
              copy: copyOf(one.travels),
              container: containerOf(one.travels),
              beside: beside(one.material, containerOf(one.travels)).map((document) => ({
                document,
                cover: coverMark(state, draft, document),
              })),
              uncited: isUncited(one.material),
              source: sourceMark(state, draft.project, one.source),
              shows: showsMarks(state, draft.project, one.material, one.source),
            },
          ]
        : [],
    ),
  });

/** What each contribution rests on; it holds no document. */
export const creditPinsOf = (state: State, draft: C.DraftHere, of: readonly C.ContributionIn[]): C.EvidencePins =>
  pinned({
    made: madeFrom(state, draft.project, state.given.clock.now()),
    materials: [],
    credits: of.map((one) => creditPin(state, draft, one)),
  });
/** What was pinned, read back: only `pinned` makes one, so nothing else is of its type. */
export const readPins = (pins: C.EvidencePins): Pins => pins as unknown as Pins;

/** What was pinned, without when it was read. */
export const evidenceAlike: typeof C.evidenceAlike = (pins) =>
  asJson(pins.map(readPins).map(({ made: _, ...what }) => what));
