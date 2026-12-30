// What the places chosen say of their public records law: what it asks of an office that is asked for records.
import type { DayCount, Profile, ProfileId } from "@civicsmith/found-jurisdictions";
import type * as C from "../contract.ts";
import { alike, ruleAlone } from "./place-lists.ts";

/** The `records_help` of a profile, which `found/jurisdictions` has validated. */
type Block = {
  readonly law: string;
  readonly days: number;
  readonly extra_days: number;
  readonly amended?: {
    readonly from: string;
    readonly days: number;
    readonly extra_days: number;
    readonly count: DayCount;
    readonly basis: string;
  };
  readonly extension_reasons: readonly { readonly reason: string; readonly citation: string }[];
  readonly portal?: { readonly name: string; readonly url: string };
  readonly faster?: {
    readonly ordinance: string;
    readonly window: string;
    readonly request: string;
    readonly citation: string;
  };
  readonly citations: Readonly<
    Record<
      | "answer"
      | "extend"
      | "assist"
      | "segregate"
      | "refuse_in_writing"
      | "electronic"
      | "cost"
      | "cost_electronic"
      | "inspect_photograph"
      | "purpose",
      string
    >
  >;
  readonly basis: string;
};
type Own = { readonly profile: ProfileId; readonly block: Block };

/** One fact, of the places that give it. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
function factOf<T>(
  own: readonly Own[],
  read: (block: Block) => T | null,
  basisOf = ({ basis }: Block): string => basis,
): C.PlacesFact<T> {
  const places = own.flatMap(({ profile, block }): readonly C.PlaceSays<T>[] => {
    const says = read(block);
    return says === null ? [] : [{ profile, basis: basisOf(block), says }];
  });
  const [first] = places;
  if (first === undefined) return null;
  return alike(places.map(({ says }) => ruleAlone(says)))
    ? { differs: false, says: first.says, bases: places.map(({ profile, basis }) => ({ profile, basis })) }
    : { differs: true, places };
}

/** What the places, each as it stands alone, say of their records law, fact by fact: the view that combines them leaves
 *  the whole of it out where they differ on any. `null` where none says anything. */
export function recordsHelpOf(profiles: readonly Profile[]): C.RecordsHelp | null {
  const own = profiles.flatMap(({ id, records_help }): readonly Own[] =>
    records_help === undefined ? [] : [{ profile: id, block: records_help as unknown as Block }],
  );
  if (own.length === 0) return null;
  const cited = (duty: keyof Block["citations"]) => factOf(own, ({ citations }) => citations[duty]);
  return {
    law: factOf(own, ({ law }) => law),
    answer: factOf(own, ({ days, citations }) => ({ days, citation: citations.answer })),
    extension: factOf(own, ({ extra_days, citations }) => ({ days: extra_days, citation: citations.extend })),
    reasons: factOf(own, ({ extension_reasons }) =>
      extension_reasons.map(({ reason, citation }) => ({ reason, citation })),
    ),
    change: factOf(
      own,
      ({ amended }) =>
        amended === undefined
          ? null
          : {
              from: amended.from,
              answerDays: amended.days,
              extensionDays: amended.extra_days,
              count: amended.count,
            },
      ({ amended, basis }) => amended?.basis ?? basis,
    ),
    portal: factOf(own, ({ portal }) => (portal === undefined ? null : { name: portal.name, url: portal.url })),
    faster: factOf(own, ({ faster }) =>
      faster === undefined
        ? null
        : { request: faster.request, ordinance: faster.ordinance, window: faster.window, citation: faster.citation },
    ),
    assist: cited("assist"),
    segregate: cited("segregate"),
    refuseInWriting: cited("refuse_in_writing"),
    electronic: cited("electronic"),
    cost: cited("cost"),
    costElectronic: cited("cost_electronic"),
    inspectAndPhotograph: cited("inspect_photograph"),
    purpose: cited("purpose"),
  };
}
