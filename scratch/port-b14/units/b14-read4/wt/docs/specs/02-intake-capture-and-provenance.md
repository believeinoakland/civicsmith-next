# Intake, capture and provenance

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Intake_Doctrine_v1_1.md` | In force. Ratified 18 July 2026; the content is at v1.2 under a v1.1 header, with rulings folded in up to 6 October 2026. Partly complete by design: "a section absent here is a decision not yet forced". §1 and §5 are draft positions; §10 is open. Its actor model names a daemon that is gone: the rules stand and the actor is now the scheduler | Whole. §4 (standing intent) was read and is only summarised here, because construct 10 owns it |
| `LINK-FIDELITY.md` | Draft, not ratified, with sections marked ratified or ruled by Bob (28 and 30 July 2026). Steps 1 to 4 built; the cascade half designed and not built | Whole |
| `ARCHIVE-FALLBACK.md` | A design corrected by measurement (31 July 2026). The fallback is built; the Memento and WARC parts are absent | Whole |
| `SOURCE-ACCESS.md` | A measurement record and Bob's rulings of 30 and 31 July and 7 August 2026. The allowlist question is closed | Whole |
| `GRADE-A-CAPTURE.md` | A research note of 29 September 2026. Nothing in it is built, measured or ruled. Deferred by Bob the same day | Whole |
| `CAPTURE-FIDELITY.md` | The design for capturing a page's supporting files. Built in full, and since outgrown by a scaling design not read here | Whole |
| `build/requirements/file-safety.md` | Requirements in force. After the last amendment round the amended requirements are marked not yet met | Whole |
| `build/requirements/file-scanner.md` | Requirements in force. After the last amendment round the amended requirements are marked not yet met | Whole |
| `AUTHORITY-AND-TRUST.md` | The record of Bob's rulings of 30 and 31 July 2026 on authority and delegated trust. Mostly built | Whole. Not in the list given for this spec; read because the provenance chain is ruled there |
| `build/requirements/capture.md` (the upload requirement) and `build/requirements/provenance.md` (the grade-by-route requirements) | Requirements in force | Those requirements only, not the files |
| `BIO_Interaction_Constructs_v0_1.md`, the passage on opening a file and the team's security tools (lines 932-947) | A summary of Bob's rulings on file safety, drawn by a design session, 7 October 2026 | That passage only, at correction on 17 December 2026 |
| Bob's decisions of 16 and 17 December 2026 | Decided | From `HARVEST-MAP.md` sections 2 and 6 and `PRINCIPLES.md` |
| `SPLIT-DESIGN.md` (this repository) | A proposal on paper, not a decision | Its table of scopes only, at correction on 17 December 2026 |

Not read: `CAPTURE-SCALING.md` (how much one capture may fetch), `CLIENT-RENDERED.md` (rendered pages), `MEMBER-KNOWLEDGE-DESIGN.md` (a member's firsthand observation), `MEASUREMENTS.md`, the State Rules (which hold the register's checks and the drafted expunge rule), and the Membership document's section on hand-carried material. Statements here about those matters rest on what the sources above say of them, and are marked.

File safety's fullest statement is the two requirements files. The canon summarises Bob's rulings on it in one passage of the Interaction Constructs.

## What it is

Intake is how material enters a team's record. Capture is the act that takes a document's bytes into the store with proof of what they are, where they came from and when. Provenance is that proof, kept per document and never rewritten.

The construct decides what may be admitted, how faithfully a copy was obtained, who obtained it, and what the record may honestly claim about it afterwards. It also keeps every captured file safe to open without ever touching its bytes.

## Why it matters

- It is the record's trust root. Every citation, grade and published case rests on a capture and its provenance.
- It is where the record can first claim more than it can support: a copy called the publisher's that came from an archive, a duplicate counted as corroboration, a link that walks a reader out of the verified record.
- It is the first point of attack. A team's work threatens finances, ambitions and standing, so hostile files and flooding are expected from the first member.
- "The State Rules specification governs bundle shape; this doctrine governs admission to the store."

## Terms

| Term | Meaning |
|---|---|
| Capture | A document's bytes taken into the store as obtained, hashed at receipt, with its provenance. Its identity is the SHA-256 of its raw bytes |
| Acquisition | In the re-architecture: parsing what a captured document contains. The old code uses the word for the fetch act |
| Provenance | Per document: where it was found (the locator), who issued it (the authority), when it was retrieved, how it was captured, and the class of actor that captured it |
| Locator | The authoritative source address, or "in hand" with chain-of-custody notes |
| Capture grade | How faithfully and verifiably the team obtained its copy: A, B or C. It grades the copy, never the source and never the information |
| Receipt | The system's own record that it took in these bytes, from this address, by this route, at this instant |
| Register | The record of which document is the one home of each captured byte sequence |
| Hop | One step in the chain from the team back to the origin: who, what they assert, the evidence, and whether the assertion is cryptographically bound or only stated |
| Provenance authority | Who served the bytes at each hop |
| Content authority | Who issued the document. Determined or undetermined, with a dated basis in both cases |
| Co-attestation | Two independent checks on a capture: a trusted timestamp over its hash, and a third-party archive's own copy of the same address. "Attestation" is used in other senses in specs 04, 05, 11, 13 and 17a |
| Held, released | A capture enters held ("collected" in the canon). Release ("verified") is a named member's act. Spec 03 calls the same states collected and verified, and spec 10 collected. "Release" here also names the release of a scan hold, and spec 15 uses it for a software release; "held" here also names a scan hold and the capture gate's holding out of use |
| Set aside | Held for a stated reason, not proceeding toward release. Never deleted |
| Knock | Material handed in through the doorbell by someone with no account. Not a capture until a member pulls it |
| Observation | A dated note that a source was still serving the same bytes. Not a second capture. Used in other senses in specs 05 and 09 |
| Render companion | A derived copy of a captured page, made so it displays as it looked. Never the evidence |
| Stable digest | A second, derived hash of a page with known-volatile regions normalised. Used for comparison only |
| Expunge | Removal, leaving a tombstone, of material on one of four grounds: unlawful to hold, confidential, a recorded court order, or a lawful demand of a kind the profile lists |
| Verdict note | A file safety result recorded beside a capture, naming the tool, engine and version |
| Threat grade | "Low" or "high", computed for a file from its source and contents. Not a capture grade |
| Scan hold | What a "found" verdict places on a file. Not the held state of a capture |
| Safe view | A derived, inert rendering of a file: page images, cached cell values or plain characters |

## Rules

**Admission**

1. The store may hold any information carrying honest provenance. "Relevance to a stated need is not an admission criterion."
2. Material that serves no request and no live investigation is still admissible. Its cost is attention, not legality.
3. What limits the system's own fetching limits nothing about what the store may contain.
4. The one exception is law: material unlawful to possess. It is met by discovery and then action, never by pre-screening. Good-faith receipt and examination are not the offence; knowing retention after discovery is.
5. Lawful but confidential material found on examination may be redacted, or expunged on the confidential ground, under the same authority.
6. No import bulk-copies home addresses or phone numbers. Addresses and phone numbers are never published. Otherwise any personal fact a cited document states may be held.
7. No bias statement changes what may be captured or released. Intake and release are independent of the declared lens.

**What every submission carries**

8. Every submission, from the system or a member, carries the bytes as obtained, and per document: the locator, the authority, the instant of retrieval in UTC, the capture method, and the capturing actor's class.
9. Every submission carries its classification (fact, analysis or judgment) and its criticality (crucial or supporting). A work product received from another team is analysis by rule, never fact.
9a. Where a document yields structured content, the submission carries the normalised dataset with its content hash. The hash is over the normalised dataset, never the raw capture. A document with no structured content hashes its canonical text extraction.
10. No intake path writes the live record directly. Capture returns a provenance document, and the one write path admits it.
10a. The system creates a capture record only from named standing intent, always held, never anything else and never higher. Elevation, release, disposition and distribution are member acts, whatever surface records them. No actor class creates an action mechanically; an action begins as a member's decision.
11. The raw bytes as served are the primary evidence. They are hashed at receipt and never rewritten. Every derived file says it is derived.

**Capture grades**

12. Provenance has two axes, both recorded per document: who issued the document, and how faithfully the team obtained its copy. The grade is entirely on the second. "Neither axis substitutes for the other."
13. Grade A is a full, replayable web-archive capture of the source as served. It is the ceiling for adversarial or legal use, not a minimum. No action is refused for its grade. No route produces Grade A today.
14. Grade B is the bytes as fetched, hashed at receipt, with locator and instant. It is sufficient for internal work and for release.
15. Grade C is a capture through a web archive (rule 21), or a locator and citation with no archived bytes, admissible only for a source that cannot be captured, with the reason recorded. A Grade C capture may be published. It cannot back a load-bearing claim in a work product distributed outside the team, and it cannot be released (rule 16).
16. Release requires Grade B or better on every attesting document.
17. A co-attested Grade B is sufficient to publish. The published case states each document's capture grade and whether it is co-attested.
18. A load-bearing Grade B whose co-attestation failed is never refused outright. Before signing, the system retries. If it is still missing, the owner proceeds only by an attributed acknowledgement with a reason, the case marks the document "self-attested only", and the capturing member may add a signed account of the capture.
19. A grade upgrade is an addition. The new capture lands beside the old and never replaces it. Nothing is regraded.
20. The gap between a capture and Grade A is recorded, never papered over. A capture failure is recorded as attempted and unavailable.
21. Grade is a function of the chain of hops, never of the technique. A rendered capture takes the same grade as a direct fetch because the chain is the same length. An archive-sourced capture has two hops, the weaker unsigned, and grades below a direct capture of the same document.
22. A capture that was received, not fetched (an upload, or a knock a member pulled), earns no fetched grade. Its existence at the instant of receipt is proven by the receipt's timestamp.
22a. A received capture's grade is the member's authored letter, bounded by the computed ceiling, stated as authored and never as measured. Rule 16 applies to that letter. (Whether such a letter meets the rule that a thing is graded as true only when the evidence supports it is open; see "Settled and open".)
23. When a capture has receipts by more than one route, its grade is the strongest of them. A later fetch of bytes first received by upload writes its own receipt beside the first.

**Files inside a captured archive**

24. A file inside a captured archive is part of that archive, not derived from it.
25. When it can be cut out unambiguously, it is filed as a capture of its own under its own digest, and carries the archive's grade and co-attestation unchanged: "never stronger, never weaker."
26. A file that cannot be cut out unambiguously (corrupt, ambiguous, encrypted, or over a published limit) is not filed at all, and the reason is named. It is never filed at a lower grade.
27. Archives are opened automatically on capture, within published limits. Their files are held for review beside the archive.

**The provenance chain**

28. The system builds the chain of hops. It never accepts one from a caller.
29. Each hop names who attests, what they assert, the evidence, and whether the assertion is cryptographically bound or only stated. Confidence is recorded per hop.
30. Trust through a third party is accepted where it is disclosed in the chain and the grade is adjusted.
31. What is inherited through a hop is the fact of publication, never the credibility of the content. A hop attests bytes, address and time.
32. Content authority is determined or undetermined, and the basis is recorded and dated in both cases. An undetermined authority becomes a task for a person; it is never guessed.
32a. An undetermined authority becomes a task on a todo list that behaves like an inbox. It is a team-scoped record that may name a project as its focus. It is assigned to that project's owner, or, where it names no project, to a team administrator, who may forward it to the member they judge best able to attest. The task's fields carry text lifted from captured pages, so they are bounded when written, never only when shown, and the task assumes no rendering surface.
33. For a rendered page, authority follows the data, not the code that rendered it.
34. A capture is refused publication when it carries no chain, when any hop names no attestor, or when its content authority is undetermined with no dated basis. Bob, 31 July 2026: "A capture can be published if there are no undetermined authority links in the provenance. So recording that the capture was done through IA is proper, even if the content authority is still undetermined."

**Member-original records and hand-carried material**

35. A record a member makes or obtains in person is original evidence, not a capture of a published document. Its chain is custody: who made or obtained it, when, with what device or in what setting, hashed at intake with the member's attestation.
36. A recording of an event is primary evidence. A document obtained in hand carries the issuing body's authority, with locator "in hand"; it cross-checks against any posted copy, which is co-attestation. Notes are a witness account, classified as one.
37. Weight is the same everywhere: source authority, chain integrity and corroboration together.
38. Corroboration is a recorded edge between independent records attesting the same fact. It is read from the store, never asserted in prose.
39. A capture names two parties and never merges them: its source, and the member who brought it in. A member is never recorded as the source of what someone else gave them.

**Uploads**

40. Only a signed-in member uploads. A machine credential is refused.
41. An upload requires the member's statement of where the file came from. The statement is kept as the member's words and is never evidence of its own truth.
42. A file name the member gives is the member's statement. The stored file is named from its digest.
43. An upload is one capture under the digest of the whole file, however many parts it is held in.
44. An uploaded archive is opened as a fetched one is, and its files take the upload's received grade.
45. Bytes the record already holds produce no new document. The upload is recorded as a second sighting.

**The doorbell**

46. The doorbell is the one route into a team's copy that needs no account, token or session.
47. What arrives is material, never an act. A knock changes nothing but the doorbell's inbox. Its worst case is a full inbox.
48. A knock is not a capture. Nothing leaves the inbox except by a signed-in member, who pulls it, discards it or returns it to new, recorded with when and by whom.
49. Pulling admits the knock's material as a held capture and commits the member to nothing more. Vouching stays with release.
50. A pulled knock's source is "an unnamed knocker", identified by the knock's receipt. The record never calls the material unattributed or its source unknown. The capturing actor is the member who pulled it.
51. A knocker may give a secret so that several knocks are known as one source's. The record shows a pseudonym and states only that the same secret was presented. That proves possession of the secret, never identity. The secret is held only as a keyed digest, and the same secret at two teams does not link them.
52. The knocker's note travels with the capture, labelled as the knocker's words and never as evidence of its truth. The knocker's contact detail stays in the inbox and never enters the record or any publication.
53. A limit the team publishes is a bound it holds. It is published with its method, and counted in the same transaction as the write.
54. The limits are at most 5 knocks from one source and 10 in total in any 10 minutes. A source is counted by a fingerprint of the connecting address, never the address.
55. A would-be knocker is told whenever a limit is in effect. A store that does not answer is reported as silence, never as a rate refusal.
56. Discarded knocks go to a discard archive, cleared automatically on a short schedule.
57. A gatekeeper that dismisses obvious spam is optional, and its work is labelled as machine work.
58. The count of knocks turned away is kept as totals only: never addresses, fingerprints, individual times or content.

**A source's identity**

59. A source's identity is held as a history of disclosures, each dated and attributed, never as one field overwritten. Each capture keeps its source as it stood when the material was received.
60. The team is never the first to make a source more public.
61. A hostile exposure is recorded as the exposer's claim. The team does not confirm it without the source's consent.
62. "Known to the group, not recorded" is a first-class state. A recorded identity is seen only by named members, and every read is logged.
63. Consent to go public is asked at the moment of publishing and stated as permanent. Withdrawing it binds only future publications.
64. A source's firmer identity reaches the findings resting on their material as a notice to re-evaluate, never as a silent regrade.

**Who fetches, and how the team presents itself**

65. The team does not disguise its requests. By default, every fetch by the system carries one legible identification: the product and version, a contact address that resolves and names that team, the team's copy, and the purpose. Rule 66 is the one exception.
66. For a publicly available document fetched as part of the workflow, the system may present the browser identification of the member whose work caused the fetch. That is the member speaking through a tool they run. A fabricated browser identification is never used.
67. A refusal by a source is recorded as a refusal. "Being blocked honestly is a fact we can record; being admitted dishonestly is a claim we could not defend."
68. The system paces its fetches per host, and learns another party's capacity only by being refused in ordinary polite use, never by probing for the limit.
69. A pacing refusal is a fact about the team's copy, never about the source. "Unreachable" is a property of a host and a route together.
70. Fetches are of public hosts over https only.
71. The team captures directly from the publisher wherever it can. A web archive is a backup source, never a primary one.

**The archive fallback**

72. The fallback fires only after sustained failure of the direct fetch: three consecutive failures, or at least two failures with the first fourteen or more days old. A refusal by the system's own pacing is counted apart and never as a failure. The three figures are settings of the instance with those defaults, not measurements.
72a. **Withdrawn 17 December 2026.** It said only unreachability from a member's browser justifies falling back; the later capture requirement (rule 72) governs.
73. An archive's copy is delegated attestation: a named party's dated, consistent claim, with nothing signed. The chain says so.
74. The capture names the archive as who served the bytes. The original publisher is reached by a second hop. The content authority is left undetermined, not attributed to the archive.
75. The team signs its own receipt for an archive-sourced capture: that on this date it fetched these bytes from this address and they hashed to this value.
76. The archive's own digest is recorded as its claim about its holding. It is never a check on what was received. The record is keyed on the team's own SHA-256.
77. An archive index row is used only when it records a successful response with a non-empty body. The row's stated length is never used as a size check.
77a. An archive's index record is an immutable historical fact. It is recorded as a dated observation when first retrieved and never fetched again to answer a question the record already answers. The system's pace against the archive, 24 requests a minute, is the team's own choice; the archive's capacity is learned only by being refused.
78. A capture from the publisher and a capture through an archive are versions of one document. Each capture records the document's address and the address actually fetched, and each observation records which source it came through.
79. A fetch from an alternative source counts as a re-fetch for monitoring.

**One capture, one home**

80. The register is keyed by the bytes. A capture has one home: the document that first registered it.
81. Registering held bytes under a second document is refused by name. The refusal tells the member the document is already in the record, and names the holder only to someone who may see it.
81a. A re-registration under the same document (a revision) is not refused, and bytes whose home was purged register afresh. A home is fixed by the first registration. A repair of a displaced home touches only rows the record itself proves were moved; every other row stays stated as undetermined.
82. Byte-identical content is corroboration on the one entry, never a second review item.
83. Re-capturing a document the record already holds is the normal case. It creates no new document and no new register entry. It creates an observation.
84. The member is told in one sentence that the document is already in the record and the source is still publishing the same thing. They are never asked to adjudicate it.
85. Duplicate detection and change comparison use the stable digest, not the raw hash.
86. Any count of corroboration is over distinct content and distinct authorities, never over distinct addresses or distinct documents. (Draft design, not ratified.)
87. A capture held in parts is never called absent or new because no object exists under its whole hash. It is sound when every part the record names is present and verified. A missing part is named. A row that cannot be resolved is undetermined, and counted apart.
88. What cannot be established about held bytes is stated as undetermined with its reason. It is never answered "new" or "missing", and never repaired by guess.

**Link fidelity**

89. A captured page's outbound links are evidence: the source's own assertion that something is connected. They are never blanked and never left live.
90. Every link is put in one of four partitions: inside this document; another file captured alongside; deferred (resolved against the store when read); refused.
91. "We will not carry this address" is recorded apart from "the record holds nothing at this address".
92. No live link survives in a render companion, and no address is lost. A reader never leaves the record without passing a surface that can say so.
93. Whether a deferred link's target is held is decided at read time, because it is a fact about the store at a moment. What was true at capture is recorded and dated.
94. The address is a comment on a connection, not the connection. An unresolved link is a pending observation. A resolved one is an edge between two captures.
95. A link the source made is kept apart from a citation a member makes. Promoting one to the other is a member's act, recorded as one. (Draft design; the promotion is not built.)
96. Whether the held target is the version the page pointed at has three answers: contemporaneous, superseded, undetermined. Undetermined is the default and the expected common case.
97. Verdicts are dated and appended, never overwritten. A basis may say only what its captures show.
98. A superseded link offers the capture the record does hold, labelled as a different version.
99. Undetermined links are shown as connections in a case file, and a reader who follows one is told they are leaving audited content.
100. Contemporaneity is established, strongest first, by: monitoring across the interval with no change detected; a timestamp over the target's hash that predates the page's retrieval; a third-party archive holding the target at the date; two captures of identical bytes either side of the retrieval. A server's own modification date is recorded and never sufficient alone.
101. Version rigour is available on demand, not required of every citation. (Left open, deliberately, in the draft link design.)
102. Navigation and other site furniture is a classification on a link, recorded with its basis and date. It is never a deletion, and always reclassifiable. (Draft design, not ratified. Built as a flag on each link, so it is recorded per page, not once per site.)
103. The address is stored in normalised form beside the raw form, never in place of it.

**Volatile regions**

104. Comparison normalises known-volatile regions on a copy. The raw bytes are never touched.
105. What was normalised is recorded, by family, count and volume.
106. A family of volatile region is added only on measurement, and is tested both ways: two fetches of an unchanged page must compare equal, and one altered word must still be seen.
107. None of this is put to a member. A surface that asks a member about it has failed.

**Capturing a page so it can be shown**

108. Each supporting file of a page (stylesheet, image, font) is its own capture under its own digest.
109. A failed supporting file is recorded as failed. It is part of what the source served that day.
110. The render companion is derived, labelled and separately hashed. Scripts are removed from it. Every byte shown is verified against the record.
111. Completeness of a rendered capture is stated apart from its grade. (By report: the Grade A note cites this as Bob's ruling in a document not read here.)

**Attestation and timestamps**

112. A self-recorded hash proves integrity since capture, not origin. It is the team's own attestation of what the source served.
113. Wherever the source permits, the system requests two co-attestations at capture: a trusted timestamp over the capture's hash, and a co-archive of the same address by a third party the team does not control.
114. A timestamp proves the capture existed at the claimed instant. (That it proves nothing of where the bytes came from or whether their content is credible is this spec's reading of rules 31 and 112, not a statement of the sources.)
115. A timestamp is requested only over bytes the system's own receipt shows it took in. It is never rested on a register entry that a caller named and the system did not read.
116. Releasing crucial or contested material requires the reviewing member to verify the recorded co-attestations first. The review shows the source material itself, never only a machine summary.

**Independent verifiability**

117. Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's. Civicsmith's tools may make verification convenient, never necessary.
118. Hashes are SHA-256. Timestamps are RFC 3161 tokens. Grade A web captures are WARC or WACZ. Co-archives are public archives anyone can visit. Manifests and provenance are documented plain JSON.
119. "A trust primitive with no non-BIO verification path is not adopted, whatever its other merits."
120. A distributed work product is one package that one standard tool opens and verifies in one step: BagIt in ordinary ZIP form. That step covers structure and integrity. Each inner layer is verified with its own standard tool.
121. A package from another team proves integrity, not authorship. Its paths are validated before anything is written, and authorship comes from a detached standard signature.

**Release and redaction**

122. Release is a named member's decision. A machine may assist the review freely. The decision is recorded with a member as its author, and a release authored by a non-member identity is refused.
123. Release asserts only that a document appears to be what it claims to be. It asserts nothing about the accuracy of what the document states.
124. A release says exactly what the capture is and no more. A capture of an index page is released as a capture of an index page, not of the documents it lists.
125. Material held for a stated reason stays held with the reason. It is never silently parked and never deleted.
126. Redaction produces a derived document, never an edit in place. It removes data and does not mask it. Every redaction is logged by class and reason, so the released document declares what was withheld and why.
126a. The unredacted original stays held under restricted handling, or is destroyed by recorded decision. Until the store has a restricted tier, that original lives off the store, held by the operator, with its hash and a derivation record in the store, so the redacted derivative's provenance still verifies. The redacted derivative is an ordinary capture with its own hash and a derivation record in its provenance.
127. A machine may flag candidates for redaction. Carrying it out and approving it are a member's acts.

**Expunging**

128. Expunge is the one sanctioned removal from the append-only record. It exists on four grounds only: material unlawful to hold; confidential material; a recorded court order, which it names; a lawful demand of a kind the profile lists, which it names.
129. The content is removed from the live record's tables declared open to it, never from the history or the manifest, and replaced by a tombstone that records the fact, the date, the deciding member and the ground. The tombstone never holds the content. Tombstones are append-only and reach later exports.
130. Expunge is a named member's act, under the same authority as release and redaction. On discovery, the authorised member takes prompt recorded action, including any legally required reporting. Silent retention is never the answer.

**File safety: what never changes**

131. No file safety act changes a capture's bytes, digest, register entry, capture grade, state or provenance. A scan never delays, changes or refuses a capture, and a failure in file safety never fails one.
132. Every capture is queued for scanning from its receipt, including each file cut from an archive, which is scanned, graded, held and released as its own file.
133. Verdict notes are append-only. A re-scan adds a note.
134. "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean. A limit a scan reaches is named, never silent.
134a. The scanner uses only the signatures mirrored into the team's own storage. With none mirrored, every file is not scanned, for want of signatures. When the newest set was published more than 72 hours before the scan, the file is not scanned, the signatures stale.
135. The threat grade is computed at the time of asking and never stored as a fact of the capture.
136. A file is low only if the team's copy fetched it itself, its format has been checked and holds no active content, it is not encrypted, it is under no scan hold, and no reputation service lists its address. Anything else is high, with each reason named.
137. An upload, or a knock a member pulled, is never low.
138. An archive is low only if it opened fully and every file in it is low.
139. The file's kind is decided from its structure, whatever its size and whatever it is called.
140. A "found" verdict from any engine places a scan hold. The hold names the findings and engines it covers.
140a. When a finding holds a file, the members who can see the file are told once, naming no one.
141. A hold is released by two different members, each with a reason. A machine identity is refused. A hold whose findings all come from the built-in scanner may instead be released by a second, different engine that finds the file clean. A hold with a finding from any other engine is released only by members.
142. A release covers only the findings its hold named. A new finding places a new hold.
143. An encrypted original is never opened as safe. No password prompt is built.
144. A safe view and a safe copy are never captures. They are never registered, graded or placed in a provenance chain, and nothing can cite them. Cases cite the original only.
145. A held file still has its safe view.
146. No record is kept of who opened, downloaded or asked about which file.
147. The scanner reads a duplicate of the stored bytes. It never writes, moves or changes a capture, holds no record and no key, and has no internet access while scanning or rendering.
148. Only the bytes leave the team for an outside tool, and only to a tool the team enabled: never a file name, a member's identity or an address.

**File safety: the capture gate** (Bob, 17 December 2026)

149. Capture is unconditional. The bytes are hashed, stored and receipted at once, whatever a scan may later find. A hostile file sent to a team is itself evidence.
150. Nothing captured is read, searched, cited or published until it has a file safety verdict.
150a. Acquisition sits behind the gate. Only a clear verdict releases a captured document to acquisition, where it is read: profiled, extracted and, by this spec's reading, digested.
151. A threat found, or no verdict, leaves the bytes held as evidence and out of use. When there is no verdict, including when the scanner is down, the member is told why.
152. No scan ever deletes or alters a capture.

**File safety tools**

153. A team chooses its file safety tools from a catalogue. The built-in scanner needs no licence and is the default.
154. Every outside tool states its data handling before it is enabled: what it sends, what it never sends, who receives it, where, how long it is kept, and whether samples are shared.
155. A tool that shares samples with third parties or the public is refused. A tool whose handling is not stated is held back.
155a. A vendor that keeps the files it judges malicious is allowed only with that keeping confirmed when the tool is enabled.
156. Enabling a tool is an administrator's act, made after the handling statement has been shown. A tool is used only after it passes a test.
157. A tool that requires a private mode is checked for it on every call, before any bytes or address prefix are sent. If the mode is not confirmed, nothing is sent. If the vendor's answer states another mode, the call gives no verdict and the tool is switched off.
158. Only a tool on the organisation's own servers may scan every file routinely. Any other runs only when a member asks.
159. Web reputation is looked up without the address leaving the team, except as a hash prefix or within the team's own account.
160. Security figures forwarded to a team's log tool are counts only. A figure that could not be read is sent as absent, never as zero.

## How it works

### The path of a document

A document arrives by one of the routes below. Its bytes are hashed as they arrive, stored under their own digest and receipted. A provenance document is returned and admitted through the one write path as a held capture. The system requests co-attestation, opens an archive within limits, captures a page's supporting files, and queues the file for scanning. A member reviews what is held and releases it, sets it aside with a reason, or links it to a question.

| Route | Who starts it | What the record says |
|---|---|---|
| Direct fetch | A member naming an address, or the system acting on standing intent | Fetched by this copy; Grade B |
| Fetch for a capture request | The assistant asks, for an address the record already holds; the system fetches | Fetched by this copy |
| Rendered page | As a direct fetch, for a page built in the visitor's browser | Same grade as a direct fetch; method "rendered" |
| Web archive | The system, after sustained failure of the direct fetch | Two hops; graded below a direct capture |
| Upload | A signed-in member | Received, not fetched; the member's statement of origin |
| Doorbell | Anyone; a member pulls it | Received from an unnamed knocker, with the knock's receipt |
| In person | A member | Member-original record, with custody notes |

The rendered-page and Drive-export routes appear in the old modules' stated purposes; their designs were not read for this spec.

### The boundary with standing intent

Doctrine §4 belongs to construct 10. What this construct needs from it:

- The system fetches on its own only what a member has authorised in the record: a named request for a specific document or source, or a ratified sweep that names a query, a scope and a budget. "Fetching is policy-governed, never caller-governed." The doctrine wrote this of the system's unattended fetching. Later entries have a member capture an address she names and the assistant request a capture of a held address; those are the directed fetches, and nothing else directs one.
- What a sweep brings back always lands held, never higher. Release is per document and made by a member afterwards.
- §4 also holds the rule for releasing a homogeneous batch with a recorded acknowledgement, the list of held captures a member works from, and what is shown when a document is set aside while a question waits on it. Those are stated there and not restated here.
- The session that examines held material treats it strictly as untrusted data, never as instructions.

### Why the source refused, and what was learned

A city site refused the team's fetches. Measurement showed the cause was the team's own illegible identification, not its network. A legible, honest identification was admitted. Admission turned on the contact address in it. The same site refused archive and search crawlers by name.

Asking a public body to allowlist the team is ruled out. Bob, 31 July 2026: "We expect Oakland to view us as hostile to the administration's interests. Besides, every CivicOS instance, and there could be a number of them running at some point, would each have to request inclusion on that allowlist." This is an expectation about how the team may be perceived, not a posture it holds.

Two mitigations scale: the archive fallback, which is the primary resilience mechanism, and fetching from members' own networks, which is deferred.

### What a web archive can attest

An archive's index gives the original address, the exact time, the status the source returned and a digest. A repeat capture of unchanged content is recorded by the archive as a revisit. That is a dated, third-party observation of identical bytes across an interval, on sources the team may be unable to fetch at all, and it serves rule 100's first route. It holds only for a successful response with a non-empty body.

The direction for the future is to speak the standard interface for time-based retrieval, so the record is not hostage to one archive, and to read and write the standard archive file format for interchange while the internal store stays as it is. Checking should be paced per document by how often it has been seen to change. None of that is built.

### Opening a file safely

A member sees the safe view first. The original opens in one further step when the rules allow:

| File | The original opens when |
|---|---|
| Low | A clean scan no older than a week exists, or one is run on the spot and is clean |
| High | A deeper check ended clean within the last day; or the member confirms two warnings (their own device, macros off) and a clean scan no older than a week exists |
| Under a scan hold | Never, until the hold is released |
| Encrypted | Never as safe |

A deeper check runs the structure check, the built-in scanner, and every enabled outside scanner or sandbox with budget left. It ends clean only when everything that ran is clean and at least one engine different from the built-in one agreed.

Files are re-scanned weekly. A scan that cannot run is said plainly, in the member's words: there is no file scanner, or its signatures are missing or stale.

### The file safety tools

The built-in scanner is ClamAV, with signatures mirrored daily into the team's own storage by ClamAV's own updater under its own identity. The safe view is made by a separate renderer. The catalogue holds outside tools of five kinds: scanners, tools that rebuild a file without its active parts, sandboxes, web reputation and log forwarding. It lists tools offered, tools refused with the reason, and tools held back until their handling is stated.

## Who does what

| | Does |
|---|---|
| A member | Names an address to capture; uploads with a statement of origin; pulls or discards a knock; brings in records made in person; releases, sets aside, redacts and expunges; verifies co-attestations for crucial material; releases a scan hold with a second member; asks for a deeper check; confirms the warnings before opening a high-risk original |
| An administrator | Enables, tests and removes file safety tools |
| Anyone, with no account | Knocks |
| The assistant | Requests a capture, only of an address the record already holds (a held capture's address or a link inside a held capture); its reading while it searches may go anywhere, and nothing so read enters the record; may flag redaction candidates and assist a review. It never captures, never releases and never touches the provenance chain |
| The system | Fetches, identifying itself; paces its fetches; hashes, stores and receipts; builds the chain of hops; computes the capture grade; requests timestamps and co-archives; opens archives; classifies links; falls back to an archive; refuses a second home; scans and re-scans; computes the threat grade; places holds |

## Settled and open

**Settled:** admission by provenance; the two axes and the three grades; co-attested Grade B as sufficient to publish; the accretive rule; files inside archives; the doorbell and a source's identity; the provenance chain and the two kinds of authority; one capture, one home; the three-valued verdict; the order of contemporaneity routes; volatile regions; honest identification and the closed allowlist question; the archive as backup; release as a named member's act; independent verifiability.

**Built, not ratified:** the link partitions. The link design is a draft; only its sections marked ratified or ruled are settled, and rules 86, 95, 101 and 102 rest on unratified or open parts of it.

**Leaning, not yet firm (Bob, 16 and 17 December 2026):** capture and acquisition as two halves of one intake package. Capture is the evidentiary transfer of a document into the store. Acquisition is parsing what a captured document contains. The old code uses both names for the transfer side. Bob "can see them packaged together"; the harvest map lists this under "Leaning, not yet firm" and reads it as one package family, which is its own proposal.

**Decided by Bob, 16 and 17 December 2026:**

- The capture gate (rules 149 to 152).
- File safety tools are chosen by each team from a catalogue, as AI providers are.
- File safety is crucial from the first beta member, and is part of how a document enters.

**The old file safety rule and the new decision, side by side:**

| | Old requirements | Decision of 17 December 2026 |
|---|---|---|
| Order | Capture first, scan afterwards | The same |
| What a verdict gates | Only the opening of the original. "A hold gates the opening of the original and nothing else" | Reading, search, citation and publication as well |
| Reading | "Reading does not wait for the scan." A held, unscanned or encrypted file is read all the same. A threat found "does not yet take the file out of reading or search" | Nothing is read before a verdict |
| No scanner installed | A low file's original opens, stated as not scanned | No verdict: held, and the member told why |
| Evidence | Never altered or deleted | The same |

**Settled by recency (17 December 2026):** where two entries contradicted, the later one now governs:

- *Grade C.* An archive-sourced capture is Grade C; it may be published, cannot back a load-bearing claim and cannot be released (rules 15, 21).
- *Received captures.* Their grade is the member's authored letter under the computed ceiling (rule 22a); rule 16 applies to it.
- *The unit of admission.* One capture, one home (rules 80 to 83). Doctrine §1's two lines of evidence "captured in each" was a draft position; a document that attests a second line refers to the held capture.
- *A restricted tier.* Not a contradiction: an unredacted original under restricted handling lives off the store, with its hash and derivation record in it (rule 126a).
- *Who directs a fetch.* A member naming an address, and the assistant requesting a held address, direct fetches; the doctrine's "no caller directs a fetch" holds for the system's unattended fetching.
- *Releasing a scan hold.* Rule 141 stands as the rulings give it; the old reading that members alone have the last word was a writer's text, not a ruling.
- *Grounds for expunging.* Four grounds (rules 5, 128); removal never reaches history (rule 129).
- *When the archive fallback fires.* Rule 72's two arms; rule 72a withdrawn.
- *Which addresses the assistant may ask to capture.* Only an address the record already holds (Who does what); the capture-requests module's broader purpose line is superseded.
- *The harvest map's own row.* Capture is unconditional; only use waits for a verdict (rules 149 to 151).
- *The model of strength.* Strength has three axes: capture, connection and testimony. This spec's capture grade is the capture axis; rule 12's two axes are of provenance, a different sense.
- *A project's manager.* The manager of a project is its owner; there is no third role (rule 32a).

**Open, as the sources record it:**

- Staging before first admission, expunge for late discoveries, or both. To be decided at the first ratified sweep. (A gap: no entry decides it.)
- Expunge's incident procedure is "drafted if ever forced". The removal itself is specified as a requirement of the record core; whether it is built was not confirmed here.
- What the team chooses not to hold, as editorial restraint. Deferred until forced.
- How long held material that is never released is kept.
- Whether a state should exist for material set aside for good.
- A duplicate in different bytes (the same content, a different hash) is not reached by the one-home refusal. Repair of a home displaced before the refusal existed is not designed.
- Whether the parts of a capture reassemble to its whole hash is not checked.
- Grade A: which route, what the grade text must say, the grade of a web archive recorded on a member's own machine, and whether an evidentiary capture observes a site's crawler exclusions. All deferred with the research.
- A fetch from a member's own network. Deferred until a monitored public document can be held by neither the direct fetch nor the archive. Its design must answer how the member's device hands the bytes over, what such a hop attests and what grade it may reach, and what presenting a member's own address costs that member.
- Mechanical determination of content authority is not built. Every capture with no asserted authority is undetermined by construction.
- The link cascade: the objective as a stored object, planting candidates with bounds, and re-checking links when a target lands. Designed, not built.
- Site furniture recorded once per site is not built; it is recorded per page.
- Member intake beyond the contract, work products received from other teams, and extraction standards per document type are "not yet forced".

**Still open after the recency pass:**

- *Who sets a received capture's grade.* No later entry removes a member's letter bounded by a computed ceiling. Bob decided on 17 December 2026 that "a hunch or bias may be part of an investigation; it is graded as true only when the evidence supports it through solid reasoning", that a confidential source's grade in a published case cannot equal a named source's, and the new wording of Design Requirement 12. Whether a received capture's authored letter meets the first of these is a design question no entry answers.
- *Whether a restricted tier now exists.* Confidential sources and projects are supported inside the record until publication; whether that makes a restricted tier for unredacted originals is a gap.
- *Words in several senses.* Rule 9's classification (fact, analysis, judgment) uses words that name dimensions and norms elsewhere (specs 17e and 17f). Two senses, neither superseding the other.
- *Where a routed task lives.* Rule 32a's task is team-scoped and may name a project; where it is stored is design.

**Open, from the re-architecture:**

- What counts as a verdict for the capture gate. The old requirements give "encrypted", "unscannable" and "too large to scan" as lasting states that are never clean. Under the gate as worded such a file would stay out of use for good. (A gap: the decision says only "a verdict".)
- Whether a hold's release by two members (rule 141) also releases an unverdicted file into use, and whether it can work for a team of one. (A gap.)
- Whether a safe view may be shown, and to whom, before a verdict. (A gap.)
- Whether one catalogue contract fits both AI providers and file safety tools. Bob: "if appropriate"; decided when both are designed.
- Whether capture and acquisition are one package or one package family. (Bob's position is a leaning; the family is the map's proposal.)

## In the new architecture

- **Package:** `intake/capture`: transfer, file safety and provenance receipts. It is the "documents" step of the chain. `intake/acquisition` is the other half and belongs to construct 5.
- **Kernel:** `kernel/provenance` owns the register and the receipts. The old `register` and the table of captured addresses are among the most widely read tables; whether each is reached by a function or declared exposed is decided when the work reaches it.
- **Foundations:** the pure work on a fetched page's supporting files, and signatures and timestamp statements. The scanner is a fleet worker, `fleet/file-scanner`.
- **Waves:** the register and receipts are wave 1. Capture, file safety, the scanner, pacing, attestation and the intake screens are wave 2, starting with direct fetch and upload; Drive export, the archive fallback and rendered pages follow. The source disclosure history (`sources`) is in wave 6, with publication, and the route assessment (`provenance-routes`) stays after the beta (Bob, 17 December 2026 (harvest map §6, item 82)): the chain rules the beta needs (rules 28 to 34) are met by the provenance register in wave 1, and the route marker is a field the later package publishes to find. The map's revision places the doorbell in wave M, before the beta.
- **`kernel/ops` and `kernel/work`:** the assistant's caller class reaches no op that captures. Capture is never routed to the assistant; it requests one.
- **The catalogue:** file safety registers its tools with a catalogue. Whether that is a shared kernel contract is open.
- **Storage scope:** the map says captures are team-wide and the record is global by default. `SPLIT-DESIGN.md`, a proposal, puts receipts, held files and their history, and the register in the corpus scope. Neither places the doorbell's inbox, verdict notes or holds.
- **The intake contract** is to state, as a choice, that every document is held whole and searchable but not all content is interpreted.
- **A layering fault goes away:** in the old code file safety imports capture to serve original bytes. Both are one package here.
- The link sweep moves to operations, and capture requests to the assistant. The metadata stripper is not part of intake.

## In the old code

- **Carrying this construct:** `capture`, `acquisition`, `capture-sources`, `provenance`, `provenance-routes`, `attestation`, `host-governor`, `doorbell`, `sources`, `subresources`, `file-safety`, `file-scanner`, `screens-intake`; beside them `capture-requests` and `link-sweep`.
- **Built, by the sources' own account:** fetch, hash, store and receipt; the register and the one-home refusal; the chain of hops; the three-valued authority record; trusted timestamps and the co-archive request; the archive fallback and the consumer that invokes it; honest identification and per-host pacing; supporting-file capture and the render companion; the link partitions, read-time resolution and appended verdicts; the stable digest, adopted in part; the doorbell's inbox (pulling a knock into the record is ruled and not built); uploads; file safety and the scanner, with the provider catalogue and its administrator's screen.
- **Designed, not built:** Grade A capture; the link cascade; the archive interchange formats and per-document cadence; a fetch from a member's own network; expunge (its removal is now specified in the record core's requirements, not confirmed built); ingestion of a distribution bag ("built when the first bag is produced or consumed"); the detached signature over release records; signed-capture provenance (C2PA) for member-original media; a member's promotion of a source's link into a citation.
- **Stated as absent:** mechanical determination of authority; a store-wide duplicate check; any gate on reading or search by file safety verdict.

No module code was read for this spec. Requirements marked "not yet met" were not confirmed either way.

## Sources

- `docs/architecture/BIO_Intake_Doctrine_v1_1.md`: §1, §1a, §2, §2a, §3, §3a, §3b, §3c, §4a, §5 to §10, the sections not yet forced and the cross-reference on declared bias. §4 for the boundary only.
- `docs/development/LINK-FIDELITY.md`, whole.
- `docs/development/ARCHIVE-FALLBACK.md`, whole.
- `docs/development/SOURCE-ACCESS.md`, whole.
- `docs/development/AUTHORITY-AND-TRUST.md`, whole.
- `docs/development/GRADE-A-CAPTURE.md`, whole.
- `docs/development/CAPTURE-FIDELITY.md`, whole.
- `build/requirements/file-safety.md` and `build/requirements/file-scanner.md`, whole.
- `docs/architecture/BIO_Interaction_Constructs_v0_1.md`, the passage on opening a file and the team's security tools.
- `build/requirements/capture-requests.md`, its purpose.
- `build/requirements/capture.md`, the upload requirement; `build/requirements/provenance.md`, the requirements on grade by route and on what counts as fetched.
- `build/modules.json` and the stated purposes of the modules listed above.
- For the recency pass of 17 December 2026: `build/requirements/capture-requests.md` R49 and R56; `build/requirements/capture.md` R8 and R90; `build/requirements/provenance.md` R51 and R63; `build/requirements/record-core.md` R79; Intake Doctrine §4a "Off-store originals"; `build/rulings.md` K1880, K1899; `docs/specs/verification/RECENCY-VERDICTS.md`.
- `docs/harvest/HARVEST-MAP.md` sections 2, 4 and 6, `docs/harvest/SPLIT-DESIGN.md`'s table of scopes, and `docs/harvest/PRINCIPLES.md` in this repository, for the decisions of 16 and 17 December 2026.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Standing | File safety is summarised in the canon; the Interaction Constructs passage and `SPLIT-DESIGN.md` added as sources read in part (was "not in the canon documents") | Interaction Constructs, opening a file and security tools, lines 932-947 |
| Terms | Notes on other senses of attestation, held, release, observation; scan hold told apart from the held state | Cross-cutting matter 11; reading notes |
| Rule 9a | New: normalised dataset with its content hash | Intake Doctrine §2, lines 253-256 |
| Rule 10a | New: machine intake from named intent only, at held; elevation, release, disposition, distribution are member acts | Intake Doctrine §9, lines 889-898 |
| Rule 32a | New: undetermined authority as a routed task with bounded fields | Authority and Trust, lines 157-178 |
| Rule 36 | Added: an in-hand document's cross-check against a posted copy is co-attestation | Intake Doctrine §3a, lines 452-454 |
| Rule 65 | "By default", with rule 66 as the exception | Source Access, lines 53-63 |
| Rule 72a | New: unreachable from the system differs from unreachable from a member's browser; only the second justifies the fallback | Authority and Trust, lines 212-216 |
| Rule 77a | New: archive index records immutable; the 24-a-minute pace is the team's own | Archive Fallback, lines 230-240 |
| Rule 81a | New: revisions, purged homes, first registration fixes a home, repair only of proven moves. Ruled by design sessions under Bob's delegation, not by Bob himself | Intake Doctrine §8, lines 789-813 |
| Rules 86, 95, 101, 102 | Marked draft, open or unbuilt as the link design records them; 102 built as a per-link flag | Link Fidelity, status lines 3-12, 294-295, 347-348, 418-420, 450-467 |
| Rule 114 | Second sentence marked as this spec's reading | Intake Doctrine §3, lines 390-400 (only "existed at the claimed instant" is stated) |
| Rule 126a | New: the unredacted original held under restricted handling or destroyed; the derivative is an ordinary capture | Intake Doctrine §4a, lines 680-690 |
| Rule 134a | New: missing or stale (over 72 hours) signatures mean not scanned | File scanner requirements R4, R16 |
| Rule 140a | New: members who can see a held file told once, naming no one | Interaction Constructs, lines 938-939 |
| Rule 155a | New: a vendor keeping malicious files allowed only with that confirmed | Interaction Constructs, line 944; file scanner R21 |
| Rule 157 | Private mode checked on every call before sending | File scanner R22; file safety R31 |
| Who does what | The assistant's capture request no longer limited to addresses the record holds; difference stated | `capture-requests` purpose; spec 11 rule 7 |
| Settled and open | Capture and acquisition moved from "Decided" to "Leaning"; link partitions moved to "built, not ratified"; new open lines on expunge grounds, the fallback trigger, the assistant's addresses, restricted handling, received captures' release, strength axes, a project's manager, rule 9's words; the scan-hold line given its canon source | Harvest map §6 item 42; Link Fidelity line 3; cross-cutting matters 3, 4, 7, 11 |
| In the new architecture | Storage scope taken from `SPLIT-DESIGN.md` (was a guess) | `SPLIT-DESIGN.md` line 42 |
| In the old code | Pulling a knock ruled and not built; bag ingestion, the detached release signature, C2PA and link promotion added as designed, not built | Intake Doctrine status line 12 and lines 124, 143, 497, 674; Link Fidelity line 8 |
| Not changed | Omitted items left out: open public meetings recordable by right (jurisdiction-specific; private contexts deferred) | Intake Doctrine §3a, lines 446-450 |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Who does what, route table, Settled and open | **Reverses today's correction** (row "Who does what" above): the assistant requests capture only of an address the record already holds; open item closed. A delegated entry narrowing Bob's broader words | `capture-requests` Purpose "a public address under the question" (Bob, K102, 26 Sep; dated by its status line); Bob's K1880 "delegate the capture" (6 Oct, K-log) | `capture-requests` R49, the held-address rule (K1899, plan reviewed under delegation, 7 Oct, K-log); spec 11 rule 7 |
| Rule 72; rule 72a withdrawn | **Reverses today's rule 72a.** R8's exact second arm (two failures, the first 14 or more days old); governed refusals counted apart; figures are instance settings | Authority and Trust, "RULED ... for MONITORING" (Bob, 30 Jul, document date) | `capture` R8 (Bob-approved 26 Sep, status line); R90 amending it (T47, delegated, ~13 Oct) |
| Rule 15; Grade C item closed | Archive capture is C, may be published, not load-bearing, cannot be released | Intake Doctrine §3 (ratified 18 Jul) | Archive Fallback, provenance R25 (30-31 Jul; 26 Sep); Bob 31 Jul "may be published" |
| Rules 5, 128; Terms; expunge item closed | Four grounds | Intake Doctrine 0.7 (18 Jul): unlawful only, confidential to redaction | K1493 C10 (Bob, 5 Oct); `record-core` R79 |
| Rule 129 | Removal never reaches history or the manifest; tombstone records member and ground. A builder's entry over ratified doctrine: it leaves unlawful bytes in history, for Bob to see | Intake Doctrine, State Rules I-19 draft (18 Jul): from live state and history | `record-core` R79 (on or before 8 Oct by git, builder, citing K1493) |
| Rule 22a (new); "can a received capture be released" closed | A received capture's grade is the member's authored letter under the ceiling; rule 16 applies to it | Intake Doctrine, release needs B (Jul) | `provenance` R51 (K509, 30 Sep), R63 (K2425, Bob, 9 Oct) |
| Settled and open, received capture's grade | Misattribution removed: "nobody, member or machine, sets a grade" is a proposal of the harvest map (§2) and the writer's text in `PRINCIPLES.md`, not Bob's. Replaced by HARVEST-MAP §6 items 20, 32, 36. **Stays open**: whether the authored letter meets item 20 (design, no entry) | `provenance` R51, R63 (30 Sep, 9 Oct) | Bob 17 Dec items 20, 32, 36 (none removes a bounded letter) |
| Rule 32a; manager item closed | **Amends today's rule 32a**: "manager" reads "owner" (DEC-72, Bob, 10 Aug: a project's manager is its owner role, no third role); the task is team-scoped and may name a project as its focus | Authority and Trust "project manager" (Bob, 30-31 Jul) | DEC-72 (10 Aug); Bob 17 Dec item 29 (a project is a focus) |
| Rule 32a, where the task lives | **Stays open**: storage placement is design; only `SPLIT-DESIGN.md`, a proposal, places it | — | — |
| Rule 126a; restricted-tier items closed | **Amends today's rule 126a**: not a contradiction; the original lives off the store, operator-held, hash and derivation record in the store | Doctrine §4a "no restricted tier" | Doctrine §4a "Off-store originals" (same document, draft 0.7) |
| Restricted tier now | **Stays open** (gap): whether supporting confidential sources and projects makes a restricted tier | — | Bob 17 Dec item 32 |
| Rule 150a (new) | Acquisition (profiling, extraction; digests by inference) sits behind the gate | — | Harvest map figure 6, §2 "only a clear verdict releases the document ... to acquisition" (shape agreed by Bob, 17 Dec) |
| Releasing a scan hold item closed | Rule 141 stands | `PRINCIPLES.md` §5.1 (writer's text, conditional; not an entry) | K1928 Q3, K1949 Q7, file-safety R17, R18 (Bob, 7 Oct) |
| Harvest map's row item closed | Capture unconditional; use waits for a verdict; rules 131-132 stand | Map module table, file-safety row (writer, 16-17 Dec) | Bob 17 Dec, §6 item 7, §2 |
| Strength item closed | Strength has three axes: capture, connection, testimony | Case Making R2, two axes (Bob DEC-21, 2 Aug) | DEC-82 (Bob, 29 Sep); `strength` R1, R10 (26 Sep) |
| Unit of admission item closed | One home governs; §1 was a draft position, not an entry | Doctrine §1 (draft position) | Doctrine §8 (ruled, after §1; folds to 6 Oct); Bob 17 Dec items 22, 29 |
| "Who directs a fetch" item closed; boundary section | The doctrine's rule holds for unattended fetching; a member's named address and the assistant's held-address request direct fetches | Doctrine §4 (ratified 18 Jul) | `capture-requests` (Bob-approved 26 Sep); K1880 (Bob, 6 Oct); R49 (7 Oct) |
| Words in several senses | **Stays open**: two senses, neither supersedes | — | — |
| Re-architecture: what counts as a verdict; release into use and a team of one; safe view before a verdict | **Stay open** (gaps): the decision of 17 December says only "a verdict" | `file-scanner` R4, R16; `file-safety` R17 | Bob 17 Dec, capture gate |
| Re-architecture: one catalogue; one package or a family | **Stay open**: Bob's "if appropriate" leaves it to design; the family is the map's proposal, Bob's position only a leaning | — | — |
| Open: staging or expunge | **Stays open** (gap) | Doctrine §10 | — |
| Open: expunge not built; In the old code | Expunge's removal is specified in `record-core` R79; built status not confirmed | Doctrine status (Jul) | R79 (on or before 8 Oct) |
| Earlier correction row "Settled and open" | Its new open lines on expunge grounds, the fallback trigger, the assistant's addresses, restricted handling, received captures' release, strength axes and a project's manager are now closed as above | — | — |

### 17 December 2026, Bob's rulings on the map revision's questions

| Where | Change | Ruling |
|---|---|---|
| In the new architecture, Waves | Source disclosure history (`sources`) in wave 6; route assessment (`provenance-routes`) after the beta, the chain rules 28 to 34 met in wave 1 and the route marker published to find later; the doorbell in wave M by the map's revision (was all three "later") | Bob, 17 December 2026 (harvest map §6, item 82); doorbell: HARVEST-MAP §4, tenth revision, the wave's name kept, Bob, 17 December 2026 (harvest map §6, item 86) |
