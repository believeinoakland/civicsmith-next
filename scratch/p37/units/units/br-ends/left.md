# claude/br-ends (head 35ae60d7ab): what is left
**No test was run by any reader.** Nothing is open to build. Not joined: claude/br-stale-sight (the coordinator's).

## Read by nobody but its writer (the fourth reader), before any run
35ae60d7ab: `next` of `BindingTurnsOn.reversals` (norm-binding `src/taken-back.ts`, `src/binding.ts`), and its two callers, norm-answers `boundOn` and case-checks `restingElse`. 605efabfc1 and 4ca4482972 are now read by a second.

## For the branches that build on this one
claude/br-chapter meets this in norm-binding `binding.ts` and norm-answers `boundOn`; `isCounted` keeps its name and place, and means less (an adoption and its body alone). `TakenBackReader` answers relations, not events. `BindingTurnsOn` has `reversals`: an exact answer in a test needs it. Each has `next`, the version that the later vote enacted, or `null`; whoever leaves papers out names it in `without` where it doesn't count.

## Read by the third reader, and right
859789e57, 28ddc829f, 259a648fc (the second reader's).

## Now read by a second (the first reader's own)
932bf872d norm-binding; d180c68ed obligations; 7cc06cfe5 norm-answers; eaa7b0af3 success-records, case-checks; 2b7368e71 determinations; 9ec349319 analysis; 7e7f2fe83 a page and a comment. The writers' own commits (f9bd2e6e1, 7da207067, d1d01a90f to f30c67544) were read by the first reader too.

## The one list of runs, lowest first
New or changed cases first, by `pnpm -w once <file>` in the package's folder, then the one `pnpm check`:
1. packages/substrate/norms
2. packages/substrate/norm-binding: test/open.test.ts, test/ends.test.ts, test/workers.test.ts (its binding and held-to cases)
3. packages/substrate/standards
4. packages/substrate/obligations: test/imposed.test.ts
5. packages/substrate/analysis
6. packages/slice/norm-answers: test/provisions.test.ts, test/ended.test.ts, test/between.test.ts
7. packages/slice/determinations: test/provisions.test.ts
8. packages/slice/success-records: test/provisions.test.ts
9. packages/slice/case-checks: test/adopted.test.ts
10. packages/edge/words, packages/ui/matter, packages/ui/subjects, packages/app/plane
slice/breach-effects, on the older list, has no changed code: ci alone. So has obligation-forms (a comment).

## Old cases changed
- norm-binding `ends`: an adopting vote that counts for nothing leaves the later edition a sign (was: none).
- norm-answers `between`: a section of which a part was repealed gives `partChanged` as the reason (was `boundNotStated`), since the owner of norms now says it itself.

## Doubtful, for the next reader
- (Settled by the second reader: right, and carried on to an act that is a norm.) norm-binding `isOther`: `paper-read.md` 5 said that an edition's adoption whose event is left out is no sign. I turned that round for the event alone, since the adoption's own letter counts.
- (Third reader) norm-binding `ends`, `held-to`: an act or a decision that counts for nothing leaves its adoption or reliance open (was: none), and a reversal goes by its relation; norm-answers `provisions`: the reason is `adoption_undetermined`.
- determinations: a vote that took an adoption back stirs by what a member sees now and isn't pinned, or the mark would tell of a relation hidden from them; no feed tells of such a relation (`nagh8xrps`).
- determinations `boundSince`: that the start of a later version of an imposing law was moved and put back isn't found by the mark; the answers themselves are compared.
- determinations `editionsIn` takes only norms of the adopted one's kind from the feed's entry, since the act is among them unmarked.
- obligations and analysis take a paper too many rather than one too few, so a row may stay hidden from somebody who could have seen it.
- `ntzp06hcb` names in passing a section that began later than its law: N holds no start of a section, so it isn't told; such a section comes with a new version (paper, open point 5).

Contracts: norms 99,979 bytes (untouched), determinations 98,419 (untouched), obligations 98,903, norm-binding 79,237.

Notices: `nh6e832yy` holds, joined to it by mistake, the text of `nyxh4t3g3` too (a policy whose vote was reversed reads "in force"). Closing `nh6e832yy` with this branch is right; `nyxh4t3g3`, on `versionInForce` of substrate/norms, stays open.
