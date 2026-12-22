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
7. A look on a lead is always recorded at the internet level, wherever the member looked (`arfq6z`). If they found the thing, they must name a document, a passage, a record or an address. With nothing to name they record "could not tell" or "part of it".
8. Each look on a lead needs the looker's words, and each share its reason. Limits: 100,000 characters for a lead, its locator or a looker's words; 2,000 for a reason.

**Expunging**

9. Any member who can read a lead can expunge its words, on one of the four grounds; likewise the words kept with a look. The canon names no narrower authority for this (Q6). Who looked, when and what was found stays.

**The log and the frontier**

10. A look is hidden whole when the member may not see one thing it names. If nobody else looked, the subject then reads "nobody looked", though someone in a hidden project did (`jkjtqp` settles it).
11. After a document is purged, a look at it stays and says the document was purged, but only if the document had been open to the whole team when the look was recorded; otherwise the look disappears for everyone (Q4).
12. The frontier gives no counts at the internet level, where leads are. Elsewhere a count stops at 10,000 subjects and says so. A page holds 200 items at most.
13. The frontier names each channel it could not read, so for as long as no package fills "nearby" or "proposed" places it says they were not considered.
14. Any member may write a lead, share it and record a look on it. The old code asked for the contribute capability (Q5).

## What other packages must change

| Package | Change | Why |
|---|---|---|
| `kernel/authority` | `positionReader` (`BELOW.md`, survey D), from which `LooksStart.joined` is filled. Until then the root answers `false`, and a shared lead is read by its author alone | an administrator's sight holds projects they never joined |
| `kernel/store` | `expunge` asks the litigation hold (already noticed: `5qbxm3`); `expungeWords` then gains its refusal | `9vk4q9` |
| `substrate/ties` | keep each derivation of an entity's connections with its result, the documents considered and whether it was cut short, one that found no pair included, and offer them in order to a reader | `arfq6z` asks one look per derivation; survey C T3 would leave this out, and `RULES.md` 1 forbids it |
| `substrate/entities` | nothing: `resolve` answers its caller | T3 |

What the contracts above this one must provide:

| Package | Owes |
|---|---|
| `intake/capture` | `appendLook` in the capture's transaction. For a capture that brought nothing in, the project the member was working in (`UnderFailedCapture`), else a hidden project's interest shows. The `link` source and, if it computes it, `adjacency`. Addresses normalized one way |
| `intake/acquisition` | looks for each extraction, indexing (under `derivation`), reader run and resolution attempt; the hand-over of ties' derivations with `carryLook`; the `held` sources at content and meaning and the `mention` source; the repair reader at content; `entered` and `trace` for captures, which `textStates` takes |
| `slice/operations` | authority readers for `sweep`, `watch`, `request`; `slice/following` for `follow` |
| `slice/assistant` | the reader for `run`; `carryLook` for each step, then `endRunLooks` once at the end; the `proposal` source |
| `slice/steps` | the reader for `step`, and a consumer of `answeredAfter` |
| `slice/case-signing`, `slice/understanding` | the readers for `ratification` and `objective` |
| `slice/case-preparation` | takes its subjects from the case and asks `subjectsLooked` and `textStates` as the preparer |

## Decisions, each with its tradeoff

- **D1. A caller in another scope hands its look over (`carryLook`), keyed by package and message; looks polls nobody.** Survey C T3. *Tradeoff:* each such caller keeps its own list of looks to hand over, against a scheduler consumer and a slot here for each source.
- **D2. The log, not the caller, decides whether a revisit is routine,** by the last look under the same authority. *Tradeoff:* two authorities finding one page unchanged write two first rows, against a visible sweep's rows depending on a hidden one's.
- **D3. `endRunLooks` computes a run's summary, one row for each level.** The old caller computed one row for the whole run and could store "never looked" for an empty run; `rrzspw` forbids storing that, so an empty run writes nothing. *Tradeoff:* up to four rows, against an absence that named no level.
- **D4. A row holds no free text.** A described subject's words, a lead's and a looker's are kept beside the log, so expunging them removes no row of it. *Tradeoff:* one more table and join.
- **D5. An answered look is a feed, not a listener.** Inquiry's tables are in another scope and could not join the transaction. An address looked for on the internet is answered by its capture among the documents; the old rule asked for the same level and missed this.
- **D6. The log's opening is kept as two instants, the first ever and the one since the last whole purge.** The first is exempt from purge, so "the record was purged" can be ruled out where nothing ever was.
- **D7. "Unreachable since" passes over looks our pacing held and application shells.** `de8atk` says "the earliest indeterminate look"; `d42v49` says the two are different facts. Where nothing was ever verified, it is the earliest such look of all.
- **D8. A shell is refused in every state but indeterminate,** `partial` included (`4wqggq`); the old check refused only `present`.
- **D9. The condition is the log's own few codes, or the code of the package that looked.** *Tradeoff:* a code outside the list is not checked, against a list every slice would have to change.
- **D10. A reference is a subject within its document.** *Tradeoff:* one name in ten documents is ten subjects, against a latest look that depended on documents the caller cannot see.
- **D11. Known subjects come through slots.** Looks is at level 0 and may read neither links, readings nor mentions.
- **D12. Lead and look ids are opaque; the old `LEAD-YYYY-MMDD-` form is not read.** Nothing is installed.
- **D13. `intake`'s outcome rules do not live here.** The old module turned a reading into looks; the package that reads now states the outcome, and the log refuses what cannot be claimed.

## Questions

All technical but Q4 to Q6, which change what a member sees or may do. The recommendation is followed meanwhile. None touches an unruled matter: a paused sweep is operations', and a file no scanner can clear reads here only as `held`, with the record's code. Which credential an outside AI program would carry (`2rav70`) does not arise.

- **Q1. `7senfn` lists nine authorities.** The contract adds four: a named request, a watched address, something followed, and a step of an inquiry. Each already directs a look elsewhere in the canon (`txwjk4`, `rrsk3k`, `arfq6z`). *Recommend* adding them to the entry.
- **Q2. `dwbk5b` (open): only looks on a lead can be read as a frontier at the internet level.** It described rows with no recorded subject. Every row now states one, so failed captures and a run's searches are read there too, each to whoever may see it. *Recommend* settling it so.
- **Q3. `qfja78` and `6wqsfr` (open).** A partial look names what was got when it can, and says nothing is named when it cannot; "no reader" is a condition of its own (T12). *Recommend* settling both so. `6b17e4` and `yg89h5` stay open: nothing here looks again by state, or plans.
- **Q4 (Bob's, by an earlier ruling). `arfayn` against K102.** The entry says a reference to a purged capture reads as purged. Bob approved the old module's text on 26 September 2026, by which such a row "stays withheld from every member", a purge being the team choosing to forget. The canon entry is later, and its sources do not name K102. *Recommend* item 11 above: the entry holds, except where the document was not open to the team.
- **Q5 (Bob's). Does writing a lead need the contribute capability?** `n87k5b` says it covers creating working material. *Recommend* no: a lead starts as a member's private note, and the substrate asks no capability of a member who asserts something.
- **Q6 (Bob's). Who may expunge the words of a lead or a look?** `etn4a5` says "the same authority as release and redaction", which for restricted material is its projects' owners. *Recommend* the author or looker, or an owner of a project it was shared with; the contract follows `substrate/organisations` (any named member who can read it) until he answers, since narrowing it needs a reader of a project's owners that `kernel/authority` does not yet offer.
- **Q7. `5d3t3q` against `5sa174`.** The first allows only a whole purge to remove from the log, the second expunging as well. D4 keeps both. An address or a reference that itself holds what may not be held is not reached. *Recommend* saying in `5d3t3q` that expunging removes the words kept with a row, never the row.
