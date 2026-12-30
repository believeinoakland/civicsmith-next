# `slice/case-drafts`: blind verification

Commit 5dfb0f6f, judged against the canon, `contract.ts` and the four standards groups. The package's tests were not run. V1 to V8 were each confirmed by a probe of my own in workerd; the answers quoted are what it gave. Paths are within `packages/slice/case-drafts`. The builder's report was opened by mistake while the probes were being written, after the code had been read; where a finding meets something it decided, that is said.

## V1. A guess at a hidden cite or disclosure is confirmed (defect)

- **Where:** `src/judge.ts:90` (`citesOf`), `src/judge.ts:213` (`disclosuresOf`).
- **What:** the test for the same thing twice runs before the test of what the caller may see. A member who is answered `unseen` gives the hidden cite back by its place (or the disclosure by its key) beside a guess at what it is. The right guess is refused `too_many`, a wrong one `cite_unknown`.
- **Evidence:** `cite right: too_many`, `cite wrong: cite_unknown`, though both are questions of a hidden project; the same for a person's cites and for a disclosure's calculation.
- **Breaks:** `yw3b6b`; `CiteUnknown` ("names nothing held, or something the caller may not see; the two answer alike"). `findingsOf` judges sight first and is sound.

## V2. A machine's words sent as "own words" lose their mark (defect)

- **Where:** `src/proposals.ts:152`, `:181` (`markOf`).
- **What:** `own_words` clears the mark without comparing the words. The machine's sentences, sent back unchanged as `own_words`, are kept with no mark, and the copy and the case say that nothing began as a machine's draft.
- **Evidence:** the machine's proposal taken up as `own_words` with its own content: accepted, `began: null`, `copy.began: []`.
- **Breaks:** `711200`, `0xnnfv`; `takeUpDrafting` (the mark goes only "where they wrote their own").

## V3. The published needs leave out refusals the acts make on the draft as it stands (defect)

- **Where:** `src/start.ts:96`, `:98`, `:99`, `:104`, `:111`; `src/drafts.ts:277`.
- **What:** the standing checks ask only the shared needs. Missing: `draft_not_aside` of `takeUpDraft`; `not_an_owner` of `setDraftAside` while a grant is live, and of `setDraftCase` by the same rule; `statement_missing` and `own_statement` of `acknowledgeStatement`; and `too_many` of `grantReview` at the bound of live grants. None turns on what the member has yet to enter, but for `setDraftCase` to where the draft stands already.
- **Evidence:** `needs` gave `[]` for `take_up_case_draft`, `set_case_draft_aside` and `acknowledge_statement`, where the calls were refused `draft_not_aside`, `not_an_owner` and `own_statement`. `setDraftCase`'s and `grantReview`'s are from reading.
- **Breaks:** `d4my3b`; `StandingCheck` in `kernel/ops`. The test (`test/workers/moving.cases.ts:351`) looks at three of the ten acts on a draft, so none of this shows.

## V4. Evidence the consumer could not judge is never judged again, and stays stored (defect)

- **Where:** `src/consumer.ts:73`, `:77`.
- **What:** the copy's positions are moved before `stands` is asked, and stay moved where it cannot be told (`null`). Once it can be told, and is `false`, nothing asks again until some other change comes, so what was removed stays in `drawn_words`. Reads hide it; the stored words remain.
- **Evidence:** `stands` threw while a document was expunged, and the consumer ran; `stands` then answered `false`, and two more runs did nothing: the copy says `no_longer_shown` and its 785 characters of evidence are still held.
- **Breaks:** `startCaseDrafts` ("moves it only after the copies are dealt with", "clears what no longer stands"); `2tmbhk`, `6vd4ys`. The builder's report decides that such evidence is kept (its 7), not that it is never asked about again; `copies.cases.ts:239` settles that in a test.

## V5. The next edition begins with no scope where `draftWasPublished` has not run (defect)

- **Where:** `src/carrying.ts:48` (`scopeOf`).
- **What:** the draft an edition came from is found by `published_case` alone, which only `draftWasPublished` writes. Everywhere else (`standsAt`) a draft named for an edition now published counts as that edition's. If the signing stops between the two, a next edition started then loses the scope and its cites, with nothing said.
- **Evidence:** the draft stood as `published` in both runs; `startDraft` began `scope` only where `draftWasPublished` had run.
- **Breaks:** `startDraft` ("the scope comes with what it cites from the draft that edition was published from"); `p5p0rd`.

## V6. A person's telephone number and street address are kept, and shown outside, in `addressed` (defect)

- **Where:** `src/judge.ts:290`.
- **What:** `addressed.to` says whom the case is addressed to and may name a person, but is judged as any line, without `nameOf`'s check.
- **Evidence:** `{ to: "Ana Ruiz, 1221 Oak Street, (510) 555-0142", for: "a vote" }` was accepted, and a stranger with a link was shown it whole.
- **Breaks:** `vkn739`; `TextMalformed` ("it names a person and holds a telephone number or a street address"). An office's own address is not personal, but the finder already judges by shape in the other names.

## V7. A flag outlives the account it was of, and can repeat what was expunged (gap)

- **Where:** `src/expunge.ts:109` (the mark of a part).
- **What:** expunging the account writes the part directly and never calls `closeFlags`. Flags on it stay open, over a stamp the account no longer has, at places that hold no sentence, and their `why` may quote the words removed. The act does not say so.
- **Evidence:** the account's words were `null` with a tombstone, and `openDraftings` still answered the flag with "Nothing shows that ..." repeating the expunged sentence, over the old stamp.
- **Breaks:** `Drafting` ("closed for a sentence whose words or cites change"; `over` is that of the account as it now stands); `d5kpaf`. Closing the flag keeps its words among those decided, so those must go or be named to the member as well.

## V8. A link that lapsed does more work than one that never was (gap)

- **Where:** `src/door.ts:30` (`opened`); `src/tables.ts:58`.
- **What:** a grant whose last day passed, or whose edition was published before `draftWasPublished` ran, keeps its digest, so its draft, naming and case are read; the stand-in reads one empty case. `tables.ts` says that the digest "goes as the grant ends, so that a dead one is one that never was", which is untrue of these.
- **Evidence:** on a draft of a second edition, a lapsed link ran 13 statements, among them two reads of the whole published document; a secret that never was ran 3. The answers' bytes are the same.
- **Breaks:** `LinkUnknown` ("answer the same, after the same work"); `9p0qcr`.

## V9. A proposal taken up over the same words leaves another member as the writer (gap)

- **Where:** `src/parts.ts:164` (`rewritten`), reached from `src/proposals.ts:148`.
- **What:** the writer moves only where the words differ, so a proposal with the same sentences and, say, better cites leaves the former writer, beside the mark of a proposal they did not take up.
- **Evidence:** bo wrote the account and dee took up a proposal of the same words: `by: "bo"`, `began` naming dee's proposal.
- **Breaks:** `PartShown` ("for a part taken up from a proposal it is the member who took it up") and `takeUpDrafting` ("the part is this member's from then on"); `xx89t3`. `PartShown` also says that a write of the same words leaves the writer, so the contract should say which holds here.

## V10. What the tests leave out (gap)

- **Where:** `test/workers/`.
- **What:** no case shows V1 to V9. The nearest are `writing.cases.ts:247` (a hidden cite guessed alone, never beside itself), `proposals.cases.ts:122` (own words that differ from the machine's), `moving.cases.ts:133` (always after `draftWasPublished`), `writing.cases.ts:235` (the names of people and readers, not of an addressee) and `readers.cases.ts:69` (the bytes answered, not the work).
- **Breaks:** `gjgwft`, `2nzkzj`: each is a contract promise that nothing else proves.

## Looked at and found sound

Drafts, grants and projects answer alike to whoever has not joined. A stale write is refused whole, and a drawing that was overtaken is dropped. Moving a draft or setting it aside ends its links for good. A reader is told nothing of others, and an export leaves out readers and comments. Clock and randomness are passed in, and every promise is awaited. Every citation carries its entry's present title; there are no old ids, no `TODO`s and no SQL outside the store's handle; `biome check` is clean.
