// The parts that two packages above give: the team's outward acts with the risk, and what it determined with what came
// of it. A slot that nothing fills, or that throws, leaves its parts unread, so that a case never says in silence that
// nothing was done or determined.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CaseDocument, ShownBy } from "@civicsmith/slice-case-document";
import type { EntryKey } from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import { acceptedStated } from "./accepted.ts";
import type { ChainMade } from "./chain.ts";
import { findingKey } from "./chain.ts";
import type { OfCase } from "./feeds.ts";
import { citeKey, type Making } from "./making.ts";

type Read = NonNullable<Awaited<ReturnType<C.DeterminationsForCases["read"]>>>;
export type SlotsRead = Readonly<
  Record<"risk", CaseDocument["risk"] | null> &
    Record<"actions", CaseDocument["actions"] | null> &
    Record<"determinations", CaseDocument["determinations"] | null> &
    Record<"outcomes", CaseDocument["outcomes"] | null>
> & {
  /** The acts and the determinations stated, and the outcomes carried, by their ids. */
  readonly acts: readonly string[];
  readonly stated: readonly string[];
  /** The determinations stated with their cause. */
  readonly causes: readonly string[];
  readonly carried: readonly string[];
  /** What the second slot left out: what reads undetermined, what holds no more, and what waits. It gives only what
   *  the call may see, and none of it keeps the case from being stated, so it is wanted of nobody: the owner who
   *  prepares is told by a notice, and nobody else is. */
  readonly leftOut: Pick<Read, "undetermined" | "ended" | "waiting">;
};

export async function slotsStated(making: Making, chain: ChainMade, of: OfCase): Promise<SlotsRead> {
  const { outwardActs, determinations } = making.state;
  const acts = await making.part("actions", () => outwardActs?.read(making.ctx, making.project, of) ?? null);
  if (acts === null) making.unread("risk");
  acts?.acts.forEach(({ action }, item) => {
    making.places.set(citeKey({ to: "action", action }), { to: "action", item });
  });
  const answered = await making.part(
    "determinations",
    () => determinations?.read(making.ctx, making.project, of, statedIn(making, chain)) ?? null,
  );
  if (answered !== null) await making.part("determinations", () => leftUnder(making, answered));
  // One made over another team's work that the case couldn't state says of it what isn't so.
  const read = making.undrawn.has("determinations") ? null : answered;
  if (read === null) making.unread("outcomes");
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  if (answered?.unseen)
    for (const { key } of making.asked.draft.parts.findings.words ?? [])
      making.want({ want: "in_your_sight", entry: key as EntryKey });
  read?.determinations.forEach(({ determination }, item) => {
    making.places.set(JSON.stringify(["determination", determination]), { to: "determination", item });
  });
  read?.carried.forEach((carried, item) => {
    making.places.set(JSON.stringify(["outcome", carried]), { to: "outcome", item });
  });
  read?.drafted.forEach((part) => {
    making.draftedPart(part);
  });
  return {
    risk: acts?.risk ?? null,
    actions: acts?.acts.map(({ act }) => act) ?? null,
    determinations: read?.determinations ?? null,
    outcomes: read?.outcomes ?? null,
    acts: acts?.acts.map(({ action }) => action) ?? [],
    stated: read?.determinations.map(({ determination }) => determination) ?? [],
    causes:
      read?.determinations.flatMap(({ determination, cause }) =>
        cause === "not_established" ? [] : [determination],
      ) ?? [],
    carried: read?.carried ?? [],
    leftOut: { undetermined: read?.undetermined ?? [], ended: read?.ended ?? [], waiting: read?.waiting ?? [] },
  };
}

/** Keeps for the owner what went of the determinations and the outcomes that the case states, or leaves out since they
 *  hold no more or wait for another case. */
// canon:tnxf4b — The removal of cited material is never silent
function leftUnder(making: Making, { determinations, undetermined, carried, ended, waiting }: Read): true | null {
  const named: Parameters<C.DeterminationsForCases["sees"]>[2] = [
    ...determinations.map(({ determination }) => ({ determination })),
    ...undetermined.map((determination) => ({ determination })),
    ...[...carried, ...ended].map((act) => ({ carried: act })),
    ...waiting,
  ];
  const all = making.state.determinations?.removed(making.ctx, making.project, named);
  if (all?.length !== named.length) return null;
  named.forEach((one, place) => {
    making.restsOnLeft(one, all[place] ?? []);
  });
  return true;
}

/** How this case states what the record holds, given to whoever states a determination in it. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
const statedIn = (making: Making, chain: ChainMade): C.StatedInCase => ({
  shownBy: (evidence) => evidence.map((one) => shownBy(making, one)),
  finding: (question, digest) => {
    const pin = chain.pins.find((one) => one.question === question);
    const finding = chain.findings?.find(({ key }) => key === pin?.key);
    return finding === undefined || (digest !== null && finding.sha256 !== digest) ? null : finding.key;
  },
  accepted: (finding) => acceptedStated(making, finding, null),
  credit: making.creditOf,
  moment: making.moment,
});
function shownBy(making: Making, one: C.RecordEvidence): ShownBy {
  if ("question" in one)
    return making.places.has(JSON.stringify(["finding", one.question]))
      ? { to: "finding", finding: findingKey(one.question) }
      : { notCarried: true };
  if ("calculation" in one)
    return making.places.has(JSON.stringify(["calculation", one.calculation]))
      ? { to: "calculation", calculation: one.calculation as Id<"CALC"> }
      : { notCarried: true };
  const material = making.stated(one.piece.document);
  return material === null ? { notCarried: true } : { to: "material", material: material.stated };
}
