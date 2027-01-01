// The passages that members attached to what somebody declared of a person: what is asked of them, and how a declared tie
// and its passages are one thing, in the picture and in the list.

import type { DeclaredRelation } from "@civicsmith/substrate-entities";
import type { StepStated } from "@civicsmith/substrate-ties";
import type { Walked } from "@civicsmith/substrate-traverse";
import {
  type Ask,
  layout,
  look,
  type Reading,
  said,
  tag,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { doubtsOf, gradeOf, inLine, type Named, named, passageNamed } from "./parts.ts";

export type Hop = Walked["paths"][number]["hops"][number];
export type Stated = { readonly steps: readonly StepStated[] };
/** What is told of the ties of a list, once it is asked for: none where nothing was declared. */
export type Relations = Named<readonly DeclaredRelation[]> & { readonly beside?: readonly Reading<Named<Stated>>[] };

/** The most ids asked about at once. */
const AT_ONCE = 500;
export const askStated = (ids: readonly string[]): Ask<Stated> =>
  look(OPS.stepSources, { of: [...new Set(ids)].slice(0, AT_ONCE) });
/** The documents that the passages attached to a declared step stand in, each once. */
export const documentsOf = ({ sources }: StepStated): readonly string[] => [
  ...new Set(sources.flatMap(({ cites }) => cites.map(({ document }) => document as string))),
];
/** The same of every tie of a list, as many at once as may be asked, with the names of those documents. */
export const askStatedNamed = (ids: readonly string[]): readonly Ask<Named<Stated>>[] =>
  Array.from({ length: Math.ceil(ids.length / AT_ONCE) }, (_, nth) =>
    named(askStated(ids.slice(nth * AT_ONCE, (nth + 1) * AT_ONCE)), ({ steps }) => ({
      documents: steps.flatMap(documentsOf),
    })),
  );

const isSource = ({ kind }: Hop): boolean => kind === "step_source";
const isDeclared = ({ owner, presented }: Hop): boolean =>
  presented.presented === "declared" && owner === "@civicsmith/substrate-entities";
/** The steps of a picture that a passage may be attached to, or that are such a passage. */
export const statedIds = (steps: readonly Hop[]): readonly string[] =>
  steps.filter((hop) => isSource(hop) || isDeclared(hop)).map(({ id }) => id);

/** A step of a picture: as it was walked; or a declared one with the passages attached to it, which a walk gives apart. Of
 *  a declared one whose passages aren't read, it isn't known whether there are any (`untold`). What a passage states may
 *  no longer stand (`alone`). */
export type Told = {
  readonly hop: Hop;
  readonly states?: StepStated;
  readonly untold?: "waiting" | "unread";
  readonly alone?: boolean;
};
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
export function joined(steps: readonly Hop[], reading: Reading<Stated> | undefined): readonly Told[] {
  const seen = new Set<string>();
  return steps.flatMap((hop): readonly Told[] => {
    if (!isSource(hop) && !isDeclared(hop)) return [{ hop }];
    if (reading?.is !== "read")
      return [isSource(hop) ? { hop } : { hop, untold: reading?.is === "waiting" ? "waiting" : "unread" }];
    const id: string = hop.id;
    const states = reading.value.steps.find(
      ({ relation, sources }) => (relation as string) === id || sources.some((one) => one.id === id),
    );
    if (states === undefined) return [{ hop }];
    if (states.kind === null) return [{ hop, alone: true }];
    if (seen.has(states.relation)) return [];
    seen.add(states.relation);
    return [{ hop, states }];
  });
}

/** What is said of a declared tie in a list: each passage attached to it, with who says that it states it and its grade;
 *  that none is; or that this could not be read. */
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function statedOn(id: string, readings: readonly Reading<Named<Stated>>[] = []): View {
  const [found] = readings.flatMap((one) => {
    const states = one.is === "read" ? one.value.given.steps.find(({ relation }) => relation === id) : undefined;
    return one.is !== "read" || states === undefined ? [] : [{ states, names: one.value.names }];
  });
  if (found === undefined) {
    if (readings.some(({ is }) => is === "waiting")) return said("screen.shell.loading");
    return readings.length === 0 || readings.some(({ is }) => is !== "read")
      ? undetermined(said("screen.explore.stated-unread"))
      : tag("screen.explore.declared", { means: "screen.explore.declared-means" });
  }
  const { states, names } = found;
  return together(
    ...states.sources.map(({ cites, assertedBy, grade, ...held }) =>
      layout(
        "small",
        inLine(
          ...cites.map((passage) => passageNamed(names, passage)),
          assertedBy.by === "member"
            ? said({ key: "screen.explore.stated-by", values: { member: assertedBy.member } })
            : null,
          ...doubtsOf(held),
          gradeOf(grade),
        ),
      ),
    ),
    states.more ? layout("small", said("screen.explore.stated-more")) : null,
  );
}
