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
| `build/plan/lane-performance/service-levels.html` | A study of 23 October 2026 with Bob's decision recorded in it. Its figures are estimates, to be confirmed by measurement before a group sees them | Whole, as extracted text |
| `build/requirements/`: `installer`, `installer-steps`, `bundler`, `site`, `stewards`, `instance-setup`, `pdf-worker`, `ocr-worker`, `sheet-worker`, `file-scanner`, `agent-worker` | Each old module's stated purpose | The "Purpose" section of each. In `installer` I also read the eleven requirements on an account that already holds a copy, each cut off at about 1,500 characters, to check one conflict. Statements that rest on that partial reading, or on a search, are marked |
| `docs/harvest/SPLIT-DESIGN.md`, `STORAGE-ASSESSMENT.md`, `HARVEST-MAP.md` §2, §4, §6 | Proposals of 17 December 2026 with Bob's decisions recorded in them | Whole (the map: the sections named) |
| Bob's decisions of 16 and 17 December 2026 | Decided | From the harvest documents |

Of the Technical Architecture Decisions, §9 (the technology stack), §10.1, §10.5 and §10.6 describe the retired platform and are superseded by the home document. Its §5 "distribution risk tiering" is about distributing a work product, not software, and belongs to publication and action. What this spec takes from it is three general rules: the mechanical verification law, the manifest's version field, and "a guarantee the store states must be enforced by something the store controls".

No module's code was read.

## What it is

Distribution is how Civicsmith reaches a group and stays honest once it is there. A group, as small as one person, installs its own instance into its own hosting account, and from then on holds its own record, its own captured files and its own published cases under its own credentials.

The construct covers the release (what a version is and how a group can know it is authentic), the installer, updates, the fleet of helper programs that run beside the main program, several instances in one account, the network's own site, the stewards, and what a group is told about cost, limits, region and service levels.

## Why it matters

> The distribution model IS the product. (Distribution §1)

- There is no hosted service, no central record, and no operator who can read a group's evidence. A group's evidence never passes through a server Civicsmith's makers run.
- A group can be left, mirrored and outlived, and a stranger can verify what it published without the instance's cooperation.
- An instance is installed by a stranger into an account its makers never see. Every rule here exists so that such an instance behaves as described and can prove it.
- The release key is a supply-chain key for every group that installs. Whoever holds its private half can sign a release every installer accepts.
- Two instances on different builds would tell members different things. So "which build answered" is a product question, not a housekeeping one.

## Terms

| Term | Meaning |
|---|---|
| Instance | One group's own running Civicsmith, in the group's own hosting account. Also called a copy |
| Sovereign | Held and run by the group alone: its account, its credentials, its bytes |
| Main program | The one program that fronts an instance's record and serves its members. The old code calls it the plane |
| Fleet member | A program beside the main program that does one heavy thing the main program calls |
| Release | A signed statement about bytes: a version, the main program's hash and size, one entry per fleet member, and the signatures. Spec 02 uses "release" in another sense: a held capture released for use |
| Fleet statement | The part of a release that lists each fleet member's bytes and upload facts, signed in its own namespace |
| Namespace | What a signature is declared to be for. A signature made for one purpose is not accepted for another |
| Installer | A program a group opens in a browser, which installs a release into the group's account and later updates it |
| Founder | The person who runs the installer for a group. The distribution document says "founder" for the person who gets the account ready and installs, and "operator" for whoever runs an update. Spec 01 defines the two words apart: the founder is the person who claimed the copy, the operator the holder of the root of trust. Whether they are one person here is not stated in the sources read |
| Read back | To fetch what the account now holds and compare it with the signed release. The only thing that decides whether a step succeeded |
| Serving | Answering requests on a given build. A build can be uploaded and not yet serving |
| Scratch | A separate namespace of an instance used for live verification, never the real record |
| Canary | The battery a release fires at a deployed instance to check it |
| Short name | The permanent name a group chooses for its instance at install. Every resource the instance holds in the account is named from it |
| Service level | What a copy can do (record size, members working at once, upload size), with the design stage and the hosting plan that needs. Spec 09 uses "level" in another sense, for how far a search reached |
| Stewards | "Civicsmith's stewards": the people who receive reports of abuse of Civicsmith itself. Believe in Oakland is responsible |

The canon's later documents say "team" where earlier ones say "group". This spec says "group".

## Rules

**The sovereign instance**

1. A group installs its own instance into its own hosting account. There is no hosted service and no central record.
2. An instance holds its own record, its own captured bytes and its own published cases, under the group's own credentials.
3. Opening the account, verifying its email, adding a payment card and choosing the plan are the founder's own acts on the hosting provider's pages. The installer never does them.
4. An instance runs on the provider's paid plan, "Workers Paid". This is a requirement, not an optimisation, and the installer refuses a free account. The ruling's words: "the honest description of the change is $0/month plus a card becomes $5/month plus a card — not free becomes paid".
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
15. A release is cut only from a fully passing main line: the whole test battery, the installer's own tests, the version check, signing with its negative controls, a deploy with the rollout waited for, live verification in scratch, and the installer rebuilt and confirmed to hold nothing of any group's.
16. A manifest names the version of the component that produced the write, so a consumer knows under which writer's contract to read it.

**The signing keys**

17. A release is worth only what its signature adds over write access to the repository. That is decided by who can use the key, not by the code that checks it.
18. There are three kinds of key:

| Key | Signs | Public half held by | Private half held by |
|---|---|---|---|
| Release key | The main program's bytes and the fleet statement | The installer's list of accepted signers | Generated fresh by Bob with a passphrase; Bob keeps its passphrase-protected form. Held in the work environment until, before the first real group installs, it becomes a secret only Bob's approval can use (rule 19) |
| Recovery key | One release only: the one that replaces a lost or stolen release key | The installer's list, beside the release key | Bob alone, offline, with a passphrase. Never in an environment, a repository, a workflow or a session |
| Ratify key | A member's ratifications | That member's own instance, never the installer | The member |

18a. The development key made without a passphrase leaves the installer's list when the release and recovery keys enter it, and its file is deleted. Once it is out of the list, a copy of it left anywhere signs nothing an installer accepts.
19. Before the first real group installs, the release key is held where only Bob's approval can use it, one approval per release. Sessions assemble a release and never sign it, and no session can change who approves.
20. A key is replaced only when it is lost, stolen or changes hands, plus one planned replacement when the release key moves into the approval-locked place.
21. While the only verifier is the installer this project deploys, replacing a key takes four acts: generate a new one with a passphrase; put its public half in the installer's list and remove the old one; replace it where it is held; re-sign the current release and rebuild and redeploy the installer.
21a. The installer refuses a release that no key on its list signed.
22. There is no revocation list. Removing a key from the installer's list and redeploying is the revocation. A lost key and a stolen key leave alike.
23. Groups hold nothing to change when a key is replaced. Releases signed earlier stay verifiable against the old public half.
24. The recovery key is needed once a verifier holds its own list of accepted signers: an installer a group runs, or a copy that updates itself. Such a verifier accepts a replacement key only if a key it already holds signed it. After its one use the recovery key is spent, and a new one is armed in the same change.
24a. The recovery key is used offline: Bob loads it with its passphrase, signs the payload a session gives him, and returns the signature. While the installer is this project's own, the four acts of rule 21 are enough and the recovery key stays unused.
25. Bob alone acts on the keys for now, and keeps a second copy of the recovery key in another place he controls. This is revisited when a second maintainer joins. (Bob, 8 October 2026.)

**The fleet**

26. A fleet member does one heavy, dependency-laden thing for the main program, and is reached only through the main program's binding to it.
27. A fleet member holds no record and writes nothing to it. What changes in the record is changed by the main program.
28. Each member has its own version and rolls out on its own. So every verification establishes which build answered, for each member as well as the main program.
29. A binding names the instance being installed, never a name fixed in a file.
30. Each member reaches a group as one bundled, hashed, signed artifact. The installer never skips verification for a member: "an unverified artifact installed into a group's account is the one thing [the list of accepted signers] exists to prevent".
31. An absent member is stated, per member, at install and at update, and never silently. Each absence has a named, honest consequence:

| Member absent or off | What the instance does |
|---|---|
| OCR worker | Claims nothing about a scanned page's text |
| The assistant's worker | The assistant says the capability is unavailable |
| Spreadsheet worker | Answers that the workbook is not recomputed here, and why. It is off until an administrator enables it |
| File scanner | The canon read here does not state the branch. Under the capture gate agreed on 17 December 2026, a document with no verdict stays held and the member is told why |
| PDF worker | Not stated in the sources read |

32. An installer that installs the main program and not the fleet produces an instance that silently does less than every description of it. So the installer installs the fleet.
33. A shared stateless member across several instances in one account is acceptable only if results are rigorously partitioned by instance. Bob, 15 September 2026: "I don't have a problem with all instances using a single OCR worker", with "structural isolation so that a shared worker is incapable of writing to the wrong partition."
34. The file scanner reads a duplicate of the stored bytes and never writes, moves or changes a capture. It sends a file's bytes, an address's hash prefix or a counts record only to an outside tool the main program names for that call.
35. The assistant's worker never attests, concludes, accepts or publishes. Its full rules are in `11-assistant-and-ai-roles.md`.

**The installer**

36. "The installer alone installs every part of a group's Civicsmith, 'without fail'." (Bob's product ruling.)
37. The installer holds nothing of any group's. Its own configuration has an empty list of bindings, and a test asserts it.
38. The installer works under a scoped, short-lived permission the founder grants on the provider's own page. It stores no credential and keeps nothing between calls.
39. The installer never asks the founder for a token or an account id.
40. No credential travels in a URL.
41. The installer carries the release embedded in it.
41a. The final panel shows the address, the one-time password and the probe credential, once. It never shows the instance's internal secrets, its AI credential or the hosting provider's token. No credential generated or supplied appears in any other page, log or error text.
41b. The install offers the jurisdiction profiles held, each by name and coverage, with none preselected. Choosing none is allowed, and the page says what that means. An update never changes the choice.
42. Before any outside group installs there are three stages, by Bob's ruling of 22 October 2026: "A, but the 'Check my account' button is a gate that must be passed in order for the install to proceed. This allows the installer to help the team prepare for the install rather than ha[ve] it fail midway through."
    - **Get ready.** A plain guide, one numbered step each, with a button that opens the exact provider page and a line on what the founder will see: open an account in the group's name with a shared email; verify the email; add a payment card; switch to the paid plan; turn containers on. The guide links to the provider's pages and does not describe them in detail. The links are checked on a schedule.
    - **Check my account.** Every check the install will make, run at once, creating nothing that stays: the paid plan, containers on, room under the account's limits, the short name free, and a payment method. Each line reads ready or not, with its own fix and link. It can be run as often as the founder likes.
    - **The gate.** "Install now" is offered only when every line is ready. The install's own stops remain as a second line of defence, never the first.
43. The installer handles every unready condition in its own interface.
44. Each install step is named and reported as it happens: sign in to the group's account; choose the account; check that nothing of that name already exists; check the plan; make the two file stores; generate the instance's credentials; install the main program and read its bytes back; fetch, verify and upload each fleet member; bind the main program to the members now present; set the address; read the whole back.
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

54. An update goes through the same steps as an install, and changes neither the group's credentials nor its record.
54a. An update installs the release an administrator chose in the instance's settings, exactly that version, and no other. A release of any other version, or one that fails a check of its bytes or signature, is not installed, and the founder is told why and that the instance runs as before.
55. An update binds the main program to all the members the copy already has before anything else, so an update never un-binds them.
56. An instance checks once a day whether a newer signed release is out. It holds the verified notice and each administrator's decision on it. It installs nothing itself.
57. An instance records once which group produces its record. Where an older copy still owes that act, an update tells the founder that it is owed and what the copy refuses until it is done, and offers the installed name as a suggestion only. An update never performs the act.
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
65. A credential minted for verification can be confined to scratch for its whole life. The credentials an operator sets in the hosting dashboard cannot be confined, so every caller holding one names scratch on every call, and the real record's counters are read before and after.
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
75. No instance shares another's file stores. A shared published store would break the publication fence between groups.
76. No install overwrites another instance's fleet.
77. The check that nothing already exists probes the instance's file stores and its fleet members, not only its main program.
78. Where a member is shared between instances, the instance's identity travels with each request, and the member cannot address another instance's partition. For the assistant's worker, the instance and its credential scope travel with the request and never cross.
79. A copy installed under the older fixed names keeps them. Isolation applies to new installs; a live copy's data is never migrated by copying.
80. One group in one account is already isolated by the account boundary.

**The network's site**

81. Civicsmith's own website says what Civicsmith is, how a group starts its own, and which groups chose to be listed. It is kept by the stewards.
82. The site serves fixed pages and files. It holds no accounts, reads no group's record, sends nothing anywhere and stores nothing.

**The stewards**

83. The stewards' service is run by Civicsmith, apart from every group's instance. No instance transmits anything to it.
84. It is shown publicly only as "Civicsmith's stewards", with Believe in Oakland responsible.
85. Anyone, without an account, may report fabricated evidence, harassment, impersonation or other abuse, about a group's public identity or a published case. Anonymous reports are accepted.
86. Only the stewards read reports. They decide each one with a reason: dismiss it, or withdraw a shared service (a shared profile contribution, an item of the template library, a public listing).
87. No operation of the service can reach or change a group's record.
88. A member's own hidden project is never rescued.
89. The service also serves a plain guide to what a group holds and who could compel it.
89a. While open, the service serves anyone, without sign-in, a public register of standing withdrawals: the service, the item, since when and the kind of report. It never shows the report, its reasons, the reporter or the steward. A reinstated withdrawal leaves the register.
90. The service does not open to the public until Bob has named the stewards' contact address and both retention periods are set. No public release is cut without the address. The configuration the module commits sets them by Bob's decision: a reporter's contact is erased 90 days after a report's latest decision, and the report is deleted after 365 days, except a withdrawal that still stands.

**Cost, limits and service levels**

91. A group is told that the size its record can reach depends on its hosting plan and on the infrastructure.
92. Service levels are defined by what a copy can do: record size, members working at once, upload size. Each names the design stage and the hosting plan it needs. They are not named after the provider's plans. (Bob, 23 October 2026: "A for both questions".)
93. A higher hosting plan does not by itself make a copy faster or larger. A group is told so.
94. No figure reaches a group before it has been measured.
95. An instance shows a measured gauge of how full its record is, with stated warnings.
96. A group moves up a level by changing its own hosting plan, which is its own act.
97. The move from level 1 to level 2 is a step a copy runs on its own data.
98. A level 1 group pays nothing for anything only a larger level uses. *(The storage assessment's stated aim: "A level 1 team never creates a bulk table, never enables the catalog and never sees a charge for it. That has to stay true." Bob accepted the assessment's starting position on 17 December 2026; this sentence is the assessment's, not his.)*

**Region**

99. A group's record is placed near the group, chosen at install from the founder's location and shown on the install screen. A group with a legal requirement can pick a region. (Bob, 23 October 2026.)
100. Where the founder's location cannot be read, no region is guessed. *(From the requirements, by search.)*
101. A region is where the hosting provider runs the group's record. It is not a jurisdiction and not a place the product acts on. *(From the requirements, by search.)*
102. The placement cannot be changed once the record is created.

## How it works

### What an instance is made of

One main program fronting one store that holds the record; two file stores, one for captured bytes and one for what is published; the fleet members it has, each bound to it; the member interface; and a front page. It runs in the group's own account on the paid plan.

### The fleet members

| Member | What it does | What it reads | Runs as |
|---|---|---|---|
| PDF worker | Reads the text of a captured PDF where the main program cannot carry the library that does it. Answers in the record's own vocabulary | The captured bytes, from the file store | A program beside the main program |
| OCR worker | Renders a page to pixels and reads it, line by line, each line with the rectangle it came from and the engine's confidence; or a named refusal, "leaving the document honestly unread" | The captured bytes, by digest and page | The same |
| The assistant's worker | Performs an AI run for the main program. Walks a fixed control table; the model decides inside a step and never when the loop stops. Every change is made by the main program at an operation the run's credential admits | A run to continue and its AI credential | The same |
| File scanner | Answers a virus scanner's verdict with its signature versions, or a safe view rendered as page images. Keeps the signatures mirrored daily in the group's file store. Holds the catalogue of outside security tools and one adapter per tool | A duplicate of the stored bytes, by digest | Containers in the group's account, asleep when idle |
| Spreadsheet worker | Recomputes every formula in a captured workbook with a pinned engine and answers each cell's value with the engine's version | The captured workbook, by digest | A program beside the main program |

### Installing

The founder follows "Get ready", then grants the installer permission on the provider's page, then runs "Check my account" until every line is ready, then installs. The page shows each step as it happens. At the end the founder is given a one-time password, shown once, with which they claim the instance.

The requirements, read in part, add: every step can be resumed after a closed browser or a lost connection, and says that it resumed; a partial state is detected and completed or rolled back; one install runs at a time on an account; a slow or rate-limited provider is retried with visible progress, and only a lasting failure reaches the founder, in plain words with one action.

### An account that already holds a copy

The home document, of September 2026, describes this as planned and not built. The installer's later requirements, read in part, specify it: the founder is told what is already there, read from that copy's own program and stored nowhere, and is offered three choices: update it, install alongside it under a short name no copy there holds, or remove it and install. Removal lists what would be deleted for good and happens only after the founder types the short name.

### The site and the stewards

The site and the stewards' service are the only two things in this construct that Civicsmith's makers run. Neither holds or can reach any group's record.

### The service levels

| | Level 1, Team | Level 2, Organization | Level 3, Coalition or institution |
|---|---|---|---|
| Design, as studied in October 2026 | One store per group | The record split across stores per project, bulk text in file storage | Level 2, with very busy tables split further and reads cached |
| Hosting plan | Workers Paid; any domain | Workers Paid; a business plan optional, for an uptime guarantee and larger uploads | An enterprise contract |
| Size | About 50 GB of captured files, 8,000 to 12,000 documents | About 10 GB of database per project; hundreds of GB in total | Not stated |
| Members working at once | About 15 to 25 | Grows with the number of active projects | Not stated |
| Uploads | To 100 MB | To 200 MB with the business plan | To 5 GB |
| Adds | | | Data kept in chosen regions; higher limits on request; round-the-clock support |
| Cost a month | $5 to about $25 | About $10 to $60, plus $200 to $250 with the business plan | By quote |

All sizes and counts are the study's estimates. "They should be confirmed by a load test on a scratch copy before any figure is shown to a team."

### What limits a copy

In the order a growing group meets them, from the October study: one store serves one request at a time; a store holds 10 GB, and past it every write fails; the main program must start within one second; memory is 128 MB per program; an upload through the main program is capped by the plan; browsers for capturing pages and containers for the scanner are metered. None of the first four is lifted by a higher plan. The first, second and fourth are lifted only by Civicsmith's own design; the start-up limit is the same on every plan, and a technical fix was in progress. The settings screen warns at 70% and 90% of the store.

The first charge past the plan's allowance is rows written, heaviest when large documents are read in.

## Who does what

| | Does |
|---|---|
| The founder | Opens and pays for the account; grants the installer permission; chooses the short name; runs the checks; installs; claims the instance; supplies an instance AI credential if the group wants one; chooses to update |
| An administrator | Decides on each release notice; enables the spreadsheet worker; chooses file safety tools and AI providers from the catalogues |
| The installer | Checks the account; installs and binds every part; reads everything back; names what lags; holds nothing |
| The instance | Reports which build each part serves and whether its bindings are healthy; checks daily for a release; shows its storage gauge; states what an absent member costs |
| The stewards | Read reports; dismiss or withdraw a shared service, with a reason |
| Bob | Holds the release and recovery keys; approves each signing (ruled, not built at the sources' dates); deploys the installer, whose releases are his gate; names the stewards' contact address |

## Settled and open

**Settled:** the sovereign model; the paid plan required and no domain required; one version authority; signing, namespaces and byte verification; the rollout wait; the installer installing the fleet and holding nothing; get ready, check, gate; the three-act binding order; per-member degradation stated; a shared worker allowed only with structural partition; the custody of the keys; the stewards' service and its limits; service levels defined by what a copy can do; a record placed near the group; the level 1 to level 2 move as a step a copy runs on its own data.

**Open, as the sources record it:**

- The home document is a draft awaiting Bob's review.
- The sweep of scratch's own identity is decided and, at the document's date, not built.
- Whether confining a minted credential to scratch is doctrine: "Bob's ruling … is owed."
- The three-act binding order and the closing re-upload were, at the document's date, not verified on a real account.
- Carrying the main program's limits at run time from the signed release is not built: the release has no field for them.
- Holding the release key behind Bob's approval is ruled and, at the document's date, not built.
- A shared assistant's worker serving several instances is "named as the hard case and not designed".
- Interchange of web archives and the custody of captured bytes at scale are not designed.
- The region shown on the install screen, and the region picker, were not yet built when the requirement was written. *(By search.)*
- The stewards' contact address is not set in the sources read. The retention periods are set in the stewards' requirements as configuration values (90 days and 365 days, by Bob's decision); the requirements' status line states them as "contact kept 90 days and the report 1 year".
- Not stated anywhere the study found: whether the provider's business uptime guarantee covers the products Civicsmith runs on, and enterprise prices.

**Differences inside the canon, not resolved here:**

- **Did the fleet reach groups?** The home document's §4 says the one remaining act is Bob's, and that until then no group receives the fleet. Its §8 says the installer that installs the fleet is built and deployed at every cut since Bob's standing permission of 18 September 2026. The second is the later text.
- **Several instances.** The home document and the isolation plan say planned and not built, sequenced after the member surfaces. Bob's later product ruling says an account already holding a Civicsmith is a supported situation, and the installer's requirements specify installing alongside. The plan offered two forms, a set of programs per instance or shared programs with structural partition. The requirements, as far as I read them, take the first for every fleet member. Whether the shared form is still wanted is not stated. The installer's own requirements still carry a rule refusing a second copy in one account, "one installation of Civicsmith per Cloudflare account is supported for now"; the later rules on an account that already holds a copy state that they replace that refusal.
- **How many fleet members.** The home document names three (PDF, OCR, the assistant's). The requirements add the file scanner and the spreadsheet worker, and "turn containers on" in Bob's ruling of 22 October presumes the scanner.
- **Where groups are listed.** The site's stated purpose has the listed groups on civicsmith.org. The product brief places the public directory at believeincities.org. I did not read the source of the brief's statement.

- **One person holding the keys.** Design Requirement 14 holds that no person is essential. Rule 25 has Bob alone act on the release and recovery keys, "revisited when a second maintainer joins". The sources do not discuss the two together.
- **The stewards and a network with no central authority.** Design Requirement 1 holds "no hierarchy, no headquarters, no central authority", and Requirement 4 "quality by publishing standards and reproducibility, not gatekeepers". The stewards' service is run by Civicsmith and can withdraw a shared service or a public listing (rule 86). The sources do not discuss the stewards against these requirements.

**Differences between the canon and the decisions of 16 and 17 December 2026:**

- **The stewards and Design Requirement 12.** The wording Bob approved on 17 December 2026 says no person has authority "to approve or reject a member's work or to gate who takes part". The stewards decide reports and may withdraw a group's shared contribution or public listing (rule 86). Whether that is gating is not settled.

- **How the record splits at level 2.** The October study splits "per project", with about 10 GB per project. On 17 December Bob made the October design an input, not a constraint. The split now proposed is by kind of data, into five scopes: head, corpus, meaning, project and published. So the level 2 column above changes: each scope has its own store, with one per project for that project's own thinking. The sizes and counts in the table were estimated for the October shape and have not been re-estimated.
- **Region.** A placement is per store and cannot move. At level 2 there are several stores. No source says how each new store's region is chosen or kept the same.
- **One platform.** The design requirements hold "multiple platforms; none essential" and "no single point of failure", and the Technical Architecture Decisions say "treat every external service as replaceable". The construct as designed installs only into a Cloudflare account. On 17 December Bob accepted that a level 2 or 3 deployment may depend on a Cloudflare product a level 1 group never uses. No source I read reconciles the requirement with the single host.

**Decided on 16 and 17 December 2026, bearing on this construct:**

- Distribution is in the beta.
- The record stays in SQLite at every level and scales by splitting across stores. Iceberg or Parquet are additions for bulk data only.
- A level 2 or 3 deployment may depend on a Cloudflare product a level 1 group does not use. That a level 1 group never enables it and never sees a charge for it is the storage assessment's stated aim, not part of Bob's answer.
- The move from level 1 to level 2 stays a step a copy runs on its own data.
- A group chooses its AI providers and its file safety tools from catalogues. Whether one catalogue contract fits both is decided when both are designed.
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
| `dist/stewards` | `stewards` | "Later", after the beta, as the map now stands |
| `kernel/instance` | `instance-setup`: which group, which profiles. The first spine needs identity and profile choice only | 1 |
| `fleet/file-scanner` | `file-scanner`; travels with file safety | 2 |
| `fleet/pdf-worker`, `fleet/ocr-worker` | the same | 3 |
| `fleet/sheet-worker` | the same; comes with workbooks | S2 |
| `fleet/agent` | `agent-worker` and its companions | Assistant, before the beta |

- **The fleet's tier.** The map lists the fleet workers among the foundations: packages that take bytes and return results, with no storage of their own. The old file scanner also keeps signatures in the group's file store and holds the tool catalogue, and the assistant's worker holds state for a run. The map does not say how those fit a tier with no storage.
- **The first spine installs nothing.** "A group can install nothing yet": distribution arrives in the second half of the road to the beta.
- **Storage scopes.** The map does not place distribution's own data in a scope. The installer holds none. What an instance records about itself (its group, its settings, its release notices) is settings, and settings are in the head. The published file store is not the published scope: the published scope holds signed editions in the record and is all the public door reads, while file bytes, published ones included, are in a sixth place, the file storage, beside the five scopes. The map does not say how the published file store and the published scope relate. The stewards' service has a store of its own, outside every group's record and so outside the five scopes.
- **The level 1 to level 2 step.** With each package declaring its scope and tables private to packages, the step is: create the new stores; copy each scope's tables to its store, package by package, verifying hashes; switch the routing in the head; remove the copied tables from the original. No id changes and no record is rewritten. A level 1 copy is "level 2 with one of everything". The map does not say which package delivers the step to a group, or whether the installer's update path runs it.
- **Several instances.** If each store of a level 2 copy is a separate named resource, the naming-by-short-name rule must cover every scope's store. The map does not say so.
- **Catalogues.** The file safety tool catalogue lives in the old file scanner. The map proposes a small kernel contract for a catalogue entry that the assistant and intake each register with, "if appropriate".
- **Packages and the release.** The new code is a set of separately testable packages. A release still ships one verified artifact per program, and the check that an artifact is exactly what its source builds carries over. How many packages make one shipped program is not stated in the map.

## In the old code

- **Modules:** `installer` and `installer-steps` (the installer, already a package of its own); `bundler` (the build of each program, the release tooling, the deploy believed only from bytes read back); `site`; `stewards`; `instance-setup` (what a copy is, its reports on itself, the daily release check); and the fleet members `pdf-worker`, `ocr-worker`, `sheet-worker`, `file-scanner`, `agent-worker`, each already its own package.
- **Built, by the home document's own table (September 2026):** version authority; signing and namespaces; byte verification; the rollout wait; the account pin; the installer with sign-in, plan check, file stores, main program and fleet uploaded and verified; three fleet members deployed one at a time; each part's build read back.
- **Since, by the requirements' status lines:** the site, the stewards' service, and installing alongside and guided removal are specified and marked not yet met. The file scanner, the spreadsheet worker and instance setup, which carries the daily release check, were met at earlier dates and each now has requirements marked not yet met.
- **Ruled or designed, not built, at the dates of the sources:** custody of the release key behind Bob's approval; the sweep of scratch's identity; run-time limits carried from the signed release; the region picker.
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
