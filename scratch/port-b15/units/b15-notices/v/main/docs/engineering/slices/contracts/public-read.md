# The contract of `slice/public-read`

Written 22 December 2026 (harvest map §6 items 200-202, 309, 311, 313; survey E §1, §2.4, §3-§5, §7). A contract only, type-checked; no code and no test. "Old" is the read-only repository's `public-read`, and the identity half of its `setup.mjs`.

## Choices, with tradeoffs

1. **Two ways in, one set of answers.** The ops serve members, the assistant and strangers (`4j877t`). The door (`openPublic`) serves anyone with no admission at all, so a stranger's request never touches the head (`3a0xv6`). *Cost:* two entries to keep alike, held by one function for each page.
2. **Addresses are part of the contract,** and listed on `publicPath`, their only maker: the team's page at `/`, everything else beneath `/public`, so no member's screen meets one. An address once served never changes, since cases and other teams' copies hold it (`15k68j`, `2xm2c4`). Any page is also had as data, at `publicDataPath` (`as=data`). *Cost:* a poor choice stays, so the list is worth a look before approval.
3. **Pages are data in one versioned format.** The edge draws them; directories and other teams' copies read the same data. `readPulledPage` is the one reader of another team's page, for `slice/import`.
4. **A page gives the signed text, not a parsed copy beside it.** The edge reads it with `readCaseDocument`. *Cost:* one parse more. It halves the page. A docket's page has both, as `slice/publication` gives them, so it is bounded: 100 entries or 8 MB, whichever comes first, and the reader takes the same.
5. **No cache may answer for the door.** Otherwise a court order would not reach a copy kept on the way. A tag makes asking again cheap; it stands for the data, and the edge adds its release for what it draws. *Cost:* every read reaches the team's copy.
6. **Files from outside are only ever downloaded,** never opened under the team's own address, where members sign in: a captured web page could carry a script. *Cost:* a reader can't view a PDF in place from its raw address; the page draws passages itself.
7. **The slug, the owners' keys and what is revoked are copied into the published scope** by a consumer that runs when they differ (survey T6). Each is judged by itself, so one that can't be told holds back no other. *Cost:* a revoked key can look good for moments, until the firing after the next request.
8. **The key list holds the keys of owners of projects that have published, and every key that signed something published here.** The second half is read from the published record at each answer, so it needs no copy and no history of who owned what. It answers `tool/case-checker`'s request for past keys. The first is narrower than `tsdy52`'s "its owners'": with every owner listed, a key that comes or goes would tell a stranger that an unpublished project was begun, handed over or left (`yw3b6b`; question 6).
9. **The history of settings names administrators, and stands in the published scope,** marked for administrators only in an export: who set each name, stake, logo and domain and when, earlier names, accounts withdrawn from the page, and domains never verified. A package has one scope, and an act must be attributed (`xx89t3`). *Cost:* this is the one private thing in the scope strangers are answered from, which `slice/publication` keeps free of any member's name. Only this package's own care holds it back: no public answer may hold it, and the build tests that with a planted name. The fold of `3a0xv6` below says so, so that whoever approves it knows.
10. **Name, stake, logo and domain are `reversible`,** read off what the system enforces (`2044b9`): the same act sets them back. So none asks for a reason. Showing what the team says of itself, and declaring its stake, have the same rung and an effect outside (`1952m5`): a disclosure once read can't be unread, so each opens the full dialog. The name, logo and domain are labels that disclose nothing, and state none.
11. **The declared stake is kept here.** No package owned it, and `rhyyaf` needs it on everything published. A stake in one matter stays with its project, and comes here only once that project has published (`showMatterStake`), so a hidden project's is never held. Every page that gives a case has it, and says when it was never told rather than "none".
12. **Only what a team chose to show of itself is here.** What it keeps for its members needs a home of its own (below).
13. **The domain is asked through a function the composition root gives,** since `intake/fetch` is not on this branch. *Cost:* one adapter. It can become a dependency once fetch is merged.
14. **A feed is written here with words the edge gives,** as the checker's program is, so `19f91f` needs no exception.
15. **Whether a fingerprint was published is an answer, not a refusal** (`9wmqq4`).
16. **Not carried from the old surface:** `publishedmanifest` of the whole record (the list, the case files and the docket give it), `publicread` by a registered name (no reader fills it before the notices, which wait by item 82), the evidence block and record of actions (survey G K3: frozen into the edition), the credit page (its words are the edge's, `vd97x0`), and the formats of old editions.

17. **A finding's page leaves out an edition where an order withholds that it has the question,** and every question's page says alike whether any edition is so withheld. Listing it would tell what the order withholds; leaving it out in silence would be false (`0dzqr5`).
18. **A feed's ids are digests, not addresses,** so a copy that moves doesn't send every entry again.

## What a caller who may not see something is told

Every public answer is the same for every caller. A case prepared, hidden or half signed is `case_unknown`, like an id never drawn. A hidden project gives an empty list, and a question never published an empty page. That page is the same for a question in an edition a court order withholds. A photo's original is `not_published`. A claimed domain that is not verified is never mentioned to the public. `showMatterStake` refuses a project with nothing published in the same way whether it exists or not.

## Refusals and limits a member or reader would meet that the canon does not state

For the coordinator, in plain words.

1. **A display name has at most 120 characters, on one line;** a declared stake at most 1,000; each text of what a team says of itself at most 10,000, with at most 50 items in its lists. Only the stake and why the team exists may have more than one line. (The canon says "as long or short as it likes" of why the team exists.)
2. **A logo is a PNG or a JPEG of at most 200 KB.** Hidden details in the picture, such as who made it, are removed.
3. **One failed check hides the domain** until the next one succeeds. The canon says an undetermined domain isn't shown. The timing is mine: a day after an answer, and after no answer in an hour, then less often. Nobody is told when a domain stops being verified; members see it in the settings. Asking again too soon, while Civicsmith leaves the site alone, asks nothing and changes nothing; the answer says until when. If the copy's own address changes, the domain is hidden at once, until its file names the new one.
4. **A domain that redirects counts as having no file.** So a team whose site sends `example.org` on to `www.example.org` must claim the second. The reason is given.
5. **A new name, logo or stake appears on cases already published too,** since it isn't part of what was signed.
6. **What a team says of itself can be taken off its page, but not out of the hands of those who read it.** If the members' version changes later, the public one doesn't until an administrator shows it again.
7. **The key list names nobody and doesn't say that a key's holder has left.** Saying so could tell readers that a member who signed a case by name has left the team. A former owner's key that wasn't revoked stays listed as good. *Cost:* that person could sign a forged case that the checker accepts. Asking whether its fingerprint was published shows the forgery.
8. **A revoked key can look good for a short time,** until the copy is refreshed after the next visit to the site. Where Civicsmith can't tell whether a key was revoked, the list says so.
9. **A revoked key that never signed anything published isn't listed at all.**
10. **Nothing records who reads the public pages, or how often.** The team can't learn it from Civicsmith.
11. **Evidence files always download;** they never open in the browser from their own address.
12. **The checker's program comes from the team being checked.** The page gives its fingerprint and version, so a careful reader can compare it with a copy from elsewhere. Nothing yet says where else to get one (question 5).
13. **If a team's copy moves to another address, links to its old address stop working,** unless whoever holds that address sends readers on.
14. **The feed shows a case's 100 newest docket entries;** the docket itself has them all.
15. **Pages of a list hold at most 100 items.**
16. **A domain is claimed as a plain name of a site,** with no path, port or number address.

17. **A domain's file over 16 KB counts as not the file.**
18. **Members see only the 20 latest checks of a domain.**
19. **The key list leaves out an owner whose projects have published nothing** (question 6). So a notice signed by such an owner can't be checked against the page.
20. **A page of a list can hold fewer than 100 items,** where they are long. A single docket entry so large that its page passes 8 MB can't be read by another team's copy, which says that it could not read the docket.
21. **Where a court order withholds which questions an edition has, a finding's page doesn't list it,** and says only that some published edition is withheld. The case's own page says which order.
22. **Declaring a stake opens the full dialog,** since it can't be taken back from those who read it.

## What other packages must change or offer

| Package | What |
|---|---|
| `slice/case-document` | **Three fields.** `team.name`, "as it names itself", puts a display name inside signed material, which `j4vjy6` forbids (question 1). The team's declared stake, and its stake in the case's matter, have no field, so the case file and complete edition don't carry them, against `rhyyaf` and `xn8hzq` (question 2). And `bas156` has the public page show an evidence package's risk tier (`11j3g7`), the record of the team's outward acts (`mdzrps`, `62dj9f`, `nnqd0j`), and for a finding against an office its criteria, condition, cause, effect and recommendation. The document has none of these, and this package can only show what is signed |
| `slice/publication` | A position in a list comes back from strangers, so say what a read does with one it never gave, or offer a parser: here it is `position_unknown`. The size of a file without reading a byte of it: `readPublishedFile` refuses any range of an empty file, and an extracted text can be empty. Every key that signed something published, asked cheaply, since the key list reads it at each answer. Whether any edition is now withheld whole, or in what names its questions, without walking every case (`someWithheld`). And say of `signaturesOf` that its keys and question ids tell what an order may withhold: here such a signature is withheld |
| `tool/case-checker` | Its limit 3 can change, though not by dates. The list has every key that signed something published, read as it stands. So where the reader took the list after they had the case, a signer's key that isn't on it means that the team did not publish the case. *Recommend* that the checker ask or say which came first, and answer "Did not recreate" only then. The earlier advice, to compare the list's date with the case's, is withdrawn: a forger chooses the case's date. A key whose revocation can't be told has a comment line above it, which the checker passes over; it may want a form of its own |
| `kernel/credentials`, `kernel/authority` | A reader of the accepted signing keys of members who own any of the projects it is given, without names, and of whether a key is revoked (`OwnerKeyReader`). `keyRoster` answers only a session. Until it is given, the list has only the keys that signed something published, none known to be good or revoked, and says so |
| the package that will keep "who your team is" | The members-only version of kinds, focus and why. `slice/bias` asks the same and recommends `kernel/instance`; I agree |
| `intake/fetch` | Nothing: `declareService` with `own`, and `callService`, do what `DomainAsker` asks. The team's own hosts must include `claimedHost` before the first check, so the reader of them is asked at each call |
| `slice/case-preparation` | Takes the case's point of contact from `publicAddressOf` |
| `slice/case-signing`, `slice/projects` | Call `showMatterStake` in the turn of a project's first publication, with `null` where none is declared, and at each change |
| `slice/case-drafts`, `slice/filings`, `slice/action` | Stamp with `stampRendering`; `teamIdentityOf` for what is sent |
| `slice/import` | Reads a watched docket with `publicDataPath` and `readPulledPage`, then verifies each entry itself |
| edge | One route to `readPublicPath` and `openPublic`; nothing else of its own beneath `/public`; its release beside the tag of what it draws; no cookie or credential read on it; answers never kept by a cache; files sent as `PublicFile` says, with sniffing off; the words of the pages, the feed (`FeedWords`) and the credit's page |
| `dist/bundler` | Builds the program and gives `CheckerBuild` with the release |
| composition root | `OwnerKeyReader`, `DomainAsker`, `OriginReader`, `CheckerBuild` |

## Canon

- Cited while provisional: `3a0xv6`, `e21jw9`. Of the undecided matters the task names, the contract touches none: a withheld source's grade is shown as the case froze it (`qbvmsv`).
- Folds to make: `3a0xv6`, that the published scope also holds the team's public face, and with it the history of its settings, which names administrators and which no public answer may hold; `m167ak`, that the public door starts at no head; `tsdy52`, that the list also holds every key that signed something published, and of owners only those whose projects have published; `y830vm`, question 3; `cjkatt`, that the package keeps the team's public face and answers from it too.

## Questions

1. **May a signed case hold the team's display name?** (`j4vjy6` against `slice/case-document`'s `team.name`; technical, as `j4vjy6` settles it.) *Recommend:* no. The field goes, the signed text and complete edition are headed by the slug, and the page puts the display name beside it. *Tradeoff:* a downloaded edition shows only the short name. A line to Bob is due, because `ff60cc` has all three forms headed by the team.
2. **Does the signed case carry the team's declared stake?** (`rhyyaf`, `xn8hzq`; what readers see.) *Recommend:* yes, both stakes as they stood at signing, and the page also shows them as they are now. Otherwise a case read away from the team's site doesn't disclose the stake.
3. **May an administrator declare the team's stake, and say who the team is?** (`y830vm`; technical.) That list ends "Nothing else is an administrator's" and has neither, while `2qtvrv`, `58segb` and `8b7npp` give both to administrators. *Recommend:* yes, and add both to the list.
4. **May the key list hold keys of past owners?** (`tsdy52` says "its owners'"; what readers see.) *Recommend:* yes, those that signed something published, or a sound case fails its check once its signer leaves. They are already public in the case.
5. **Where can a stranger get the checker other than from the team being checked?** (`qmqx5v`, `xkq190`; I found no entry.) *Recommend:* each release's program and its fingerprint are also published on civicsmith.org, and the page links there. It is a shared service of the stewards, so Bob decides.

6. **Does the key list leave out owners whose projects have published nothing?** (`tsdy52` says "its owners'"; `yw3b6b`; what readers see.) *Recommend:* yes, as the contract now has it. Otherwise a stranger who looks daily can tell that an unpublished project was begun or changed hands. *Tradeoff:* a notice signed by such an owner can't be checked against the page.

Questions 2, 4, 5 and 6 change what readers see. The coordinator should judge whether Bob's rulings settle 2 and 4, as I think they do.
