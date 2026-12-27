# Distribution: installer, releases, fleet, several instances

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Distribution_v0_1.md` | A draft, written 14 September 2026 and amended to 25 September, awaiting Bob's review. It rules nothing itself: each rule is restated from a ruling made elsewhere. Its own list of incomplete sections is carried into "Settled and open" below | Whole |
| `docs/development/MULTI-INSTANCE-ISOLATION.md` | A level-2 audit and plan of 15 September 2026. "Planned, not built" | Whole |
| `docs/development/VERIFICATION.md` | A level-2 rule sheet for how work is verified in the old repository. Mostly process; only the rules that say what "verified" means are carried here | Whole |
| `BIO_Technical_Architecture_Decisions_v10.md` | A working document of July 2026, written against a platform since retired. By its own banner, its general rules are live and its mechanisms are not | Header, contents, §0, §1, §5, §9, §10.1 to §10.3, §10.5, §10.6, §10.9 to §10.11. Not read: §2 to §4, §6 to §8, §10.4, §10.7, §10.8, §11, §12 |
| `build/rulings-product/platform.md`, `installer-accounts.md`, `stewards.md` | Bob's product rulings, in force | Whole |
| `build/plan/lane-performance/service-levels.html` | A study of 23 October 2026 with Bob's decision recorded in it. Its figures are estimates, to be confirmed by measurement before a team sees them | Whole, as extracted text |
| `build/requirements/`: `installer`, `installer-steps`, `bundler`, `site`, `stewards`, `instance-setup`, `pdf-worker`, `ocr-worker`, `sheet-worker`, `file-scanner`, `agent-worker` | Each old module's stated purpose | The "Purpose" section of each. In `installer` I also read the eleven requirements on an account that already holds a copy, each cut off at about 1,500 characters, to check one conflict. Statements that rest on that partial reading, or on a search, are marked |
| `docs/harvest/SPLIT-DESIGN.md`, `STORAGE-ASSESSMENT.md`, `HARVEST-MAP.md` §2, §4, §6 | Proposals of 17 December 2026 with Bob's decisions recorded in them | Whole (the map: the sections named) |
| Bob's decisions of 16 and 17 December 2026 | Decided | From the harvest documents |

Of the Technical Architecture Decisions, §9 (the technology stack), §10.1, §10.5 and §10.6 describe the retired platform and are superseded by the home document. Its §5 "distribution risk tiering" is about distributing a work product, not software, and belongs to publication and action. What this spec takes from it is three general rules: the mechanical verification law, the manifest's version field, and "a guarantee the store states must be enforced by something the store controls".

No module's code was read.

## What it is

Distribution is how Civicsmith reaches a team and stays honest once it is there. A team, as small as one person, installs its own instance into its own hosting account, and from then on holds its own record, its own captured files and its own published cases under its own credentials.

The construct covers the release (what a version is and how a team can know it is authentic), the installer, updates, the fleet of helper programs that run beside the main program, several instances in one account, the network's own site, the stewards, and what a team is told about cost, limits, region and service levels.

## Why it matters

> The distribution model IS the product. (Distribution §1)

- There is no hosted service, no central record, and no operator who can read a team's evidence. A team's evidence never passes through a server Civicsmith's makers run.
- A team can be left, mirrored and outlived, and a stranger can verify what it published without the instance's cooperation.
- An instance is installed by a stranger into an account its makers never see. Every rule here exists so that such an instance behaves as described and can prove it.
- The release key is a supply-chain key for every team that installs. Whoever holds its private half can sign a release every installer accepts.
- Two instances on different builds would tell members different things. So "which build answered" is a product question, not a housekeeping one.

## Terms

| Term | Meaning |
|---|---|
| Instance | One team's own running Civicsmith, in the team's own hosting account. Also called a copy |
| Sovereign | Held and run by the team alone: its account, its credentials, its bytes |
| Main program | The one program that fronts an instance's record and serves its members. The old code calls it the plane |
| Fleet member | A program beside the main program that does one heavy thing the main program calls |
| Release | A signed statement about bytes: a version, the main program's hash and size, one entry per fleet member, and the signatures. Spec 02 uses "release" in another sense: a held capture released for use |
| Fleet statement | The part of a release that lists each fleet member's bytes and upload facts, signed in its own namespace |
| Namespace | What a signature is declared to be for. A signature made for one purpose is not accepted for another |
| Installer | A program a team opens in a browser, which installs a release into the team's account and later updates it |
| Founder | The person who runs the installer for a team. The distribution document says "founder" for the person who gets the account ready and installs, and "operator" for whoever runs an update. Spec 01 defines the two words apart: the founder is the person who claimed the copy, the operator the holder of the root of trust. These are roles, not a contradiction: one person may hold both. Whether they must be one person is a gap no entry addresses |
| Read back | To fetch what the account now holds and compare it with the signed release. The only thing that decides whether a step succeeded |
| Serving | Answering requests on a given build. A build can be uploaded and not yet serving |
| Scratch | A separate namespace of an instance used for live verification, never the real record |
| Canary | The battery a release fires at a deployed instance to check it |
| Short name | The permanent name a team chooses for its instance at install. Every resource the instance holds in the account is named from it |
| Service level | What a copy can do (record size, members working at once, upload size), with the design stage and the hosting plan that needs. The three are named Team (level 1), Institution (level 2) and Enterprise (level 3). Spec 09 uses "level" in another sense, for how far a search reached |
| Stewards | "Civicsmith's stewards": the people who receive reports of abuse of Civicsmith itself. Believe in Oakland is responsible |

Every text a member, administrator or visitor reads says "team"; identifiers, codes, operations and tables keep "group". These design documents also say "team" (Bob, 17 December 2026, harvest map §6 item 60).

## Rules

**The sovereign instance**

1. A team installs its own instance into its own hosting account. There is no hosted service and no central record.
2. An instance holds its own record, its own captured bytes and its own published cases, under the team's own credentials.
3. Opening the account, verifying its email, adding a payment card and choosing the plan are the founder's own acts on the hosting provider's pages. The installer never does them.
4. An instance runs on the provider's paid plan, "Workers Paid". This is a requirement, not an optimisation, and the installer refuses a free account. The ruling's words: "the honest description of the change is $0/month plus a card becomes $5/month plus a card — not free becomes paid".
4a. An instance installs into a Cloudflare account, and a level 2 or 3 deployment may depend on a Cloudflare product level 1 does not use. The requirements that no platform be essential and that there be no single point of failure bind a team's work products and communications, not the host the instance runs on.
5. A registered domain is not required.
6. An instance keeps its own record current unattended, and tells the truth about what it is and what it can do.
7. "A guarantee the store states must be enforced by something the store controls. Trusting a producer is a policy about producers, not a property of the store." The source says "the store"; reading it as covering every guarantee an instance states is this spec's widening.
7a. No secret is ever written into the record. "The store is the thing that replicates; a secret placed in it is a published secret." *(Technical Architecture Decisions §10.5, written for the retired platform; its rule is general.)*

**The release**

8. A release is a signed statement about bytes. Nothing about a release is decided by what a tool reported, only by what was read back.
9. There is one version and one authority for it. The step that embeds a release in the installer refuses on any disagreement, in either direction. The rule holds for every fleet member as well as the main program.
10. A release names its version, the main program's hash and size, and one entry per fleet member: the member's bytes, their hash and size, its settings, the programs it binds to, and its parts. Each entry is copied from the member's own manifest, never defaulted.
11. The fleet statement is signed separately, in its own namespace.
12. Namespaces keep the meanings of signatures apart. A signature a member made to ratify a case can never install software.
13. Every part installed comes from one release's own signed fleet statement, never the main program of one release paired with the statement of another. *(From the installer's requirements, read in part.)*
14. A committed built artifact must be exactly what its source builds. A stale artifact fails; it does not ship.
15. A release is cut only from a fully passing main line: the whole test battery, the installer's own tests, the version check, signing with its negative controls, a deploy with the rollout waited for, live verification in scratch with every minted verification credential locked to scratch (rule 65), and the installer rebuilt and confirmed to hold nothing of any team's.
16. A manifest names the version of the component that produced the write, so a consumer knows under which writer's contract to read it.

**The signing keys**

17. A release is worth only what its signature adds over write access to the repository. That is decided by who can use the key, not by the code that checks it.
18. There are three kinds of key:

| Key | Signs | Public half held by | Private half held by |
|---|---|---|---|
| Release key | The main program's bytes and the fleet statement | The installer's list of accepted signers | Generated fresh by Bob with a passphrase. Its signing form is a secret of a locked signing environment whose required reviewer is Bob (rule 19); Bob keeps the keys and their passphrases in his own password store |
| Recovery key | One release only: the one that replaces a lost or stolen release key | The installer's list, beside the release key | Bob alone, offline, with a passphrase. Never in an environment, a repository, a workflow or a session |
| Ratify key | A member's ratifications | That member's own instance, never the installer | The member |

18a. The development key made without a passphrase leaves the installer's list when the release and recovery keys enter it, and its file is deleted. Once it is out of the list, a copy of it left anywhere signs nothing an installer accepts.
19. The release key is held where only Bob's approval can use it, one approval per release. Sessions assemble a release and never sign it, and no session can change who approves. This holds for every release a real team can install.
19a. Development releases may be signed under a separate test key, in its own signing environment with no reviewer. Only an instance marked as a test instance accepts the test key, beside the release key; a real install refuses a test-signed release. A test-signed release says so in its notice.
20. A key is replaced only when it is lost, stolen or changes hands, plus one planned replacement when the release key moves into the approval-locked place.
21. While the only verifier is the installer this project deploys, replacing a key takes four acts: generate a new one with a passphrase; put its public half in the installer's list and remove the old one; replace it where it is held; re-sign the current release and rebuild and redeploy the installer.
21a. The installer refuses a release that no key on its list signed.
22. There is no revocation list. Removing a key from the installer's list and redeploying is the revocation. A lost key and a stolen key leave alike.
23. Teams hold nothing to change when a key is replaced. Releases signed earlier stay verifiable against the old public half.
24. The recovery key is needed once a verifier holds its own list of accepted signers: an installer a team runs, or a copy that updates itself. Such a verifier accepts a replacement key only if a key it already holds signed it. After its one use the recovery key is spent, and a new one is armed in the same change.
24a. The recovery key is used offline: Bob loads it with its passphrase, signs the payload a session gives him, and returns the signature. While the installer is this project's own, the four acts of rule 21 are enough and the recovery key stays unused.
25. Bob alone acts on the keys for now, and keeps a second copy of the recovery key in another place he controls. This is revisited when a second maintainer joins. (Bob, 8 October 2026; this governs over the earlier Design Requirement 14 for the keys.)

**The fleet**

26. A fleet member does one heavy, dependency-laden thing for the main program, and is reached only through the main program's binding to it.
26a. The fleet has five members: the PDF worker, the OCR worker, the assistant's worker, the file scanner and the spreadsheet worker.
27. A fleet member holds no record and writes nothing to it. What changes in the record is changed by the main program.
28. Each member has its own version and rolls out on its own. So every verification establishes which build answered, for each member as well as the main program.
29. A binding names the instance being installed, never a name fixed in a file.
30. Each member reaches a team as one bundled, hashed, signed artifact. The installer never skips verification for a member: "an unverified artifact installed into a group's account is the one thing [the list of accepted signers] exists to prevent".
31. An absent member is stated, per member, at install and at update, and never silently. Each absence has a named, honest consequence:

| Member absent or off | What the instance does |
|---|---|
| OCR worker | Claims nothing about a scanned page's text |
| The assistant's worker | The assistant says the capability is unavailable |
| Spreadsheet worker | Answers that the workbook is not recomputed here, and why. It is off until an administrator enables it |
| File scanner | A document with no verdict stays held and the member is told why (the capture gate of 17 December 2026, which replaces the earlier ruling that a low-risk original opened marked "not scanned") |
| PDF worker | Not stated in the sources read |

32. An installer that installs the main program and not the fleet produces an instance that silently does less than every description of it. So the installer installs the fleet.
33. A shared stateless member across several instances in one account is acceptable only if results are rigorously partitioned by instance. Bob, 15 September 2026: "I don't have a problem with all instances using a single OCR worker", with "structural isolation so that a shared worker is incapable of writing to the wrong partition."
34. The file scanner reads a duplicate of the stored bytes and never writes, moves or changes a capture. It sends a file's bytes, an address's hash prefix or a counts record only to an outside tool the main program names for that call.
35. The assistant's worker never attests, concludes, accepts or publishes. Its full rules are in `11-assistant-and-ai-roles.md`.

**The installer**

36. "The installer alone installs every part of a group's Civicsmith, 'without fail'." (Bob's product ruling.)
37. The installer holds nothing of any team's. Its own configuration has an empty list of bindings, and a test asserts it.
38. The installer works under a scoped, short-lived permission the founder grants on the provider's own page. It stores no credential and keeps nothing between calls.
39. The installer never asks the founder for a token or an account id.
40. No credential travels in a URL.
41. The installer carries the release embedded in it.
41a. The final panel shows the address, the one-time password and the probe credential, once. It never shows the instance's internal secrets, its AI credential or the hosting provider's token. No credential generated or supplied appears in any other page, log or error text.
41b. The install offers the jurisdiction profiles held, each by name and coverage, with none preselected. Choosing none is allowed, and the page says what that means. An update never changes the choice.
42. Before any outside team installs there are three stages, by Bob's ruling of 22 October 2026: "A, but the 'Check my account' button is a gate that must be passed in order for the install to proceed. This allows the installer to help the team prepare for the install rather than ha[ve] it fail midway through."
    - **Get ready.** A plain guide, one numbered step each, with a button that opens the exact provider page and a line on what the founder will see: open an account in the team's name with a shared email; verify the email; add a payment card; switch to the paid plan; turn containers on. The guide links to the provider's pages and does not describe them in detail. The links are checked on a schedule.
    - **Check my account.** Every check the install will make, run at once, creating nothing that stays: the paid plan, containers on, room under the account's limits, the short name free, and a payment method. Each line reads ready or not, with its own fix and link. It can be run as often as the founder likes.
    - **The gate.** "Install now" is offered only when every line is ready. The install's own stops remain as a second line of defence, never the first.
43. The installer handles every unready condition in its own interface.
44. Each install step is named and reported as it happens: sign in to the team's account; choose the account; check that nothing of that name already exists; check the plan; make the two file stores; generate the instance's credentials; install the main program and read its bytes back; fetch, verify and upload each fleet member; bind the main program to the members now present; set the address; read the whole back.
45. The installer refuses to half-install. What is missing is found before anything is created.
46. The main program is bound to its members in three acts, in a forced order, because the provider refuses an upload that binds to a program the account does not hold, and the main program and the assistant's worker bind each other:
    1. the main program is uploaded bound to the members the account already holds;
    2. the members are uploaded;
    3. the main program is uploaded again, bound to every member now present.
47. A member whose upload fails is left unbound, never bound to nothing. The final check names it. Neither install nor update reports success over it.
48. The installer says "done" only when it has read back that each part is serving the release. A part not on the release is named; an unconfirmed part is never shown as a warning for the founder to judge.
49. A step is "already done" only when the whole deployed state matches the release: bytes, bindings, secrets and routes. *(From the installer's requirements, read in part.)*
50. An account that already holds a Civicsmith is a supported situation, not a question for Bob.
50a. The installer presents no credential to a copy it did not make. What such a copy will not tell it is drawn as not known, never guessed. *(From the installer's requirements.)*
51. Every install situation met is written down the day it is seen.
52. The set of container images a release needs is published in a public registry at each release.
53. The installer checks that no logging job in the account records who opens which file.

**Updates**

54. An update goes through the same steps as an install, and changes neither the team's credentials nor its record.
54a. An update installs the release an administrator chose in the instance's settings, exactly that version, and no other. A release of any other version, or one that fails a check of its bytes or signature, is not installed, and the founder is told why and that the instance runs as before.
55. An update binds the main program to all the members the copy already has before anything else, so an update never un-binds them.
56. An instance checks once a day whether a newer signed release is out. It holds the verified notice and each administrator's decision on it. It installs nothing itself.
57. An instance records once which team produces its record. Where an older copy still owes that act, an update tells the founder that it is owed and what the copy refuses until it is done, and offers the installed name as a suggestion only. An update never performs the act.
57a. Every later upload of the main program restates the place of the store and its generation that the held program carries, and never invents one. An update whose held settings cannot be read is refused before anything is uploaded.
57b. An update never restates a held key that seals members' account references: a new one would orphan every sealed reference. It binds one only when the program holds none.
58. An instance may hold one organisation-level AI credential as a deploy secret, and it resumes only the runs that credential opened. Install and update carry a value the founder supplies and never generate one. An update keeps a value the copy already holds. A copy holding none says so.

**From deployed to serving**

59. A deploy verified is not a build serving. Each step is read back, not believed:
    1. The hosting account is fixed by the repository's configuration, not by the machine. A tool reporting any other account is a stop.
    2. A deploy is made only from a tree the main line has seen. If that cannot be confirmed, the deploy fails.
    3. A disagreement between versions is refused before upload.
    4. The uploaded bytes are read back and hashed against the signed artifact. "That comparison is the only thing here that decides anything."
    5. The rollout is waited for until the new build answers. If it does not within the allowed time, that is said out loud.
    6. Live verification runs in scratch, never the real record, and is swept afterwards. The instance's own audit must be clean.
    7. Each fleet member goes through the same steps, one at a time.
    8. Each part's own build is read where it runs: the routing layer's, the store's and each member's, the members' asked through the main program's binding. A part that lags is named.
60. Bytes identical and already serving the target version is nothing to do. Bytes identical alone still proceeds, to set the settings.
61. The main program states its own ceiling on outbound requests, with its reason, and never relies on the provider's default. A deploy refuses a configuration without it, reads the deployed setting back, and refuses success on a figure that is not its own.
62. Where a read-back cannot tell, the answer is "undetermined", never a match.
63. The canary answers with a verdict of pass or fail and names every failed assertion. "The op answered" is a separate fact and is never read as the verdict.
64. A purge of scratch also takes scratch's own members and votes, so one live run cannot change the next run's membership arithmetic. A purge of the real record never touches identity.
65. Every credential minted for live verification is minted locked to scratch, and is confined to scratch for its whole life. The credentials an operator sets in the hosting dashboard cannot be locked, so for those alone every caller holding one names scratch on every call, and the real record's counters are read before and after. (Bob, 17 December 2026 (harvest map §6, item 64).)
66. If a live probe contradicts the test suite, establish which build answered before believing either.

**What "verified" means**

67. A correct prose contract does not reliably produce conforming output; only a mechanical check run against the written artifact does. Every rule that must hold carries a check that can be run.
68. A passing test battery says nothing about what is serving.
69. A test suite that does not fail when its subject is broken tests something else. Each suite declares what to break and what must then fail, and the breaking is actually run, with its date and result recorded.
70. A count that could not be read is "unknown", never zero. A check that ran out of time measured nothing: it is neither a finding nor a pass.
71. A rule enforced in several places carries an assertion at each place.
72. An instrument covers every program it claims to cover, fleet members included.
73. A gate set above the current state fails on its first day and gets switched off, which is worse than no gate.

**Several instances in one account**

74. Several instances may live in one hosting account. Each is kept apart by structure: every resource the account holds for an instance is named from that instance's short name.
74a. An install into an account that already holds a copy is offered, not refused: update it, install alongside it under a short name no copy there holds, or remove it and install. Installing alongside installs a set of fleet members of the new instance's own, each bound to that instance's own file store.
75. No instance shares another's file stores. A shared published store would break the publication fence between teams.
76. No install overwrites another instance's fleet.
77. The check that nothing already exists probes the instance's file stores and its fleet members, not only its main program.
78. Where a member is shared between instances, the instance's identity travels with each request, and the member cannot address another instance's partition. For the assistant's worker, the instance and its credential scope travel with the request and never cross.
79. A copy installed under the older fixed names keeps them. Isolation applies to new installs; a live copy's data is never migrated by copying.
80. One team in one account is already isolated by the account boundary.

**The network's site**

81. Civicsmith's own website says what Civicsmith is, how a team starts its own, and which teams chose to be listed. It is kept by the stewards.
82. The site serves fixed pages and files. It holds no accounts, reads no team's record, sends nothing anywhere and stores nothing.

**The stewards**

83. The stewards' service is run by Civicsmith, apart from every team's instance. No instance transmits anything to it.
84. It is shown publicly only as "Civicsmith's stewards", with Believe in Oakland responsible.
85. Anyone, without an account, may report fabricated evidence, harassment or impersonation, about a team's public identity or a published case. Anonymous reports are accepted. The grounds are closed: these three, and no "other". (Bob, 17 December 2026 (harvest map §6, item 51).)
86. Only the stewards read reports. They decide each one with a reason: dismiss it, or withdraw a shared service (a shared profile contribution, an item of the template library, a listing in "Teams at work" on civicsmith.org). Their reach is Civicsmith's own shared services only (Bob, 17 December 2026 (harvest map §6, item 51)). Nothing a team holds in its own copy is touched: a withdrawn template stays in its author's copy.
86c. Who may be listed in "Teams at work" is set by the listing rule Bob approved on 15 October 2026 (spec 13, rule 161); when a listing may be withdrawn is set by the three grounds of rule 85. Both stand. (Bob, 17 December 2026 (harvest map §6, item 72).)
86a. Work products in the public directory at believeincities.org are never withdrawn. A report upheld against one marks it flagged, and it stays visible. (Bob, 17 December 2026 (harvest map §6, item 51).)
86b. A request for reconsideration of a withdrawal is decided, with a reason, by a steward who did not make the withdrawal. (Bob, 17 December 2026 (harvest map §6, item 51).)
87. No operation of the service can reach or change a team's record.
88. A member's own hidden project is never rescued.
89. The service also serves a plain guide to what a team holds and who could compel it.
89a. While open, the service serves anyone, without sign-in, a public register of standing withdrawals: the service, the item, since when, the ground, and the reason for the withdrawal. It never shows the report itself, the reporter or the steward. A reinstated withdrawal leaves the register. (The published reason: Bob, 17 December 2026 (harvest map §6, item 51), over the requirements' "never shows … its reasons".)
90. The service does not open to the public until Bob has named the stewards' contact address and both retention periods are set. No public release is cut without the address. The configuration the module commits sets them by Bob's decision: a reporter's contact is erased 90 days after a report's latest decision, and the report is deleted after 365 days, except a withdrawal that still stands.
90a. Both conditions of rule 90 are met: Bob named the stewards' contact address, `stewards@civicsmith.org`, on 26 October 2026. The stewards' service is in the beta, in the distribution wave, because the "Teams at work" listing on civicsmith.org that it polices ships there; whether the beta is a public release does not decide it (Bob, 17 December 2026 (harvest map §6, item 79)).

**Cost, limits and service levels**

91. A team is told that the size its record can reach depends on its hosting plan and on the infrastructure.
92. Service levels are defined by what a copy can do: record size, members working at once, upload size. Each names the design stage and the hosting plan it needs. They are not named after the provider's plans. (Bob, 23 October 2026: "A for both questions".) They are called Team, Institution and Enterprise.
92a. The same speed bar holds at every level. A level's figures are the range within which the bar holds; a copy whose work passes its level's range is told it needs the next level up, never left slower.
93. A higher hosting plan does not by itself make a copy faster or larger. A team is told so.
94. No figure is shown to a team as measured before it has been measured. Until a level is built and measured, the install screen offers it with its figures marked not yet measured, never invented.
95. An instance shows its administrators a measured gauge of how full its record is, with warnings at 70% and 90%, each naming the factors that set a record's realistic size. Members do not see it.
96. A team moves up a level by changing its own hosting plan, which is its own act.
96a. A team chooses its level when it installs: a copy can start at Institution or Enterprise from day one, as well as move up later.
97. The move from level 1 to level 2 is a step a copy runs on its own data.
98. A level 1 team pays nothing for anything only a larger level uses. *(The storage assessment's stated aim: "A level 1 team never creates a bulk table, never enables the catalog and never sees a charge for it. That has to stay true." Bob accepted the assessment's starting position on 17 December 2026; this sentence is the assessment's, not his.)*

**Region**

99. A team's record is placed near the team, chosen at install from the founder's location and shown on the install screen. A team with a legal requirement can pick a region. (Bob, 23 October 2026.)
99a. The region picker offers two choices, worded honestly about the difference: "near me", a location hint for speed only, with no promise where data is kept; and "keep my data in this region", the hosting provider's jurisdiction setting, for the regions it offers, which promises where the record is stored and runs, never where it is read from, and says so beside it. The team's file store takes the same setting at install and never changes. A hint and a jurisdiction setting are never combined. (Bob, 27 October 2026; the details by a session under delegation the same day.)
100. Where the founder's location cannot be read, no region is guessed. *(From the requirements, by search.)*
101. A region is where the hosting provider runs the team's record. It is not a legal jurisdiction the product reasons about and not a place the product acts on. *(From the requirements, by search.)*
102. The placement cannot be changed once the record is created. A level 1 team that must move makes a new copy by export and import, and the install screen says so before the region is chosen. (Bob, 27 October 2026.)

## How it works

### What an instance is made of

One main program fronting one store that holds the record; two file stores, one for captured bytes and one for what is published; the fleet members it has, each bound to it; the member interface; and a front page. It runs in the team's own account on the paid plan.

### The fleet members

| Member | What it does | What it reads | Runs as |
|---|---|---|---|
| PDF worker | Reads the text of a captured PDF where the main program cannot carry the library that does it. Answers in the record's own vocabulary | The captured bytes, from the file store | A program beside the main program |
| OCR worker | Renders a page to pixels and reads it, line by line, each line with the rectangle it came from and the engine's confidence; or a named refusal, "leaving the document honestly unread" | The captured bytes, by digest and page | The same |
| The assistant's worker | Performs an AI run for the main program. Walks a fixed control table; the model decides inside a step and never when the loop stops. Every change is made by the main program at an operation the run's credential admits | A run to continue and its AI credential | The same |
| File scanner | Answers a virus scanner's verdict with its signature versions, or a safe view rendered as page images. Keeps the signatures mirrored daily in the team's file store. Holds the catalogue of outside security tools and one adapter per tool | A duplicate of the stored bytes, by digest | Containers in the team's account, asleep when idle |
| Spreadsheet worker | Recomputes every formula in a captured workbook with a pinned engine and answers each cell's value with the engine's version | The captured workbook, by digest | A program beside the main program |

### Installing

The founder follows "Get ready", then grants the installer permission on the provider's page, then runs "Check my account" until every line is ready, then installs. The page shows each step as it happens. At the end the founder is given a one-time password, shown once, with which they claim the instance.

The requirements, read in part, add: every step can be resumed after a closed browser or a lost connection, and says that it resumed; a partial state is detected and completed or rolled back; one install runs at a time on an account; a slow or rate-limited provider is retried with visible progress, and only a lasting failure reaches the founder, in plain words with one action.

### An account that already holds a copy

The home document, of September 2026, describes this as planned and not built. The installer's later requirements, read in part, specify it: the founder is told what is already there, read from that copy's own program and stored nowhere, and is offered three choices: update it, install alongside it under a short name no copy there holds, or remove it and install. Removal lists what would be deleted for good and happens only after the founder types the short name.

### The site and the stewards

The site and the stewards' service are the only two things in this construct that Civicsmith's makers run. Neither holds or can reach any team's record.

### The service levels

| | Level 1, Team | Level 2, Institution | Level 3, Enterprise |
|---|---|---|---|
| Design, as studied in October 2026 | One store per team | The record split across stores (the study split it per project), bulk text in file storage | Level 2, with very busy tables split further and reads cached |
| Hosting plan | Workers Paid; any domain | Workers Paid; a business plan optional, for an uptime guarantee and larger uploads | An enterprise contract |
| Size | About 50 GB of captured files, 8,000 to 12,000 documents | About 10 GB of database per project; hundreds of GB in total | Not stated |
| Members working at once | About 15 to 25 | Grows with the number of active projects | Not stated |
| Uploads | To 100 MB | To 200 MB with the business plan | To 5 GB |
| Adds | | | Data kept in chosen regions; higher limits on request; round-the-clock support |
| Cost a month | $5 to about $25 | About $10 to $60, plus $200 to $250 with the business plan | By quote |

The study named the levels Team, Organization, and Coalition or institution; the names above replaced them on 27 October 2026. All sizes and counts are the study's estimates, made for the October shape of the split. The study said they "should be confirmed by a load test on a scratch copy before any figure is shown to a team"; under rule 94 they may be shown at install only marked not yet measured.

### What limits a copy

In the order a growing team meets them, from the October study: one store serves one request at a time; a store holds 10 GB, and past it every write fails; the main program must start within one second; memory is 128 MB per program; an upload through the main program is capped by the plan; browsers for capturing pages and containers for the scanner are metered. None of the first four is lifted by a higher plan. The first, second and fourth are lifted only by Civicsmith's own design; the start-up limit is the same on every plan, and a technical fix was in progress. The settings screen warns at 70% and 90% of the store.

The first charge past the plan's allowance is rows written, heaviest when large documents are read in.

## Who does what

| | Does |
|---|---|
| The founder | Opens and pays for the account; grants the installer permission; chooses the short name, the level and the region; runs the checks; installs; claims the instance; supplies an instance AI credential if the team wants one; chooses to update |
| An administrator | Decides on each release notice; enables the spreadsheet worker; chooses file safety tools and AI providers from the catalogues Civicsmith keeps, and may narrow them; sees the storage gauge |
| The installer | Checks the account; installs and binds every part; reads everything back; names what lags; holds nothing |
| The instance | Reports which build each part serves and whether its bindings are healthy; checks daily for a release; shows its storage gauge; states what an absent member costs |
| The stewards | Read reports; dismiss, withdraw one of Civicsmith's own shared services, or flag a directory entry, with a reason; publish each withdrawal's reason; decide reconsideration of another steward's withdrawal |
| Bob | Holds the release and recovery keys; approves each signing of a release a real team can install, as the signing environment's required reviewer; names the stewards' contact address. Installer releases were his gate until his standing permission of 18 September 2026, under which a session deploys the installer at each release |

## Settled and open

**Settled:** the sovereign model; the paid plan required and no domain required; installing into a Cloudflare account, with the requirements on platforms binding work products and communications (rule 4a); one version authority; signing, namespaces and byte verification; the rollout wait; the installer installing the fleet and holding nothing; the fleet's five members; get ready, check, gate; the three-act binding order; per-member degradation stated; a shared worker allowed only with structural partition; an account that already holds a copy offered update, install alongside or remove; the custody of the keys, Bob alone for now, the release key behind his approval and a separate test key for development releases; the stewards' service and its limits: reach limited to Civicsmith's own shared services, directory work products flagged and left visible, closed grounds, each withdrawal's reason published, reconsideration by a different steward (Bob, 17 December 2026 (harvest map §6, item 51)); the listing rule deciding who may be listed and the three grounds deciding when a listing may be withdrawn (Bob, 17 December 2026 (harvest map §6, item 72)); every credential minted for live verification locked to scratch, with naming scratch and the counter check kept only for the dashboard credentials (Bob, 17 December 2026 (harvest map §6, item 64)); service levels defined by what a copy can do, named Team, Institution and Enterprise, chosen at install; a record placed near the team, with the two-choice region picker at level 1 and the placement fixed once made; the level 1 to level 2 move as a step a copy runs on its own data.

**Open:**

- The home document is a draft awaiting Bob's review. *(A status, not a contradiction.)*
- The sweep of scratch's own identity is decided and, at the document's date, not built. *(A status.)*
- The three-act binding order and the closing re-upload were, at the document's date, not verified on a real account. *(A status.)*
- Carrying the main program's limits at run time from the signed release is not built: the release has no field for them. *(A status.)*
- A shared assistant's worker serving several instances is "named as the hard case and not designed". The installer's later requirements install a separate set of fleet members per instance; Bob's earlier permission for a shared worker allows the shared form without requiring it, so this is not a contradiction. Whether the shared form is still wanted is a design question no entry addresses. *(A gap.)*
- Interchange of web archives and the custody of captured bytes at scale are not designed. *(A gap.)*
- The region shown on the install screen and the region picker were placed straight after the alpha and, at the sources' dates, not built. *(A status.)*
- The region at level 2. A placement is per store and cannot move, and at level 2 there are several stores. Bob's rulings of 27 October 2026 settle the picker and the fixed placement at level 1 only. No entry says how each new store's region is chosen or kept the same. *(A gap.)*
- How the record splits at level 2. The October study split it per project, about 10 GB per project. Bob's later decisions (17 December 2026) make the October design an input, keep the record in SQLite and scale it by splitting across stores, accept one extra hop per call at level 2 (to the head, then to the owning scope), and hold that a project is a focus on a global record, not a container for part of it. That last decision removes "per project" as the split's principle. The split now proposed is by kind of data, into five scopes (head, corpus, meaning, project, published), but that is a proposal. The level 2 figures were estimated for the October shape and have not been re-estimated; a study of how levels 2 and 3 are built was started on 27 October 2026. *(The later side is only a proposal.)*
- Who the beta goes to. No entry says. It no longer decides anything here: the stewards' address is named and the service is in the beta (rule 90a). *(A gap.)*
- Not stated anywhere the study found: whether the provider's business uptime guarantee covers the products Civicsmith runs on, and enterprise prices. *(A gap.)*

**Closed by Bob's rulings on the map revision's questions, 17 December 2026:**

- **The stewards' contact address.** Named by Bob on 26 October 2026: `stewards@civicsmith.org`. The line that it was not set was stale. Rule 90a.
- **Whether the beta is a "public release", and so needs the stewards' service.** It no longer decides the question: the address is named, and the service is in the beta, in the distribution wave, because the civicsmith.org listing it polices ships there (Bob, 17 December 2026 (harvest map §6, item 79); rule 90a).

**Closed by Bob's rulings on the open questions, 17 December 2026:**

- **Whether confining a minted credential to scratch is doctrine.** It is: Bob, 17 December 2026 (harvest map §6, item 64). Rules 15 and 65.

**Closed by recency, 17 December 2026** (details in Corrections):

- **Did the fleet reach teams?** The home document's §8, later than its §4, governs: the installer installs the fleet and is deployed at every release under Bob's standing permission of 18 September 2026.
- **Several instances.** Bob's ruling of 15 October 2026 and the installer's later requirements govern over the September plan: installing alongside is supported (rules 50, 74a), and the requirements' rule refusing a second copy is replaced.
- **How many fleet members.** Five (rule 26a); the later requirements, Bob's ruling of 22 October 2026 and his capture gate of 17 December govern over the home document's three.
- **Where teams are listed.** Not a contradiction: civicsmith.org's "Teams at work" lists teams that chose to be listed; the public directory at believeincities.org lists published work by place. No entry says one replaces the other.
- **One person holding the keys.** Bob's ruling of 8 October 2026 (rule 25) governs over Design Requirement 14 for the keys, until a second maintainer joins.
- **The stewards and a network with no central authority.** Bob's rulings of 11 October 2026 on the stewards stand, as narrowed by his ruling of 17 December 2026 (harvest map §6, item 51): their reach is Civicsmith's own shared infrastructure, the custodial role Design Requirement 1 allows, and directory work products follow Design Requirement 10, flagged and left visible.
- **The stewards and Design Requirement 12.** Bob, 17 December 2026 (harvest map §6, item 51): with reach limited to Civicsmith's own shared services, closed grounds, published reasons and reconsideration by a different steward, a withdrawal is a custodian refusing to carry abuse, not a rejection of a member's work (rules 85, 86, 86a, 86b, 89a).
- **One platform.** Rule 4a.
- **Founder and operator.** Roles, not a contradiction (Terms).
- **Holding the release key behind Bob's approval.** Built on 12 October 2026: the key sits in a signing environment with Bob as required reviewer, and each signing run is approved by him.

**Decided on 16 and 17 December 2026, bearing on this construct:**

- Distribution is in the beta.
- The record stays in SQLite at every level and scales by splitting across stores. Iceberg or Parquet are additions for bulk data only.
- A level 2 or 3 deployment may depend on a Cloudflare product a level 1 team does not use. That a level 1 team never enables it and never sees a charge for it is the storage assessment's stated aim, not part of Bob's answer.
- One extra hop per call at level 2 is accepted: to the head, then to the owning scope.
- The move from level 1 to level 2 stays a step a copy runs on its own data.
- A team chooses its AI providers and its file safety tools from catalogues. Whether one catalogue contract fits both is decided when both are designed.
- Nothing captured is used before it has a file safety verdict. The file scanner is therefore part of how a document enters, from the first beta member.
- The new code is a set of separately testable packages. Keeping the old bundler's "verify what you ship" is the harvest map's note on the bundler's row, a proposal, not one of Bob's decisions.

## In the new architecture

- **Tier:** distribution is in the edges tier. Slices and the kernel never import it.
- **Packages and waves:**

| Package | From | Wave |
|---|---|---|
| `dist/installer` | `installer`, `installer-steps` | Distribution, before the beta |
| `dist/bundler` | `bundler`. Keep "verify what you ship"; lean on a standard bundler for the rest | Distribution |
| `dist/site` | `site` | Distribution |
| `dist/stewards` | `stewards` | Distribution, before the beta, with the site whose listing it polices (Bob, 17 December 2026 (harvest map §6, item 79)) |
| `kernel/instance` | `instance-setup`: which team, which profiles. The first spine needs identity and profile choice only | 1 |
| `fleet/file-scanner` | `file-scanner`; travels with file safety | 2 |
| `fleet/pdf-worker`, `fleet/ocr-worker` | the same | 3 |
| `fleet/sheet-worker` | the same; comes with workbooks | S2 |
| `fleet/agent` | `agent-worker` and its companions | Assistant, before the beta |

- **The fleet's tier.** The map lists the fleet workers among the foundations: packages that take bytes and return results, with no storage of their own. The old file scanner also keeps signatures in the team's file store and holds the tool catalogue, and the assistant's worker holds state for a run. The map does not say how those fit a tier with no storage.
- **The first spine installs nothing.** "A group can install nothing yet": distribution arrives in the second half of the road to the beta.
- **Storage scopes.** The map does not place distribution's own data in a scope. The installer holds none. What an instance records about itself (its team, its settings, its release notices) is settings, and settings are in the head. The published file store is not the published scope: the published scope holds signed editions in the record and is all the public door reads, while file bytes, published ones included, are in a sixth place, the file storage, beside the five scopes. The map does not say how the published file store and the published scope relate. The stewards' service has a store of its own, outside every team's record and so outside the five scopes.
- **The level 1 to level 2 step.** With each package declaring its scope and tables private to packages, the step is: create the new stores; copy each scope's tables to its store, package by package, verifying hashes; switch the routing in the head; remove the copied tables from the original. No id changes and no record is rewritten. A level 1 copy is "level 2 with one of everything". The map does not say which package delivers the step to a team, or whether the installer's update path runs it.
- **Several instances.** If each store of a level 2 copy is a separate named resource, the naming-by-short-name rule must cover every scope's store. The map does not say so.
- **Catalogues.** The file safety tool catalogue lives in the old file scanner. The map proposes a small kernel contract for a catalogue entry that the assistant and intake each register with, "if appropriate".
- **Packages and the release.** The new code is a set of separately testable packages. A release still ships one verified artifact per program, and the check that an artifact is exactly what its source builds carries over. How many packages make one shipped program is not stated in the map.

## In the old code

- **Modules:** `installer` and `installer-steps` (the installer, already a package of its own); `bundler` (the build of each program, the release tooling, the deploy believed only from bytes read back); `site`; `stewards`; `instance-setup` (what a copy is, its reports on itself, the daily release check); and the fleet members `pdf-worker`, `ocr-worker`, `sheet-worker`, `file-scanner`, `agent-worker`, each already its own package.
- **Built, by the home document's own table (September 2026):** version authority; signing and namespaces; byte verification; the rollout wait; the account pin; the installer with sign-in, plan check, file stores, main program and fleet uploaded and verified; three fleet members deployed one at a time; each part's build read back.
- **Since, by the requirements' status lines:** the site, the stewards' service, and installing alongside and guided removal are specified and marked not yet met. The file scanner, the spreadsheet worker and instance setup, which carries the daily release check, were met at earlier dates and each now has requirements marked not yet met.
- **Built later than the home document:** custody of the release key behind Bob's approval (12 October 2026).
- **Ruled or designed, not built, at the dates of the sources:** the sweep of scratch's identity; run-time limits carried from the signed release; the region shown at install and the region picker.
- **Ruled 20 October 2026, build not checked:** the separate test signing key (rule 19a).
- **Absent:** the split record of levels 2 and 3, and so the level 1 to level 2 step.

None of these modules' code was read. The list is from the sources' own statements, the module registry and the harvest map.

## Sources

- `docs/architecture/BIO_Distribution_v0_1.md`, whole: §1 to §10.
- `docs/development/MULTI-INSTANCE-ISOLATION.md`, whole.
- `docs/development/VERIFICATION.md`, whole.
- `docs/architecture/BIO_Technical_Architecture_Decisions_v10.md`: header, §0, §1, §5, §9, §10.1 to §10.3, §10.5, §10.6, §10.9 to §10.11.
- `build/rulings-product/platform.md`, `installer-accounts.md`, `stewards.md`, whole.
- `build/plan/lane-performance/service-levels.html`, whole.
- `build/requirements/`: the "Purpose" of `installer`, `installer-steps`, `bundler`, `site`, `stewards`, `instance-setup`, `pdf-worker`, `ocr-worker`, `sheet-worker`, `file-scanner`, `agent-worker`; and `installer`'s requirements on an account that already holds a copy, in part.
- `docs/harvest/HARVEST-MAP.md` §2, §4, §6, `docs/harvest/SPLIT-DESIGN.md` and `docs/harvest/STORAGE-ASSESSMENT.md` in this repository, for the decisions of 16 and 17 December 2026.
- Read in correction, 17 December 2026: `installer` R9, R16, R17, R19, R21, R26, R32, R55, R62 to R64; `installer-steps` R42; `stewards` R15, R22; the status lines of `site`, `stewards`, `installer`, `file-scanner`, `sheet-worker`, `instance-setup`; Technical Architecture Decisions §10.10, §10.11.
- Read for Bob's rulings on the map revision's questions, 17 December 2026: `docs/harvest/MAP-QUESTIONS.md` question 1; `docs/specs/verification/MAPQ-1-public-release.md`; `build/rulings.md` K5298 (Bob, 26 October 2026: the stewards' address), as that file reports it.
- Read by recency, 17 December 2026: `docs/specs/verification/RECENCY-VERDICTS.md`; `build/rulings.md` K2277, K2922, K2930, K2938, K3471, K4173, K4635, K4746, K4747, K2799, K2819; the branch `origin/lane/ai-design`'s `build/rulings.md` K5438, K5440 to K5444 (recorded on that branch's log, not on main's); `installer` R32, R62, R64, R83; `installer-steps` R41; `site` status line, R4, R15; Distribution's status line, §4, §8.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Rule 7 | Quotes the source's "store"; marks the reading for the whole instance as the spec's widening | Technical Architecture Decisions §10.11, lines 1574-1577 |
| Rule 7a | New: no secret of either tier is written into the record | Technical Architecture Decisions §10.5, lines 1354-1399 |
| Rule 16 | A manifest names the version of the component that produced the write (was "every record an instance writes") | Technical Architecture Decisions §10.10, lines 1527-1558 |
| Rule 18, table | Release key: Bob keeps the passphrase-protected form; held in the work environment until step two, then behind Bob's approval | Distribution §10, lines 176, 182-185, 199-201 |
| Rule 18a | New: the passphrase-less development key leaves the list and its file is deleted | Distribution §10, line 180 |
| Rule 21 | Adds "while the only verifier is the installer this project deploys" | Distribution §10, line 187 |
| Rule 21a | New: the installer refuses a release no listed key signed | Distribution §10, line 192; `installer` R26 |
| Rule 24a | New: the recovery key used offline; unused while the installer is this project's own | Distribution §10, line 196 |
| Rules 41a, 41b | New: the final panel and what is never shown; jurisdiction profiles, none preselected, unchanged by update | `installer` R16, R19, R21 |
| Rule 50a | New: no credential to a copy the installer did not make | `installer` R63 |
| Rule 54a | New: an update installs the chosen release only | `installer` R55 |
| Rules 57a, 57b | New: store place and generation restated, update refused if unreadable; the sealing key never restated | `installer-steps` R42; `installer` R9, R17 |
| Rules 89a, 90 | New: the public register of withdrawals. Rule 90: the retention periods are set as configuration, 90 and 365 days | `stewards` R15, R22 and status line |
| Rule 98 | Marked as the storage assessment's stated aim, not Bob's ruling | `STORAGE-ASSESSMENT.md` line 126; status line 8 |
| Terms | Founder and operator as the sources use them, against spec 01; "release" and "level" used in other senses in specs 02 and 09 | Distribution §5; spec 01 Terms; cross-cutting matter 11 |
| Service levels table; what limits a copy | Level 2 "per project", restored; level 3's "Larger" replaced by "Not stated"; the start-up limit also not lifted by any plan | `service-levels.html`, sections 1 and 3 |
| Who does what | Bob deploys the installer; signing approval ruled, not built | Distribution §4, §10; `installer` status line |
| Settled and open | Retention periods; installer R32 against R62 and R64; Design Requirements 14, 1 and 4, and 12 as approved, against the keys and the stewards | `stewards` R15; `installer` R32, R62, R64; `PRODUCT-BRIEF.md` §4 |
| Decided list | "Never sees a charge" and "verify what you ship" labelled as the assessment's aim and the map's note | `STORAGE-ASSESSMENT.md` line 126, §8; `HARVEST-MAP.md` line 519, §6 item 14 |
| In the new architecture | The published file store is not the published scope | `SPLIT-DESIGN.md` lines 45, 47 |
| In the old code | Site, stewards, installing alongside and removal are not yet met; scanner, spreadsheet worker and instance setup have unmet requirements | Status lines of those requirement files |
| Omitted list | Not added: none. All ten listed omissions were confirmed and added | |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Rule 4a | New: installs into Cloudflare; Design Requirements 9 and 14 bind work products and communications, not the host. "One platform" closed. Verdict inferred | Design Requirements 9, 14 (April, June 2026; document's own date) | K3595 (Bob, 16 Oct), K4635 (Bob, 22 Oct); Bob 17 Dec, HARVEST-MAP §6 items 13, 14 (dated in the log and the map) |
| Rule 18, table; rule 19 | Release key's signing form is in a locked signing environment with Bob as required reviewer; keys and passphrases in Bob's own password store. Amends today's verification row on rule 18 ("held in the work environment until step two"): step two was done | K2277 (Bob, 8 Oct): "everything in Bob's password manager"; Distribution §10 (draft, to 25 Sep) | K2922 (Bob, 12 Oct), K2930 (session's record, 12 Oct) |
| Rule 19a | New: a separate test key for development releases, trusted only by test instances. Rule 19 limited to releases a real team can install. Details by a session under delegation | Rule 19 as written (K2277, Bob, 8 Oct) | K4173 (Bob, "B", 20 Oct; details by the session) |
| Open list; Who does what; In the old code | "Holding the release key behind Bob's approval: not built" closed; "(ruled, not built)" removed. Amends today's verification row on Who does what | Distribution §10 status (to 25 Sep) | K2930, K2938 (12 Oct): signing runs approved by Bob |
| Who does what | "Bob deploys the installer, whose releases are his gate" replaced: a session deploys it at each release under his standing permission. Amends today's verification row, which followed §4 | Distribution §4 (14 Sep) | Distribution §8 (between 18 and 25 Sep; doc status line), Bob's standing permission of 18 Sep |
| Rule 25; Differences | "One person holding the keys" closed | Design Requirement 14 (April, June 2026) | K2277 (Bob, 8 Oct) |
| Differences | "Stewards and a network with no central authority" closed | Design Requirements 1, 4; DEC-111 (Bob, 1 Oct) | K2782, K2799, K2819 (Bob, 11 Oct) |
| Open list | "Stewards and Design Requirement 12" stays open, narrowed to two readings: withdrawing a listing does not stop taking part; withdrawing a member's shared template may be rejecting a member's work | K2819 (Bob, 11 Oct) | Design Requirement 12 as approved (Bob, 17 Dec) |
| Differences | "Did the fleet reach groups?" closed: §8 governs | Distribution §4 (14 Sep) | Distribution §8 (18-25 Sep; doc status line) |
| Rule 26a; Differences | New: five fleet members. "How many fleet members" closed | Distribution §4 (14 Sep) | `file-scanner`, `sheet-worker` requirements (later status lines); Bob's "turn containers on" (22 Oct); HARVEST-MAP §6 item 7 (Bob, 17 Dec) |
| Rule 74a; Differences | New: an account holding a copy is offered update, alongside, remove; fleet per instance. "Several instances" closed; the shared form becomes an open gap, not a contradiction (Bob's 15 Sep words permit it, nothing requires it) | Distribution §7, MULTI-INSTANCE-ISOLATION (14-15 Sep); `installer` R32 | K3471 (Bob, 15 Oct); `installer` R62, R64 (T50, between 14 and 26 Oct; they state they replace R32) |
| Differences | "Where groups are listed" closed: not a contradiction. civicsmith.org lists teams that chose; believeincities.org is the directory of published work by place | DEC-111 (Bob, 1 Oct); Design Requirement 10 | DEC-206 (13 Oct, recorded K3079); `site` R4, R15 (T49, T50) |
| Terms, Founder | Roles that may be one person; whether they must be is a gap | Distribution §5 (draft, 14 Sep) | Spec 01 Terms. Not a contradiction |
| Terms, words | Member-facing text says "team"; identifiers keep "group". The word for these documents stays open (gap; Bob to choose) | brand-and-voice "group" (on or before 8 Oct, git) | K3472 (Bob, 15 Oct) |
| Terms; rule 92; service levels table | Levels named Team, Institution, Enterprise. The renaming onto the October levels is a session's reading under delegation of Bob's names | Service-levels study and K4746 (Bob, 23 Oct): Team, Organization, Coalition or institution | K5438 (Bob, 27 Oct), K5442 (session, 27 Oct); branch log |
| Rule 92a | New: one speed bar at every level; a copy past its range told to move up | K4746 (23 Oct) | K5438 (Bob, 27 Oct); branch log |
| Rule 94; table note | Figures may be shown at install marked not yet measured, never invented. A session's details under delegation override Bob's earlier "confirmed by measurement before a team sees them" | K4746 (Bob, 23 Oct) | K5444 (Bob's question, 27 Oct; the rule is the session's details); branch log |
| Rule 95 | Gauge shown to administrators only, warnings at 70% and 90% naming the factors. Refinement, not a contradiction | — | K4635 (Bob, 22 Oct), K5442 (27 Oct) |
| Rule 96a; Who does what | New: level chosen at install | Rule 96 (K4746, 23 Oct) | K5444 (Bob, 27 Oct); branch log |
| Rules 99a, 101, 102 | New 99a: the two-choice picker, the file store's setting, never combined. Rule 101: "not a jurisdiction" narrowed to "not a legal jurisdiction the product reasons about", since "keep my data" uses the provider's jurisdiction setting. Rule 102: move by export and import. The details in 99a by a session under delegation | `installer-steps` R41, `installer` R83 (fix round 7, about 23-24 Oct) | K5440, K5441 (Bob, 27 Oct), K5443 (session, 27 Oct); branch log |
| Open list | Region at level 2 stays open: a gap. Bob's 27 Oct rulings cover level 1 only | — | K5440, K5441 |
| Open list; table | Level 2 split: "per project" removed as the split's principle; the five-scope split marked a proposal. Stays open: the later side is a proposal. Amends today's open item, which said the level 2 column "changes" | Service-levels study (23 Oct): split per project | HARVEST-MAP §6 items 12, 13, 22, 29, 37 (Bob, 17 Dec); `SPLIT-DESIGN.md` (proposal) |
| Packages table; open list | Stewards placed after the beta is only the map's proposal. Whether the beta is a "public release", and so needs the stewards' address, stays open (gap) | HARVEST-MAP §4 (proposal) | K2799 (Bob, 11 Oct); HARVEST-MAP §6 item 35 (Bob, 17 Dec) |
| Rule 31 table, file scanner | No verdict: held and told why; replaces the earlier ruling | K1928 Q4 (Bob, 7 Oct): low-risk original opens marked "not scanned" | HARVEST-MAP §6 item 7 (Bob, 17 Dec) |
| Who does what, administrator | Catalogues are Civicsmith's, a team chooses and may narrow | AIR10 (17 Oct) members "add their own" | AD10, AD11 (Bob, 20-21 Oct), K5481 (Bob, 27 Oct) |
| Open list | Stays open: confining a minted credential to scratch, "Bob's ruling is owed"; no later entry found in main's log (gap) | Distribution status (24 Sep) | — |
| Open list | Stays open as statuses or gaps: draft awaiting review; scratch sweep; binding order unverified; run-time limits; web archives; picker not built; stewards' address; uptime and enterprise prices | — | — |

### 17 December 2026, Bob's rulings

| Where | Change | Ruling |
|---|---|---|
| Rule 85 | Grounds closed: fabricated evidence, harassment, impersonation; "or other abuse" removed | Harvest map §6, item 51 |
| Rule 86 | Reach limited to Civicsmith's own shared services; the public listing named as "Teams at work" on civicsmith.org; a withdrawn template stays in its author's copy | Harvest map §6, item 51 |
| Rule 86a | New: directory work products at believeincities.org are flagged and left visible, never withdrawn | Harvest map §6, item 51 |
| Rule 86b | New: reconsideration decided by a steward who did not make the withdrawal | Harvest map §6, item 51 |
| Rule 89a | The register publishes each withdrawal's ground and reason; it no longer withholds the reason | Harvest map §6, item 51 |
| Who does what | Stewards' row: own shared services, flagging, published reasons, reconsideration | Harvest map §6, item 51 |
| Settled list | The stewards' limits restated as ruled | Harvest map §6, item 51 |
| Open list; Closed by recency | "The stewards and Design Requirement 12" closed; "Stewards and a network with no central authority" restated as narrowed. Supersedes the recency row that kept it open | Harvest map §6, item 51 |

### 17 December 2026, Bob's rulings on the open questions

| Where | Change | Ruling |
|---|---|---|
| Rule 65 | "Can be confined" becomes "is confined": every credential minted for live verification is minted locked to scratch; naming scratch on each call with the counter check kept only for the dashboard credentials, which cannot be locked | Harvest map §6, item 64 |
| Rule 15 | The release checklist requires every minted verification credential to be locked to scratch | Harvest map §6, item 64 |
| Open list; Settled list | "Whether confining a minted credential to scratch is doctrine" closed and listed as settled. Supersedes the recency row that kept it open | Harvest map §6, item 64 |
| Rule 86c | New: the listing rule of 15 October 2026 says who may be listed; the three grounds of rule 85 say when a listing may be withdrawn. Both stand | Harvest map §6, item 72 |
| Settled list | The listing rule and the withdrawal grounds added as settled | Harvest map §6, item 72 |

### 17 December 2026, Bob's rulings on the map revision's questions

| Where | Change | Ruling |
|---|---|---|
| Rule 90a (new) | Both conditions of rule 90 are met: the stewards' address, `stewards@civicsmith.org`, named by Bob on 26 October 2026 (K5298); the service is in the beta, in the distribution wave, because the civicsmith.org listing it polices ships there | Bob, 17 December 2026 (harvest map §6, item 79) |
| Open list | "The stewards' contact address is not set" removed as stale against K5298 (26 October 2026). "Whether the beta counts as a public release" closed: it no longer decides the stewards' placement. Who the beta goes to kept as a narrower gap. Supersedes today's verification and recency rows that kept both open | Bob, 17 December 2026 (harvest map §6, item 79) |
| Closed list | Both items listed as closed by the ruling | Bob, 17 December 2026 (harvest map §6, item 79) |
| Packages table, `dist/stewards` | Wave: distribution, before the beta (was the map's "Later", a proposal) | Bob, 17 December 2026 (harvest map §6, item 79) |
| Sources | `MAP-QUESTIONS.md` question 1, `verification/MAPQ-1-public-release.md` and K5298 named | Bob, 17 December 2026 (harvest map §6, item 79) |
