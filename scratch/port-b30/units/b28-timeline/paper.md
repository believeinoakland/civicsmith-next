# njtpakgw0, ui/subjects `timeline`: what is left

Read by the code at /home/user/sm-b28-joint (c51a3fa82). Nothing was run or changed. Paths are under packages/. Everything is done in `ui/subjects` and `edge/words`, by ops that exist. No contract changes.

## 1. Each claim

| Claim | In the code | |
|---|---|---|
| 1 record from a document no question cites | `readingDay` (src/timeline-forms.ts:130), `ask_for_date`; "filed" among the kinds (:120); the words of `no-dates` no longer lead away | met |
| 2 put right: who, a link, what became of it, entered twice | src/timeline-own.ts (`instead`, `noPart`, `linkRow`, `became`), src/timeline-joined.ts | met |
| 3 a declared progression can't be begun | src/timeline-matter.ts:340 on, "Follow it through one of these" | met |
| 4 a hearing ahead reads as done | `becameOf`, src/timeline-page.ts:384 | met |
| 5 a link isn't shown; no mark of the order | links stand at both events (src/timeline-links.ts), with withdrawal; **of the order nothing is said, on purpose (:58)** | half: **A** |
| 6 a cause on one's own word | `evidence`, `isCause` | met |
| 7 two fields of one id; days turned round | `another` has its own key (src/timeline.ts:134); `isTurnedRound` | met |
| 2-3 two of one name | the chosen one is told apart only in the chooser (src/choosing.ts:127); `partSaid` (timeline-own.ts:85), "What was put right" and the title name them bare | open: **B** |
| 2-2, second half | the form offers only what the event already rests on (timeline-forms.ts:396); nothing looks at the words | open: **C** |
| 2-17 | nothing is asked before `hold_event` | open: **D** |
| 2-9 | `inLine` puts " · " between any two; "Undetermined" is an inline box with its reason, so each takes a line: `partsIn` and `saysOf` (src/timeline-lanes.ts:160, 200) | open: **E** |

## 2. What will be so

### A. The order of the two events of an "Authorizes" link (about 55 lines)
- `askLinks` asks `event_sequence` for each `authorizes` link, 50 at most, beside the links (`namedWith` of parts.ts). The order is that op's to tell (rule 10 of the package's CLAUDE.md), so months, spans, missing days and zones are three-valued already. `a` is `from`, which authorizes.
- Under the link, at both ends and on the event's own page, one line:
  - by dates, `after`: "By their dates, what authorizes is later than what it authorizes. That alone says nothing of whether the authority counts."
  - by dates, `before`: "By their dates, what authorizes is the earlier of the two."
  - `undetermined`: "Their dates don't settle which of the two came first."
  - by `precedes`: nothing; that link stands there itself, with its source. Unread: `screen.timeline.order-unread` (exists).
- **No order is told** where either event is put off, canceled, postponed or without a status the reader sees, or where the attestation that governs either has `inText === false`: by s9p9w3 such a day isn't the document's and orders nothing. The op doesn't look at that, so the page does. Where either `inText` is `null`, the order is told with `dayDoubt(null)` beside it. Where either event isn't read whole, nothing.
- The line is not in `linkTold`, since timeline-joined.ts uses that in a list to choose from. It is a function beside it, `orderTold`, called by `linksBeneath` and `linkRow`.
- Who sees less: `relations_of_events` gives only links whose two events and source they see, and `event_sequence` orders by the days they see. Two readers may be told two orders, each true of what they see.
- No breach, no "late", no "should". Nothing says "ratified" either, since no source was read for it.

### B. Two of one name, on an event's page (about 55 lines)
- `askChosen` and `chosenApart` of `ui/apart` do all of it: silent unless another has the name, else posts, numbers, since when followed, only as the reader sees them; unread is said.
- New reading `told`, for an event alone: `bundled(look(readEvent), …)`, one `askChosen` for each entity of `entitiesOf(event)`, 20 at most (an event with more says so in one line). A second, `toldRight`, over `eventPutRight`, for `was` and `now` of each one corrected.
- Shown: beneath each row of "Who took part"; in "What was put right" after the one named before and after the one named instead (this is where "exactly the same words" stood); and under the heading, one small line for each one **concerned** who shares a name: "concerning Tobias Fenn: person · Harbour Master · added …". The title itself stays one line.
- Left as it is: rows of a timeline of several things, and lists to choose from. A name there leads to the person's page, and asking for each name of 50 rows would be hundreds of reads.

### C. Who took part, and words that name nobody (about 120 lines)
What the program can honestly tell is about letters, not about who is meant: *whether a word of the name, as the team keeps it, stands in the words cited.* Initials, a title, an office, a signature or a misread scan may name them all the same. So nothing is refused, nobody is suggested, and the words themselves are shown.

`namesNobody(words, names)`, new file src/timeline-named.ts, about 30 lines:
- `true` only if the passage is one unit read whole (`isOnePlace(unit.place, extent)`), not `machineRead`, in the script of the name, and **no** word of two letters or more of the label or of any alias is in it. Both sides go without accents, capitals, spaces and punctuation, and a word counts inside a longer one. So it errs toward silence.
- `null` (can't be told): the whole document is cited, the unit isn't the passage, a machine read it, another script, no words, or the attestation has no passage of its own.
- `false`: any word of it is there. Nothing is said, since "Fenn" alone may be them.
- The same bounds as `hasStated` for a person's name (app/plane/src/in-text.ts:325), which a screen can't call. Of one's own word and of a register's row nothing is asked: there are no words cited.

Told:
1. **On the event's page**, in the row of whoever took part. On `true`: the words (`wordsSaid`), then "No word of their name, as your team keeps it, stands in the words cited. Initials, a title or an office may stand for them. Nothing here says that they do." On `null`: Undetermined, "because it can't be told here whether the words cited name them". So it is told of parts recorded before too. The words are asked in `told` (`askWordsOf`), once for each attestation that a part cites.
2. **In the form "Add who took part"**, once the source is chosen: its words, always, and the same sentence once somebody is chosen. For that the source's menu takes effect at once (`atOnce`, new `memory.record`), and `behind` brings the words of each passage.
3. **"Choose the passage that names them"**, in the form, beside a source that rests on a document: looks for words in that document alone (`lookForSource(words, [document])`, exists), and "Add this passage" sends `attest` with the same `datedFact`, the new passage and the same `directness`. Its `then` chooses the attestation just made (same fact, `isOnePlace`). The event gets no second day and its grade stays: the contract has `AttestedBy.passage` as "the passage that states the happening (its status, a participant or a relation)", and the first held goes on governing (events.ts `datedInOrder`). What was filled in stays. The button names `attest` while closed (rule 58).
   - `memory.naming` is the document looked in, "" while closed. `recorded` empties it and `record`. While it is set, `asks.source` is bounded, and `dates`, `datesWent` aren't asked.
- To put a part right that rests on the wrong words: add them again by the passage that names them, then "They took no part" on the first, whose text says "By this source". Both exist.
- Who sees less: the words are read by the reader's own sight (`read_text`); a part whose source they don't see isn't in the event for them.

### D. Already recorded from this document (about 60 lines)
- As soon as a passage is chosen in "Record an event", before anything is filled in further: `search` with `query: "type:event"`, `within: {in: "documents", documents: [it]}`, `lanes: ["time"]`, limit 200. `substrate/time` answers that lane by the document of the dated fact or of the passage (src/searched.ts, `#events`) under the caller's sight.
- Those that cite the very passage come first (`isOnePlace` over `found.cites`), then the op's order; 20 at most, each by `eventSaid`, opening beside the form (`linkBeside`), so that nothing typed is lost.
- Words: "Already recorded from this document, as far as you can see:"; "If yours is one of them, it needn't be recorded again. To have that one stand on this timeline too, record it here, and then say on its page that the two are the same event." The second sentence is needed: no op adds what an event concerns, and `merge_events` keeps what each concerned. More than 20, or a cut look: "There may be more." Unread: said. **None: nothing is said**, hidden and absent alike.
- No kind or day is compared and nothing is called "likely": the member sees what, when and whom, and judges.
- Not caught: the same event from another paper, or on one's own word. Those of this timeline stand on the page above the form; the rest would need the kind and the day to be asked at once. Said as a bound in the package's rule.

### E. No dot beside a box (about 15 lines)
`marked(line, ...marks)` in parts.ts puts marks after a line with a space and no dot. Used where a grade and its doubts follow: `saysOf`/`partsIn` (an untold status too, last), `partRow`, `linkRow`, and `passageNamed`, whose doubts are such boxes too. `inLine` itself stays: it has some hundred callers, and a view can't be asked what it is.

## 3. Size

| File | Lines |
|---|---|
| src/timeline-links.ts | +45 |
| src/timeline-named.ts (new: `askTold`, `namesNobody`, what each row says) | 120 |
| src/timeline-near.ts (new: D) | 60 |
| src/timeline-own.ts, -forms.ts, -lanes.ts, -page.ts, timeline.ts, parts.ts, choosing.ts (`Whom.aliases?`, already in what `lookForWhom` gives) | +115 |
| edge/words/src/words/timeline-screens.ts (new, 15 sentences) and its four lines in screens.ts | 50 |
| CLAUDE.md of ui/subjects: three rules (order of a link; names and words; already recorded) and the two files | 10 |
| test/timeline-told.test.ts (new) | 230 |
| **All** | **about 630**, 400 of them code and words |

If it must be smaller, C3 goes last (35 lines): the passage can be added today by "Add another source", but what was filled in is lost.

**Contract bytes:** ui/subjects 9,164, edge/words 16,430, both unchanged; substrate/time 99,991, untouched. No op is added, so `ops.ts` stays: `sequence`, `readText`, `search`, `attest`, `subjectsNamed`, `readEntity` are there.

## 4. Other readers
- `grep linkTold`: timeline-links.ts, timeline-own.ts, timeline-joined.ts:129 (choice list, unchanged). `grep askLinks`: timeline.ts alone.
- `chooseWhom`, `sourceOn`: signatures unchanged. `passageNamed`: many pages; the dot alone changes.
- Relations elsewhere: ui/find src/explore-kinds.ts draws the link as an edge, without an order. Not asked, not changed.
- Who took part elsewhere: src/person-events.ts shows a part with its passage on a person's own page. It should say the same sentence, but it asks 25 events a page; left, since the event's page is one press away.
- `slice/breach-effects` src/undoing.ts `tellsOwn` (50-63) reads `author` as whose document it is: section 6, Port's. `slice/determinations` src/acting.ts:44 reads it as one of the parts by which somebody did the act.

## 5. Tests
Old cases, by reading:
- event-put-right.test.ts:98, event-joined.test.ts: links given without `beside`. `orderTold` takes a missing one as not asked, so they hold.
- dates-and-links.test.ts:188 (closed buttons name their act): holds.
- subjects.test.ts:1063 draws form "who" without an event: holds. No old case reads the arguments of `add_participant`, so `memory.record` breaks none. No case looks for " · ".
- **None found untrue.**

New, in test/timeline-told.test.ts:
1. An authorizing vote of 14 September and a signing of 1 September: "later" at both ends and on its own page; `before`, `undetermined`, unread; no line for `answers`.
2. No order with `inText: false`, put off, canceled, or no status; with `null` the doubt stands beside it.
3. Another has the signatory's name: what tells them apart stands in the row, in what was put right (both of them) and under the heading; nobody else has it: nothing.
4. `namesNobody`: "14 December 2026"; "Tobias Fenn, Harbour Master"; "T. F." (`true`, and the words are shown); an alias; an accent; another script; machine read; whole document; a unit that isn't the passage.
5. The form sends the chosen record; the passage added is sent with the same fact and directness, and becomes the one chosen; nothing is chosen beforehand.
6. A document with two events: the one that cites the passage stands first, each leads beside; none says nothing; unread is said; the ask is as in D.
7. Two undetermined marks have no " · " between them.

To run: that file alone by the writer; ui/subjects and edge/words once, with the landing.

## 6. Decided, worded as rulings (technical)
1. **At a link by which one event authorizes another, the page says which of the two is later by their dates, whichever it is, and that this alone says nothing of whether the authority counts.** It is the order that tqqcs0 promises, and no anomaly raised (fb5vpr), since it is told alike where all is in order. *Tradeoff:* a line more at every such link; a member looking for trouble must read it.
2. **A day that its passage was found not to give, and an event put off or canceled, put nothing in order there.** *Tradeoff:* a misread scan hides a true order until the day is attested again.
3. **That no word of a name stands in the words cited is told as just that, beside the words, and never as "doesn't name them"; nothing is refused.** *Tradeoff:* "the Mayor" cited for the Mayor's office's author is told as lacking a name that it may well give.
4. **It is asked anew at each look and not kept.** s9p9w3 keeps its answers; here there is no column, and the text as last read is the better witness. *Tradeoff:* a case can't read it (question 2).
5. **What is already recorded from a document is listed before an event is recorded from it, without calling any the same.** *Tradeoff:* a set of minutes with forty votes lists twenty.
6. **Two of one name are told apart on the page of one event, not in the rows of a long timeline.**

**Canon, asked of Arch** (one fold under `e9kx2j`, "It must show"): "on the page of one event, what tells somebody named there from another of their name; that no word of the name of whoever took part stands in the words cited for it; at a link by which one event authorizes another, which is later by their dates, and never that this breaks a rule; and, before an event is recorded from a document, the events already recorded from it that the member can see." And in `s9p9w3`, beside "a fact as what a document says of a person": who took part in an event is looked at too, as the page is read, and isn't kept.

**Questions for Arch**
1. Is telling the order at an "Authorizes" link within fb5vpr? *Recommended: yes, by ruling 1, since every order is told. If not, A needs a calculation with a denominator, and nothing of it is built here.*
2. A case may state that an office undid its act by a letter whose "author" rests on words that don't name it. The page now says so to whoever looks, but the case doesn't know. *Recommended: a flaw on `slice/breach-effects`, for Port, below; not in this unit, since it needs an answer kept by `substrate/time`, whose contract is full, and a reader registered in app/plane like `statedReader`.*

**Flaws found beside it, not raised**
- On `slice/breach-effects` (src/undoing.ts:53 `tellsOwn`): *"A document counts as an office's own by a participant in the part of author, sender or signatory, whatever words that part cites. A passage that gives only the letter's date makes it the office's, and a case may then state that the office undid its act. Should: by words found to lack every word of the office's name, and of its holder's, it is undetermined whose the document is."*
- On `substrate/time` `sequence` (src/event-reads.ts:461): *"It orders two events by a day that the words cited were found not to give, and by the day of an event that was put off."* Here the page guards against it. The other reader here, `openOrder` of the lanes, shows only what is undetermined, so nothing untrue is drawn by it today. Weight 4.

**Closes:** with this, every report of njtpakgw0 is met.
