# Blind findings, w8-following-contracts (papers in docs/engineering/slices/splits/contracts/)

Compared by script (cmp.mjs): 175 items in the source, 175 drawn, each in exactly one paper; two (`RowCounts`, `RowChanged`) in a
fourth paper and passed on by follow-readings. Canon titles as they stand today. Imports go downward only; the four papers typecheck.
Sizes: found-row-changes 6,975; follow-readings 77,911; following 61,774; watches 39,944 bytes.

V1 defect slice-follow-readings.ts:510 (`FollowMove`): `set_going`: "a reading under way: there is none". `readFollowNow` (:843) reads a
   stopped follow, and `giveReading` too, so a reading of a stopped follow may be under way or waiting for its file when `followSubject`
   sets it going, perhaps with another period, key or settings. Stopping cut only the readings of before. What becomes of that reading is
   untold, and a body's would go on by the old period. Source: e7asd4, the paper's own readFollowNow; task's case "set going again while a reading".
V2 defect slice-following.ts:176-197 (`FollowingStart`), :296-306 (`SubjectRefused`): `followSubject`, `changeFollow`, `proposeFollow`, `acceptFollow` promise `own_host`,
   which only `intake/fetch` tells and by its handle (`fenceOf(fetching)`). `fetching` was taken out of the start, and `covers`
   (slice-follow-readings.ts:362) refuses `body_unread` alone. The promise can't be kept.
V3 defect slice-following.ts:887-888 (`changesUntold`) against slice-watches.ts:707-712 (`MARKED_CHANGED`): the first leaves out a difference in a body's
   records; the second, word for word as today, tells every change of a marked follow but a dataset's difference and what FOLLOW_CHANGED tells. A body's
   records changing raises no FOLLOW_CHANGED (:977), so a member who marked a body's follow is never told, against yjtmcf's item as promised. Narrowed with no word in MARKED_CHANGED.
V4 defect slice-follow-readings.ts:544-552, 559-580 (`WhyNothingRead`, `ReadingsTold.failing`): `failing` is not null where no address was read, and `why` is then
   required; no code stands for an address that answered 404 or 410 (`FoundRemoved`), nor for `not_sent` or `version_removed`. For a first 404 of a register no true answer can be given. 9jg1bq, 8ghvb1.
V5 gap slice-follow-readings.ts:762 (`FollowLook` table, first row) with :765-766: the same bytes met again are "judged at once, `unchanged`", also where the version before is still held from
   use. Such a look then counts as having read the address: `failing` goes back to none (:561), FOLLOW_UNREAD's `held_from_use` leaves after one turn, though nothing readable is served.
V6 gap slice-watches.ts:252, 319 with 362-366: a link that serves only matters the call may not see is answered to it nowhere, and its id is `link_unknown`. But the question is put to the member who linked
   it until they left or see the *plan* no longer. One who sees the plan and not the matter is asked what they can't see or answer, and it never passes to the owners. xjs68v.
V7 gap slice-follow-readings.ts:511, 516: a register's or portal's reading under way "goes on" at `changed`, and entries of a dropped listing page are "listed no longer" at that moment. An answer for that page coming
   afterward would list them again; nothing says that it doesn't. By which `about`, key or access the rest is judged is untold too.
V8 gap slice-follow-readings.ts:511: `changed` gives the next turn "counted from its last reading; at once where it has none", but `changeFollow` "sets no stopped one going" and also takes one stopped or ended: then there is no turn (`FollowRunning` :395).
V9 gap slice-following.ts:573-575 (`expungeFollowWords`): tells what keeps the address after the whole goes: `slice/looks` and documents. `intake/gathering`'s own paper (:768) says `intake/fetch`'s attempts keep it too, and requests of others. A member is told less than remains of a terminal act. 2tmbhk, etn4a5.
V10 gap slice-following.ts:782-785 (`acceptFollow`), :240 (`ProjectUnknown`): another project, one the caller has joined, is refused `project_unknown`, whose words are "No project of that id is held, or the call does not see it". The code then says what is false.
V11 gap slice-follow-readings.ts:873 (`NotLater`) against :890 (`giveReading`): a copy given while a reading goes on is taken "in its place by when it was taken", i.e. before a look under way; `not_later` refuses one not taken after "the last one served". Whether a look that waits counts as served is untold.
V12 standard slice-follow-readings.ts:348 against slice-following.ts:369: one fact, two holders: addresses compared "as `found/html-capture` normalizes them", in either scheme, and "as `intake/capture` normalizes it".
V13 standard found-row-changes.ts:1: a fourth contract, with 13 new promises (openRows, compareRows, the shelf). The task names three papers; the drawing leaves this package to a builder who would compact, and ORDER.md:41 has no such piece in wave 8.

# From the account and the owed page (read after the above)

A1 gap owed/w8-following-contracts.md:90 ("Held") and "Owed by others": the log of looks is left as it is, but splits/contracts/intake-gathering.ts:767-768 (`forgetRequestsUnder`, which `forgetReadings` calls) still says
   that the log's addresses go by `forgetLookWords`, "called in the same transaction". Two papers contradict each other, and the page neither names it nor owes its mending.
A2 gap owed/w8-following-contracts.md "Owes", `slice/watches`: an address or standing question is kept or stopped outside the transaction, and after a stop between the two "the question goes away by itself, since the watch has ended".
   True of "stop" alone. After "keep" the watch runs on with its day set and the link has no answer, so the member is asked again. xjs68v: once answered, never asked again. Neither page nor `answerWatchQuestion` (slice-watches.ts:369-372) says how it is found.
