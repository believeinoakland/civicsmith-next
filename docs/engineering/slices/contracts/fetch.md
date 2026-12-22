# Contract of `intake/fetch`

Written 22 December 2026 (harvest map §6 items 285-291, 309-311, 313; survey A §1, §2.1, §2.2, §4). Contract only, type-checked; no test run. "Old" is the read-only repository.

## Refusals and limits a member would meet that the canon does not state

For the coordinator to bring to Bob.

**Addresses**
1. An address given as a number, or carrying a name and password, is refused. An `http` address is refused, not quietly changed to `https`; many older city sites still print them.
2. A fetch follows at most ten redirects, and stops at one that leads to `http`.
3. Nothing is fetched from the team's own addresses.

**Pace**
4. The founder may set a host's pace to at most 60 requests a minute. The canon sets no ceiling, but says the pace is a person's.
5. A wait of over eight seconds for a host is a refusal that names the time to come back.

**Whose act**
6. If Civicsmith has never seen a member's browser, a scheduled fetch in their name is refused until they next do something in Civicsmith.

**Logins**
7. A stored login works only for a site that asks for a name and password through the browser's own sign-in box, or for a key. A site with a sign-in form on its page, which is most of them, is read in the member's own browser instead.
8. Only a member who may contribute can give a login, or see or use the team's. A member's own is shown to no one else, administrators included (the old code showed them).
9. Any member who may contribute can withdraw a login of the team's. An administrator as such cannot: the list of their powers (`y830vm`) does not hold it.
10. If the source charges, whoever gives the login says so, and each use is refused until the member has been shown that statement. Civicsmith cannot learn the price itself.

**Rendered pages**
11. Twenty minutes of rendering a day for the whole team, and ten pages at once; after that a page waits.

**Google Drive**
12. A folder is refused, and so is a Drive address of an unknown form.

**The member's own browser**
13. A fetch begun there must be handed over within an hour. After that the member uploads the file like any other.
14. It is refused until all three costs were shown (below).

**Timestamps and archive saves**
15. If every timestamp service fails, Civicsmith tries again after an hour and after a day, then leaves it as failed. A member may ask again at any time.
16. No public archive is asked to save something that was uploaded, was fetched with a login, or came from an archive.
17. There is no team-wide switch for archive saves. The old code let administrators turn them off; `y830vm` does not list that power. The member chooses at each capture.

## The fetch from a member's own browser (`qpt20g`), designed

| What the canon asks | Answer in the contract |
|---|---|
| One act, never unattended | `beginOwnBrowserFetch`, admitted to a member's session only. The assistant can offer the step and never begin it |
| How the device hands the bytes over | The address opens on the member's own device and network. The bytes come back into the member's signed-in page in one of three ways: read by that page, where the source allows it; a file the member saves and drops in; or a tool installed in their browser |
| What the hop attests | Only that this member says these bytes came from this address. It is stated, bound by nothing |
| What grade it may reach | That of received material: the member's own letter under the computed ceiling (`hdyjxk`, `52ezj9`), never a fetched grade. A later direct fetch of the same bytes, or an archive's copy, stands beside it |
| What it costs the member, stated first | The source sees their network address and when they asked; it sees what their browser is signed in as; the record names them as the one who brought it. The act is refused unless all three were shown |

A web page cannot read another site's bytes unless that site allows it. That is a rule of every browser, and it is why the saved file and the tool exist. The ticket is no credential: a tool gives the bytes to Civicsmith's open page, never to Civicsmith directly, because no token in a member's name may reach it (`ync1qf`).

The same act serves private platforms and form sign-ins (`129dhy`), so it is not limited to addresses that refused first.

## Choices, with tradeoffs

1. **No caller directs a fetch by a parameter.** The package that keeps a request, sweep, follow or run answers whose it is and which addresses it covers. *Cost:* four slots; nothing of a kind is fetched until its slot is filled.
2. **One function tries the routes in the canon's order** (`fetchAddress`), so what was tried and what comes next always travel with a refusal. *Cost:* less control for the caller; `routes: "publisher"` is the one narrower choice.
3. **What was tried speaks of this fetch alone.** Earlier tries by others would show that someone looked. The one inference left: an archive copy offered at a member's first refusal means the address had failed before.
4. **The gap after a request is drawn when it is admitted**, so asking without booking answers exactly. The old peek drew a new random gap each time.
5. **A Drive file of unknown kind is asked for as it was uploaded.** The old code refused it, yet it is how public bodies share PDFs.
6. **Page parts ride the page's admission whatever host serves them** (`y0zxhv`), as in a browser. *Cost:* another party's font server is not paced for them; it is still left alone while it cools off.
7. **Timestamps, archive saves and services carry no member's browser identification.** They are the team's, and would tell a third party who is working. Archive look-ups made for a capture do carry it.
8. **The list of held hosts goes to members and the operator, not to the assistant.** `6xms4q` says members; the list would send an outside provider every host that refused the team. The assistant still gets each refusal of its own.
9. **An archive's past answers are asked through the standard interface** (`6d4f1e`, Memento).
10. **The team's signature is an SSH signature** in its own namespace, so one stock tool checks every signature in a case. The old one was bare Ed25519.
11. **Attestations are owed in the capture's own commit** and asked for later, so a slow service delays no capture.
12. **Dropped:** the member-chosen user agent (`m3nvka`), the project's login (`drdgpk`), Civicsmith's own user agent (`dn5xhj`).

## What other packages must offer or change

- **`kernel/authority`**: a reader of whether a member is active, for any class of caller, made from its hold as `contributeReader` is. Blocks the implementation; `memberFacts` admits sessions only.
- **`found/signatures`**: the instant a token states, and a check of its nonce (until then `states` is `null`); the namespace `civicsmith-team` in `Namespace`, so a checker can verify the team's signatures.
- **`kernel/provenance`**: a received route for the member's own browser: the address, when it began, the means and whose account. Until then capture records it as an upload, with the source as the stated giver, and loses the last three.
- **Composition root**: the network, the browser binding, the signing key, the team's own hosts (the recorded domain and the workers' hosts among them), the locale.
- **`intake/capture`**: hashes and stores; calls `oweAttestations` in the receipt's commit. A fetch it goes on with in the background must be a request with an id, since provenance accepts a fetch with no act only in the member's own call; its mandate says `finishes`. It keeps the later retry that `0k1v7p` asks for. Passes `takeHandOver`'s answer to the receipt, and the member's choice on archive saves.
- **`slice/operations`** fills the gate for unattended fetching (survey C placed the slot in capture; here one place refuses every route) and the mandates of sweeps; **`slice/following`** those of follows, and `registerOtherRoutes`; the owner of runs those of runs.
- **Each package whose act creates or takes over standing intent** calls `keepBrowser`.
- **`slice/network`** uses `timestampMade` and `signStatement`; **`slice/ai-accounts`**, **`intake/file-safety`** and the domain check use `declareService`.
- **A package that writes web archive files** (`n6erg1`, `6d4f1e`): `Observed` gives the request, status and headers it needs, save the member's browser identification, which it must state as left out. No package in the survey owns that writer or the reader.

## Provisional

- `57ccjg` and `qbvmsv` are not touched. Who takes over a paused sweep: fetch only refuses (`member_gone`) and names no successor. `2rav70`: the assistant's class reaches fetch only under its own run, and no op here admits it.
- `6d4f1e` is provisional in the canon: its Memento half is in the contract; its file format has no owner (above); pacing checks by how often a document changes is monitoring's.

## Questions

**For Bob**
1. **Should Civicsmith publish its own browser tool?** (`qpt20g`) With it, fetching a refused page in your own browser is one press. Without it, the member usually saves the file and drops it in. It would have to be built, reviewed by each browser's store and kept up to date, and some members will not want to install it. *Recommend:* yes, as something a member may choose, with the saved file always there. The contract holds either way.
2. **A ceiling on how hard the founder can make Civicsmith ask one site** (`padczr`, `6xms4q`). *Recommend:* 60 a minute, as in the contract.
3. **A team-wide switch for archive saves?** Each save tells the public that someone is interested in an address. *Recommend:* no switch; the member chooses at each capture, and whoever sets up a sweep chooses for it.

**Technical**
4. **May the operator's credential set an appetite?** `tw15x6` says so; `ecaq42` says it delivers no authored act, then names the votes and ratification. *Recommend:* yes, recorded as the operator's; reword `ecaq42` to its own list.
5. **`qpt20g` needs a fold** with the design above once question 1 is answered, and `0c65ty` still says a legible contact address is what got admitted, which `dn5xhj` replaced. *Recommend:* fold both.
6. **`v4374t` (open): is a page's empty shell captured?** Fetch cannot tell a shell. *Recommend:* capture judges it and calls `renderPage`.
