import re,os
B='src/words/codes/'
s=open(B+'intake-capture.ts').read()
W=dict()
body=s[s.index('export const capture = '):s.index('export const captureAskedByBy')]
for m in re.finditer(r'^    (\w+):\s*("(?:[^"\\]|\\.)*"),',body,re.M): W[m.group(1)]=m.group(2)
used=set()
def ws(names):
    out=''
    for n in names.split():
        used.add(n); out+=f'    {n}: {W[n]},\n'
    return out
def block(name):
    i=s.index('export const '+name+' = '); j=s.index('\n);\n',i)+4 if False else None
    # ends at first line that is exactly ')…;' at col 0
    m=re.compile(r'^\}?\)?\)?;$|^\}\);$|^\);$',re.M).search(s,i)
    return s[i:m.end()]+'\n'
def rn(old,new): return block(old).replace('export const '+old,'export const '+new,1)
HEAD='// The words of `intake/%s`\'s codes.\n\n'
PAGE='"The page that names it can\'t be read, so what it names isn\'t known."'
W.update(
 weighed='"How much rests on it was said."', graded='"Its grade became another."', second_sighting='"because a better copy of it came"',
 part_unprotected='"because a part of its page came over a connection that is not protected"', released='"Released for use"',
 page_unreadable=PAGE,
 capture_unfinished='"The request ended before the site had answered."',
 no_archive_worker='"Opening it takes a part of Civicsmith that your team\'s installation doesn\'t have."',
 file_unsound='"What is held is no longer the file\'s own bytes, so it is not opened until the same file comes in again."',
 stopped_here='"Civicsmith stopped each time it worked on this archive, or can\'t reach its bytes now. It tries again by itself. That says nothing about the archive."',
)
W['cannot_hold']='''
      "This member can't hold it: it is you, or they are not active, or have joined none of the projects that it, or something that goes with it, is limited to. What is limited to another project is handed on by itself."'''
W['format_not_taken']='"The file there isn\'t of a kind this asks for."'
cap=HEAD%'capture'+'''import type * as Capture from "@civicsmith/intake-capture";
import { type At, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Capture.InformationState
  | Capture.Classification
  | Capture.Criticality
  | Capture.GradeBasis
  | Capture.GapToA
  | At<Capture.GradeNote, "owed">
  | Capture.AddressCutBack
  | Capture.PartNotHeld
  | Capture.PageUnreadable
  | At<Capture.Completeness, "rendered">
  | At<Capture.Captured, "outcome">
  | At<Capture.AlreadyHeld, "outcome">
  | At<Capture.AlreadyHeld, "confirmed">
  | Capture.BrowserStopped
  | Capture.CaptureStopped
  | At<Capture.SourceStatus, "status">
  | Capture.RemovalClass
  | At<Capture.CopySaid, "made">
  | At<Capture.DocumentCourse, "did">
  | At<Capture.DocumentCourse, "because">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "html-capture": [],
  fetch: [],
} as const satisfies Elsewhere<Met>;

export const capture = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
'''+ws('collected verified retired fact analysis judgment crucial supporting fetched archived member in_person container page original imported register_part cited_only no_replayable_archive timestamp day_end_timestamp archive_save signed_receipt address_cut_back page_unreadable settled settled_with_open_requests timed_out captured already_held same_bytes said_unchanged browser_stopped capture_stopped unchanged modified removed unwatchable identity home_address contact health child financial_account security privileged confidential_source other here by_member weighed graded second_sighting part_unprotected released')+'''  },
  ELSEWHERE,
);
'''
gat=HEAD%'gathering'+'''import type * as Gathering from "@civicsmith/intake-gathering";
import { type At, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Gathering.GoingOn, "outcome">
  | At<Gathering.GoingOn, "doing">
  | At<Gathering.NotCaptured, "outcome">
  | At<Gathering.NotCaptured, "why">
  | Gathering.NotCapturedReason
  | Gathering.CaptureUnfinished
  | Gathering.FormatNotTaken
  | Gathering.PageAs
  | Gathering.RequestState
  | At<Gathering.EntryState, "what">
  | At<Gathering.ArchiveWaits, "why">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  capture: ["captured", "browser_stopped", "capture_stopped"],
  fetch: ["private_address"],
  looks: ["application_shell"],
  refusal: [
    "over_limit_text",
    "over_limit_archive",
    "over_limit_pdf",
    "over_limit_image",
    "over_limit_sheet",
    "over_limit_other",
    "files_unavailable",
  ],
} as const satisfies Elsewhere<Met>;

export const gathering = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
'''+ws('going_on fetching keeping rendering waiting needs_login not_captured host_held source_refused source_failed redirect_refused drive_not_a_document drive_shell capture_unfinished format_not_taken as_served as_seen working refused expired paused withdrawn folder link special not_opened needs_memory no_archive_worker file_unsound stopped_here')+'''  },
  ELSEWHERE,
);

'''+rn('captureAskedByBy','gatheringAskedByBy')+'\n'+rn('captureArrivalCame','gatheringArrivalCame')+'\n'+rn('captureArrivalSignedInAs','gatheringArrivalSignedInAs')+'\n'+rn('capturePagePartKind','gatheringPagePartKind')+'\n'+rn('captureEntryStateEntry','gatheringEntryStateEntry').replace('{ capture: readonly ["waiting"] }','{ gathering: readonly ["waiting"]; capture: readonly ["already_held"] }').replace('{ capture: ["waiting"] }','{ gathering: ["waiting"], capture: ["already_held"] }').replace('    already_held: "Your team already holds it.",\n','')
rev=HEAD%'review'+'''import type * as Review from "@civicsmith/intake-review";
import { type At, type AnswerOf, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Review.AddressVersion, "by">
  | Review.LinkVerdict
  | Review.ReleaseCaution
  | Review.GradeTooLow
  | Review.NeverInABatch
  | Review.AttestationsUnverified
  | At<Review.AsideAct, "act">
  | At<Review.StandingEntry, "did">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  capture: ["captured", "weighed", "graded", "released", "retired"],
} as const satisfies Elsewhere<Met>;

export const review = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
'''+ws('publisher archive stated no_address contemporaneous superseded undetermined grade_too_low never_in_a_batch attestations_unverified neither_co_attested_nor_corroborated never_weighed page_incomplete shell set_aside restored')+'''  },
  ELSEWHERE,
);

export const reviewOriginBy = vocabulary<Codes<At<AnswerOf<typeof Review.originsDeclared>, "origin.by">>>()({
  declaration: "because a member said so",
  address: "by the address it came from",
});

'''+rn('captureFurnitureBasis','reviewFurnitureBasis')+'\n'+rn('capturePageLinkPartition','reviewPageLinkPartition')+'\n'+rn('captureVerdictBasis','reviewVerdictBasis')+'\n'+rn('captureNotInAbatch','reviewNotInAbatch')
wit=HEAD%'withholding'+'''import type * as Withholding from "@civicsmith/intake-withholding";
import { type At, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Withholding.NotLimited
  | Withholding.CannotHold
  | At<Withholding.MayOpen, "ask">
  | At<Withholding.Redaction, "made">
  | Withholding.ShownElsewhere
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  nobody: "shape",
} as const satisfies Unworded<Met>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  capture: ["here", "by_member"],
} as const satisfies Elsewhere<Met>;

export const withholding = vocabulary<Met, typeof UNMET, typeof ELSEWHERE>()(
  {
'''+ws('not_limited cannot_hold refuse allow')+'''  },
  ELSEWHERE,
);

'''+rn('captureOpeningTells','withholdingOpeningTells')+'\n'+rn('captureRemovalPlaceAt','withholdingRemovalPlaceAt')+'''
export const withholdingUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
'''
print('unused',set(W)-used)
for n,t in (('capture',cap),('gathering',gat),('review',rev),('withholding',wit)):
    head,rest=t.split('from "../../bind.ts";',1)
    keep=[x for x in ['At','AnswerOf','Codes','Elsewhere','UnmetWhy','Unworded'] if re.search(r'\b'+x+r'\b',rest)]
    imp=re.sub(r'import \{[^}]*\} $','import { '+', '.join('type '+x for x in sorted(keep,key=str.lower))+', vocabulary } ',head)
    open(f'{B}intake-{n}.ts','w').write(imp+'from "../../bind.ts";'+rest)
# index
p=B+'index.ts'; t=open(p).read()
i=t.index('import {\n  capture,'); j=t.index('} from "./intake-capture.ts";\n')+len('} from "./intake-capture.ts";\n')
t=t[:i]+'''import { capture } from "./intake-capture.ts";
import {
  gathering,
  gatheringArrivalCame,
  gatheringArrivalSignedInAs,
  gatheringAskedByBy,
  gatheringEntryStateEntry,
  gatheringPagePartKind,
} from "./intake-gathering.ts";
import {
  review,
  reviewFurnitureBasis,
  reviewNotInAbatch,
  reviewOriginBy,
  reviewPageLinkPartition,
  reviewVerdictBasis,
} from "./intake-review.ts";
import {
  withholding,
  withholdingOpeningTells,
  withholdingRemovalPlaceAt,
  withholdingUnmet,
} from "./intake-withholding.ts";
'''+t[j:]
i=t.index('  "capture.asked-by.by"'); j=t.index('  addresses,\n  fetch,')
t=t[:i]+'''  gathering,
  "gathering.asked-by.by": gatheringAskedByBy,
  "gathering.arrival.came": gatheringArrivalCame,
  "gathering.arrival.signed-in-as": gatheringArrivalSignedInAs,
  "gathering.page-part.kind": gatheringPagePartKind,
  "gathering.entry-state.entry": gatheringEntryStateEntry,
  review,
  "review.origin.by": reviewOriginBy,
  "review.furniture.basis": reviewFurnitureBasis,
  "review.page-link.partition": reviewPageLinkPartition,
  "review.verdict-basis": reviewVerdictBasis,
  "review.not-in-abatch": reviewNotInAbatch,
  withholding,
  "withholding.opening-tells": withholdingOpeningTells,
  "withholding.removal-place.at": withholdingRemovalPlaceAt,
'''+t[j:]
t=t.replace('  "intake/capture": captureUnmet,\n','  "intake/withholding": withholdingUnmet,\n')
open(p,'w').write(t)
