Papers: S = docs/engineering/slices/splits/contracts/slice-project-stances.ts, J = slice-project-journal.ts, P = slice-projects.ts (same folder).

V1 defect S:656-684. LookAgain takes the finding's causes from `causesOn` alone and promises "With both lists empty and nothing withheld, everything was read and nothing moved." `Reevaluation` of slice-reevaluation.ts says that both empty "says nothing of a cited passage that a newer copy or a new reading of its document changed or lost: `slice/citing` tells of those, and whoever says from this that a finding is unaffected asks it too." No cause, unread entry or item here asks slice/citing. A stance on a version whose passage changed in a newer copy reads `lookAgain: false`. Breaks rmtb4v, z5zsfd.

V2 defect S:269-271, S:547-548, S:222. The number told with a drawing "is the number of the stance's entries". `Drawing.concluded.claim` (slice-inquiry.ts) is `null` once the claim was expunged, and `receiveDrawings` ignores a change that isn't later. When slice/citing expunges the version, no entry is written, the number doesn't rise, and inquiry keeps the expunged claim. Breaks 2tmbhk, d5kpaf, and Drawing's promise (`DrawingChanged.order` "rises with each change").

V3 defect S:418-423 with S:1063-1065, S:1079 and J:915-917. An `untold` cause is left out as withheld, but its flag "is cleared as if it were seen, since nobody could clear that else". A flag of whose causes the caller sees none is left out, so a flag whose only cause is a removed row (step, event, calculation, money fact) is shown to nobody; `lookedAtFlag` needs its `on` and the last instant shown. Nobody can clear it, and every page says `withheld` for good. Where another cause is seen, `FlagStands.withheld` is true, by which `CauseWithheld` refuses, against the same sentence. Breaks a7tmjt and the paper's own promise.

V4 defect S:866-869, S:568-570. A statement applied "counts ... until somebody takes it off, ... though the lens has moved since", and one whose leg the version lacks is kept as `idle`. The act that takes it off takes "a leg of the version it stands on" and "a statement in force in the project's lens", and refuses `leg_unknown` and `statement_not_in_force`. So exactly the statement no longer in force, and the idle one, can't be taken off. Breaks its own promise; 3ez2qf.

V5 defect S:557 against S:568-569. The table ends a statement on the claim with `withdrawConclusion`; the prose says that every statement, on a leg or the claim, counts until it is taken off or the project leaves. What becomes of it at a second `conclude` on another version is said nowhere (S:555). It is the silence of notice nw6w06rjn (C10).

V6 defect J:638-658 against J:13-16. The head promises that what a claim names and the call may not see is left out, that the answer says so, and that what it could decide reads as not told. `RecalledClaim` has no `withheld`, and `looked` only `not_yet | looking | looked_not_found`. With a claim's one step withheld (or deleted, `untold`) a colleague is told "not_yet", though somebody is looking or looked. `tieToClaim` and `recordClaim` answer a claim with no page to say it. A withheld `body` or interview `step` reads `null`, "none". Breaks 2gckj4, s801ga.

V7 defect P:1052-1055. "Which project it was begun from no read here says: `projectOrigin` of `kernel/authority` does, to whoever sees both." `projectOrigin` answers which project it was cloned from (`forkProject`), `null` for no clone. `startFrom` takes any project joined, asks for no fork and refuses none for want of it. Started from a project it is no fork of, the origin is told by nothing, though today's contract says that the record names it to whoever may learn of it.

V8 gap J:1030-1036. The timeline promises "each conclusion on a question about one of them" and takes them from `stancesNow`, which gives only the conclusion that stands (S:1000-1012). One withdrawn or made anew since vanishes from what the team did. Breaks xcmqr9 (the team's acts keep their histories), sbm7k6.

V9 gap P:322-325 with P:371-372, P:898-900. For `abandoned` the watches are ended before authority is called, and "the project is closed when that lands, and not before". Refused or cut short there, the project reads `open` with its watching ended, and nothing sets it going or says so. Breaks `closeProject`'s promise that closing is what stops the watching; 8gg67j.

V10 gap S:972-973 against S:988-990 and P:378-380. `registerLife`: where the life is `null` nobody is told anything "that a closed project isn't told". A closed project is told of a stance a published case rests on; `PROJECT_STANCES_ITEMS` tells of none while it is `null`. That stance is told if open, told if closed, and silent if unknown. Breaks z5zsfd.

V11 gap J:982-987, J:1082-1087. A member's own words expunged as unlawful to hold, under a hold, are told to nobody: "stands on the store's tombstone alone". 5qbxm3: on that ground "whoever placed the hold and the administrators are told", with no exception; rdj7v6 makes none.

V12 gap S:427-438. `thingsSeen` promises `withheld` for a thing "a purge cleared", by the record. `wholeRestriction` answers `null` for one purged and `purgedBundle` answers false in a copy put back. The paper says "in a team's copy put back too" of the limit alone and keeps no word `purged` (as `TargetLimit` does), nor says that the lack of any history tells it. By what is written the thing reads `gone` there, with its id. Breaks arfayn; OWED.md's row on a thing purged.

V13 gap J:1004-1017 with P:1036-1037. What members wrote while `startFrom` is under way is admitted. Together with what is brought the selection may pass 5,000 or the milestones 100 (`SELECTION_MAX`, `MILESTONES_MAX`). `bringJournal` neither refuses nor says what then happens, and `NotBrought` can't tell it, so the start breaks a bound, drops things unsaid or never ends.

V14 gap S:547-551 against S:720-721. "Every row ... is refused from any other state", with `drawOn` from none and left alone. `drawOn` on a stance open, concluded or set aside is answered `already: true`, not refused.

V15 standard S:722. "`slice/inquiry`'s `drawingsOf`": the paper of slice/inquiry has none; it is slice/question-reading's (slice-question-reading.ts:857). Breaks 2807jn's purpose and xh1y8s: a user can't find the item.

V16 standard S:488, S:736, P:989. `ProjectShown.last` (slice/projects), "A milestone that waits for it" (slice/project-journal) and `whereEvidenceStands` (slice/project-stances) are named as the package's own. xh1y8s; the drawing's rule that an item now elsewhere is named with its package.

V17 standard S:869, P:563-564. `applyInProject` ("as the table above says") and `Need` ("the table under 'progress and the gaps'") rest on section comments, neither on themselves nor on a rule of the file's head. A user reads single items. xh1y8s.

From the account and the page (docs/engineering/slices/port/owed/w12-projects-contracts.md):

A1 gap page, "Owes", slice/project-stances ("Which stance `findingsUnderLens` gives after which: by the entry's instant, then its act"). `WorkProductSource.page` of slice/bias promises that one finishing later is always found after those read already. Act ids are opaque: of two entries of one instant (two projects), the one committed later may sort before the position already given, and bias never compares it. The paper (S:1204-1207) says only "in the order they were made". Needs a rising number. Breaks slice/bias' promise, 6vd4ys.
A2 standard page, head: "The items not named under 'Met' read as they did, word for word, but for the handle they take." By script items not named anywhere on the page have new promises: NeedKey, GapKey, draftReport, setMilestone, WaitsForShown, among others. Who builds or checks by the page misses them.
