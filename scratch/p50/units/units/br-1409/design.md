# Item 1409: e-mail addresses at the ways out (landing 0)

**Cut in two by Arch's order, 1 January:** this branch builds part 1 alone, with landing P1. Part 2 (item 1405) goes with P2 and is only drawn here, under its own heading at the end. Nothing of it is written in code.

Base 98c39d4d69. "Detail": what reads as a street address, a telephone number or an e-mail address.

## Each way out, by the type that carries it

| Way out | The type, and who reads it | Found today | After (part 1, or as said) |
|---|---|---|---|
| A case's own words | `CaseDocument`, by `textsOf` and `itsWords` (`contactsTold`) | phone, street; holds the case back | e-mail too |
| Words of a member that may repeat a document nobody looked through, in a copy for a reader outside | `cutByForm` | phone, street cut | e-mail too |
| Members' accounts in a case | `Observed.stated` (`contactsObserved`) | the same | e-mail too |
| File names in a case | `Stated.source.called.name`, a file in an archive (`nameFree`) | left out, unless itself public | e-mail too |
| Web addresses in a case | `origin`, `archivedCopy`, searches, the team's page (`originTold`, `archiveTold`, `addressFree`) | cut to the site, unless public there | e-mail too, `%40` and a sign-in name before the site among them |
| A draft shown outside | `DraftHeld.parts`, by `coverOf` | covered, but for `offices` | e-mail too |
| A docket entry's web addresses | `EntryCapture.origin`, `archived` (`withAddresses`) | cut to the site | e-mail too |
| A docket entry's words | `EntryBody`, by `wordsIn` (`ContactTold`) | the owner who signs is told | told of e-mail too |
| A letter's words, with the stake printed | `OutgoingFile.words`, `FaceLine` `stake` | nothing | **part 2:** the approver is shown each, and leaves it in or changes the words |
| A letter's documents | `OutgoingFile.exhibits` and `contestable`, called by `CalledOutside` | name and address left out | **part 2:** shown to the approver, who leaves each name in or takes it out. Until then an e-mail address in a name isn't looked for there |
| A packet | `Holds`, called by `CalledOutside` | name and address left out | **part 2:** goes whole |
| A document's own text, a register row, a carried table, a picture | `CoveredCopy`, `HomeDetail`, `RegisterExtract` | phone, street, or nothing | **not touched:** landings 2 to 5, by Arch's order |
| Exports: the team's copy, renderings | `slice/export`, `tool/team-copy` | a team's copy whole; of renderings titles with a digit | not touched (landing 5) |
| What an AI is given | inputs of a run | whole | not touched |

## The finder (`found/jurisdictions`)

`detailFinder(view, of?)`, a new item beside `contactFinder`, which stays as it is, since seven packages write its `is` into their refusals. It answers what that finds and each e-mail address, in order and apart.

**Whose own:** an address at the domain of an office or organization that the active profile names, or under it, is passed over. The domains come from the profile alone: the web addresses and the page (`source`) of its `pointers`, the web addresses of its `legal_organisations`, its `mixed_hosts` and the hosts of its `systems`, without "www.". An e-mail address that one of these gives counts by itself, and not its domain: an organization with a mailbox at a big mail provider would else make everybody's there its own.

*Why the profile alone:* the registry keeps no domain of an entity, and a domain read out of documents would hold a detail back for one member and not for another: that difference would tell of a paper that somebody may not see. The profile is the same for everybody. *Tradeoff:* a contractor's or a smaller agency's address is held back until a member lists it under the draft's `offices`. Keeping such domains belongs to landing 4.

**Who sees what:** the answer is the same whoever asks, since it goes by the text and the profile alone. So nobody learns by it of a paper that they may not see.

## Decided here (technical)

1. An address written out on purpose ("jane at example dot com") isn't found.
2. A name of a person, or of whom a case is addressed to, in a draft is still refused for a phone or a street alone; an e-mail address there is held back as the case is prepared.
3. `offices` of a draft takes e-mail addresses as it takes numbers; no form of a case changes.

No question for Bob.

## Part 2, for P2: a letter's writer is shown each detail (1405), drawn and not built


- `beforeApproving` answers `details`: each once, `{is, words, document}`; `document` is `null` for one in the words or the stake, and else the document that the file calls by a name or address with a detail in it, `words` being that name whole.
- `approveText` takes `details`: each with `stays`. One found and not given back, or one in the words that doesn't stay, is `detail_unsaid`: a detail in the words is taken out by the next version (`reviseText`), for an approval never changes words.
- The approval keeps the ids of the documents whose names stay, and no word of a detail, so nothing is added that an expunging must find. `Approval.unnamed` answers the others, worked out as it is read: a document that got such a name after the approval is left out too, and so is one in a letter approved before this.
- `calledOutside` loses `leftOut` and gives names whole. What protects a source (`877fx6`) and a private link stays.
- Each approver is asked at each approval; nothing is remembered from one to the next. *Tradeoff:* one click more after something moved.

**Who sees what:** the details of the words are read from the version as the call reads it, and are empty where its words are withheld. A document's name is asked by the call's own sight: of one it may not see `calledOutside` answers nothing, so no detail is listed and nothing says that one is hidden. That a letter can't be approved then is told already by `text_withheld`, and no more.

**Screen:** `ui/action`, the section "Approve" of a text (`src/text-approve.ts`, on Start and send and on Request records, which share it), in the form above the credit: a list of the details, each with "Leave it in" or, for a document's name, "Leave it in" and "Take it out"; beneath those in the words, that they are taken out by changing the letter. The approval below names the documents that the file doesn't call by name.

**Decided for it:** a name that was itself public is shown too, since 1405 says each one found. `renditions` of `FilingsStart` then has no use and goes, with its three places in `app/plane` and the tests' worlds. The record of what a letter's approval kept is one new column of `approval` (`named`, `NULL` for earlier ones).
