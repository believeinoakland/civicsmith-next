# Contract of `slice/case-signing`

Written 22 December 2026 (harvest map §6 items 82, 208, 243, 309-367; survey E §1, §2.1, §2.7, §3 to §5, §7; `publication.md`, `published-changes.md`, `case-preparation.md`, `docket.md`, `projects.md`, `network.md`, `sources.md` for what each expects here). Contract only, type-checked; no test run. "Old" is the read-only repository: `ratification` and `publish-schedule`, by their requirements.

**In short.** The owner who prepared a case is told what their key will sign, signs once, and gives their password. The edition is published now, or at a time they set. Every check is made again right before it is public, and a source's withdrawal is asked about last. Until then nothing of it is public, and any owner may move or cancel a set time. Once it is public it can't be undone.

**Against the survey.** One act signs the case, its findings and their evidence (`28se92`), where the survey had two. Publishing at a set time is in the contract. What of a project's thinking would tell of a source is judged here, thing by thing, since `slice/projects` asks it.

## What a member would meet

### Settled, with the source
1. Only an owner signs, in their own session, with their own registered key and their password again, which the door asks for (`asksPassword` of `kernel/ops`); no administrator in their place, no assistant (`ben2x2`, `9exrp4`, `pgs9qk`, `5fms5n`). The key may be held by the device, by a security key, or by the browser under a passphrase. A passphrase is the ordinary way. The first two are advised once, where a key is registered, with what a passphrase risks, and not here (Bob, items 450 and 460).
2. One confirmation signs the edition, its findings and their evidence, and the owner sees first exactly what is signed (`28se92`, `g3tgmx`).
3. The checks are made before there is anything to sign, and a missing key is told then (`k69p2v`, `cg6zej`).
4. A set time is a local date and time. At it everything is checked again; if anything changed it isn't published, once, and the owners are told (`rab5ae`, `e4yyk8`). It is never early, and late rather than never (`f354y7`).
5. A litigation hold on the case, its project or anything the case carries stops what is published by schedule (`rab5ae`, `rtryvj`, `zvg7vw`; T7). It doesn't stop publishing at once.
6. A withdrawal waiting in the inbox stops the publishing, a scheduled one included (`jp8djv`).
7. Open requests for comment are shown, one line each, and hold nothing back (`havbwy`).
8. Who signed is kept for members; the public sees the key (`2dg6xp`; `publication.md` 5).
9. The rest of a hidden project's thinking stays closed unless its publisher chose otherwise, and what would tell of a source stays back (`hcfewr`, `98qhc1`).
10. A question a finding was divided from, not yet published, is named by nothing until it is (`eehfxf`, `zmshqf`).

### Decided by the session, with the tradeoff
11. **The signer is always the caller, and the owner who prepared the case.** `syxd9g` would let another participant deliver it. *Against:* an owner who is away can't have a colleague deliver their signature. The case's text names its publisher and carries their word on their ties (`case-preparation.md` 14).
12. **A hold that stands when the time comes stops the publishing for good; the case is signed again.** `rab5ae` says "stops ... while it stands", which could mean that it goes out when the hold ends. *Against:* one more signing. Otherwise a case could come out months later, on the day somebody releases a hold.
13. **No time can be set while a hold stands, or while nobody can say.** *Against:* an owner who knows the hold will end sets the time later. They can publish at once.
14. **A case with many files appears some minutes after its set time,** since its files are carried only then. *Against:* a newsroom's story may run first. A file once carried can't be taken back, so carrying ahead would leave a canceled case's evidence in the published store.
15. **What can't be read is tried again for 24 hours, then the publishing stops** (`PUBLISHING_TRIED_HOURS`). A change stops it at once. *Against:* it may come out hours late after a fault; the figure is chosen, not measured.
16. **A time the clocks skip or meet twice is refused.** The old code took the first. *Against:* one more choice, on one hour of two nights a year.
17. **Any owner may move or cancel a time,** not only the signer (`rab5ae`: "an owner"). *Against:* one owner can undo another's plan; who did it is shown.
18. **A large case being published can be stopped only by ending its hold** (`endHold`). *Against:* an owner has to know that. A cancel of its own would have to win a race against the commit.
19. **The widest choice any edition made for a project's thinking stands.** *Against:* once opened to the team it can't be closed by a later edition. The default is closed, so a later signing would otherwise shut the team out by omission.
20. **An owner judges, for each thing, whether it would tell of a source; what nobody judged stays back,** what was written since included, and all of it again when an edition withholds another source. *Against:* a long project takes a long reading, 200 things an act. Nothing but a reader can tell.
21. **A project that opens to the public judges first, then prepares again,** since what is opened stands in the signed text. *Against:* two preparations.
22. **A member who isn't an owner may ask the owners to sign a draft** (`askToSign`; `cg6zej` lists the act and no entry describes it). *Against:* one more item for owners.
23. **The time of signing is public by its day alone where the hour would tell when an unnamed source's material was in** (`tk2hrm`). Setting the case to publish the next day helps nothing if the page then says that it was signed at 3 pm on the first. *Against:* a reader is told less exactly when it was signed.
24. **No reason is asked for moving or canceling.** *Against:* the other owners aren't told why.
25. **Nothing here can be expunged,** since no words are kept. *Against:* the stop says which check failed and never what it found; an owner reads that afresh.

26. **Moving or canceling is refused when the signing changed since it was shown** (`SigningStamp`; `343836`). *Against:* an owner who acts from an old page reads again.
27. **An owner is warned when a set time falls on the UTC day an unnamed source's material came in** (`hourToldUntil`, `tellsHour`; `tk2hrm`), which in Oakland runs to 4 or 5 pm on the local day. Nothing is refused. *Against:* one more warning, and "the next day" is not always enough.
28. **Whether a thing tells of a source is read only by an owner who may read all of the case** (`yt47r5`). *Against:* another member can't see why something was kept back.
29. **A team's stake that can't be read holds no edition back:** the signed text states it (`rhyyaf`), and the public page shows it once it can. *Against:* that page may lack it for a while.
30. **Both items leave by the general "resolve",** and offer the acts. *Against:* an owner can put a stopped case away without acting.

31. **An observation whose member hasn't answered for this edition is signed at the level the last published edition showed** (`9xr2xx`; `case-preparation.md` 5a). *Against:* an owner signs a name whose member said nothing this time.

### Truly Bob's
None found. To tell him in a line: the contract has publishing at a set time, though item 82, his, put its building after the beta. Later entries lean on it: an owner whose unnamed source's material came in today is told to publish the next day (`tk2hrm`, item 363 (4) (a)). When its code goes in stays his (item 313).

## Choices of structure, with tradeoffs

1. **A prepared case names its signing;** there is no id of its own. *Against:* a case signed three times has three lines under one id, told apart by when.
2. **`SigningRef` makes each signing good once.** The same key over the same text gives the same signature, so a repeated request could otherwise revive a canceled signing. *Against:* one more value to pass back.
3. **Recorded, then carried, then committed.** The published record is the only mark that an edition is out; the rest is found from it. *Against:* a stopped signing can leave files in the published store, named by nothing (`publication.md` 3).
4. **The consumer reads for the signer while they are away** (`awayCredentials`), so a member's sight, and not the system's, judges their case. *Against:* a second package holds that power.
5. **One act for now and for later,** told apart by `at`. *Against:* both show the heaviest weight.
6. **`whatToSign` gives no text and no notices:** `readPrepared` has them. *Against:* the screen makes two reads.
7. **Two slots,** holds and open requests, since `slice/action` is above.
8. **No read of held references.** *Against:* an owner can't see that a link is waiting.
9. **Not pure,** though the brief says so: rows, ops, two consumers.

## What other packages must offer or change

**First, before the code**

| Package | Change | Blocks |
|---|---|---|
| `intake/sources` | `attributionOf` for a member away (asked by `case-preparation.md`). Its code has merged without it: it takes a session alone, and a test holds that a member away is refused | a set time, and a large case |
| `kernel/authority` | a project's stake, read for no caller (asked by `projects.md`) | `showStake` |

**Made with this contract**

| Package | Change |
|---|---|
| `slice/publication` | `SignedAct.signedAt` and `PublishedEdition.signedAt` are an instant or a day (`CaseMoment`), shown as given, `slice/public-read` included; `signing_misdated` judges a day by days (23) |
| `kernel/credentials` | `AwayCredentials` is given to this package too, to go on with what a member signed (words alone) |
| `slice/projects` | `thinkingOf` takes the materials whose source the case being composed withholds, and passes them to `OpenedReader.tellsOfSource`, so a judgment is held against the case being made. A read of the project passes none |

**Smaller**

| Package | Change |
|---|---|
| `slice/inquiry` | the question one was divided from, and those beside it, by question and for no caller. Until then taken from `chainOf` |
| `slice/looks` | the authority `ratification` is filled by nobody: no look is made at signing (T3) |
| `slice/projects` | whether a project's stake can be read, asked before the commit, so that 29 is seldom met |
| `slice/case-preparation` | `prepareCase` over a case signed and waiting voids it. The screen joins `signings`; nothing below can say it |
| `kernel/store` | removing a published file that nothing names (asked by `publication.md`) |

**What the packages above and beside do**
- The package that keeps litigation holds: `registerHolds`, answering at once whether a hold covers the project, the case or anything it carries (`focusOf` of `kernel/record` gives the projects of a document).
- `slice/action`: `registerOpenRequests`.
- `slice/network` and `slice/docket` need nothing: a week opens, and a newer edition is owed, from publication's own feed.
- The root: gives `away`, and `zone` (`found/jurisdictions`' `governingZone` over `kernel/instance`); binds `CASE_SIGNING_ITEMS`; starts this after `slice/case-preparation`.
- The screens: `readPrepared` beside `whatToSign`; that publishing is permanent, what a set time does, and that a large case appears later; no signing on a phone (`3hdj5a`); a key registered where `keys` is empty. `edge/words`: every code here.

**What blocks the code.** The first table, each for its own part, and the code of `slice/case-preparation`, `case-drafts`, `projects` and `inquiry`, contracts alone today. Signing at once, over stand-ins for those, can be written against publication as merged.

## Technical questions, each with the recommendation followed

- **T1. `rab5ae`, "while it stands".** *Read:* 12. *Recommend:* add "one that stands when the time comes stops it for good".
- **T2. `tk2hrm` and the time of signing** (23). *Recommend:* add that the page tells the signing by its day there, and to `wbh9js` a link.
- **T3. `y120j7`** speaks of a re-fetch at signing, of the parts of a page that an earlier copy stood in for. `readyEvidence` asks again only for timestamps and archived copies. This page first recommended retiring the entry; the check was found still to be called for (23 December 2026), and is owed: `../port/OWED.md`, "Slices".
- **T4. `6b2qe8`** doesn't name a set time, nor what would tell of a source. *Recommend:* add both, and link `28se92` and `rab5ae`'s neighbors by `wmxcpj`, which it has.
- **T5. `cg6zej`, "Ask an owner to sign"** has no entry of its own. *Recommend:* a rule beside `pgs9qk`: a member who has joined may ask the owners to sign a draft.
- **T6. `syxd9g`** lets a participant or the founder deliver a case. *Read:* a limit, which 11 keeps within. *Recommend:* leave it.
- **T7. `rab5ae` names a hold on the case or its project; `rtryvj` says nothing named in a hold is published on a schedule,** and `zvg7vw` lets one stand on an action or an entry. *Read:* the wider, `rtryvj`. *Recommend:* add to `rab5ae` "or on anything the case carries".

## Provisional

`vkf4bz` and `50fjkk` are provisional in the canon.
