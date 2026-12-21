// The contract of `found/court-citations`: Free Law Project's reporters-db as vendored data, with its source and
// licence named, and the court citations a text makes, each a volume, a reporter as written and a page. A reporter
// recognized is a spelling recognized: nothing here resolves or verifies a citation. Pure: no storage, no network, no
// clock, no words; no profile holds this data and nothing here is selected by place.

import { recognizeCourtCitations as recognizeCourtCitationsImpl } from "./src/citations.ts";
import { dataSources as dataSourcesImpl, reporterFor as reporterForImpl } from "./src/reporters.ts";

// ---- the data's source ----

/** One vendored package as the data was built from it: its name and pinned version, its licence, where it was
 *  fetched from, the SHA-256 of each file read, the counts found, and its copyright and licence text, carried whole
 *  as the licence requires. */
export interface DataSource {
  readonly package: string;
  readonly version: string;
  readonly licence: "BSD-2-Clause";
  readonly url: string;
  readonly project: string;
  readonly files: readonly { readonly name: string; readonly sha256: string }[];
  readonly counts: { readonly [count: string]: number };
  readonly copyright: string;
  readonly licenceText: string;
}

/** Returns the source of every vendored package the data holds. */
export const dataSources: () => readonly DataSource[] = dataSourcesImpl;

// ---- reporters ----

/** A reporter and edition a spelling stands for: the reporter's standard abbreviation and the edition's, or `null`
 *  where the package names no edition. */
export interface ReporterEdition {
  readonly reporter: string;
  readonly edition: string | null;
}

/** Takes a reporter's spelling and returns every reporter and edition it stands for, in the data's order: as written
 *  first, else after folding away the white space and periods the package's variants differ by only; `null` when it
 *  stands for none. A spelling that stands for more than one is never narrowed to one. Never throws. */
export const reporterFor: (spelling: string) => readonly ReporterEdition[] | null = reporterForImpl;

// ---- citations in a text ----

/** A court citation read from a text: the volume, the reporter's standard abbreviation, the edition's (the series
 *  the volume is in: "F.2d", not "F."), the reporter as the text spells it, the page, the pin page when one follows
 *  (the first page of a pin range such as "115-16", which the citation's run then covers), and where it lies in the
 *  text. */
export interface CourtCitation {
  readonly volume: number;
  readonly reporter: string;
  readonly edition: string;
  readonly spelling: string;
  readonly page: number;
  readonly pin?: number;
  readonly start: number;
  readonly end: number;
}

/** Why some of a text's citations could not be read. */
export type CitationsUndetermined =
  /** A run of the text has a citation's shape and was not read: its reporter is none the data holds as written
   *  or with its white space varied (a reporter written without its periods is one), or it is a short form
   *  ("410 U.S. at 115"). */
  | "unrecognized"
  /** A citation is written with a spelling that stands for more than one reporter or edition. */
  | "ambiguous";

/** The court citations a text makes, in reading order, and, when any part could not be read, why, with the runs that
 *  have a citation's shape and no known reporter, and the citations whose spelling stands for more than one. */
export interface CitationReading {
  readonly citations: readonly CourtCitation[];
  readonly undetermined?: {
    readonly why: readonly CitationsUndetermined[];
    readonly unrecognized: readonly { readonly start: number; readonly end: number }[];
    readonly ambiguous: readonly {
      readonly start: number;
      readonly end: number;
      readonly spelling: string;
      readonly reporters: readonly string[];
    }[];
  };
}

/** Takes a text and returns the court citations it makes: a volume, then the reporter as exactly the words between
 *  it and the page (the most words first), then the page and any pin page. An ambiguous citation lists the distinct
 *  reporters its spelling stands for (one, when it stands for several editions of one). "Id." names no volume or
 *  reporter and is neither read nor listed. A citation recognized is never a case resolved and never verified;
 *  finding none says nothing about what the text cites when a run was unrecognized. Never throws. */
export const recognizeCourtCitations: (text: string) => CitationReading = recognizeCourtCitationsImpl;
