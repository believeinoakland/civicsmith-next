# Before it: the whole package (parts 1 to 3)

`intake/capture` is written whole from its contract, on claude/w4-capture. `src/later.ts` is gone. No earlier capture code was opened; sections of the new contracts of gathering, review and withholding were read on this branch, to see what they ask of this one.

**Built.** Part 1: start, filing, grade, tables, world. Part 2: arrivals, what is told of a document, feeds, the two ops. Part 3: `record.ts` (`moveDocument`, `setDocumentEdge`), `holding.ts` (limit, open, pass, lists, `holdersOf`), `forgetting.ts`, `cutting.ts`, `readings.ts`, `registerWake` and `armCapture` in `waiting.ts`.
**Tests.** Five files under test/workers, 45 cases; `pnpm check packages/intake/capture` passed (33 s of tests). `moved.cases.ts` walks every transition of the table in `state.ts`, a purge and a paid mark among them. The two cases left open by part 2 are proved: a file told of to whoever its archive is kept away from, and a file cut from an archive whose own archive is gone.

**Contract changes: none.** 88,268 bytes bound. Must act: none. Package-keys list is current.
**Mended on the way (part 1's code):** an archive that holds itself, at any depth, overflowed the stack at the grade, so filing the copy of itself inside it always threw. Grade, depth and "own copy" now pass over a way that leads back; a test proves it.

**Points reported, not settled in code** (all on docs/engineering/slices/port/owed/w4-capture.md, with recommendations)
1. `setDocumentEdge` can't withdraw the link of a page that the call doesn't see (canon 72kdx3, gse9ge): the record writes no such bundle, so it throws. `fitLinks` of `intake/review` promises that withdrawal. Technical; needs an item of `kernel/record`. The review writer must pass over such a page meanwhile.
2. `limitDocuments` takes documents the caller holds; `limitToProjects` also limits a copy that another holds (72kdx3). Technical; one clause in the comment, and a judgment by the copy's arrivals.
3. A reason that front matter can't carry is review's to refuse (`frontMatterCarries`); `moveDocument` throws.
4. `kernel/provenance` has no item that judges an observation beforehand, so `judgeObserved` repeats its rules.
5. The comments of `whyOutOfUse` and `registerFileUse` of captured-files should allow a document's own capture.

**Notices to close at landing** (`canon notices-done`, by the pull request's number): nsrappgfp, nbdg78tnw, nvqj8gnc4, n37hemscx, n881bme8q, n08atcwr5, n16sk35x1, n25pk42h3, newcerc1j, nn8bgz41h, ntrkq2gwa, nvrs040ge, nxgkhyfaz. Flaws: njh20b4hs (`served` is here, `requestsEnded` is gathering's), nee07ts06 (gathering), n9n5sk9q0 (review).

**Decisions of part 3, each with its tradeoff**
- `document.ever_limited` says that a document was limited once, so the limited ones are listed without asking the record of every document; whether one is limited now is still asked of the record. One more column.
- Four columns `root_*` on an arrival say by which arrival, and at what address, the archive of a cut file came, read from the receipt as it is filed. A cut then finds the file's receipt when the archives are gone. Where two arrivals at one address differ, it counts as "can't be told" and is cut.
- An edge that the system withdraws is no longer named; one that a member withdraws in words stays, severed, with those words. A severed edge still names its target.
- `holdersOf` counts every naming of the file, a waiting copy's too, under the original's id.
- Who brought in a redacted copy is whose home it is, and not who made it.
- A paid mark that can't be told lowers an arrival, and so its address is cut too. A name goes where it stands by itself in what is cut off, with or without its ending; a name the source gave that only resembles the words searched for stays.
- An arrival at another address whose fetch was led through the longer one keeps it: `cutPaidAddress` reaches arrivals of the address, and provenance refuses to cut the others.
- A document made from a public one can't be limited, also when that one is gone: `forgetCaptured` writes it to the arrival.
- `registerWake` doesn't check that the owner is one of the three: only they have the hold.

**Decisions of parts 1 and 2, each with its tradeoff**
- `fileUnchanged` writes no receipt: no bytes came, and one over https would lift a copy that came unprotected. Who directed it stands in the arrival alone. (`observationsOf`'s comment can be read otherwise: the checker may judge.)
- askedUnchanged passes over a copy its source served signed in: asked again whole, which costs a fetch and earns a public receipt.
- Unprotected = `servedFrom` or a redirect's `from` over http, or `retrievedFrom`: tried on the real fetch, which writes each as it was asked. The filing has no field for it.
- A record made in person counts as given by a person: one timestamp more, and its hour tells nobody.
- An upload marked as paid is lowered too; `lowered` is false where the letter was C already.
- A letter tie: not lowered, then measured by the system, then the first.
- judgeObserved repeats provenance's rules (owed: an item there). Where they part, the act throws and is undone.
- In a call of no member's own, projects named must be joined by the member behind it.
- `useJudged` asks `whyOutOfUse` of captured-files of the document's own capture: it has no call, and that is the same reader. That item's comment speaks of parts and waiting copies alone (on the unit's page). Without it no instant could be told. Where the reader can't tell, `out_since` stays.
- Out of use by the record and not told here yet: `outOfUseSince` answers now. A moment only, till `useJudged`.
- Name: the first arrival's that has one. Address: the first that stands whole, else the first cut back; a later sighting may so give an address to a file uploaded first.
- `cutFrom`, `servedWith`, `redactedFrom`: by any arrival whose source the call sees, as the grade goes; `madeFrom` by the first arrival alone, as its comment says.
- An observation's route for a fetch is `Through`'s (publisher, drive, …), which says more than `direct`.
- `recordSourceStatus` flags only where the word becomes modified or removed: the same word again dates it and flags nothing, or a daily check would flag daily.
- An entry of `askedFor` with nobody behind it names the caller as asker; entries alike once their hidden half is left out are one.
- `arrivalsUntold` goes on through what it finds: more is told of than one way in, never less.
- Whoever made a redacted copy is not `onBehalfOf` of the one who approved it.

**Questions for Bob:** none.
