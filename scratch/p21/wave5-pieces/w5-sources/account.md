# Account of w5-sources, all three parts

Branch `claude/w5-sources`, pushed, no pull request. It holds `claude/w4-capture-family` as of 90119a1c1 and `main` as that branch has it: **the landing waits for `claude/w4-capture-family`, and for nothing else.** The page: `/home/user/w5-sources/docs/engineering/slices/port/owed/w5-sources.md`.

**Done.** 406's changes, then the cut: `intake/inbox` (70,092 bytes) and `intake/sources` (89,600), whole and bound, no item left declared. `app/plane` starts the inbox before sources and gives `localDay`; `tools/world-sources` the same, with the two readings, and no world changed; `edge/words` has a vocabulary `inbox`, and words for `settle_consent`, `not_in_doubt`, `consent_in_doubt`; `ui/intake` takes the inbox's words there. Comments of `intake/capture`, `withholding`, `file-safety` and `tools/world-capture` name the inbox. Both papers are out of their folder; `splits/README.md` and `sources.md` say the sizes as landed.

**Checked.** At the pushed head `pnpm check` of `intake/inbox`, `intake/sources`, `app/plane`, `edge/words`, `ui/intake` and `intake/file-safety` passes, and `biome check` of what changed. `pnpm typecheck` of the whole passed one merge earlier (5e6a762c5); the merge after it brought two files of `slice/registers` and a page, and `ci` checks those. The papers have not been read against the code by a blind checker yet; the page asks one for `inbox` and two for `sources`.

**Contract changes against the papers.**
- inbox, words alone: "so the inbox does not start"; the rule "a copy put back" (no complete copy yet); `INBOX_PACKAGE`; `inboxLocked` (stated givers; throws while `answer` isn't bound; what `expungings` counts; its limit); `bindAnswers`.
- sources, words alone: `SOURCES_PACKAGE` (the words of what shows genuine stay behind; and `begun` travels), the rule "a copy put back" and `GenuineKept`, as the task says.
- "Must act": none for every contract; `canon merged --dry-run` says that the merge would raise no contract notice.

**Notices to close with the pull request's number.** inbox: n9ks6g4d0, nqbtwf5qa, nvfwbefak, n10v7b8rm, ndsvsgqpd, nqfwknevb (new; a link changed, cited nowhere here). sources: n4hm1vaqs, nrpr2h3xh, nttfhpd3y, n26n7j3pj, n3zybwmx0, nr7txvtgv, and its part of nfbztdag1.

**Technical decisions, with tradeoffs.** Of part 3:
1. A table `begun` (`exported`): since when each Civicsmith has held the record. By it a part that came on, closed, with a later copy is known, and opens nothing, as the contract has it; nothing else told so. It is written once something is done or due here, never at the start, since a copy is put back only over empty tables. Tradeoff: a table more, and a line in every copy.
2. `judged` beside `stood`: the part made later says what a consent opens, whichever is opened first. Tradeoff: `consent` and `asked` are mutable.
3. A consent of another id of the same secret ends a withdrawal by its date; one of another giver only once a member said that it holds. Tradeoff: a question more.
4. A detail goes to a member who is no reader only where its public citation opens it, without the evidence; to a reader without the citation where that opened nothing.
5. A removal, an entry's `learned_from` and a question's asker are in a part only as far as its member is told: a removal's reason is lost if its maker never opens a part. Until a part of somebody who sees an entry by what it was learned from is opened, its recorder and readers alone see it.
6. What names an item that no part put back holds, as learned from, is left out whole, since a missing item reads as one everybody could see. Tradeoff: the entry is seen by fewer.
7. What a putting back changes is told in its own commit, not at the next run, which the contract allows.
8. `edge/words` splits the codes; keys of the inbox's words begin with `inbox`. Nothing is installed that knew the old ones.
Of part 2: mutable tables, so that two parts can be put together; `cut`, where an address cut again takes the place of what the earlier cut left; a withdrawal of another id's name reaches every consent to a name or the pseudonym; one whose entry is closed is taken for a name; one sent again after its part was opened raises no doubt; `settleConsent` refuses `not_in_doubt` with no doubt or a settled one, and `consent_unknown` for a withdrawal no doubt names; a doubt's source is told only where the call sees both; what an item changes for a case is said by `sources-tell`.
Of part 1: `spared`, `answer_entry` and a sender's `at` gone; a table `cleared`; `same` by digest and key mark; a removal under a hold is told again once put back; an address from a part becomes the shortest kept one it begins with; the feed keeps a cleared item's id; the gatekeeper compares by when knocks came.

**Flaws mended on the way.** A detail that only a closed part holds could not be expunged, and the part then brought it back; `SourceEntry.expunged` told the first row and not the first removal; `cutInReasons` kept an address that was cut again; a case of `intake/inbox` looked for a name of two letters, which an id drawn by chance can hold.

**No refusal** of the two promises a detail, so none fills `facts`; what capture, withholding and the store refuse is passed on whole. `complete_copy_only` isn't built; `genuine_words` is `never` and stands on the page as waiting for `qs50tj6m6`.

**Possible question for Bob, not raised** (on `2tmbhk` or `j3d8gp`, beside `qe286610v`, which may cover it). An item expunged by itself, after its document was limited, isn't said to a member who no longer sees it; so an older copy's part of theirs, carried on closed through a second copy, brings its words back. Options: (1) as built and said in the contract, as `substrate/people` does: nobody learns that anything was expunged, and the words can return to who once saw them; (2) a blind mark of every expunged item in every part: closes it, and tells everybody how many there were; (3) refuse older parts after a second move: closes it, and loses what only they hold. Chosen: 1. "Do you agree, Bob?"

**Unanswered still:** `qkrdzdmzv`, `qmxtm1q7x`, `q945n7yqb`, `qs50tj6m6`: built as the papers have it.
