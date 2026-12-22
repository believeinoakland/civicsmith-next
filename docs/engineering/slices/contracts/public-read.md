# The contract of `slice/public-read`

Written 22 December 2026 (harvest map §6 items 200-202, 309, 311, 313; survey E §1, §2.4, §3-§5, §7). A contract only, type-checked; no code and no test. "Old" is the read-only repository's `public-read`, and the identity half of its `setup.mjs`.

## Choices, with tradeoffs

1. **Two ways in, one set of answers.** The ops serve members, the assistant and strangers (`4j877t`). The door (`openPublic`) serves anyone with no admission at all, so a stranger's request never touches the head (`3a0xv6`). *Cost:* two entries to keep alike, held by one function for each page.
2. **Addresses are part of the contract.** `publicPath` is their only maker, and an address once served never changes, since cases and other teams' copies hold it (`15k68j`, `2xm2c4`). *Cost:* a poor choice at the build stays.
3. **Pages are data in one versioned format.** The edge draws them; directories and other teams' copies read the same data. `readPulledPage` is the one reader of another team's page, for `slice/import`.
4. **A page gives the signed text, not a parsed copy beside it.** The edge reads it with `readCaseDocument`. *Cost:* one parse more. It halves the page.
5. **No cache may answer for the door.** Otherwise a court order would not reach a copy kept on the way. A tag makes asking again cheap. *Cost:* every read reaches the team's copy.
6. **Files from outside are only ever downloaded,** never opened under the team's own address, where members sign in: a captured web page could carry a script. *Cost:* a reader can't view a PDF in place from its raw address; the page draws passages itself.
7. **The slug and the keys are copied into the published scope** by a consumer that runs when they differ, with the time of the copy shown (survey T6). *Cost:* a revoked key can look good for moments, until the firing after the next request.
8. **The key list holds owners' keys and every key that signed something published here.** The second half comes from the published record itself, so it needs no history of who owned what. It answers `tool/case-checker`'s request for past keys.
9. **The history of settings names administrators, and stands in the published scope,** marked for administrators only in an export. A package has one scope, and an act must be attributed (`xx89t3`). *Cost:* this is the one private thing in that scope. No public answer may hold it, and the build tests that with a planted name.
10. **Name, stake, logo and domain are `reversible`,** read off what the system enforces (`2044b9`): the same act sets them back. So none asks for a reason. Showing what the team says of itself has the same rung and an effect outside.
11. **The declared stake is kept here.** No package owned it, and `rhyyaf` needs it on everything published. A stake in one matter stays with its project, and comes here only once that project has published (`showMatterStake`), so a hidden project's is never held.
12. **Only what a team chose to show of itself is here.** What it keeps for its members needs a home of its own (below).
13. **The domain is asked through a function the composition root gives,** since `intake/fetch` is not on this branch. *Cost:* one adapter. It can become a dependency once fetch is merged.
14. **A feed is written here with words the edge gives,** as the checker's program is, so `19f91f` needs no exception.
15. **Whether a fingerprint was published is an answer, not a refusal** (`9wmqq4`).
16. **Not carried from the old surface:** `publishedmanifest` of the whole record (the list, the case files and the docket give it), `publicread` by a registered name (no reader fills it before the notices, which wait by item 82), the evidence block and record of actions (survey G K3: frozen into the edition), the credit page (its words are the edge's, `vd97x0`), and the formats of old editions.

## What a caller who may not see something is told

Every public answer is the same for every caller. A case prepared, hidden or half signed is `case_unknown`, like an id never drawn. A hidden project gives an empty list, and a question never published an empty page. A photo's original is `not_published`. A claimed domain that is not verified is never mentioned to the public. `showMatterStake` refuses a project with nothing published in the same way whether it exists or not.

## Refusals and limits a member or reader would meet that the canon does not state

For the coordinator, in plain words.

1. **A display name has at most 120 characters, on one line;** a declared stake at most 1,000; each text of what a team says of itself at most 10,000, with at most 50 items in its lists. (The canon says "as long or short as it likes" of why the team exists.)
2. **A logo is a PNG or a JPEG of at most 200 KB.** Hidden details in the picture, such as who made it, are removed.
3. **One failed check hides the domain** until the next one succeeds. The canon says an undetermined domain isn't shown. The timing is mine: a day after an answer, and after no answer in an hour, then less often. Nobody is told when a domain stops being verified; members see it in the settings.
4. **A domain that redirects counts as having no file.** So a team whose site sends `example.org` on to `www.example.org` must claim the second. The reason is given.
5. **A new name, logo or stake appears on cases already published too,** since it isn't part of what was signed.
6. **What a team says of itself can be taken off its page, but not out of the hands of those who read it.** If the members' version changes later, the public one doesn't until an administrator shows it again.
7. **The key list names nobody and doesn't say that a key's holder has left.** Saying so could tell readers that a member who signed a case by name has left the team. A former owner's key that wasn't revoked stays listed as good. *Cost:* that person could sign a forged case that the checker accepts. Asking whether its fingerprint was published shows the forgery.
8. **A revoked key can look good for a short time,** until the copy is refreshed after the next visit to the site. The list says when it was made.
9. **A revoked key that never signed anything published isn't listed at all.**
10. **Nothing records who reads the public pages, or how often.** The team can't learn it from Civicsmith.
11. **Evidence files always download;** they never open in the browser from their own address.
12. **The checker's program comes from the team being checked.** The page gives its fingerprint and version, so a careful reader can compare it with a copy from elsewhere. Nothing yet says where else to get one (question 5).
13. **If a team's copy moves to another address, links to its old address stop working,** unless whoever holds that address sends readers on.
14. **The feed shows a case's 100 newest docket entries;** the docket itself has them all.
15. **Pages of a list hold at most 100 items.**
16. **A domain is claimed as a plain name of a site,** with no path, port or number address.

## What other packages must change or offer

| Package | What |
|---|---|
| `slice/case-document` | **Three fields.** `team.name`, "as it names itself", puts a display name inside signed material, which `j4vjy6` forbids (question 1). The team's declared stake, and its stake in the case's matter, have no field, so the case file and complete edition don't carry them, against `rhyyaf` and `xn8hzq` (question 2). And `bas156` has the public page show an evidence package's risk tier (`11j3g7`), the record of the team's outward acts (`mdzrps`, `62dj9f`, `nnqd0j`), and for a finding against an office its criteria, condition, cause, effect and recommendation. The document has none of these, and this package can only show what is signed |
| `slice/publication` | A position in a list comes back from strangers, so say what a read does with one it never gave, or offer a parser: here it is `position_unknown`. The size of a file without reading a byte of it: `readPublishedFile` refuses any range of an empty file, and an extracted text can be empty |
| `tool/case-checker` | Its limit 3 can change. The team's list now has every key that signed something published, so a signature by a key not on a current list was not published by the team. *Recommend* "Did not recreate" where the list was made after the case was published (the list's first line has its date), and "in part" otherwise. Its form of the keys' text is used as it stands |
| `kernel/credentials`, `kernel/authority` | A reader of the accepted signing keys of members who own a project, without names, and of whether a key is revoked (`OwnerKeyReader`). `keyRoster` answers only a session. Until it is given, the list has only the keys that signed something published, with none marked, and says nothing is copied until the first run |
| the package that will keep "who your team is" | The members-only version of kinds, focus and why. `slice/bias` asks the same and recommends `kernel/instance`; I agree |
| `intake/fetch` | Nothing: `declareService` with `own`, and `callService`, do what `DomainAsker` asks. The team's own hosts must include `claimedHost` before the first check, so the reader of them is asked at each call |
| `slice/case-preparation` | Takes the case's point of contact from `publicAddressOf` |
| `slice/case-signing`, `slice/projects` | Call `showMatterStake` in the turn of a project's first publication, and at each change |
| `slice/case-drafts`, `slice/filings`, `slice/action` | Stamp with `stampRendering`; `teamIdentityOf` for what is sent |
| `slice/import` | Reads a watched docket with `publicPath` and `readPulledPage`, then verifies each entry itself |
| edge | One route to `readPublicPath` and `openPublic`; no cookie or credential read on it; answers never kept by a cache; files sent as `PublicFile` says, with sniffing off; the words of the pages, the feed (`FeedWords`) and the credit's page |
| `dist/bundler` | Builds the program and gives `CheckerBuild` with the release |
| composition root | `OwnerKeyReader`, `DomainAsker`, `OriginReader`, `CheckerBuild` |

## Canon

- Cited while provisional: `3a0xv6`, `e21jw9`. Of the undecided matters the task names, the contract touches none: a withheld source's grade is shown as the case froze it (`qbvmsv`).
- Folds to make: `3a0xv6`, that the published scope also holds the team's public face; `m167ak`, that the public door starts at no head; `tsdy52`, that the list also holds every key that signed something published; `y830vm`, question 3; `cjkatt`, that the package keeps the team's public face and answers from it too.

## Questions

1. **May a signed case hold the team's display name?** (`j4vjy6` against `slice/case-document`'s `team.name`; technical, as `j4vjy6` settles it.) *Recommend:* no. The field goes, the signed text and complete edition are headed by the slug, and the page puts the display name beside it. *Tradeoff:* a downloaded edition shows only the short name. A line to Bob is due, because `ff60cc` has all three forms headed by the team.
2. **Does the signed case carry the team's declared stake?** (`rhyyaf`, `xn8hzq`; what readers see.) *Recommend:* yes, both stakes as they stood at signing, and the page also shows them as they are now. Otherwise a case read away from the team's site doesn't disclose the stake.
3. **May an administrator declare the team's stake, and say who the team is?** (`y830vm`; technical.) That list ends "Nothing else is an administrator's" and has neither, while `2qtvrv`, `58segb` and `8b7npp` give both to administrators. *Recommend:* yes, and add both to the list.
4. **May the key list hold keys of past owners?** (`tsdy52` says "its owners'"; what readers see.) *Recommend:* yes, those that signed something published, or a sound case fails its check once its signer leaves. They are already public in the case.
5. **Where can a stranger get the checker other than from the team being checked?** (`qmqx5v`, `xkq190`; I found no entry.) *Recommend:* each release's program and its fingerprint are also published on civicsmith.org, and the page links there. It is a shared service of the stewards, so Bob decides.

Questions 2, 4 and 5 change what readers see. The coordinator should judge whether Bob's rulings settle 2 and 4, as I think they do.
