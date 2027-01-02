# Contract of `slice/content`

Written 22 December 2026 (harvest map §6 items 200-202, 294, 309-332; survey B §1, §2.2, §3 to §5, §7; `SURVEY.md` for the copies). Contract only, type-checked; no test run. "Old" is the read-only repository. The intake contracts were read as `claude/s-b6-intake` has them; the contract type-checks against `main`'s.

**In short.** A piece of content is a part of one captured document at an address computed from the capture, the part and how its text was made. It appears when somebody marks, types or cites it, is never rewritten, and still resolves after the document is read again. The package also holds members' own accounts, and the copies in which photos and members' documents travel in a case.

**The brief and the canon.** The covered and cleaned copies are made by `found/images` (`k8jkfx`, `xax8ex`), not `found/redaction`: redaction makes a document of its own, which is `intake/capture`'s act. So nothing here depends on the redactor.

## What a member would meet

### Settled, with the source
1. Nothing of a document can be cited or marked until its first reading ends, hours for a long scan (`x48v7a`, §6 item 325 (a)). What a part says can be typed meanwhile (decided, 14).
2. A part of a document whose text was not read can't be cited as text; the whole can (`0ndpa4`). A source cited and never captured can't be cited as a passage (`x25aa5`).
3. A place outside the document is refused with the figure (`5fyehr`); one that can't be checked is admitted and says so (`g89895`).
4. A typing starts empty, a machine's text is not offered, and its grade is undetermined until another member attests it (`m7stk4`, `yybfhc`, `j7dqx8`). It says who typed it (`aavje3`).
5. An attestation raises a leg to B at most and covers only its own place (`ccv46r`, `6k9gjx`). When a document is read again every attestation of its text goes stale, those of pages that did not change included (`jzrssh`).
6. Whoever sees a document sees every passage marked in it, one marked for a hidden project included, and never who marked it or for what, nor that anything cites it: a passage first cited and one first marked read alike (`2x4bv8`, `jgrw4q`). Since item 1423 a passage that runs of the assistant alone marked or cited, and that no member has marked, cited or attested yet, is listed and found only by whoever may see all that one of those runs had read.
7. "No newer version" is said only where the address's history was read, and of what the caller sees (`pr6j14`, `kjh8hf`). It is worked out on asking (`6qe22n`).
8. An observation is D, and one recorded in a hidden project is seen only there (`zqz560`, `wtjztg`).
9. Any member who can see a photo may withdraw another's mark, with a reason; covering staff needs a reason; a photo whose format can't be covered stops the signing; no AI looks at photos (`jbyp51`; Bob, K2108).
10. Every published photo leaves without its camera details, those with nothing to obscure too (Bob, K2248). Every document a member supplied is cleaned; the original stays in the team (`k8jkfx`).

### Decided by the session, with the tradeoff
11. **No name and no time for who marked a passage or a photo**, only that a passage was marked by a member or the assistant, and which photo marks are the caller's own, in every team. The old code named who marked a photo; `jbyp51` asks for a name only of who withdrew a mark, and that is given. *Against:* a member can't ask whoever marked it. Telling names except for hidden projects would itself tell of one.
12. **Attesting needs what the member compared, in words**, as the old code did (K1025). *Against:* one more field each time.
13. **A member may withdraw their own attestation**, with a reason. The canon is silent. *Against:* a finding can drop a letter on one member's act, though only on that member's own word. A typing has no withdrawal: the right one is typed beside it. *Against:* a wrong typing stays listed, and an attested one keeps its grade until its attester withdraws.
14. **Typing may begin while a document is still being read, or where nothing of it could be**, since a typing rests on no reading. *Against:* its place may go unchecked, which is said.
15. **The words of a passage are kept with it, up to 100,000 characters**, so a citation still shows them after a new reading (acquisition keeps no earlier text). *Against:* text stored twice for what is cited. Of a longer passage, once replaced, only the address and the digest stay. A passage longer than that can't be attested, since no answer shows a member all of it (`6k9gjx`): shorter parts are, each for itself. *Against:* a long document is never attested as a whole. A typing and an account hold 100,000 characters; a translation, 20,000.
16. **An observation is kept to the project it was recorded in**, whether that is hidden or not, and follows the project when it is hidden later. Its author opens it to the team; once they have left, a project owner may, as `72kdx3` has it for confidential material. *Against:* an author who leaves the project can no longer see their own account.
17. **An observation states how the member knows it, and whether it relays somebody who asked not to be named.** The name is not asked for. *Against:* nobody but the author can later say who it was; a source with an identity to keep belongs in `intake/sources`.
18. **An observation can be withdrawn by its author with a reason; its words are never changed.** What cites it is flagged, and it earns no letter from then on, as a withdrawn attestation raises nothing. *Against:* a finding drops on its author's act alone; a visit's testimony can be withdrawn while the visit stands, since a visit is never removed (`pygct7`).
19. **Marking a photo needs no contribute capability**, as withdrawing needs only sight (`jbyp51`). *Against:* a member who may only read can stop a signing by marking.
20. **Every picture file is a photo**, one fetched from a public site included, as in the old code. *Against:* a published chart saved as a picture must also be checked.
21. **A member's file that this copy later fetched itself travels whole.** Saved from the member's own browser, it is still the member's. *Against:* the same file may travel in two ways, by whether anyone fetched it.
22. **The cleaned copy is made as soon as a member's document is in use**, whether or not a case relies on it. Made only when a case asks, its state would tell whoever sees the document that one is being prepared (`2x4bv8`). *Against:* a second file stored for documents no case ever carries. A file that can't be cleaned (encrypted, with an embedded file or a video) can't travel, so under a relied-on finding the team follows `5xvd8y`; the reason is shown before anyone relies on it (`howItTravels`).
23. **A scanned page or a picture is shown as a picture; a page with text of its own is looked at in its safe view.** Nothing here draws such a page. *Against:* two ways to look at a page while typing.
24. **Likeness is the share of words in common, 0.7 or more**, the old figure, never measured here. *Against:* a short passage with one number changed reads C, "affected", which is meant. At most 20 newer copies are compared.
25. **A member's typing is never "not found" in a newer copy**, but undetermined, as a machine may have misread it there. *Against:* more notices that say "undetermined".
26. **The assistant must give the exact words of a passage it marks** (`4dhsem`), and gets no picture (`g4r999`).
27. **Photos and other files can't be attached to an observation.** A visit's are its own (`substrate/analysis`); elsewhere the photo is a document cited beside the account. *Against:* two acts.
28. **An archive travels with a file cut from it only where this copy fetched the archive, every file in it is known and in use, and none is a picture**; else the file travels whole without it, and the reason is shown. The old code refused such a file altogether (K2291 (2), "fail closed"); what must not leave is the original photo (Bob, K2248). *Against:* a reader can't check that the file came out of that archive.
29. **A file from an imported case is as one a member supplied**, since this copy did not fetch it: it is cleaned, and a photo is checked again (`k8jkfx`). *Against:* what the other team published whole travels here as a copy, with the original's fingerprint alone.
30. **An observation can be expunged like a document**: by a member who holds contribute and may see it, its author or not, on one of the four grounds (`9vk4q9`, `etn4a5`). *Against:* another member can remove one's account for good, under their own name.
31. **Translating is an act with an effect outside**, though nothing is kept: the words go to a provider and an account pays. `1952m5` then opens the full dialog stating that. *Against:* a dialog each time, for something Bob wants "on request".
32. **A in a newer copy is byte for byte, and B identical text** (`mvv1h5`): a change of case, spacing or a sign is C, "affected". *Against:* a notice for a passage that was only laid out anew.
33. **Only a member asks whether a passage stands in newer copies**, as `6qe22n` has it, not the assistant. *Against:* the assistant can't warn of it by itself.
- **What is covered in a document is decided by each case and only made here** (harvest map §6 item 417; the choices are in `../port/s-cover-hold-port.md`). A copy is kept for each set of places, and says nothing of which case asked. *Against:* a document in three cases may have three copies.

### Truly Bob's
34. **Q1. May a member read a captured document in their own language?** His ruling (V4, 4 October; `6mxbdz`) gives a machine translation, labeled, the original one tap away, for the *team's own writing*. It doesn't name captured documents, and nothing in the canon or his rulings was found that does. A notice in Spanish or Chinese is then closed to a member who doesn't read it.
    - **A. Yes, the same way:** passage by passage, on asking, labeled as a machine's, never kept, cited, quoted or published. *Cost:* the words go to an AI provider at somebody's expense, and a member may act on a mistranslation.
    - **B. No.** *Cost:* they need a teammate, or an outside tool with neither label nor keep-away.
    - *Recommend:* **A.** *Now:* A; B would be one refusal in `translateContent`.

## Choices of structure, with tradeoffs

1. **Observations are here, as bundles of a type of their own** (`thpndn`; acquisition's notes). `produced_by` names the author, which `substrate/analysis` reads for a visit; the words' file names nobody, and its digest is the capture that `slice/case-document` keys an observation by. *Against:* a second bundle type in the corpus. A withdrawal is a mark beside it, not a retired state: the record refuses to retire what is cited, and `1zq178` forbids citing what is retired.
2. **The level at which an author is credited is not kept here.** It is chosen for each case edition (`9xr2xx`) and holds for attested captures too, so `slice/case-preparation` keeps it. A row in the corpus naming a case would tell the team of a hidden project's draft. The canon links `51xhbz` and `qf5gjf` here through `thpndn` (T1).
3. **Content answers bounds, not a grade.** `earnedBy` gives `slice/basis`' own kinds, so the weakest-of rule is in one place; `ContentStanding.mayClaim` shows a member the same result.
4. **A document's reading is judged once.** Extents come from acquisition's `citedFacts`; `passageReader` is the one check `2kkwjm` names (survey B Q1), and no gate check is added.
5. **First reference in two steps** (`yzbt2r`): `cite` in the corpus, then the leg in its own scope.
6. **Staleness within acquisition's transaction, told to others by a feed** (`staleAfter`), since those who cite are in other scopes.
7. **What cites a piece is asked through a slot** (`registerCited`), answered under the caller's sight. Unfilled, `cited` can't be asked. *Against:* one more slot, against find joining two lists page by page.
8. **A portion's connection grade is worked out here from ties' connection.** Choosing the mention stays with ties. *Against:* it needs more of ties than it offers (below).
9. **Copies and pieces are kept by document, not by bytes.** The address names bytes, and the same bytes may have several homes (item 331 (e)), so every item that takes an address takes the document too, and an attestation in one home does not show or count in another. *Against:* a member who sees both homes attests twice, and a citation keeps two values. For copies likewise, as intake keeps everything, so marks on one document tell nothing of another that holds the same photo.
10. **No kind of item for the queue.** Notices about a cited passage belong to who holds the citation (`07z04q`), and a photo to be checked to the preparation of the case.
11. **Dropped from the old code:** the extent grammar (`found/passages`), typed cells (`cellsIn`), figures for statistics, the raw row contract, the testimony slot, the reading context, and `officeMetadataOf`, which acquisition's `besideText` answers.
12. **A stale piece can be the current reading's again**, where a document comes back to a chain it had. The mark stays, as stale is one-way (`10xrxj`); `current` says so, and such a piece can be attested anew. *Against:* two facts where one seemed enough.

## What other packages must offer or change

**Blocks part of the implementation**
- **`substrate/ties`**: a read of one connection by id, from one end, that tells whether that end's mention is a member's choice, its place, whether a choice lapsed (`jxdmhc`), and whether the document holds other mentions of the entity. `Connection.references` tells neither. Without it `portionEarns` can say only `undetermined`.
- **`kernel/record`**: `PassageReader` has no way to say "not citable yet". A passage cited by a substrate package while its document is first read is admitted as undetermined, against `x48v7a`. It needs one more answer, and `readPassage` a refusal. It has no word for a withdrawn observation either: `cite` refuses one, but a substrate package that cites an observation asks the record alone.
- **`kernel/store`**: capture, file safety and content each remove derived files that no row *of theirs* names, from one store keyed by digest. Two may hold the same digest. Either each has its own space, or the removal asks all three.

**Smaller**
- **`slice/case-document`**: an observation has no place to say that it relays an unnamed source, though `sourceWithheld` is read for a leg. And its check refuses a workbook whose copy is the file itself, which is right only where there was something to clean (`Carried.same`). `slice/publication` must accept such a copy too, though it equals the "original".
- **`intake/capture`**: `arrivalsOf`'s comment names its users; content is one more. Add content to `CaptureStart.forgetters`.
- **`found/passages`**: its comment has content register the check; the composition root does, with `passageReader`.
- **`substrate/policies`**: none; `memberAccounts` fits `TextOriginCheck`.

**What the packages above do**
- `slice/inquiry`: `cite`, then the leg, which keeps the document and the address; `earnedBy` and `portionEarns` for what a leg may claim; narrowing, its candidates and adopt or keep; fills `registerCited`; follows `staleAfter`; for each newer capture asks `survivesIn` for each reference and keeps only that a notice went.
- `slice/find`: `contentWhere`, which takes words matched against what members typed; `observationText`, registered with find by the root; indexes an observation's words from the record's feed, since acquisition's index holds captured documents alone.
- `slice/assistant`: fills `registerTranslator`, judging keep-away and the payer; marks with `markCitable`.
- The package that keeps litigation holds: follows `observationsExpungedUnderHold`, as capture's and sources' feeds.
- `slice/case-preparation`: `carry` until none waits, the archive only where `container` travels, then `readCopy`; `carriageLapsed` at signing and publishing, with `slice/publication`; the level of credit.
- The root: `passageReader` to the record, `memberAccounts` to policies.

## Provisional

- **`qjay4vwee`** (what happens to a redacted document's original, in the viewer): not touched. A redacted copy is a document like any other here.
- **`q8hrb1sck`, `qe69t5mq5`**: published editions; nothing here changes them.
- **`xsda2k`, `a6w5vr`, `pzyr5w`, `f37tfh`, `kgdkx4`**: provisional entries the contract follows.
- **Q1** above.

## Technical questions

- **T1. `2kkwjm` implements groups that are partly others'.** `660qhs` is inquiry's act; `51xhbz` and `qf5gjf` are case-preparation's and basis'; `gkmjxa`, `qe31gt`, `jxdmhc` are ties'; `ge2m5x`, `x3v5c1`, `07z04q`, `kmjrr7` are the citing owners'. *Recommend:* link those rules to them too, so that a change reaches them.
- **T2. `jbyp51`'s rules live in a screen's entry.** No rule entry states marks, withdrawal, or the format that stops a signing. *Recommend:* a rule beside `k8jkfx`, linked to this package.
- **T3. `cs2hcw`, `k45tzk`, `fvcb26`, `0yrydr`, `1kn3nb`, `j2yqj6` stay open:** surfaces, or other packages' work. None blocks this one.
- **T4. `t1nzme` and `zqz560` say nothing of taking an observation back.** *Recommend, and written:* 18; a line in `zqz560`.
- **T5. `yybfhc` says nothing of typing before a reading ends.** *Recommend, and written:* 14; a line in `x48v7a`.
