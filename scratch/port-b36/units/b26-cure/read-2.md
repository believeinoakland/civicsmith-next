# Second reader of b26-cure (39f9bd0c1f, c3111bff87)
**The rule stands, as the lesser wrong, and is not whole.** It closes a real hole. For a withdrawn act its page tells enough. For a cure by a withdrawn later act nothing is told where the cure stood; that needs slice/norm-answers (paper-2.md, notice nk9g4vhhm, whose first report is mended here and whose second, mine, is not: don't close it).

## 1. Is it told where the harm stood?
**The act's own event withdrawn: yes, one step away.** To whoever could see it, alike with and without a hidden paper:
- the determination names the event by the id it had then (`actShown`, `eventTold`), for good. The page shows "an event", a link; the event's page says who, when, why, and has "Bring it back";
- it is marked `event_moved` ("... was withdrawn as a mistake or brought back") until a member looks again;
- each rule reads "withheld". That word is untrue where nothing is hidden. ui/matter can say what is so, alike in both cases, with no contract changed (paper-2.md, end). Port's package, so not done.
The harm's box was gone from the page before these commits too: `cameOf` of ui/matter shows nothing of a rule that is withheld.
**A cure by a later act, whose event is withdrawn: no.** The later act's page tells it; the breach's page reads as a breach that nobody cured, though any member may bring that about. Before the unit, with no hidden paper, it read "stands no more"; the first reader's mend took that away. This is the like of Arch's ruling on "overdue", against the office.
The form for withdrawing lists the duties that lose by it, and no determination or cure.

## 2. Was the writer's rule a hole?
Yes. 613f97c68a, src/eyes.ts: `mayTell(...) || (this.isUndated() && this.sees(norm))`. Where something of a norm's answers was withheld from a member, `mayTell` says no and a harm and a cure are as none (m3nb22); once they withdrew the event, `isUndated` was true and the same member was shown both. They could then bring the event back.
No small rule closes it and tells: what separates the two kinds of member is the documents of the norm's answers, and both `normsRead` and `normsHeld` answer nothing once nobody holds the event. `eventWithdrawn`, `eventPutRight` and the flag know only the event. To show the breach's page as "withheld" would tell of the cure. Drawn: paper-2.md, some 75 lines.

## 3. Who else goes by it
| Who | What becomes of it | Noticed? |
|---|---|---|
| escalation | `breach` null, "Something this rests on is withheld from you, so you can't open, decline or end"; for a later act's cure: the norm isn't settled, and nothing says why | first yes, second no |
| plans | the act's escalation isn't told, and that it isn't is said; "cured" goes from what was done | the second no; so before, where nothing else held the event |
| counsel packets | the cure is a part of what stood, so the packet is marked as moved | yes |
| success-records, a case's next edition | the case goes by the whole record: with a hidden paper it keeps the sentence; without, the cure stands no more and is left out, as before the unit. But an outcome that is over is named only to who still sees the cure: now nobody | **no** |
| published cases, escalations told outside | the whole record alone (`mayTell` yes for it): moved by neither commit | unchanged |
| filings | a letter's points lose no harm: one that didn't read "not followed" was none there already. Whether anything is called withheld still turns on the hidden paper | nk597bfwe |
| app/plane | asks only whether the determination is seen, and its project | unmoved |

## 4. The lines
Right. `isActWithdrawn` is empty for who never saw the event and for who sees it by another paper; the whole record is let by. The contract said otherwise of `causesSaid` and was silent on `mayTell`: mended in 77c67f5452 (comments; 99,935 bytes), with its owed page.
One case added, test/event-withdrawn.test.ts of slice/determinations: `causesSaid` told of a breach where nothing else held the event, and no test held that; it also holds that the act is named and marked. With a hidden paper it told nothing before either, so that isn't tried. Escalation and plans: none added, they go by `mayTell`, which breach-effects' case holds.

**Seen beside, older, not these commits':** a determination made after the withdrawal, by who sees a hidden paper, names the withdrawn event to who withdrew it (`eventTold`), and so tells that somebody still sees it. By reading alone.

Ran: that file once, passed (its two cases); types of slice/determinations; biome; package-keys. origin/main was fetched and not merged: what it has more than the branch is documents, a word of edge/words, a line of ui/projects and a made-up duty in a test of ui/subjects.

## Lines in slice/determinations (77c67f5452), for Port
- contract.ts, comments alone: `DeterminationHeld` (`causesSaid`: "or the act's event was withdrawn for it"); `determinationSight` (`mayTell`: "and never where the act's event was withdrawn for it").
- test/workers/event-withdrawn.cases.ts: its head, its imports, one case.
