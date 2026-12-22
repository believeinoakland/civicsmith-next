// What the contract's types must refuse, and that what this package gives fits the slots it fills. The compiler is the
// test: a line below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { Composed, Missing } from "@civicsmith/slice-case-drafts";
import type { OwedFile } from "@civicsmith/slice-publication";
import type {
  CaseFault,
  CaseWant,
  CreditChosen,
  HeldState,
  LateDisclosureCode,
  OutwardActsReader,
  PreparedCase,
  readOwedFile,
  WANTED_AS,
} from "../contract.ts";

declare const fault: CaseFault;
declare const wantedAs: typeof WANTED_AS;
declare const want: CaseWant;
declare const prepared: PreparedCase;
declare const acts: NonNullable<ReturnType<OutwardActsReader>>;

/** Every fault and everything wanted is one of the things a review copy lists as missing. */
// canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
export const missing: Composed["missing"][number] = fault;
export const wanted: Missing["check"] = wantedAs[want.want];

/** The actions and the risk class are the document's own. */
export const stated: Pick<CaseDocument, "actions" | "risk"> = { actions: acts.acts, risk: acts.risk };

/** A signature is over the text of one document, which goes with it. */
export const text: string = prepared.text;
export const document: CaseDocument = prepared.document;

/** What the published record says it is owed is what evidence is asked for by. */
export const owed: (file: OwedFile) => Parameters<typeof readOwedFile>[3] = (file) => file;

/** A late disclosure's code is a code of this package's, and no other package's by accident. */
// @ts-expect-error a plain code is branded where it crosses
export const late: ForeignCode = "calculation_differs" satisfies LateDisclosureCode;

/** Nobody is credited by name without the name, nor named at a level that names nobody. */
// canon:31kwke — Attribution level
// @ts-expect-error a name is required
export const unnamed: CreditChosen = { level: "name" };
// @ts-expect-error the team's level names nobody
export const named: CreditChosen = { level: "team", name: "A. Member" };

/** What could not be told is never held, and gives no cause. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// @ts-expect-error a void check says why
export const unexplained: HeldState = { is: "void" };

/** The publisher's own acknowledgment is asked with how the thing stood. */
// @ts-expect-error `shown` is required
export const blind: CaseWant = { want: "self_attested_acknowledged", document: prepared.project, lacking: [] };
