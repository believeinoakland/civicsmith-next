# Blind reading of `timeline` (njtpakgw0, the rest). Governs over paper.md; arch-answers.md governs over both

**READY TO BUILD, by this file.** Read at c51a3fa82; nothing was run or changed. Paths under packages/. The paper's table in section 1 is right, and its bounds of who sees what hold. What changes is the size, all of A, and how B and C are asked.

| | Paper | Now (estimate) |
|---|---|---|
| A order of a link | 55 | 25 |
| B two of one name | 55 | 35 |
| C words that name nobody | 120 | 55 |
| D already recorded | 60 | 50 |
| E no dot beside a box | 15 | 10 |
| words (8 sentences, not 15), CLAUDE.md | 60 | 30 |
| code in all | about 400 | **about 205** |
| tests | 230 | **about 130** |

## Findings

**1. WEIGHS. A is not neutral as drawn.** Paper A puts "That alone says nothing of whether the authority counts" under `after` alone, so it reads as a charge against whoever signed. Arch's condition 2 forbids it. Exactly these, all plain text, with no mark, color, icon or caveat on either:
- "By their dates, the one that authorizes is the earlier."
- "By their dates, the one that is authorized is the earlier."
- undetermined: `undetermined(...)`, "because their dates alone don't settle which of the two is the earlier".

"Is the earlier", not "came first": either may still lie ahead.

**2. WEIGHS. A is silent where Arch wants "undetermined".** In this order, for the two events of an `authorizes` link:
1. Either is `putOff`, `canceled` or `postponed`: nothing is said (agreed by Arch).
2. Either has `status === null`, `when === null`, or a governing attestation with `inText === false`: undetermined. The paper said nothing at all for these. (Status `null` isn't in Arch's list. It goes here because nobody can tell then whether the event was put off.)
3. Else by `compare`; anything but `before` or `after` is undetermined, a refusal too.
4. A governing `inText === null` on either: the order, with `dayDoubt(null)` once beside it.
5. An event at the other end that is waiting or unread: nothing more, since `otherEnd` already says so on that very line.
- A `precedes` link between the two changes none of this. The paper fell silent there. "Their dates alone don't settle" stays true, and that link stands there by itself with its source.

**3. A withdrawn event (Arch's condition 1): mostly nothing to draw, and it must stay so.** `attestationSeen` gives nothing of a withdrawn attestation and `relations_of_events` (substrate/time src/event-reads.ts:163-168) leaves out a link whose event isn't seen. So the link goes with the event. To say "undetermined" in its place would tell a reader that a link to something they can't see exists. Where only part of an event was withdrawn and no day is left, `when` is `null`: undetermined, by finding 2. Put this in pr.md, for Arch.

**4. Smaller and as true: no op is asked for A.** The paper asks `event_sequence` for up to 50 links and says nothing of the 51st. Both events are already read on the page (`KnownEvents`, or `names.event`), each `when` under the reader's own sight, and the paper needs them anyway for its guards. `sequenceRun` (event-reads.ts:476) orders by `order(a.when, b.when)`, which is `compare` of `found/civil-time` (substrate/time src/dates.ts:45). So call `compare` on them, as ui/published src/rules.ts:6 already does.
- No new ask, no bound, no waiting, no change of `LinksAsked`.
- package.json of ui/subjects gains `@civicsmith/found-civil-time`; pnpm-lock.yaml changes by that link alone.
- Rule 10 of ui/subjects/CLAUDE.md ("is `substrate/time`'s answer") would become untrue. Add: "At an 'Authorizes' link the page compares the two days it holds by `compare`, as that op does."
- `orderTold` stands beside `linkTold` and is called by `linksBeneath` and `linkRow`, never by timeline-joined.ts:129. Agreed. The comment at timeline-links.ts:56-58 stays true of `linkTold`; point it to `orderTold`.

**5. B: no second look at the same event.** The paper adds readings `told` and `toldRight` that ask `read_event` and `event_put_right` again. Use `namedWith` (ui/subjects src/parts.ts:287) for `own` and `right`, with `askChosen` for each entity as what stands beside.
- `own`: `entitiesOf(event)`. `right`: `was` and `now` of each one corrected. 20 each; more is said in one line.
- Make `beside` optional in the type, since old cases give `own` without it (event-put-right.test.ts:71).
- `chosenApart` does the rest: silent unless a name is shared, unread is said, nothing hinted of a hidden post.
- The three places (row, what was put right, one line under the heading for each one concerned) are right, and so is leaving the rows of a long timeline alone.

**6. C3 goes out (about 35 lines, `memory.naming`, the bounded `asks.source`).** It is there already: "Add another source" takes any passage of the paper with the same date, and the field's own help says "One of the sources of this event. Add another source to it first where none of them says it" (edge/words screens.ts:8851). The notice asks that the passage "can be chosen", and it can. *Tradeoff:* somebody who reads the help late fills in the name and the part again. Change that help to: "One of the sources of this event. Where none of them names whoever took part, add the passage that does first, by 'Add another source'."

**7. C2 without `memory.record` or `atOnce`.** Draw the sources as `choices: "plain"`, each with `restsOn`, then `wordsSaid`, then, once somebody is chosen, the sentence of finding 8. Words stand in a choice like this in `chooseSource` already (`sourceShown`). It is then said beside each source and before one is taken, which is more than the paper gives. `behind` brings the words by `namedWith` and `askWordsOf`, one ask for each passage that isn't a whole document. The key `recordOf` stays.

**8. WEIGHS (a named person). The sentences exist; use them.** `screen.person.name-not-found`, "None of their names was found in the words cited, as they were read", and `screen.person.name-untold`, "because it can't be told whether the words cited have one of their names" (screens.ts:7147). One fact reads alike on a person's page and here. The paper's "Initials, a title or an office may stand for them. Nothing here says that they do" goes out: it suggests, and the words stand there to be read. On the event's page the words are shown only where no name was found.

**9. `namesNobody` (about 25 lines): agreed, erring toward silence, with two corrections.**
- Fold as `hasStated` does (app/plane src/in-text.ts:282-300): "ß", "ø", "ł" and the like have to fold, and "ü" has to match "ue" too. By accents alone "Mueller" beside "Müller" would be told as lacking the name, which is untrue of a named person.
- A name with no word of two letters or more is "can't be told", never `true`.
- An attestation by one's own word or by a register's row: nothing is said. One with `passage: null`: can't be told.

**10. D: agreed, with its bounds.** Time's lane reads attestations under the caller's sight (src/searched.ts:252-292) and its hits carry `cites`. Keep "as far as you can see", and nothing where there is none. It can't be met from what the page holds: the notice's two others stood on other timelines. Use `HAPPENED` for the 20 and `named(..., { events })` for how they are told. No kind or day is compared and nothing is called the same: right.

**11. E: three places only.** `saysOf` with `partsIn`, `partRow`, `linkRow`. `passageNamed` goes out: some dozen other pages use it, and no notice speaks of them.

## Cases (test/timeline-told.test.ts, about 130 lines)
1. Vote of 14 September, signing of 1 September: the second sentence, at both ends and on its own page. The days turned round: the first. The two differ in nothing else. An `answers` link: nothing.
2. Undetermined: a month that holds the other's day; no day; governing `inText: false`; status `null`. Canceled, postponed, put off: nothing. `inText: null`: the order, with the doubt once.
3. A shared name: in the row, in what was put right (both), under the heading. Nobody else of the name: nothing.
4. `namesNobody`: "14 December 2026"; "Tobias Fenn, Harbour Master"; an alias; "Mueller" for "Müller"; another script; machine read; whole document; a unit that isn't the passage.
5. The form: words at each source, the sentence only once somebody is chosen, nothing chosen beforehand, the chosen record sent.
6. A document with two events: the one citing the passage first, each leading beside; none: nothing; unread: said.

Case 7 of the paper (no dot between two boxes) goes out: it proves the drawing of a dot.
**Old cases:** I searched for none by behavior beyond those the paper names. Before the first run, the builder greps ui/subjects/test for `which-source`, `attestation-` and `choices`, since the menu becomes a plain list.

## Decisions of the paper's section 6
1. Order told at every such link: agreed (Arch), in the words of finding 1; "that this alone says nothing of whether the authority counts" goes out of the ruling.
2. Put off or canceled: nothing. A day its words don't give: **overruled**, undetermined and said. *Tradeoff:* where another paper gives the same day, the page still says undetermined, because it can't see which day each source gives. That withholds an order and states none that is untrue.
3. No name found is told, nothing refused: agreed, by finding 8.
4. Asked anew, not kept: agreed.
5. Already recorded is listed, nothing called the same: agreed.
6. Told apart on the event's own page alone: agreed.

**Canon, for Arch.** The paper's fold under `e9kx2j`, but its third part reads: "at a link by which one event authorizes another, which of the two is the earlier by their dates, or that this is undetermined, in the same words whichever it is". The line in `s9p9w3`: agreed.
**Question 1** is answered. **Question 2** (`slice/breach-effects` `tellsOwn`, undoing.ts:53): I confirm the cause. It asks for the part, `direct`, not stale, and that the day is of that paper, never for words that name the office. Weighs, since a case states it of a government. Raise it for Port, as recommended.
**The flaw on `sequence`:** true of the code, weight 4. Nothing here calls it for a link now.
**Closes:** with this every report of njtpakgw0 is met. Part 2-2's second half is met by the existing form, its help and the sentence; pr.md says that plainly.
