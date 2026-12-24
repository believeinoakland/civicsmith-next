# Contract of `intake/fetch`

Written 22 December 2026 (harvest map §6 items 285-291, 309-311, 313; survey A §1, §2.1, §2.2, §4). Contract only, type-checked; no test run. Brought up to date the same day with items 337, 341, 343, 345 and 348, when every request went over to the team's own browser (`../port/fetch-browser-port.md`). "Old" is the read-only repository.

## Refusals and limits a member would meet that the canon does not state

For the coordinator to bring to Bob.

**Addresses**
1. An address given as a number, or carrying a name and password, is refused. An address, in whichever scheme it was given, is fetched over `https` where its site offers it, and over `http` only where it offers none; the copy then says that the connection was unprotected, and is graded no higher than an archive's (item 348).
2. A fetch follows at most ten redirects. Signed in, it stops at one that leads to `http`.
3. Nothing is fetched from the team's own addresses. While Civicsmith cannot read which those are, nothing is fetched at all.
4. An address whose name is kept for private networks or special use (ending in `.internal`, `.lan`, `.home.arpa` and the like) is refused, and so is any name that leads to a private address when it is asked.

**Pace**
5. The founder may set a host's pace to at most 60 requests a minute; the team's own setting for every host has the same ceiling. The canon sets no ceiling, but says the pace is a person's.
6. A wait of over eight seconds for a host is a refusal that names the time to come back.

**Whose act**
7. If Civicsmith has never seen a member's browser, a scheduled fetch in their name is refused until they next capture an address, give or withdraw a login, ask for a timestamp or an archive save, or set up or take over something scheduled. Voting, citing or only looking does not mend it. It should be rare: setting up the schedule is itself such an act.
8. An administrator's pause of unattended fetching does not stop two things: a fetch that only finishes what a member asked for in their own session (the package that keeps the act says so), and timestamps and archive saves still owed for documents already captured.

**Sign-ins** (`browser.md` holds what the browser itself settles)
9. A member signs in on the source's own page, by its own box or with a key, in the team's browser, and is remembered there for themselves alone. Nobody else's sign-in serves them, an account of the team's included.
10. Only a member who may contribute can sign in to a source, or use the team's account. No one is told that another has a sign-in, administrators included.
11. Any member who may contribute can give up the team's account at a site, which forgets it in every member's browser. They are not told how many there were.
12. If the source charges, whoever signs in says so, for themselves, and each use is refused until they have been shown that statement. Civicsmith cannot learn the price itself.
13. A sign-in made on a page serves the source's other hosts too, as its own cookies say. A box's answer or a key serves one exact host.
14. The assistant may use a sign-in when its member directs it to, in this run, from the member's open page, for 15 minutes at a time. It never signs in, and is refused wherever the member states a charge.
15. A sign-in is used only by the member whose request it is.
16. A sign-in is never used over `http`.

**Rendered pages**
17. A page that moves itself to an address the sweep or request does not cover is refused, and not followed. Ten pages are rendered at once; there is no limit by the day.

**Google Drive**
18. A folder is refused, and so is a Drive address of an unknown form.

**The member's own browser**
19. A fetch begun there must be handed over within an hour. After that the member uploads the file like any other.
20. It is refused until all three costs were shown (below).

**Timestamps and archive saves**
21. If every timestamp service fails, Civicsmith tries again after an hour and after a day, then leaves it as failed. A member may ask again at any time. Waiting because of Civicsmith's own pace does not count as a try.
22. For material a person gave, a second timestamp is asked for at 03:00 UTC after its day has ended (item 343). No public archive is asked to save something that was only ever uploaded, fetched with a login, brought from an archive, cut from a captured archive file, or made in person. If the same bytes were also fetched openly from the source, it may be asked.
23. The team has one setting for archive saves, on until an administrator turns it off (K1888, item 315; `2vvmf0`, `y830vm`). The capturing member may choose either way for one capture. A capture nobody was there to choose for, as a sweep's, follows the setting. Turned off, it also ends the saves still owed by the setting alone; turned on, it asks for none of what was captured before. A capture whose waiting save ended so says it, with when (`team_turned_off`, `archiveSaveEnded`), apart from one that was never to have a save. Nobody is sent a notice: a member sees it where the capture's attestations are shown.

## The fetch from a member's own browser (`qpt20g`), designed

| What the canon asks | Answer in the contract |
|---|---|
| One act, never unattended | `beginOwnBrowserFetch`, admitted to a member's session only. The assistant can offer the step and never begin it |
| How the device hands the bytes over | The address opens on the member's own device and network. The bytes come back into the member's signed-in page in one of three ways: read by that page, where the source allows it; a file the member saves and drops in; or a tool installed in their browser |
| What the hop attests | Only that this member says these bytes came from this address. It is stated, bound by nothing |
| What grade it may reach | That of received material: the member's own letter under the computed ceiling (`hdyjxk`, `52ezj9`), never a fetched grade. A later direct fetch of the same bytes, or an archive's copy, stands beside it |
| What it costs the member, stated first | The source sees their network address and when they asked; it sees what their browser is signed in as; the record names them as the one who brought it. The act is refused unless all three were shown |

A web page cannot read another site's bytes unless that site allows it. That is a rule of every browser, and it is why the saved file and the tool exist. The ticket is no credential: a tool gives the bytes to Civicsmith's open page, never to Civicsmith directly, because no token in a member's name may reach it (`ync1qf`).

The same act serves private platforms (`129dhy`), so it is not limited to addresses that refused first.

## Choices, with tradeoffs

1. **No caller directs a fetch by a parameter.** The package that keeps a request, sweep, follow or run answers whose it is and which addresses it covers. *Cost:* four slots; nothing of a kind is fetched until its slot is filled.
2. **One function tries the routes in the canon's order** (`fetchAddress`), so what was tried and what comes next always travel with a refusal. *Cost:* less control for the caller; `routes: "publisher"` is the one narrower choice.
3. **What was tried speaks of this fetch alone.** Earlier tries by others would show that someone looked. For the same reason `archiveRows` does not tell when a row was read, and signed-in fetches are left out of `reachabilityOf` and of the attempts. Two inferences are left: an archive copy offered at a member's first refusal means the address had failed before, and rows answered while the archive is held, or at once, may mean it was asked about before.
4. **The gap after a request is drawn when it is admitted**, so asking without booking answers exactly. The old peek drew a new random gap each time.
5. **A Drive file of unknown kind is asked for as it was uploaded.** The old code refused it, yet it is how public bodies share PDFs.
6. **Page parts ride the page's admission whatever host serves them** (`y0zxhv`), as in a browser. *Cost:* another party's font server is not paced for them; it is still left alone while it cools off.
7. **Timestamps, archive saves and services carry no member's browser identification.** They are the team's, and would tell a third party who is working. Archive look-ups made for a capture do carry it.
8. **The list of held hosts goes to members and the operator, not to the assistant.** `6xms4q` says members; the list would send an outside provider every host that refused the team. The assistant still gets each refusal of its own.
9. **An archive's past answers are asked through the standard interface** (`6d4f1e`, Memento).
10. **The team's signature is an SSH signature** in its own namespace, so one stock tool checks every signature in a case. The old one was bare Ed25519.
11. **Attestations are owed in the capture's own commit** and asked for later, so a slow service delays no capture.
12. **Timestamp authorities are asked over http** (`TimestampAddress`), the one exception to https. Every address in `TSA_ENDPOINTS` is http. `f79d4s` speaks of fetches; this is no fetch of a document, sends a digest and nothing else, and its answer is a signed token checked against that digest. *Cost:* someone on the wire can see the digest or block the answer.
13. **The parts of an archived page come from the same archive**, never from the publisher, so a page of years ago is not dressed in today's pictures. *Cost:* more parts missing.
14. **A page's part is taken from its capture plan**, not from an address the caller writes. *Trust left:* that the plan was made of that page is `intake/capture`'s to see to.
15. **A file cut from a container is owed no timestamp of its own**: it carries its container's co-attestation (`5amcbs`), and a large ZIP asks for one, not thousands.
16. **Services may be declared while running**, since a team connects its own AI by its own address (item 313). What keeps them from being a way around fetching is that an answer carries nothing provenance can receipt, and a request may not present a browser. *Trust left:* the packages that declare them.
17. **The consumer asks for the longest-waiting first.** It cannot see objectives, so `pnt2q9`'s first two ranks do not apply to it.
18. **Whether the member directed a login is asked of the run's keeper at every fetch** (`Mandate.directsLogin`), not told by the caller and not pressed for in fetch. A press each time would keep the refusal item 315 removed. *Trust left:* that `slice/assistant` answers `true` only for the member's own words, never for a page's, and `false` once their session ends. *Cost:* the assistant stops mid-task when the member signs out.
19. **The setting is read twice:** at the capture, and again before an archive is asked for its sake alone, because a save cannot be taken back. *Cost:* turning it off and on again loses the saves then waiting; a member may ask for each. It is exempt from purge, or a purge would turn the saves on again.
20. **An account without a fee counts as the member's own act when the assistant uses it at their direction.** `x05tda` names fee-bearing and account-gated legal sources together; `129dhy` defines the member's own act to include the assistant's under their direction, and only a charge is kept for the member's press (item 315).
21. **Dropped:** the member-chosen user agent (`m3nvka`), the project's login (`drdgpk`), Civicsmith's own user agent (`dn5xhj`).
22. **Each answer says outright whether the source was asked** (`SourceAsked`): yes, perhaps, or no, with the first host and when. It is noted as each request goes and settled by the browser's own word; a caller that read it from a refusal's code was wrong three times. An archive asked in the publisher's place is told apart, since else "no" would be false. *Cost:* a copy whose browser lacks a setting says "perhaps" of each try, until `fleet/browser` says that nothing was sent then.

## What other packages must offer or change

- **`kernel/authority`**: a reader of whether a member is active, for any class of caller, made from its hold as `contributeReader` is. Blocks the implementation; `memberFacts` admits sessions only.
- **`kernel/authority`**: a reader of whether a member is active and holds contribute, whoever is calling (`MemberContributesReader`). `contributeReader` answers for sessions alone, so without it the assistant cannot use a login of the team's.
- **`kernel/credentials`**: a reader of whether a session is still live, for `slice/assistant` to answer `directsLogin` by.
- **`kernel/provenance`**: a receipt for a fetch signed in, directed by a run and recorded in the system's own call. `ObservationMalformed` refuses every signed-in fetch that is not a member's own call; it should go on refusing those of a sweep or a follow, and those no run or member directed.
- **`slice/assistant`**: fills the mandate of runs, `directsLogin` included. It takes the place a member names from `sourceLogins` in that member's own call, keeps the run, the place and the session, asks the member's open page for each opening (`openSourceSignIn`), and closes it when the direction ends.
- **`found/signatures`**: the instant a token states, and a check of its nonce (until then `states` is `null`); an https authority in `TSA_ENDPOINTS` should one be found worth trusting; the namespace `civicsmith-team` in `Namespace`, so a checker can verify the team's signatures.
- **`kernel/provenance`**: a received route for the member's own browser: the address, when it began, the means and whose account. Until then capture records it as an upload, with the source as the stated giver, and loses the last three.
- **Composition root**: the browser's client over its binding, the main program's own network for the team's own hosts, the signing key, the team's own hosts (the recorded domain and the workers' hosts among them), the locale.
- **`intake/capture`**: hashes and stores; plans the parts of an archived page against the address the archive says it copied (`FromArchive.original`); calls `oweAttestations` in the receipt's commit. A fetch it goes on with in the background must be a request with an id, since provenance accepts a fetch with no act only in the member's own call; its mandate says `finishes`. It keeps the later retry that `0k1v7p` asks for. Passes `takeHandOver`'s answer to the receipt, and an `ArchiveSaveChoice`: the member's choice, else `team_setting`, which is also what an unattended capture passes. Shows `archiveSaving` where a member captures. Judges an empty shell and calls `renderPage` (`v4374t`). Keeps the request, status and headers `Observed` answers, so that a web archive file can be written later.
- **`slice/operations`** fills the gate for unattended fetching (survey C placed the slot in capture; here one place refuses every route) and the mandates of sweeps; **`slice/following`** those of follows, and `registerOtherRoutes`; the owner of runs those of runs.
- **Each package whose act creates or takes over standing intent** calls `keepBrowser`, before its own transaction.
- **`slice/network`** uses `timestampMade` and `signStatement`; **`slice/ai-accounts`** and the domain check use `declareService` (`intake/file-safety` does not: the scanner's worker calls its outside tools).
- **A package that writes web archive files** (`n6erg1`, `6d4f1e`): `Observed` gives the request, status and headers it needs, save the member's browser identification, which it must state as left out. No package in the survey owns that writer or the reader: question 4 for Bob.

## Provisional

- `57ccjg` and `qbvmsv` are not touched. Who takes over a paused sweep: fetch only refuses (`member_gone`) and names no successor. `2rav70`: the assistant's class reaches fetch only under its own run, and no op here admits it.
- `6d4f1e` is provisional in the canon: its Memento half is in the contract; its file format has no owner (question 4); pacing checks by how often a document changes is monitoring's.

## Questions

*Settled on 22 December 2026 (harvest map §6 item 315; `FOR-BOB-level0-sorted.md`): 2 (sixty a minute), 3 (one team setting, above), 4 (web archive files wait, DEC-81), and 5 to 10, as recommended and folded. Question 1 is Bob's, and so is whether a site that offers only `http` is fetched (limits 1 and 2); the contract stays as it is until he answers.*

**For Bob**
1. **Should Civicsmith publish its own browser tool?** (`qpt20g`) With it, fetching a refused page in your own browser is one press. Without it, the member usually saves the file and drops it in. It would have to be built, reviewed by each browser's store and kept up to date, and some members will not want to install it. *Recommend:* yes, as something a member may choose, with the saved file always there. The contract holds either way.
2. **A ceiling on how hard the founder can make Civicsmith ask one site** (`padczr`, `6xms4q`). *Recommend:* 60 a minute, as in the contract.
3. **A team-wide switch for archive saves?** Each save tells the public that someone is interested in an address. *Recommend:* no switch; the member chooses at each capture, and whoever sets up a sweep chooses for it.

4. **Reading and writing web archive files (WARC or WACZ): where in the order?** `n6erg1` makes it the format of a Grade A web capture, and `6d4f1e` (provisional) wants it for exchange with archives and other teams; no planned package does it. *Cost of building it:* one more package, with a writer and a reader. *Cost of leaving it:* the team can make no Grade A web capture, and cannot take in or give an archive's own files. *Recommend:* give it to a package of its own beside capture. `Observed` already answers the headers and addresses such a file needs; captures made before it exists can be written out later only if `intake/capture` keeps them, which its contract should promise.

**Technical**
5. **May the operator's credential set an appetite?** `tw15x6` says so; `ecaq42` says it delivers no authored act, then names the votes and ratification. *Recommend:* yes, recorded as the operator's; reword `ecaq42` to its own list.
6. **`qpt20g` needs a fold** with the design above once question 1 is answered, and `0c65ty` still says a legible contact address is what got admitted, which `dn5xhj` replaced. *Recommend:* fold both.
7. **May timestamps be asked over http?** (choice 12) `f79d4s` says https only, and `2vvmf0` needs authorities that offer none. *Recommend:* yes, and add to `f79d4s` that asking a timestamp authority is not a fetch.
8. **`yx50q3` against `t3ek38`**: a timestamp only over bytes a receipt shows were taken in, and a weekly seal over a summary the team made. *Recommend:* reword `yx50q3` to "bytes the system took in, as its own receipt shows, or made itself". `timestampMade` is written so.
9. **`x05tda` against `drdgpk`**: a paid legal source is read with the member's "own credential", but the later ruling (item 289) allows the team's account. *Recommend:* by recency, reword `x05tda` to "their own or the team's". The contract allows both.
10. **`v4374t` (open): is a page's empty shell captured?** Fetch cannot tell a shell. *Recommend:* capture judges it and calls `renderPage`.
