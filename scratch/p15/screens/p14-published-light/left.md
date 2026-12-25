# p14-published-light: what is left

Pull request 497 is open, pushed, checked after the merge of main (507e561c and 54f3e8cb). No known fault, no question for Bob. Not merged, no auto-merge.

It waits to land for one reason: `canon notices --below edge/words,ui/shell,ui/interface` names 67 (below4.txt here; each read, texts in notices-read.txt). 52 are flaws it may land past (item 533). 15 are changed requirements, which 533 doesn't cover, and the workflow's README says nothing else merges past one:
nc81j0dzq nzc2vycb5 nth26ce81 n4hm1vaqs n3vnae3ns ng9whkjat nmdz5sztv neqnpx95g nzk02016z (item 556); n44x1xgev nqpdcgc5e (543); njc92xw4h nrqxn8dxj ne2r2j8zp (534); nj4eqstbz (a stage's items).
None is on a changed package, none is small. 488 and 490 were merged past the same kind, naming them.

Next worker: ask `notices --below` again; merge main only on a conflict (a new screen goes to screens.ts, src/entry.ts or src/published.ts; a new word that an outsider can meet, `screen.shell.*` always, to src/words/outside/screens.ts; words.mjs here does the words); bring the list in the description up to date; return the pull request.
