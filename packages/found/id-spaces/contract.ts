// The contract of `found/id-spaces`: the pure judgment of shared identifiers. Whether one identifier, found in two
// captured documents, counts as a shared identifier between two independent systems; the spaces and their forms, a
// number's reach, a parcel's standing and the system an address belongs to; and the citations of a policy series or a
// standard a text makes. Every local fact is read from the jurisdiction given; no machine reads a referent.

import type { Conflict, IdSpace, JsonValue, ProfileId, View } from "@civicsmith/found-jurisdictions";
import { judgePair as judgePairImpl } from "./src/pairs.ts";
import { parcelStanding as parcelStandingImpl } from "./src/parcels.ts";
import { recognizeSeries as recognizeSeriesImpl } from "./src/series.ts";
import { reach as reachImpl, recognize as recognizeImpl, spaces as spacesImpl } from "./src/spaces.ts";
import { systemOf as systemOfImpl } from "./src/systems.ts";

/** The active profiles read as one: a combination's view and the facts it withheld. A fact withheld is a fact this
 *  package does not have. */
// canon:ytteas — Every local fact the judgment needs comes from a jurisdiction profile, never from code
export interface Jurisdiction {
  readonly view: View;
  readonly conflicts: readonly Conflict[];
}

// ---- spaces and forms ----

/** How a space's referent is checked: by the fund's name, compared normalized, or by a reading the caller supplies. */
export type ReferentCheck = "name" | "reading";

/** One space as the jurisdiction supplies it: its id, the profiles' own label for it or `null` (the words for a
 *  space are bound at the edge by its id), how its referent is checked, the names of the forms it runs in, and whether
 *  the jurisdiction publishes identifiers in it: `false` where the profiles mark it unpublished at source, `true`
 *  where they mark it published, and `null` where they say nothing or disagree. */
// canon:6cfxwe — Identifier space
// canon:qpehrt — Each space carries its own check that the referent agrees
// canon:sayj8p — Forms of a space are told apart by shape, never by date, each with its own recognizer
// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
export interface Space {
  readonly space: IdSpace;
  readonly label: string | null;
  readonly referent: ReferentCheck;
  readonly forms: readonly string[];
  readonly published: boolean | null;
}

/** Takes the jurisdiction and returns every space, in the profiles' closed order, each with the forms they supply.
 *  Never throws. */
export const spaces: (jurisdiction: Jurisdiction) => readonly Space[] = spacesImpl;

/** A value recognized in one space: the value as written, the form whose shape it has, and its normal form (only
 *  formatting removed; no digit is ever changed). An enactment also carries the kind named before its number, or
 *  `null`, and the number's reach. */
// canon:sayj8p — Forms of a space are told apart by shape, never by date, each with its own recognizer
export interface Recognized {
  readonly space: IdSpace;
  readonly value: string;
  readonly form: string;
  readonly normal: string;
  readonly kind?: string | null;
  readonly reach?: Reach;
}

/** Takes the jurisdiction, a space and a value as written, and returns the value recognized in the first of the
 *  space's forms whose shape it has, or `null` when it has the shape of none. Never throws. */
// canon:sayj8p — Forms of a space are told apart by shape, never by date, each with its own recognizer
export const recognize: (jurisdiction: Jurisdiction, space: IdSpace, value: string | number) => Recognized | null =
  recognizeImpl;

// ---- reach ----

/** An enactment kind's coverage floor: the first number the record holds, in the system that numbers it. */
export interface KindFloor {
  readonly kind: string;
  readonly floor: number;
  readonly system: string;
}

/** Why a number's reach is undetermined. */
export type ReachUndetermined =
  /** The number is not a whole number. */
  | "not_a_number"
  /** The active profiles name no enactment kind. */
  | "no_kinds"
  /** The active profiles name no such kind. */
  | "kind_unnamed"
  /** The profiles give the kind different floors, so its floor is withheld. */
  | "floor_withheld"
  /** The kind's coverage floor has not been measured. */
  | "floor_unmeasured"
  /** With no kind given, the number is inside the reach for some kinds and outside or unsettled for others. */
  | "kinds_disagree";

/** Whether an enactment number is inside the record's reach: inside, outside (below every floor it is judged
 *  against), or undetermined with why; each with the floors it was judged against, and, for an undetermined answer,
 *  the kinds whose floor is not known with why. Below a floor is never "not found". */
// canon:26nqyc — A citation below a space's coverage floor reads "outside the record's reach", never "not found"
// canon:wwwc20 — A "no" always says which kind it is
export type Reach =
  | { readonly reach: "inside"; readonly floors: readonly KindFloor[] }
  | { readonly reach: "outside_reach"; readonly floors: readonly KindFloor[] }
  | {
      readonly reach: "undetermined";
      readonly why: ReachUndetermined;
      readonly floors: readonly KindFloor[];
      readonly unknown: readonly { readonly kind: string; readonly why: ReachUndetermined }[];
    };

/** Takes the jurisdiction, an enactment number and its kind (or `null` to judge it against every kind), and returns
 *  whether it is inside the record's reach. Never throws. */
// canon:26nqyc — A citation below a space's coverage floor reads "outside the record's reach", never "not found"
export const reach: (jurisdiction: Jurisdiction, number: string | number, kind: string | null) => Reach = reachImpl;

// ---- a parcel's standing ----

/** One entry of the assessor's lineage for a parcel key: the roll year it was retired in and the keys it became. */
export interface LineageEntry {
  readonly rollYear: number;
  readonly children: readonly string[];
}

/** The assessor's own evidence held: the keys on the current roll, the lineage by retired key, and the published
 *  vintages searched. */
export interface ParcelEvidence {
  readonly current: readonly string[];
  readonly lineage: ReadonlyMap<string, readonly LineageEntry[]>;
  readonly vintages: readonly string[];
}

/** A parcel key's standing: on the current roll; retired, in its earliest recorded roll year, with the keys it
 *  became; or undetermined between retired before the earliest published lineage and never a parcel. Each names the
 *  vintages searched; absence from what was searched decides neither. */
// canon:4mapyd — A parcel absent from a roll is "retired" only on the assessor's lineage, otherwise "undetermined"
export type ParcelStanding =
  | { readonly standing: "current"; readonly vintagesSearched: readonly string[] }
  | {
      readonly standing: "retired";
      readonly rollYear: number;
      readonly children: readonly string[];
      readonly vintagesSearched: readonly string[];
    }
  | {
      readonly standing: "undetermined";
      readonly between: readonly ["retired_before_lineage", "never_a_parcel"];
      readonly vintagesSearched: readonly string[];
    };

/** Takes a parcel key and the assessor's evidence held, and returns the key's standing. Never throws. */
// canon:4mapyd — A parcel absent from a roll is "retired" only on the assessor's lineage, otherwise "undetermined"
export const parcelStanding: (key: string, evidence: ParcelEvidence) => ParcelStanding = parcelStandingImpl;

// ---- systems ----

/** A system the profiles name: its origin, its name, whether it is a republication (judged as the origin it
 *  republishes), whether it states its provenance (`null` where the profiles do not say), and the basis of the
 *  profile fact. */
// canon:jcdj70 — System
// canon:zp2dm6 — Two publications of one source are one system
export interface SystemKnown {
  readonly origin: string;
  readonly name: string;
  readonly republication: boolean;
  readonly provenanceStated: boolean | null;
  readonly basis: JsonValue;
}

/** Why the system of an address, or of a capture's addresses, is not known. */
export type SystemUnknown =
  /** No address was given. */
  | "no_addresses"
  /** The address cannot be read as a URL. */
  | "address_unreadable"
  /** The host serves many offices' publications, so it names no system. */
  | "mixed_host"
  /** The profiles' systems at the address's host and path have more than one origin, so it names none. */
  | "origin_ambiguous"
  /** The profiles disagree on the system at the address's host and path (a conflict over its origin, or over whether
   *  the host is mixed), so the fact is withheld. */
  | "system_withheld"
  /** No system of the active profiles is published at the host and path. */
  | "host_unknown"
  /** The addresses belong to different systems. */
  | "systems_differ"
  /** Some addresses belong to a known system and some to none. */
  | "some_unknown";

/** The system a capture belongs to as the profiles read its addresses: one known system, or none with why and each
 *  address's own reading. */
// canon:1xctnb — A system is the origin that publishes the identifier, never a host
// canon:a1xjp6 — Each end's system is read from where the record retrieved the capture, never from the caller
export type SystemReading =
  | (SystemKnown & { readonly addresses: readonly string[] })
  | {
      readonly origin: null;
      readonly why: SystemUnknown;
      readonly addresses: readonly string[];
      readonly each: readonly ({ readonly address: string } & (
        | SystemKnown
        | { readonly origin: null; readonly why: SystemUnknown }
      ))[];
    };

/** Takes the jurisdiction and every address the record retrieved a capture from, and returns the system the profiles
 *  read them as: an address gives a system only where the profiles' systems at its host and path have exactly one
 *  origin. Where every address names one origin through different systems, the origin's own publication is the
 *  answer's over a republication, and the address first in sorted order breaks a tie, so the order the addresses are
 *  given in never changes the system read. This is the profiles' reading; a member's attributed declaration of the
 *  document's origin, where one is held, settles the system instead, and the caller passes that to `judgePair`. Never
 *  throws. */
// canon:1xctnb — A system is the origin that publishes the identifier, never a host
// canon:a1xjp6 — Each end's system is read from where the record retrieved the capture, never from the caller
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export const systemOf: (jurisdiction: Jurisdiction, addresses: readonly string[]) => SystemReading = systemOfImpl;

// ---- judging a pair ----

/** One end of a pair: the value recognized, the system its capture belongs to (`origin: null` when undetermined),
 *  and, for a fund code, the fund's name as the document writes it. */
export interface PairEnd {
  readonly recognized: Recognized;
  readonly system: { readonly origin: string } | { readonly origin: null };
  readonly fundName?: string | null;
}

/** A caller's reading of whether the value names one thing in both documents. No machine makes it. */
// canon:c6f96m — No machine reads a referent; a caller's referent reading is labeled the caller's
export type ReferentReading = "agrees" | "disagrees";

/** The verdict on a pair: which kind of yes or no it is. Only `shared` counts. */
// canon:wwwc20 — A "no" always says which kind it is
export type PairVerdict =
  /** One value, two independent systems, and the referent agrees. */
  | "shared"
  /** The values are in different forms, and no captured crosswalk joins them: an unmade join, not a mismatch. */
  | "forms_unjoined"
  /** The values differ. */
  | "values_differ"
  /** Which system published one end is undetermined. */
  | "system_undetermined"
  /** Both ends are publications of one system. */
  | "same_system"
  /** A fund code, and one end names no fund. */
  | "fund_name_absent"
  /** One value in two independent systems, and nobody has read the referent. */
  | "referent_unread"
  /** The same value names different things, on the caller's reading. */
  | "referent_disagrees";

/** A pair judged: the verdict and whether it counts; the crosswalks that joined two forms (or failed to); whether
 *  differing values differ only by leading zeros, a near miss never counted; which end's system is undetermined; and
 *  how the referent was read, labeled as the fund's names or as the caller's reading. In the fund space the caller's
 *  reading is used only where the fund's names, compared, differ: whether two names written differently name one
 *  fund is a reading, never the machine's, so a fund judgment labeled the caller's says the names differed. */
export interface PairJudgment {
  readonly verdict: PairVerdict;
  readonly counts: boolean;
  readonly crosswalks?: readonly string[];
  readonly nearMiss?: boolean;
  readonly end?: "first" | "second";
  readonly referent?: { readonly by: "fund_name" | "caller_reading"; readonly agrees: boolean };
}

/** An end was not recognized in the space the pair is judged in. */
export interface EndNotInSpace {
  readonly ok: false;
  readonly code: "end_not_in_space";
  readonly end: "first" | "second";
}

/** Takes the jurisdiction, a space, the pair's two ends and the caller's referent reading (or `null`), and returns the
 *  pair judged in the fixed order: the form (two forms join only through a crosswalk the profiles hold), the value,
 *  the independence of the two systems, then the referent (a fund's names compared; otherwise the caller's reading).
 *  Never throws. */
// canon:cnh003 — A match counts only when the referent agrees in two independent systems
// canon:s08k24 — The judgment runs in a fixed order: value, form, independence of the systems, referent
// canon:rdc09k — An identifier matches across forms only through a captured crosswalk with provenance
// canon:zp2dm6 — Two publications of one source are one system
// canon:qpehrt — Each space carries its own check that the referent agrees
// canon:c6f96m — No machine reads a referent; a caller's referent reading is labeled the caller's
export const judgePair: (
  jurisdiction: Jurisdiction,
  space: IdSpace,
  first: PairEnd,
  second: PairEnd,
  reading: ReferentReading | null,
) => ({ readonly ok: true } & PairJudgment) | EndNotInSpace = judgePairImpl;

// ---- citations of a policy series or a standard ----

/** A citation of a numbered family's item read from a text: the issuer's key and the series' key, the profiles' label
 *  for the series, its kind and issuer as the profiles give them, the number as written and its normal form, the
 *  portion and (for a standard) the edition as written when the citation states them, where it lies in the text,
 *  and the basis and profile of the family's entry. A citation read is never resolved, and an edition not written is
 *  never supplied. */
// canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
export interface SeriesCitation {
  readonly key: string;
  readonly series: string;
  readonly label: string | null;
  readonly kind: JsonValue;
  readonly issuer: JsonValue;
  readonly number: string;
  readonly normal: string;
  readonly portion?: string;
  readonly edition?: string;
  readonly start: number;
  readonly end: number;
  readonly basis: JsonValue;
  readonly profile: ProfileId | null;
}

/** Why some of a text's series citations could not be read. */
export type SeriesUndetermined =
  /** The active profiles supply no series or standard designation: finding none says nothing. */
  | "no_series_held"
  /** A run of the text reads as more than one family or number. */
  | "ambiguous"
  /** A family is withheld because the profiles disagree on it, or one entry of it holds no citation pattern. */
  | "family_withheld"
  /** A family's entry names no issuer or series key, or its pattern does not compile. */
  | "series_unreadable";

/** The series citations a text makes, in reading order, and, when any part could not be read, why, with the runs
 *  read more than one way, the families withheld and the entries unreadable. */
export interface SeriesReading {
  readonly citations: readonly SeriesCitation[];
  readonly undetermined?: {
    readonly why: readonly SeriesUndetermined[];
    readonly ambiguous: readonly {
      readonly start: number;
      readonly end: number;
      readonly readings: readonly SeriesCitation[];
    }[];
    readonly withheld: readonly { readonly key: string; readonly series: string }[];
    readonly unreadable: readonly { readonly key: string | null; readonly series: string | null }[];
  };
}

/** Takes the jurisdiction and a text, and returns the citations of a policy series' items and of standard
 *  designations it makes, every series, issuer and pattern read from the profiles' `standard_sources`. Overlapping
 *  readings of one family and number are one citation (the widest); of more than one, ambiguous. Never throws. */
// canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
export const recognizeSeries: (jurisdiction: Jurisdiction, text: string) => SeriesReading = recognizeSeriesImpl;
