# `slice/looks` (`7zf3ds`): the log of looks, leads, the missing look, the frontier

Contract: `packages/slice/looks/contract.ts`, 22 December 2026, no implementation. Corpus scope. Read with `RULES.md`, `../SURVEY.md`, `../BELOW.md`, survey C §2.1 and §7 T2-T4, T12. The account of the work is `looks-port.md`.

## What a member would meet that the canon does not state

For the coordinator to bring to Bob through `../SUMMARY.md`.

**Leads**
1. A lead shared with a project cannot be taken back. *Recommend:* keep; its participants have read it, and looks may rest on it.
2. A lead's words cannot be edited. The member writes another.
3. Only its author shares a lead, with a project they have joined, giving a reason. A participant it was shared with cannot pass it on.
4. A lead never shared is lost to the team when its author leaves: nobody else can read it, share it or have its words removed.
5. The assistant cannot read a member's private lead, even in that member's own run. It reads one shared with the project its run is over. (An AI credential's context does not say which member it acts for.)
6. Leads, and the looks made on them, are not in a team's full export, since an administrator would read them there. A team that moves loses them; the export names the tables. *Tradeoff:* privacy (`cntv9f`) over completeness on leaving.
7. A look on a lead is always recorded at the internet level, wherever the member looked (`arfq6z`). If they found the thing, they must name a document, a passage, a record or an address. With nothing to name they record "could not tell" or "part of it". Something kept only in a project's own work cannot be named: the log, which is team-wide, cannot reach it to ask who may see it.
8. Each look on a lead needs the looker's words, and each share its reason. Limits: 100,000 characters for a lead, its locator or a looker's words; 2,000 for a reason.
   - The member may say when they looked; it cannot be later than now. The look is ordered by that instant, and shows beside it when it was recorded.
   - The assistant cannot record a look on a lead, even one it is working. Its searches stand under its run, and the lead still reads as having no look on it until a member records one.

**Expunging**

9. Any member who can read a lead can expunge its words, on one of the four grounds; likewise the words kept with a look they can read. The canon names no narrower authority for this (Q6). Who looked, when and what was found stays.

**The log and the frontier**

10. A look is hidden whole when the member may not see one thing it names. If nobody else looked, the subject then reads "nobody looked", though someone in a hidden project did (`jkjtqp` settles it). That holds even for a document the record plainly holds, when a hidden project's run captured it: any other answer would tell the member so. A run's summary is read from the looks under it that the member may see.
11. After something is purged, every look that names it stays in the log and is withheld from every member and every assistant, whoever could see it before (`arfayn`, item 315). A member is not told that a purge explains the gap: the subject then reads as though that look had not been made, so it may read "nobody looked", and a lead whose only look found a purged document reads as having none. The words kept with such a look can still be expunged (item 16).
12. The frontier gives no counts at the internet level, where leads are. Elsewhere a count stops at 10,000 subjects and says so. A page holds 200 items at most.
13. The frontier names each channel it could not read, so for as long as no package fills "nearby" or "proposed" places it says they were not considered.
14. Any member may write a lead, share it and record a look on it. The old code asked for the contribute capability (Q5).
15. A capture that brought nothing in, asked for by a member working in no project, is read by the whole team: who tried which address, and when. Nothing in it names a document or project to fence it by (Q8).
16. Once something is purged, any member can have the words kept with looks that name it expunged, on one of the four grounds, by giving its id or its digest. They are never told whether there were any, nor whether that id was ever purged: the answer is the same. So nobody can show from it that words were removed; the tombstone, which the member is not shown, records it where they were.

## What other packages must change

| Package | Change | Why |
|---|---|---|
| `kernel/authority` | `positionReader` (`BELOW.md`, survey D), from which `LooksStart.joined` is filled. Until then the root answers `false`, and a shared lead is read by its author alone | an administrator's sight holds projects they never joined |
| `kernel/store` | `expunge` asks the litigation hold (already noticed: `5qbxm3`); `expungeWords` then gains its refusal for a lead or a look. By a purged thing it is never told: the words a hold keeps stay, and the answer is the same, or it would say that they, or the hold, are there | `9vk4q9` |
| `kernel/record` | a reader, through a package's hold, of whether an id was purged, and nothing more: whether it was then open to the whole team is no longer asked. Until then a purged document answers as one hidden, which withholds its looks from members rightly, and from the reads with no member too, and lets no words be expunged by a purged thing | `arfayn`; `heldAndVisible` answers never held, hidden and purged alike |
| `kernel/store` | keep, in each scope and exempt from purge, the instant a purge of the whole store last cleared it, and answer it | `LogOpened.since`: a purge runs in a live instance and tells no package, so looks cannot write the instant itself |
| `substrate/ties` | keep each derivation of an entity's connections with its result, the documents considered and whether it was cut short, one that found no pair included, and offer them in order to a reader | `arfq6z` asks one look per derivation; survey C T3 would leave this out, and `RULES.md` 1 forbids it |
| `substrate/entities` | nothing: `resolve` answers its caller | T3 |

What the contracts above this one must provide:

| Package | Owes |
|---|---|
| `intake/capture` | `appendLook` in the capture's transaction. For a capture that brought nothing in, the project the member was working in (`UnderFailedCapture`), else a hidden project's interest shows. The authority reader for `request`, its own and those of the package that keeps named requests (`registerNamedRequests`). The `link` source and, if it computes it, `adjacency`. Addresses normalized one way. `source_unreachable` as the condition of every look that could not reach its source, with the particular reason in the detail, since only that condition counts for "unreachable since". A capture made for a run, late or not, is recorded under the run by the assistant's class, or the scheduler's when pacing held it back |
| `intake/acquisition` | looks for each extraction, indexing (under `derivation`), reader run and resolution attempt; the hand-over of ties' derivations with `carryLook`; the `held` sources at content and meaning and the `mention` source; the repair reader at content; `entered` and `trace` for captures, which `textStates` takes. Every reading of a capture's text under `extraction` and its indexing under `derivation`, as the system's own look and never under the run or request that led to it, each stating how the capture stands after it: otherwise the state is stale, or shows that a hidden project asked |
| `slice/operations` | authority readers for `sweep` and `watch`; `slice/following` for `follow` |
| `slice/assistant` | the reader for `run`; `carryLook` for each step, then `endRunLooks` once at the end, and which bound stopped the run in its own account of it (`weerrh`), since a run that looked nowhere has no row to say so (`boundUnkept`); the `proposal` source, which still knows of a proposed subject once it is looked at |
| `slice/steps` | the reader for `step`, and a consumer of `answeredAfter` |
| `slice/projects` | the reader for `objective` |
| `slice/case-preparation` | takes its subjects from the case and asks `subjectsLooked` and `textStates` as the preparer |

## Decisions, each with its tradeoff

- **D1. A caller in another scope hands its look over (`carryLook`), keyed by package and message; looks polls nobody.** Survey C T3. *Tradeoff:* each such caller keeps its own list of looks to hand over, against a scheduler consumer and a slot here for each source.
- **D2. The log, not the caller, decides whether a revisit is routine,** by the last look under the same authority. *Tradeoff:* two authorities finding one page unchanged write two first rows, against a visible sweep's rows depending on a hidden one's. A consequence: where A finds a page, B then finds it gone, and A finds it again unchanged, A's return writes no row. The latest look is then A's first row, whose `revisits` and `lastSeen` say why it stands after B's.
- **D3. `endRunLooks` computes a run's summary, one row for each level.** The old caller computed one row for the whole run and could store "never looked" for an empty run; `rrzspw` forbids storing that, so an empty run writes nothing. *Tradeoff:* up to four rows, against an absence that named no level. A summary's state is worked out at each read from the looks the caller may see, so a hidden look neither shows in it nor makes it vanish; the cost is a read of the run's looks. So a look may join a run after it was summed up, as a paced capture does, and nothing is refused for being late; at a level the run had not looked at, it stands with no summary. A bound that stopped a run with no look is answered back to the caller, never dropped silently.
- **D4. A row holds no free text.** A detail's texts and a bound's name are codes, refused when they are not of a code's shape; that a code is no id or name is each package's promise, since the log cannot tell. A described subject's words, a lead's and a looker's are kept beside the log, so expunging them removes no row of it. *Tradeoff:* one more table and join.
- **D5. An answered look is a feed, not a listener.** Inquiry's tables are in another scope and could not join the transaction. An address looked for on the internet is answered by its capture among the documents; the old rule asked for the same level and missed this. A look handed over late is answered by a find already recorded, if that was made after it: steps' looks always arrive so.
- **D6. The log's opening is kept as two instants, the first ever and the one since the last whole purge.** The first is exempt from purge, so "the record was purged" can be ruled out where nothing ever was. The second is the store's own instant of the purge, so no restart or look moves it.
- **D7. "Unreachable since" counts only looks whose condition is `source_unreachable`.** This departs from the letter of `de8atk`, "the earliest indeterminate look": a look our pacing held, a shell, a text nobody could make out, a kind with no reader or a find nobody could name says nothing of reaching the source (`d42v49`). *Tradeoff:* a package that gives a condition of its own for an unreachable source is not counted. Where nothing was ever verified, it is the earliest such look of all.
- **D8. A shell is refused in every state but indeterminate,** `partial` included (`4wqggq`); the old check refused only `present`.
- **D9. The condition is the log's own few codes, or the code of the package that looked.** *Tradeoff:* a code outside the list is not checked, against a list every slice would have to change.
- **D10. A reference is a subject within its document.** *Tradeoff:* one name in ten documents is ten subjects, against a latest look that depended on documents the caller cannot see.
- **D11. Known subjects come through slots.** Looks is at level 0 and may read neither links, readings nor mentions.
- **D12. Lead and look ids are opaque; the old `LEAD-YYYY-MMDD-` form is not read.** Nothing is installed.
- **D13. `intake`'s outcome rules do not live here.** The old module turned a reading into looks; the package that reads now states the outcome, and the log refuses what cannot be claimed.
- **D14. A subject that came in after the log's opening reads "nobody looked" even where a trace of a look is held** (`t3e882` read by its letter, `8vc2p7`). *Tradeoff:* a sentence that is untrue of a hidden project's capture, against one that discloses it.
- **D15. The log refuses what its own conditions contradict** (`condition_misread`, `change_misread`), and a look under a run by anyone but the assistant or the scheduler (`run_not_theirs`). What `request` and `step` cover is a promise their packages keep: the log cannot tell a search from a request.
- **D16. Every assistant is refused a look that names a purged thing, one minted for the team too.** It has no member behind it, but members read what it writes. Only the scheduler's and the operator's calls are answered `Look.purged`.
- **D17. A look at a subject whose last look names something purged writes a row of its own,** even a routine revisit. Otherwise it would be counted on a row no member sees, and the live look would vanish with it. *Tradeoff:* one more row after a purge.

- **D18. Words kept with a look that names something purged are expunged by naming the purged thing** (`WordsItem.purged`), by any member, with one answer (`looks-expunge.md`). By the look's own id the answer would have to say that the look is there. By the lead alone, the words of a described subject or a reference looked for under any other authority, such as a step, would stay out of reach (a run's searches keep none: `arfq6z`). Limiting it to the looker would leave the words of an assistant, or of a member who left, with nobody to ask. *Tradeoff:* a member is not told whether anything was removed, and any member may remove words that nobody can read.

## Questions

*Settled on 22 December 2026 (harvest map §6 item 315; `FOR-BOB-level0-sorted.md`): Q1, Q2, Q3 and Q7 as recommended, and folded, so nothing here is provisional on them; Q4 the other way, by Bob's ruling K102 (item 11 above); Q5 no; Q6 any member who can read it. Q8, and whether leads travel in an export (item 6), are Bob's: the contract stays as it is until he answers.*

All technical but Q4 to Q6 and Q8, which change what a member sees or may do. The recommendation is followed meanwhile. None touches an unruled matter: a paused sweep is operations', and a file no scanner can clear reads here only as `held`, with the record's code. Which credential an outside AI program would carry (`2rav70`) does not arise.

- **Q1. `7senfn` lists nine authorities.** The contract adds four: a named request, a watched address, something followed, and a step of an inquiry. Each already directs a look elsewhere in the canon (`txwjk4`, `rrsk3k`, `arfq6z`). *Recommend* adding them to the entry. The contract is provisional on this until the entry is folded, which should come before its approval: "… a member's lead, an objective, a member's named request, a watched address, something followed, a step of an inquiry."
- **Q2. `dwbk5b` (open): only looks on a lead can be read as a frontier at the internet level.** It described rows with no recorded subject. Every row now states one, so failed captures and a run's searches are read there too, each to whoever may see it. *Recommend* settling it so. `readFrontier` does the opposite of the entry as it stands, so the contract is provisional on this too, and the fold should come before its approval: "At the internet level the frontier reads looks made on a lead, a run's searches and capture attempts at an address nothing is held for, each shown only to a viewer who may see why it was made."
- **Q3. `qfja78` and `6wqsfr` (open).** A partial look names what was got when it can, and says nothing is named when it cannot; "no reader" is a condition of its own (T12), refused with any state but "could not tell". *Recommend* settling both so. `6b17e4` and `yg89h5` stay open: nothing here looks again by state, or plans.
- **Q4 (Bob's, by an earlier ruling). `arfayn` against K102.** The entry says a reference to a purged capture reads as purged. Bob approved the old module's text on 26 September 2026, by which such a row "stays withheld from every member", a purge being the team choosing to forget. The canon entry is later, and its sources do not name K102. *Recommend* item 11 above: the entry holds, except where the document was not open to the team when it was purged.
- **Q5 (Bob's). Does writing a lead need the contribute capability?** `n87k5b` says it covers creating working material. *Recommend* no: a lead starts as a member's private note, and the substrate asks no capability of a member who asserts something.
- **Q6 (Bob's). Who may expunge the words of a lead or a look?** `etn4a5` says "the same authority as release and redaction", which for restricted material is its projects' owners. *Recommend* the author or looker, or an owner of a project it was shared with; the contract follows `substrate/organisations` (any named member who can read it) until he answers, since narrowing it needs a reader of a project's owners that `kernel/authority` does not yet offer.
- **Q7. `5d3t3q` against `5sa174`.** The first allows only a whole purge to remove from the log, the second expunging as well. D4 keeps both. An address or a reference that itself holds what may not be held is not reached. *Recommend* saying in `5d3t3q` that expunging removes the words kept with a row, never the row.
- **Q8 (Bob's). Who reads that a member's capture brought nothing in, when they were working in no project?** (Item 15.) The log records it (`arfq6z`), and it is not browsing, since the member asked the record to keep something; but it shows what they were looking for. *Recommend* the whole team, as with a capture that succeeds: others learn the address is dead. The other way is to show it to that member alone, or without their name.

## Entries met by what the contract leaves out

- `qrmz9n`: nothing here looks again by age. `SubjectLooked` keeps `lastVerified` where it was when a later look could not tell, and says a consumer never takes the later instant as the age of what was found. How long each state holds stays open (`6b17e4`).
- `82rer0`: the log lives in looks' own tables; no look is written into a bundle.
- `40jnx4`: a member's assessment of how a document arrived is `kernel/provenance`'s; there is no authority to record it under.
