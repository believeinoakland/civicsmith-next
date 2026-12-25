// The vocabularies whose codes somebody outside the team can meet, whose browser is sent these and not the rest
// (`../../outside.ts`), by their names.

import { authority } from "../codes/kernel-authority.ts";
import { members } from "../codes/kernel-members.ts";
import { basis, basisLoweredBy, basisOriginKind, basisWithheldAs } from "../codes/slice-basis.ts";
import { caseDocument } from "../codes/slice-case-document.ts";
import { caseDrafts } from "../codes/slice-case-drafts.ts";
import {
  caseFacts,
  caseFactsCalculationOutputIs,
  caseFactsCaseCalculationRecomputed,
  caseFactsSearchOutcome,
} from "../codes/slice-case-facts.ts";
import { caseJudging } from "../codes/slice-case-judging.ts";
import { docket, docketHomeDetails, docketPressureKind } from "../codes/slice-docket.ts";
import { publicDocket, publicDocketEntryBodyKind, publicDocketStampEffect } from "../codes/slice-public-docket.ts";
import { publicRead } from "../codes/slice-public-read.ts";
import { publication } from "../codes/slice-publication.ts";
import {
  reviewCopies,
  reviewCopiesEvidencePart,
  reviewCopiesExpungedPlaceAt,
  reviewCopiesMissingShownJudged,
  reviewCopiesReadingSentIs,
} from "../codes/slice-review-copies.ts";
import { browserCapture } from "../codes/tool-browser-capture.ts";

export const OUTSIDE_VOCABULARIES = {
  "browser-capture": browserCapture,
  members,
  authority,
  basis,
  "basis.origin-kind": basisOriginKind,
  "basis.lowered-by": basisLoweredBy,
  "basis.withheld-as": basisWithheldAs,
  "case-document": caseDocument,
  "case-drafts": caseDrafts,
  "review-copies": reviewCopies,
  "review-copies.reading-sent.is": reviewCopiesReadingSentIs,
  "review-copies.expunged-place.at": reviewCopiesExpungedPlaceAt,
  "review-copies.evidence-part": reviewCopiesEvidencePart,
  "review-copies.missing-shown.judged": reviewCopiesMissingShownJudged,
  "case-facts": caseFacts,
  "case-facts.calculation-output.is": caseFactsCalculationOutputIs,
  "case-facts.search-outcome": caseFactsSearchOutcome,
  "case-facts.case-calculation.recomputed": caseFactsCaseCalculationRecomputed,
  "case-judging": caseJudging,
  docket,
  "docket.home-details": docketHomeDetails,
  "docket.pressure-kind": docketPressureKind,
  "public-read": publicRead,
  "public-docket": publicDocket,
  "public-docket.entry-body.kind": publicDocketEntryBodyKind,
  "public-docket.stamp.effect": publicDocketStampEffect,
  publication,
} as const;
