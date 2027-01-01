# The Timeline tells which of two linked events is the earlier, tells two of one name apart, and shows the words where a name isn't in them (njtpakgw0)

What was left of njtpakgw0, in `ui/subjects` and in the words of `edge/words`. No op is added and no contract changes.

- **The order at an "Authorizes" link** (part 5, and its "met again"). At both events, and on an event's own page, one plain sentence: "By their dates, the one that authorizes is the earlier", or "the one that is authorized". Where the dates can't settle it, that is undetermined and said so.
- **Two of one name** (2-3). On an event's own page what tells somebody from another of the name stands in the row of who took part, in "What was put right" after the one named before and the one named now, and under the heading for each one concerned.
- **Words that name nobody** (2-2, second half). In "Add who took part" the sources stand one under another, each with its words; once somebody is chosen, a source whose words have none of their names says so, and one of which it can't be told says that. On the event's page the same is told of each part that is recorded, the words beside it where no name was found. That the passage which names them can be chosen was met already by "Add another source", which takes any passage with the same date; the field's help now leads there.
- **Already recorded** (2-17). Once a passage is chosen in "Record an event", the events that rest on its document are listed, those that cite the very passage first, each opening beside the form.
- **No dot beside an "Undetermined" box** (2-9), in the three places of the notice: an item of a timeline, a row of who took part, a row of a link.

## Decided, as rulings (sessions, under Bob's delegation of technical questions; none of it his words)
1. **At a link by which one event authorizes another, the page says which of the two is the earlier by their dates, in the same words whichever it is, with no mark, color or caveat on either** (Arch #43). *Tradeoff:* a line more at every such link; somebody looking for trouble has to read it.
2. **Where the dates can't settle it, the page reads "undetermined":** the days overlap, one has none, its status isn't known, or the words cited were found not to give the day (Arch #43). *Tradeoff:* where another paper gives the same day it still reads undetermined, since the page can't see which day each source gives.
3. **Of an event put off or canceled nothing is said of an order** (Arch #43).
4. **The page compares the two days it holds by `compare` of `found/civil-time`, as `event_sequence` does,** and asks nothing more. *Tradeoff:* a "precedes" that a member cited between the two isn't taken into this line; it stands there as a link of its own.
5. **That none of somebody's names was found in the words cited is told as just that; nothing is refused and nobody is suggested.** *Tradeoff:* a passage that says "the Mayor" reads as lacking the name of whoever was mayor.
6. **One word of a name of two letters or more is enough for silence, unless it names nobody:** "of", "the", "de", "and", a title, "Jr." and "Inc." don't count, nor does a word of up to three small letters beside capitals ("van"). A word of three letters or fewer that stands only within a longer one ("Ann" in "planned"), a number, a machine-read passage, another script, a whole document or a place not read by itself can't be told. *Tradeoff:* a passage that has only initials, an acronym, a title or another spelling reads as having none of the names, which is so, with its words beside it; and a word many share ("City") still keeps silent.
7. **It is asked anew at each look and isn't kept.** *Tradeoff:* a case can't read it.
8. **What is recorded already from a document is listed, and none is called the same.** *Tradeoff:* minutes with forty votes list twenty and say that there may be more. Where the member sees none nothing is said; where the look was cut or failed, that is.
9. **Two of one name are told apart on the page of one event, twenty of those it names at most, and more is said;** not in the rows of a long timeline, which lead there.
10. **The grade of an event stands last in its line, after its documents,** so that what is undetermined follows with no dot. *Tradeoff:* the letter stands beside the document's name and not beside who took part.

## For Arch: a withdrawn event
Condition 1 names it among what reads "undetermined". An event withdrawn for the reader takes its link with it (`relations_of_events` leaves the link out), so there is no line on which to say it, and saying it would tell of an event that they can't see. Where a part alone was withdrawn and no day is left, it reads undetermined.

## Notices met
njtpakgw0, whole.

## Old cases changed
None. Searched in ui/subjects/test: `which-source`, `attestation-`, `choices`, `addParticipant`, form "who", `behind`, `own`, `authorizes`, the words of undetermined status and days, and lines counted by place. No old case reads the source menu that became a plain list: subjects.test.ts draws form "who" with no event chosen, and dates-and-links.test.ts asks only whether the button names its act. Outside ui/subjects the words of that field stand in edge/words alone.

## For the folds
- `e9kx2j`, "It must show": "on the page of one event, what tells somebody named there from another of their name; that none of the names of whoever took part was found in the words cited for it, or that this can't be told; at a link by which one event authorizes another, which of the two is the earlier by their dates, or that this is undetermined, in the same words whichever it is; and, before an event is recorded from a document, the events already recorded from it that the member can see."
  - Order: src/timeline-links.ts 83 (`orderTold`), called at 114 and src/timeline-own.ts 153. It does NOT tell an order at any other kind of link, or where events are chosen from a list; it doesn't say "late", and doesn't take a cited "precedes" into account.
  - Names apart: src/timeline-named.ts 175 (`apartOfCorrected`), 182 (`toldOfPart`), 225 (`concernedApart`). NOT on a timeline of several things, and NOT past the first twenty named.
  - Names and words: src/timeline-named.ts 140 (`hasAName`), 208 (`toldOfSource`). It does NOT say whom the words mean, look elsewhere in the paper, refuse anything or keep an answer; a person's own page doesn't tell it of their parts.
  - Already recorded: src/timeline-near.ts 31, 52. It does NOT compare kind or day, or look for the same event from another paper or on somebody's own word.
- `s9p9w3`, beside "a fact as what a document says of a person": who took part in an event is looked at too, as the page is read, and isn't kept. Same code.

## A flaw beside it, to be raised for Port (`slice/breach-effects` src/undoing.ts 53, `tellsOwn`)
"A document counts as an office's own by a participant in the part of author, sender or signatory, whatever words that part cites. A passage that gives only the letter's date makes it the office's, and a case may then state that the office undid its act. Should: by words found to lack every word of the office's name, and of its holder's, it is undetermined whose the document is."

A link to `found/civil-time` in package.json, tsconfig.json and pnpm-lock.yaml, that one alone.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5en3Cer3S7AAxNCyXrW
