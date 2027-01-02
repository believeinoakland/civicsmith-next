# Flaws 1 to 6 of Arch's page f1418/open.md (claude/sm-b34-held, from a1602ab30e)
Flaw numbers are the page's; in brackets Arch's order.

- **4 (1)** mended, obligations src/model-uses.ts. Words: "`kept_untold` marks a prohibition, which says what must not be done: nothing here shows whether it was kept. So say neither that it was, nor that it was not."
  Not touched, for Arch: `obligations_arising_in` says "whether all are met", and a prohibition there makes that no, with the same reason unexplained.
- **3 (2)** mended, obligations src/neighbours.ts `metBy`, which both the walk and the deriving again use; and src/removed.ts `relationshipsRemoved`, which told what went of "what met it".
- **2 (3)** mended, ui/subjects src/due-met.ts `metBy`, `isHeldAgainst`; src/due-date.ts `standing`. The same words for a calculation whatever came of it (`meets` true or false). One that isn't judged by its rule is shown as before, and the old reason stays beside it. An exception matched is "Matched to" too. Left: the list of a proceeding (src/proceeding.ts), whose read has no evidence.
- **5 (3)** mended, due-date.ts (title, section, "none found", twelve to come by `isToCome`: its latest day is today or later). The page missed a third "Due", in "How this date was worked out" (due-working.ts `workedOut`): mended too. Left: slice/filing-facts' blank and n631f75tw.
- **6 (3)** mended, standard.ts `whyInForce`: where the reason names this rule alone and a bound of it is at a lost event, it says "because the day of the event that sets its dates isn't known", the words from before the joining. Same advice stands in ui/matter src/rule.ts:111 (Port's package): left.
- **1 (4)** mended in organisations alone. The bound is `{ event: "", edge, at: null }`, which the form allows already: civil time answers `event_unresolved`, so `holderFor` says `line_undetermined` by itself and ui/apart writes "its end set by an event whose day isn't known" with no change. The page is wrong that who.ts needs one. An id that is empty is renamed by no door, and is looked up by none of the readers of a line's bounds found by search (norm-answers, norm-binding, export, ui/apart).

Due list: due-before-5.txt and due-after-5.txt name the same 75 packages.
New words: screen.due-date.its-day, its-days, its-days-none, worked-out-held, kept-untold-held.
Old cases: event-lost (organisations) changed; those naming a prohibition, `end_unstated` or the words "due" read, none untrue.
Ran once, passed: organisations event-lost, obligations prohibition-matched, ui/subjects prohibition. Needless: none. Types: organisations, obligations, edge/words, ui/subjects. No suite.
To run at the joint: the suites of these four, in the due list already.
