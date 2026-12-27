# Publication, audiences and communications

## Standing

Distilled 17 December 2026.

| Source | Status | How it was read |
|---|---|---|
| `BIO_Publication_v0_1.md` | Draft awaiting Bob's review, dated to 15 October 2026. It rules nothing itself: every rule in it is restated from a ruling made elsewhere. Its later sections (§5 to §5E, parts of §7) carry rulings Bob made between 29 September and 15 October 2026 | Whole. The status and "incomplete sections" paragraphs at its head, which are build history, were skimmed |
| `BIO_Communications_Platforms.md` | A working document of April 2026, with no version and no approval stated. It predates the software entirely. The Publication document leaves it only the choice of outside platforms | Whole |
| `BIO_Design_Requirements_v2.md`, requirements 4, 5, 6, 9, 10 and 14 | Finalised; governs on conflict. Requirement 6 was amended by Bob on 5 October 2026 and requirement 10 on 1 October 2026 | Those six, whole |
| `BIO_Investigation_v0_1.md` §11 | In force; approved by Bob, 9 October 2026 | Whole |
| `BIO_Membership_Architecture_v2.md` §8 | Specified by Bob, July 2026. The only canon text on leaving with a copy of the record | §8 only |
| `build/requirements/corpus-export.md` | In force | Whole |
| The "Purpose" paragraphs of eighteen old modules' requirements (listed under "Sources") | In force, except `publish-schedule`, a draft for review, and `case-inputs`, drafted and not in force. Several in-force files carry requirements marked not yet met: `review`, `case-import`, `accepted-work` and `sources` | Purpose and status line only |
| Bob's decisions of 16 and 17 December 2026 | Decided | First hand, and through `HARVEST-MAP.md` and `PRINCIPLES.md`. Several of the quotations under "Settled and open" are not found in those words in the harvest documents, which paraphrase them; each is marked there |

Two documents named as sources for this construct turned out not to bear on it, and nothing here rests on them. `CORPUS-STANDARD.md` is the standard for the form of the old repository's design documents, and says nothing about exporting a team's record. `VERIFICATION.md` is the old repository's account of how its tests are checked, and says nothing about verifying a published case. Both were read whole.

Not read: the Declared Bias, Case Making, State Rules and Action documents; the Membership document beyond §8; the level-2 documents the Publication document cites (the audiences study, member knowledge, multi-instance isolation); and the bodies of the module requirement files other than `corpus-export`. A rule marked "(module purpose)" below rests on one paragraph of a requirements file and not on a canon document.

## What it is

Publication is the act by which a team stands behind a case and lets a stranger, with no account and without the team's cooperation, verify that the team said what it claims and rested it on what it says it did. It is the point where the record's trustworthiness becomes public and irreversible.

The construct also covers what surrounds that act: preparing and signing a case, the forms a published case takes, review before publication, what happens beside a case afterwards, another team importing and accepting it, the notices and directories by which teams find each other, and a team leaving with a verifiable copy of its record.

> Publishing IS an irreversible act! It's (one of?) the only irreversible acts. (Bob, 3 August 2026)

## Why it matters

- Everything below publication is the team's own. Publication is where it meets readers who owe the team no trust.
- The record must be able to prove later what it published, so the published record is addressed by hash, signed, and readable by tools that are not Civicsmith.
- What is published must not claim more than the record supports, so the checks sit on evidence and provenance, the bar sits on the project, and the declared bias travels with the case.
- A correction moves forward, never back. A published case is revised as a new edition: what may change between editions is everything, and what may not is the history.
- Import is how the network works without a centre: each team keeps its own accepted body of work, and another team's case becomes evidence only by the importing team's own reasoned act.
- "A group that cannot leave is a group that can be held." Exit is what makes every other rule enforceable.

## Terms

| Term | Meaning |
|---|---|
| Case | A production of a project, made of one or more findings. "A case is a different object, not just a different phase of a finding" |
| Relied-on finding | A finding the case rests on (the canon also says "load-bearing"). Every one must meet the bar. A case needs at least one |
| Supporting finding | A finding that appears in a case and is not presented as relied on |
| Bar | The standard of evidence a case is held to. A property of the project, as a pair: one grade for capture and one for connection. Strength has three axes (capture, connection, testimony); the bar is set on the first two, and testimony is shown beside them. An axis nobody set is stated as unset |
| Checked and held | The state of a case run through every publication check and then held, unsigned, by the project's choice (rules 26a to 26d) |
| Owner | The project's owner. The sources also say "manager" of a project for who publishes, files to the public docket and withdraws; Bob ruled on 10 August 2026 that the manager is the existing owner role and that there is no third role, so this spec says "owner" throughout |
| Edition | One published state of a case. Never changed; superseded by a new one, which is treated as a separate document |
| Case document | The signed artefact: the case's identity, edition, project, scope, its findings and their roles, and the disclosures listed in rules 37 to 44 |
| Statement of what was left out | The publisher's authored statement of what the case excludes (the canon also says "exclusion statement") |
| Acknowledgement | A dated, attributed act by a second person saying they have read the statement of what was left out. Spec 07 uses the word for another act in the same ceremony: the publisher's authored account of what the declared lens did to the edition's findings |
| Bias disclosure | The declared bias the case was produced under, printed in the case |
| Published record | The store of signed editions that the public reads are answered from, and from nothing else |
| Public page | The published case as a reader meets it on the team's public address |
| Complete edition | A self-contained file anyone can open with nothing installed, and use to read, check and recreate the case |
| Case file | The complete structured record of a case, in a published, versioned format, always containing the complete edition |
| Presentable | Able to travel whole in the case file |
| Off-the-record source | A source whose identity the team withholds |
| Attribution level | How a member's contribution to a published case is credited: the team, the project, the member's cover, or the member by name |
| Review copy | A draft of a case shown inside the team's copy to members and to named recipients. Also "advance copy". Never "pre-publish" |
| Grant | A scoped, revocable permission for one named recipient to read and comment on one review copy |
| Docket | Dated entries kept beside a published case, each naming the edition it concerns |
| Standing | The right to have one's responses listed on a case's public docket |
| Withdrawal | A signed, final notice that the team no longer stands behind an edition |
| Checker | The one program that checks a case file and recreates its findings. Civicsmith runs it on import; anyone runs it offline |
| Recreate | To confirm a finding from the case file alone: signatures, fingerprints, passages, grades, bar and checks |
| Accept | An importing team's reasoned act that lets a recreated finding support its own work |
| "Working on" notice | A signed public statement, from a project, that a team is working on a matter |
| Audience | A reader of a published case, in one of eight professional roles. Distinct from a kind of member |
| Output act | The act of rendering a case for an audience: who certifies it, whether it persists, and to whom it is delivered |
| In-band stamp | The four facts a rendering carries on itself when it leaves addressed to someone: its hash, its date, its author, and the bar on both axes |
| Corpus export | A verifiable copy of the team's whole working record, taken in order to leave |

In any words a member reads, the team is called a "team". "Group" stays in identifiers and in this spec's prose.

## Rules

**One-way publication and editions**

1. Publication cannot be undone. Below it, acts cannot be undone silently. A correction always moves forward.
2. A published case is revised only as a new edition, numbered upward and treated as a separate document. Everything may change between editions except the history.
3. A citation names an edition. When a newer edition exists, that fact is shown; the citation is not silently redirected.
4. A claim can be removed from a finding, returning it to an open question in the team's record. The published edition stays.
5. Every edition after the first carries a statement, "What changed in this edition, and why". It is shown at the top of the new edition and quoted where the older edition points to its successor. A new edition cannot be signed without it.
6. The assistant may draft that statement, labelled as machine work until a member adopts or rewrites it. The draft is a description of what changed and, as far as the system can tell, why; it is not a diff. The signed statement is the team's, and the record keeps that it began as a machine draft.
7. Publication is the only act of this construct that cannot be walked back. A review copy is not a small publication.

**Who publishes, and what crosses**

8. Only findings that are part of a project can be published. A project publishes through its cases, and its own document is never published as a finding.
9. The publisher is an owner of the project: the owner whose signature commits the case (rule 56) (Bob, 17 December 2026 (harvest map §6, item 67)).
9a. There is no review board and no approval process. Any team publishes at any time. Quality is enforced by the publishing standard, not by gatekeepers (design requirement 4), and no tool and no person approves or rejects a member's work (design requirement 12).
10. Nothing crosses to the public outside a signed case. A finding crosses only at the exact version a signed case names.
11. Any other material (a document, an observation, a question cited as evidence) is never published by itself. It crosses only as evidence that a finding of a signed case rests on, signed and delivered as that finding is.
12. What has already crossed stays crossed.
12a. Publishing a case opens what the case carries. Whether publishing also opens the rest of a hidden project's thinking (lines ruled out, hunches cleared, notes) is an option the publisher chooses at publishing (Bob, 17 December 2026 (harvest map §6, item 57)). The options are to keep it closed, to open it to the team, or to open it to the public. The default is closed (Bob, 17 December 2026 (harvest map §6, item 66)).
12b. Opened to the team, that thinking becomes readable by the team's members as the project's own working material; nothing of it is public. Opened to the public, it crosses with the case and under the publisher's signature, as part of the signed act of publishing, so rule 10 holds: nothing crosses outside a signed case. It crosses labelled as the project's thinking and not as evidence. No finding of the case rests on it and nothing of it is relied on (rule 46), so it never becomes the basis that rule 11 governs, and rule 11 is read with this one exception. Whichever option is chosen, a source the case withholds stays withheld: a withheld identity (rule 71) and anything of a source the team may not publish are left out of what opens, and any opened passage that would reveal them is withheld in the same way, labelled "Withheld", with the reason. (How opening to the public coexists with rules 10 and 11 is this spec's reading of item 66.)
13. A caller who cannot see a project is answered exactly as if it did not exist.
14. Publishing writes nothing on a finding. A finding is shared: several projects may cite it and several cases may name it. Everything a case says about a finding (its role, the version named, the strengths as read for this case, and the grounds) is stated once, in the case document.
15. A case has no strength of its own. Where two cases read different strengths for the same finding, each is shown under its own case, and no single value is shown for the finding.

**The fence**

16. The publication fence sits on the provenance chain, not on a judgment of content. Every captured document a published item rests on carries its chain of custody, and every hop names who.
17. Who authored a document's content may be undetermined, but that must be "STATED, dated, and carried into what the public reads. Silence is refused."
18. What a published fingerprint claims is "these bytes, this address, this date, this chain of custody", and no more.
19. No gate may press a member into inventing an attribution, a bar, or a filled gap.

**The bar**

20. The bar belongs to the project. It is never a property of a question, a claim, or a member's role. Where more than one bar applies, the strictest governs.
21. Every relied-on finding meets the bar. A supporting finding may appear and is never presented as relied on.
21a. A case requires at least one relied-on finding.
22. The bar is a pair, on capture and connection. A project may set it on one axis only. The case document then says in words that no bar is set on the other axis. It never supplies a default and never omits the axis.
23. A member joined to the project sets the bar, as an authored, dated act with a reason, in plain letter grades, each shown with its one-line meaning. Readers see the bar in those words.
23a. When guidance on what an audience expects exists, each researched audience standard is a sourced fact, shown beside the project's choice of bar. Where none has been researched it reads "Undetermined: nobody has researched what this audience expects". It is never preselected and never a default.
24. The standard of proof attaches to the production, set by the project's bar and the audience's needs.
25. A leg that rests on another published finding takes its grade from that finding, names the edition, and can be no stronger than it on any axis. This applies to published findings only. A document or observation that crossed as a case's evidence keeps its own grade.

**The checks before signing**

26. The publication checks run in full, without writing anything, before the first step of signing, so an owner learns of a blocker before beginning and not at the signature. The one exception is a check the project chooses to keep (rule 26a).

**Checked for publication and held**

26a. A project's owner may run a case through every check publication makes (rules 26 to 36a: the bar, the sentence-by-sentence check of the account, and every other screen) and then hold it, unsigned, instead of signing it. When every check passes, the prepared case and the check are recorded: the case and edition, the prepared document, each finding at the version the check pins and its role, when, and by whom. When any check fails, nothing is recorded and the blockers are answered as before signing.
26b. Holding is the project's choice and has no time limit. No further act is needed to keep the case unsigned. A held case is shown to members as a state, never as a fault. Nothing of it is public: it is working material (rule 87), neither a publication nor a review copy.
26c. A held check is void as soon as anything it covered changes: the prepared document is replaced, a finding it names moves to another version, what may be published of a source it states lapses, another team's work it accepted lapses, or the marks on a photo it carries lapse. A void check stays void even when the change is undone; running the checks again makes a new check. Where the state cannot be read, it is undetermined, never held.
26d. A determination may rest on findings of a held case (spec 16 rule 13). An action, and everything prepared from it, then says that it rests on findings checked for publication on that date and not yet published. While the check is void the determination reads undetermined until the check is run again. When the case is published, the determination re-pins to the published edition.
27. Every hunch is cleared before publication. An uncleared hunch refuses publication. It is the only kind of bias that must be cleared first.
28. A case below its project's bar on a relied-on finding is refused.
29. Every sentence of the case's account is checked against the evidence it cites. An unsupported sentence is flagged, and the member ties it to evidence or removes it. A sentence the record contradicts is refused outright. The refusal is final: no act sends it anyway, because the evidence check is final for statements of fact in any medium (Bob, 17 December 2026 (harvest map §6, item 49)). The member may still state their own words as opinion or question.
30. The case's statements about itself (what it says, why this subject, its scope, what was left out and why, the bias disclosure, and what changed) are held to the same check.
31. A case carries no narrative. The story a case tells is the one its evidence and reasoning establish, and nothing more.
32. Every person a case names has a recorded basis, checked before publication. A person outside any official, professional or public role is named only where their documented act, tie or interest bears on a finding.
33. A case cannot be signed before its statement of what was left out is authored. The statement is authored fresh for each edition and is never identical to the last edition's.
34. Publication is refused while a relied-on finding rests on material that is not presentable (rules 62 to 65).
35. An unresolved contradiction in the team's own record on a finding of the case is disclosed in the case.
36. The subject's right of reply is a declaration, not a gate. The publisher's decision on it, with their reason, is recorded as part of the team's declared bias.
36a. Two further checks before signing are assigned to publication by other specs and run with these: a relied-on calculation that differs or is unbound and is not disclosed as such is refused (spec 17f rule 110); and each publishing member attests that they have no undeclared tie, vendors named in the case's money facts included (spec 17b rule 79).

**What the case document states**

37. Its identity, edition, project and scope; each finding with its role, the version named, its own edition, and the strengths and grounds as read for this case; the bar; the statement of what was left out and the list of exclusions; what was searched and with what outcome.
37a. Every published work product carries the standard metadata of design requirement 6: a summary; the area of government addressed; its content classification (facts, analysis, judgment, or a combination); every data source, in enough detail for independent retrieval and verification; methodology sufficient for an independent team to reproduce the analysis; any relationship between the producing team or its members and those analysed; its status (draft, published, challenged, updated) with links to any challenges or updates; a point of contact; and references to related work from any team. How each item maps onto the case document is open (see "Settled and open").
38. The bias disclosure, as it stood at signing. Where no declared bias was in force but one was pending adoption, the document states both facts and says nothing about whether or when the pending one takes effect.
39. Each citation the case makes, with the version of the document it was made against. Where the record cannot say which version was cited, the document says "undetermined" and never fills it in afterwards.
40. Who wrote the statement of what was left out, and who prepared and published the case. These are two acts and two names.
41. The acknowledgements of the statement, or that nobody but its author acknowledged it.
42. The timeline of its findings, fixed at signing. Each item shows its source. "What they did" and "what we did" are never mixed.
43. The version of the grading method and of the publication checks the case was judged against. One version names exactly one set of checks: any check added, removed or changed moves the version.
44. An older case document is read in the form it was signed in. It is never re-signed and never rewritten. The sources name what this means for three things a newer form states: an older document without the acknowledgement list "says nothing" about acknowledgements, never that nobody acknowledged; one written before the writer of the statement was recorded says nothing about the writer, which is neither a name nor the stated undetermined; and one signed before citations were pinned to versions has its citations read as "version undetermined (signed before capture pins)", never as the project's citations as they stand today.

**Bias in the case**

45. The declared bias in force is printed in every published case, as a disclosure a reader can apply or discount.
46. Nothing in a published case rests on the declared bias or on a hunch.
46a. The bias is factored out of the published case. Every published finding must stand under the "bias removed" lens, and an inference that a bias statement licensed cannot carry a published or relied-on finding. Licensing stays available during investigation.
47. **Withdrawn 17 December 2026.** It allowed framing under a declared bias in a published case, marked in the text. Bob's decisions of 17 December 2026 factor bias out of the published case: marked framing belongs to drafts and working products, and a published case carries the declared bias only as a disclosure (rule 45). "An unsupported claim cannot be relabelled as bias. Lying is not bias" still holds.
48. Where a bias statement was applied to a leg or a conclusion, the case file carries that record, so a reader can re-check the case under another lens.

**The statement of what was left out, and its second reader**

49. The publisher decides which evidence to cite and which to leave out, and states what was left out.
50. The statement is checked by a second person, and the check is disclosed, never enforced. Publication is never refused for want of an acknowledgement, because a team may be one person.
51. An acknowledgement may be made by a joined participant of the publishing project other than the statement's writer, or by a review-copy recipient through their grant. A recipient's acknowledgement counts only once a member has recorded it (rule 100a).
52. The writer of the statement is whoever wrote its current words. The writer's own reading is not a second reading: it is left out of the list, counted, and the count and its reason are stated beside the list. The publisher's own is treated the same way.
52a. Where no draft holds the published sentence, the publisher is named as the statement's writer, because the sentence arrived in their act of publishing. The document states where the name came from, beside the name. A publisher who retypes a sentence an editor wrote is credited with it, because no record keeps a draft's statement history; this residue is stated.
52b. A review-copy recipient's reading is never withheld as the writer's, because a recipient can never be the writer. Where the writer is undetermined, every participant's reading is withheld from the signed list and counted, because any of them may be the writer's own; publication proceeds.
53. An acknowledgement binds to one case. It never counts for another case whose statement has the same words. An edited statement starts with none.
54. Where the record cannot say who wrote the statement, or which case a reading belongs to, that is stated as undetermined and counted. It is never written as "nobody".
54a. A draft is bound to the case it produced only by the publisher's named act: at publishing, the publisher names the draft, and readings taken through that draft bind to that case. The link is recorded with who made it and when, and the case document states it in words, so the signer signs a stated link and not an inference. Binding is by the named draft, never by the statement's words. One draft produces one case. Without that act, a reading that cannot be bound is counted and stated as undetermined, never named.
55. **Withdrawn 17 December 2026.** It let a team require named members' approval before any of its cases was signed, off by default. The new wording of design requirement 12 gives no tool and no person authority to approve a member's work, and opting in does not change who would hold that power.

**Signing and ratification**

56. Publication takes two kinds of signature. An owner of the publishing project signs the case document. Each finding, and the evidence it rests on, then crosses by its own signature.
57. The case document is signed first. A finding is signed only at the version a signed case names.
58. An attested act is delivered only by a person's own signed-in session. The canon names the founder or a joined member as the deliverer. No machine credential and no bearer token delivers one.
59. An owner signs in their own browser, with a signing key the browser holds and that is registered as theirs. Signing is a deliberate act confirmed by passphrase or device unlock. A lost key is revoked and replaced.
60. The signature is in a standard form that a stranger verifies with ordinary tools, without Civicsmith.
61. A signed edition may be set to publish at a time the owner chooses. Until then nothing of it is public. At that time every signing check runs again, and the edition is published only if nothing has changed; otherwise it stops, once, and needs a new signing. An owner may move or cancel the time until it comes. A litigation hold placed on the case or its project stops the scheduled publication while it stands (spec 16). (module purposes)

**Everything a conclusion rests on must be presentable**

62. Every document and observation a relied-on finding rests on travels in the case file whole, with its extracted text and fingerprints, except as rule 67 provides for photos and member-supplied documents.
63. Where relied-on material cannot travel whole, the team finds a presentable copy, stops relying on the material, or moves the finding to supporting.
64. Material that rests only under supporting findings may travel as fingerprint, origin and archived copy, labelled as not included.
65. The publishing warning says that the case republishes these documents in full, and that judging whether they may be republished, copyright included, is the team's.
66. A document's unseen side of a disclosed contradiction is a disclosure, not a basis, and stays out.
67. A photo a case relies on is carried only as a copy in which the areas members marked are covered; a document a member supplied is carried as a copy cleaned of its hidden details. Every published photo, and every picture in a document a member supplied, travels without its camera details. A document this copy fetched is carried as captured. Inside the team both stay as they came. These are Bob's later rulings and narrow the earlier "whole and unredacted" of design requirement 6 for these materials only. (module purpose)

**Off-the-record sources, attribution, and how their material is graded**

68. A member's material contribution to a published case is attributed at one of four levels, chosen by that member at the act and recorded with it: the team, the project, the member's cover, or the member by name.
69. The level chosen decides how the member's testimony counts. Credited at the team or project level it counts as an anonymous tip: on the testimony axis, at testimony's grade, only when an independent corroborating leg sharing no origin with it stands beside it in the same basis; otherwise it is inert and named as uncorroborated anonymous testimony. Credited by cover or by name it counts as any testimony does, at testimony's grade, D. The same holds for a member attesting an off-the-record capture. The answer never names the member.
70. A source who spoke off the record is valid. Their material is presentable like any other and travels whole, with its attestations: the attesting member's, the project's and the team's, any co-attestation, and what of the source the team may publish.
71. Only the source's identity is withheld. It is labelled "Withheld", with the reason.
72. The grade of that material "reflects an unnamed source and those attestations", and recreates from the same recorded facts. In a published case it is never equal to a named source's grade, whoever vouches for the source.
73. A relied-on finding that rests on anonymous testimony or evidence cannot be signed without an independent corroborating leg. This holds equally when an anonymous member is the one attesting an off-the-record source.
74. A named member's own capture may still carry a case, with a stated reason.
75. Consent is obtained for any source identity a case would reveal.
75a. A source who is not a member gives or withdraws consent through the team's inbox, and it waits there until a member records it (spec 01 rule 134a). A withdrawal waiting in the inbox holds any publication that names the source, a scheduled one included (rule 61), until a member records it: withdrawal is never lost to a queue (Bob, 17 December 2026 (harvest map §6, item 69)).
76. The team need not disclose its off-the-record contacts with a case's subject.

**The three forms of a published case**

77. The test of a published case is that anybody can review it, and even recreate it, without a Civicsmith copy.
78. On the public page, each finding opens with one line naming its role and the project's bar, never a bare "meets"; then its two grades against the bar, capture and connection, each opening its plain meaning, with its testimony grade beside them; then the detail. The strength section opens with "a case has two strengths, never one".
79. The complete edition has no length limit and is ordered so a reader can stop early: the claims; each finding's chain down to the exact passages relied on, quoted with their location; every document with its fingerprint, origin and archived copy; what was searched; the declared bias; disclosed contradictions; the grading method, "so a grade can be recomputed by hand"; and "How to check this case yourself", in plain language.
80. Every page of the complete edition carries the notice that identifies it.
81. The case file holds the complete edition; every document and observation a conclusion rests on; the findings' chains (questions, supports, passages); the attestations and signatures; and the versions of the grading method and the publication checks.
82. A large case file is split into parts, each fingerprinted. It is never trimmed.
83. The case file's format is published and versioned, under an open specification.
84. A published rendering that is an image is verified by its pixels. The file's own hash is recorded beside it, labelled as that file's bytes, and is informative only.
85. The team leads on the public face. A published case is headed by the team as publisher and signer. "Made with Civicsmith" appears in small type at the foot of the public page, in the complete edition and in the case file. Civicsmith is never presented as the publisher.

**The public read and the team's public identity**

86. The public reads need no credential and are answered from the published record only. Any member or any stranger can "rebuild and independently verify the published record without this instance's cooperation, permission, or continued existence."
87. A signed case document answers anybody. An unsigned one is working material: it answers only to members with standing in its project and to a live grant holder, and everyone else receives exactly the answer a case that does not exist receives.
88. A refusal by the system is never shown to a reader as a negative finding about the case.
89. The team's short name (its slug) is public and written once. It is the team's identity in everything signed. A document the copy creates carries the store's recorded producing team, whatever a caller wrote (Bob, 17 December 2026 (harvest map §6, item 52); spec 03).
90. A display name is the team's own words, set by an administrator. It is never in signed material and is always shown with the slug, never instead of it.
91. A web domain is recorded as a claim and shown publicly only while its latest verdict is verified. A check reads the team's file at the domain's well-known address (`civicsmith-group.json`, falling back to the name a team published before the rename) and has four verdicts: verified, exactly when the file names this copy's address and the team's slug; absent; mismatched; and undetermined, when the check could not complete or there is nothing to compare. The verdict is re-checked periodically, because a check made once certifies a file the domain can change (the old build re-checks once a day). While the verdict is undetermined the domain is not shown, and members see the undetermined state as such, never as absent. The fourth verdict is settled, not provisional (Bob, 17 December 2026 (harvest map §6, item 56); `build/requirements/instance-setup.md` R8).
92. An administrator may add the team's logo. The name always appears in words beside it. It is never required.
93. A team may record what kind of team it is, its focus and why it exists. The public sees it only if the team chooses, after a warning that those it examines will see it.
94. The team's public page lists its owners' public signing keys, without names, so a reader can check that a case's or a notice's key belongs to that team.

**The review copy**

95. A review copy stands beside publication. It is marked as what it is, is as complete as a publication can be, and names what is missing.
96. A review copy never leaves the team's copy of Civicsmith. It is mutable. Only a real publication is not.
97. It is taken from a draft of the case, identified before any publication check runs. The checks' refusals become the draft's list of what is missing, in the same words, shown as gaps and never applied as a wall.
98. The statement of what was left out leads the review copy. The reviewer is shown first what the case leaves out, and may acknowledge it or comment on it.
99. Anyone with the project's edit permission may write or edit a draft. Only the project's owner issues or revokes a grant. No administrator may do either in the owner's place.
100. A grant is scoped to one case and one edition, revocable, read-and-comment only, and attributed: it names who issued it, to whom and when. Comments carry their author.
100a. A recipient's comment or acknowledgement is material held in the team's inbox, never record state, until a member records it, as the recipient's, naming the grant it came through (Bob, 17 December 2026 (harvest map §6, item 69)). Only then does it join the copy, count in the acknowledgement list (rule 51) or change the copy's date (rule 107).
101. A grant is not an account, not membership, and not a weaker class of member.
102. A recipient gets in by a secret that belongs to the grant. It reads only, is stored only as a hash, dies on revocation or when the draft moves to another edition, and a dead secret is indistinguishable from one that never existed.
103. Joined participants can list a project's drafts, under the same fence as reading one.
104. Only a member may export a review copy to a file. Every page of the file carries the in-band stamp. The file does not carry the names of the recipients or their comments, and says so.
105. At the export, and at the grant, the member is told that what leaves cannot be revoked, and that the grant is the thing that can.
106. The record does not log that a file left, because the system cannot observe it. It says what it can: who was granted a read, and when each grant was withdrawn.
107. The date on a review copy is the date of its last change of any kind. A comment that changes the copy's hash changes its date.
107a. The author of a review copy does not move with its date. A recipient who comments has not authored the copy; the record names who made the last change beside it.
108. A reviewer's objection does not travel with the case automatically. The publisher decides whether to include a reviewer's comments. A reviewer whose comments were not included may add them to the published case afterwards, as anyone outside may.

**After publication: the docket**

109. "A case is a waypoint, not an end product." After publication the world responds without changing the case. Each case has a docket, which grows while the signed editions never change.
110. Every docket entry is dated, attributed, names its edition, and has a captured copy with its origin. Checks on entries are on form, never on merit.
111. A docket entry never makes anything evidence. To affect a finding, material is captured, read and made to support it, and a new edition follows.
112. The docket has three shelves: what the team stands behind as accurately listed (vouching that each is what it says, not agreeing with it); "Reactions elsewhere", labelled "Listed by the team. Not evidence. Not endorsed."; and "In our record only", seen by members and never published.
113. The subject named in a case has standing. A team may grant standing to others by a signed entry with a reason. A grant gives exactly the subject's rights, is permanent for what the holder has already submitted, and a later withdrawal of standing covers only future submissions.
114. Anyone without standing may submit. Listing it publicly is the team's decision.
114a. What a caller who is not an authenticated member sends to the docket, a subject's response or a submission, is material held in the team's inbox, never an act, until a member acts on it. The member's act is held to the record's own checks (Bob, 17 December 2026 (harvest map §6, item 53)).
115. There are no confidential entries. An entry is public whole, or it is not on the public docket.
116. Only the submitter redacts its own material. The team never redacts what others submit, and may decline any submission that contains redactions.
117. The first shelf has a required core, each item a task for the project's owner until done: every response the subject sends; any public statement by the subject that the team has captured and linked to the case; a newer edition, quoting its statement of what changed; a withdrawal; anything the case would have had to disclose at signing; and responses from those granted standing.
118. A subject's reply that names a private person is listed as received, by date, without its text and with the reason. The subject is asked to resend it without the name. The team trims nothing.
119. Any member files to the team's record. Only an owner of the project places an entry in public, signing with their registered key.
120. An entry is taken back by a later entry with a reason. It is never deleted.
121. An outside response is captured with its grade and an independent archive copy and linked to the edition it responds to. A member then chooses, with a reason: record only, public, or both.
122. A public "Reactions elsewhere" entry shows the date, the source, links to the original and to the archive copy, and a short summary marked as the team's words. It never carries the article whole.
123. The docket travels by pull only: the public page, a feed per case at a fixed address with no list of readers kept, citing teams' copies, and directories. Nothing is pushed and Civicsmith sends no email.
124. A citing copy that cannot reach a publisher's docket says "Could not read the publisher's docket", never that nothing changed.

**Withdrawal**

125. A withdrawal is not a correction. "A correction says 'here is what we now conclude'; a withdrawal says 'we no longer stand behind this'."
126. It is an owner's signed docket entry, naming one edition or all, with a published reason.
127. The withdrawn edition stays readable, under a stamp linked to the notice. Withdrawal never erases.
128. A withdrawal is never lifted. Standing behind the case again needs a new edition.
129. A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition.
130. A court order addressed to the team is complied with, never silently: it is captured, a signed docket entry names it, and the edition is stamped. A sealing or unsealing order is handled the same way.
131. Removal of a personal fact, on one of the four grounds for expunging (unlawful to hold, confidential, a recorded court order, or a lawful demand of a kind the profile lists), leaves a marker and reaches this copy, future exports and future editions. Past editions stand, and a later edition states the correction.

**The checker**

132. There is one checker. It is built from the same check code Civicsmith runs, Civicsmith runs it on import, and anyone runs it offline against a case file. It is open.
133. The checker takes a lens: as published, bias removed, or the reader's own. For each finding it reports whether the finding still meets the bar and which bias statements made the difference.
134. Every such report states the honest limit: a re-check re-weighs the analysis that exists, but cannot write what another lens would have written.

**Importing another team's case**

135. A Civicsmith copy imports a case file into a new, read-only project. A newer edition arrives beside the old, not over it.
136. The system confirms each finding by recreating it from the case file: signatures and fingerprints check; each passage is found where it is said to be; each grade recomputes the same by the stated method version; each relied-on finding meets the declared bar; and the case passes the same publication checks.
137. Each finding is then "Recreated", "Recreated in part" (naming what is missing), or "Did not recreate" (naming what differs). A fetched document that matches its fingerprint completes a finding recreated in part.
138. "Recreating is not endorsing: it shows the case intact and consistent, not true."
139. The copy shows each finding against the importing team's own bar. The source's bar never travels as the importer's.
140. No case file is "import-only": it always carries the complete edition.

**Accepting an edition**

141. A team accepts an edition by its own reasoned act: finding by finding, or the whole case in one act with one reason.
142. Only findings that recreated may be accepted. Findings that recreated in part are included only where their gaps are stated in the accepting act. Those that did not recreate are listed and never accepted.
143. An accepted finding becomes read-only evidence in the importer's record, marked as another team's, and is never stronger than the edition it came from.
144. A leg on another team's finding is refused unless an acceptance of the named edition is in force. (module purpose)
145. Acceptance is public and traceable. Each team keeps its own accepted body of work; there is no canonical source of truth.
146. If the source withdraws or revises, the acceptance is raised for re-evaluation.
147. A copy can be set to watch the published cases of other teams that it cites or follows. When a new edition appears, it tells the members whose work rests on the cited edition, through the team's own queue. Nothing is pushed between teams.

**"Working on" notices**

148. A notice can come only from a project that is working on the matter, and only that project's owner can post it, after a warning that the public, including anyone being examined, will see it and that stopping later will not unsay it.
149. A notice carries the team's slug and never a member's name; the owner's own wording, never filled in from the project's contents; "Working on this since", a date no earlier than the project's creation and no later than today; the date posted; the activity level; "Interested in collaborating", only if the owner chooses; and links to any case the project has published.
150. There are no anonymous notices. Every notice says that other teams are welcome: no team owns an issue.
151. The activity level is one of five worded steps (Very active, Active, Some work, Quiet, Dormant), computed by the copy from how many of the last 13 weeks had real work by members on the project. Only members' acts count, never the assistant's, and volume does not count. The method is published.
152. The copy re-signs the notice monthly while the project is open.
153. Each counted week gets an independent timestamp on a sealed summary of that week's work. The seal reveals nothing until opened. When the project publishes, the team opens the seals that relate to the case.
154. A project owner signs the notice as a case is signed. It is published in the team's own public index, where any directory or mirror reads it.
155. Stopping a notice, or closing its project, says so on the notice, with an optional handoff note. A notice that stays Dormant for a further month lapses into the team's record unless its owner renews or stops it.
156. The honest limit is stated: a signature proves who said it, not that it is true.

**Directories and listings**

157. The network's directory and forum are outside Civicsmith. After publication a member is offered links out to them and a prefilled directory submission (the case's public link, title and summary), after the outward-act warning. Nothing is sent automatically.
158. Directory entries appear without pre-approval. Flagged entries stay visible and are marked as flagged. A work product in the directory is never withdrawn, by a steward or anyone else: a report upheld against it marks it flagged, and it stays visible (Bob, 17 December 2026 (harvest map §6, item 51); spec 15 rule 86a).
159. Directory data is kept in a downloadable structured format, so any team can keep a mirror and republish it.
160. A team appears in civicsmith.org's list of teams only by its own administrators' outward act.
161. The site's stewards may decline or remove a listing only under the short published listing rule, never for a team's views, its conclusions, or whom it holds to account. The team is told the reason and the part of the rule it rests on. A decline touches only the listing. The listing rule says who may be listed; the three grounds of rule 161a say when a listing may be withdrawn. Both stand (Bob, 17 December 2026 (harvest map §6, item 72)).
161a. The civicsmith.org list and the network directory at believeincities.org are kept apart. The stewards' reach is Civicsmith's own shared services, which include the civicsmith.org list and not the directory. Removing a listing is a withdrawal of a shared service: its reason is published in the stewards' register, and a request for reconsideration is decided by a steward who did not make the withdrawal (Bob, 17 December 2026 (harvest map §6, item 51); spec 15 rules 86, 86b, 89a).

**Audiences and output acts**

162. An audience is a reader of a published case. Every difference between audiences is "a property of the OUTPUT ACT rather than of the case: who certifies it, whether it persists, and to whom it is delivered."
163. Serving a second audience costs a new kind of output act and a rendering. If it would cost a field on the case, the design is wrong.
164. Anything leaving the team's copy addressed to someone carries the in-band stamp: its hash, its date, its author, and the bar on both axes.

**Platforms**

165. No single platform is essential. Work products are publicly reachable at a stable address. Critical ones, particularly evidence packages and work cited as a dependency by other teams, "should be hosted on at least two independent platforms".
166. Teams communicate internally however they choose. Civicsmith mandates no internal tool.
167. No single administrator or moderator has the power to silence a team or remove its work. Individual blocking is acceptable; top-down content control is not. Automated moderation is advisory and transparent, and removes nothing without community review.
168. Published work survives the dissolution of the team that produced it.
168a. Evidence packages are classified in three risk tiers: file freely; file with caution; do not file without counsel, in which case the evidence is published and the filing templates are withheld. Where no member stated a tier, the tier is written as undetermined. (The Publication document places the field on the action, under Action.)

**Leaving with a verifiable copy of the record**

169. A team can export its whole working record. This is the path for a team moving hosts, splitting or dissolving.
170. A full export requires the root-of-trust credential, not administrator status inside the application. A captured administrator cannot take one.
171. Every export is recorded in an append-only log that every administrator can read, and every administrator is notified. An export never happens silently. The log is exempt from purging.
172. An export carries its own manifest and is checked on both sides. The receiving side re-derives every file's hash and every item's history chain, compares every registered capture byte for byte, and "trusts nothing the sending instance asserts."
173. The export carries every table a package has declared, by its export class. One marked never-exported travels with no rows and is named in the manifest; it is never omitted silently. A table that can be rebuilt travels as its rule, not its rows.
174. Rows travel in pages, each with its own fingerprint, so a page can be fetched, checked and resumed alone.
175. A row removed as unlawful to hold is not carried; a marker travels in its place, with none of the removed content.
176. The export can also be rendered in open standards for events, people and money. Each rendered item carries the record id and citation it comes from. A field the record does not hold is omitted, never filled. Home addresses and phone numbers are never rendered.
177. Rebuilding the published record requires nothing at all: no credential and no cooperation from the copy it came from.
177a. The honest limit is stated to teams plainly: if the root of trust itself is captured, the remaining members leave with everything published and lose the unpublished thinking. A team worried about this keeps its own local copies through normal use.

## How it works

### From a concluded finding to a published edition

A project's owner prepares a case: which concluded findings it rests on and in what role, what it covers and excludes, what was searched, and what bias it discloses. The system writes the case document from the record and the owner's words and holds it unsigned. The checks run before the first screen. The owner may stop there and hold the case, checked for publication and unsigned, for as long as the project chooses, for instance to act on it first; any change to what the check covered voids it until it is run again (rules 26a to 26d). Otherwise the ceremony has five steps. Where the project is hidden, the owner also chooses whether publishing keeps the rest of the project's thinking closed, opens it to the team, or opens it to the public; the default is closed, and a source the case withholds stays withheld whichever is chosen (rules 12a, 12b). A source's withdrawal of consent waiting in the inbox holds the publication (rule 75a).

| Step | What the owner is shown |
|---|---|
| What becomes permanent | The edition, the findings it names, and the evidence that crosses |
| What this rests on | Each finding's role, its capture and connection grades against the project's bar, and its testimony grade beside them |
| What you are leaving out | The statement and its acknowledgements, what was searched, the bias disclosed, any unresolved contradiction in the team's own record, and consent for any source identity revealed |
| The edition this creates | The edition number and what it supersedes |
| Sign | The owner's signature, in the browser |

After the case document is signed, each finding and its evidence crosses by its own signature.

### The three forms

The public page is for reading. The complete edition is for reading, checking and recreating with nothing installed. The case file is the full structured record and contains the complete edition. All three are headed by the team.

### The review copy

An editor drafts a case. The owner may give a named person a link that lets them read and comment inside the team's copy, and may withdraw it. The copy shows the statement of what was left out first, then what a publication would still refuse. Bob's reasoning for keeping it inside: "Agreed that a review copy never leaves the instance", and because nothing leaves, "An 'advance copy' or 'review copy' (both valid names) is mutable. Only a real publish is not."

### After publication

Responses are found by a member pasting a link, by standing watches over known sources, or by the assistant's labelled suggestion. In the team's record a contesting response prompts a re-evaluation notice and may become a checkpoint in a plan; a threat is marked as pressure. On the public docket it is listed on the shelf an owner chooses.

### Import, recreation and acceptance

A member brings in another team's case file. The checker recreates each finding and reports one of three results. The team sees each finding against its own bar, and may accept. From then on its own findings may rest on the accepted ones, marked as another team's.

### Notices and the network directory

Rules 158 and 159 rest on design requirement 10, which is finalised. The rest of this paragraph is the directory's own policy: Bob's direction as holder of the network's domains, the network site's policy and not a rule of Civicsmith. It lives at believeincities.org by place, files notices under the public body examined, and shows each as "Stated" (typed by hand, no project behind it; lapses after 60 days), "Reported" (signed by a team's copy) or "Proven" (seals opened at publication). It shows each team's record as facts, never a score; shows notices on the same matter side by side; never uses the word "claim"; and allows a team with no published work at most two open notices. A rival directory is not bound by this.

### The outside platforms

The April 2026 platform document recommends, by function: for discussion between teams, a self-hosted open-source forum as the hub, with a public subreddit for outreach only; for a team's internal communication, the team's choice, with an encrypted messenger recommended; and for the directory, a simple website with downloadable data. Its resilience plan is that each of these can fail without stopping the network. These are recommendations to be revisited as platforms change, not rules.

## Who does what

| | Does |
|---|---|
| A project's owner | Prepares the case; checks and holds it, or publishes it; for a hidden project, chooses whether publishing keeps the rest of its thinking closed, opens it to the team or opens it to the public (default closed); signs the case document; issues and revokes review grants; places docket entries in public; withdraws an edition; posts a "working on" notice |
| A member joined to the project | Sets the project's bar, with a reason |
| The member who writes the case | Writes the case's account, from a draft or from nothing; it is published as theirs, and they tie each flagged sentence to evidence or remove it |
| A member with edit permission | Writes and edits a draft; writes the statement of what was left out |
| A second participant or review recipient | Reads and acknowledges the statement; comments. A recipient's comment or acknowledgement waits in the inbox until a member records it |
| Any member | Chooses their own attribution level; files to the docket in the team's record; records what waits in the inbox (a recipient's comment or acknowledgement, a source's consent or withdrawal) |
| A team, by a reasoned act | Accepts another team's findings, finding by finding or the whole case |
| An administrator | Sets the display name, domain and logo; lists the team; reads the export log. Directs nothing on a project |
| The holder of the root of trust | Takes a full export |
| The system | Runs every check; writes the case document from the record; computes every grade and the activity level; recreates findings on import; re-checks a scheduled edition; logs exports |
| The assistant, where enabled | Drafts the account and the statement of what changed, labelled; suggests outside responses. Never signs, publishes or accepts |
| A stranger | Reads, verifies and recreates, with no account |

## Settled and open

**Settled by Bob, 17 December 2026:**

- **A published case stands by itself,** like a scientific paper, with all its supporting evidence and reasoning. (The quotation that follows is not in these words in the harvest documents, which paraphrase it.) "Published case are, well, published. They include all the supporting evidence and reasoning. Like a scientific paper, they stand up by themselves."
- **A case carries no narrative.** The Investigation document's §11 reads "No stories. A case carries no stories, context or human-interest accounts". Bob corrected the word: what a case excludes is narrative. A case does tell a story, the one its evidence and reasoning establish. The source in the old repository still has the earlier wording.
- **The declared bias is shown in a published case as a disclosure, and every hunch is cleared before publication.** Bob first said: "Bias is a powerful though temporary tool used in support of investigations. Bias is not an element of a published case." The canon prints the declared bias in the case. Asked which holds, he answered: "Show as disclosure" (quoted in spec 07; not in these words in the harvest documents). So the canon stands: the bias is printed, and nothing in the case rests on it. Bob's decisions of the same day add that bias is factored out of the published case (rules 46a, 47).
- **Cases can be imported read-only by other teams** and "be an evidentiary basis of further work", with "a means to confirm the conclusions of a case as it's being imported". (The harvest map paraphrases these: "can be an evidentiary basis for further work; each finding is confirmed on import".) This is the canon's import, recreation and acceptance.
- **A confidential source is graded as one.** "The grade given to confidential sources vouched for by the member or project in published cases can't be the same as named sources." (`PRINCIPLES.md` and the harvest map paraphrase this; the words are not found there.)
- **Confidential sources and confidential projects** exist so that a member or project may keep its work confidential before publication. Existing decisions on them stand.
- **Case import and corpus export are both in the beta.** Corpus export is in the first spine.

**Settled by Bob, 17 December 2026, on the open questions** (harvest map §6, items 49, 51, 52, 53, 56, 57):

- **What publication opens** (item 57): what the case carries; the rest of a hidden project's thinking only by the publisher's choice, default no (rule 12a).
- **A contradicted sentence** (item 49): the refusal is final, in any medium (rule 29).
- **The directory and the list** (item 51): directory work products are flagged and left visible, never withdrawn (rule 158); the civicsmith.org list is a shared service within the stewards' reach, kept apart from the directory, with published reasons and reconsideration by another steward (rule 161a).
- **The producing team** (item 52): stamped from the store, whatever a caller wrote (rule 89).
- **Outside callers** (item 53): what a non-member sends to the docket is held in the inbox until a member acts (rule 114a).
- **The domain's fourth verdict** (item 56): `undetermined` is settled, not provisional; rule 91 cites `instance-setup` R8, whose later approval (26 September) and amendment (3 October) carry it, with the file's path as changed later.

**Settled by Bob, 17 December 2026, on the questions the rulings raised** (harvest map §6, items 66, 67, 69, 72):

- **What a hidden project's publisher may open** (item 66): keep closed, open to the team, or open to the public; the default is closed. A source the case withholds stays withheld whichever is chosen (rules 12a, 12b).
- **The publisher** (item 67): the owner whose signature commits the case (rule 9).
- **Non-members reach the record through an inbox** (item 69): a review-copy recipient's comment or acknowledgement, and a source's consent or withdrawal, wait until a member records them; a withdrawal waiting there holds any publication naming the source (rules 51, 75a, 100a).
- **Listing and withdrawal** (item 72): the listing rule says who may be listed; the three grounds say when a listing may be withdrawn. Both stand (rule 161).

**Settled by Bob, 17 December 2026, on the map revision's questions** (harvest map §6, item 82):

- **Before the beta, with publication (wave 6):** the case's tensions and attribution facts (`case-tensions`; its tensions read waits for the contradiction work of wave U); the publishing part of `case-inputs`, which holds "what changed" (rules 5, 6) and acknowledgements of the statement, its open requests and carried outcomes waiting for action's contract; a project's stage (`project-stage`); cleaned member documents (`doc-clean`) and covered photos (`image-cover`, rule 67); what of a source may be published (`sources`).
- **Before the beta, wave C:** review copies (`review`, rules 95 to 100a), and the weekly seal of the "working on" notices (rule 153), since a week left unsealed can never be sealed later.
- **After the beta:** scheduled publishing (`publish-schedule`; rule 61 makes it optional) and the rest of the "working on" notices (rules 148 to 152, 154 to 156).

**Settled in the canon:** one-way publication and editions; the bar on the project; the fence on the provenance chain; who publishes and what crosses; the three forms; presentability; off-the-record sources; the review copy; the docket, standing and withdrawal; import and recreation; notices; the listing rule; the team's public identity; export through the root of trust.

**Settled by recency, 17 December 2026** (where entries contradicted, the later governs; dates in the Corrections table):

- **Checked for publication and held** is a state of a case (rules 26a to 26d): every publication check passed, held unsigned by the project's choice with no time limit, void when what it covered changes, and re-pinned to the edition on publication. Spec 16 rule 13 rests a determination on it.
- **The publisher is an owner** (rule 9). "Manager" in the sources means the owner role; no third role exists.
- **A member joined to the project sets the bar** (rule 23), by an authored act with a reason. This later entry, made by a design session under delegation, overrides Bob's earlier ruling that the owner sets it.
- **Strength has three axes**, capture, connection and testimony. The bar is a pair on capture and connection; testimony is shown beside them (rules 22, 78).
- **Attribution level and weight** (rule 69): at team or project level testimony counts only beside an independent corroborating leg; at cover or name it counts as testimony, at D. A member identified by cover is weighed as one identified by name.
- **A confidential source's grade** never equals a named source's in a published case, whoever vouches (rule 72).
- **No approval of a member's work by named members** (rule 55 withdrawn, rule 9a).
- **Bias is factored out of the published case** (rules 46a, 47): it is printed as a disclosure, nothing rests on it, and marked framing stays in drafts and working products.
- **Removal of a personal fact** uses the four grounds for expunging (rule 131), the same as spec 03.
- **"Cover"** has one sense: the member's label, published only at the member's choice as an attribution level.
- **An objection to the statement of what was left out** does not travel automatically (rule 108); the Investigation document is later than the Publication document's "not ruled".
- **Photos and member-supplied documents** travel as covered or cleaned copies (rule 67); Bob's rulings of 8 October narrow requirement 6's "whole and unredacted" of 5 October for these materials.
- **Hosting:** a case is published at the team's own copy, with the forum and directory outside Civicsmith and linked to; the April 2026 platform document's shared-folder hosting is superseded by the later Publication rulings and by Bob's later rulings that Civicsmith installs into Cloudflare (spec 15). Requirements 9 and 14 still bind work products and communications (rule 165).
- **The directory** lives at believeincities.org by place (Bob, 1 October 2026), replacing believeinoakland.org.
- **What is built:** the in-force requirement files govern over the Publication document's build notes, which are a draft's: the checker, import, the docket and notices are built, and notices' requirements are all met; the checker, the docket, `case-import`, `accepted-work` and `case-check` carry later requirements marked not yet met.
- **Scheduled publishing** is not a contradiction: the Publication document is silent and `ratification`'s purpose, in force, provides it (rule 61). A litigation hold stops it.
- **Checks other specs assign to publication** (spec 17f rule 110, spec 17b rule 79) are not contradictions; they run with this spec's checks (rule 36a).

**Open:**

- How an off-the-record source's grade is computed is not stated. The canon says it "reflects an unnamed source and those attestations", and Bob's decision of 17 December requires only that it never equal a named source's. (Gap.)
- Two of the three differences between audiences are unmade: certification (who stands behind a rendering) and persistence (whether it lasts as an edition). Only addressing is answered, by the review copy. (Gap.)
- The catalogue of what each audience expects does not exist. Until it does, "Civicsmith has no guidance yet on what particular audiences expect." Research begins when a team asks or a case is challenged. (Gap.)
- The in-force `publication` and `case-tensions` modules let a member choose an attribution level; no member-facing screen for the choice is recorded. (Gap.)
- Re-checking under a lens depends on regrade, which is ruled to be built and is not. (Gap.)
- A finding signed before its evidence is not linked to that evidence in the published record. Raised, not decided. (Gap.)
- How each item of the standard metadata in design requirement 6 (content classification, point of contact, status with links to challenges) maps onto the case document is not stated. (Gap.)
- Design requirement 4 defines compliance by a published skill file, which remains unbuilt. The open checker and the published check versions are the mechanical means the Publication document describes; no entry says whether the one replaces the other. (Gap.)
- The activity level's cut-offs (10 to 13, 7 to 9, 4 to 6, 1 to 3, none) are proposed and tunable. (Proposal.)
- The daily re-check of a domain is the build's schedule, not a ruling.

**Open, from the re-architecture** (the harvest map's placements are proposals; Bob's decisions of 17 December put case import in the beta):

- The map now places the case's account (with the sentence-by-sentence check, rule 29) and the docket and withdrawal, on which re-evaluation of an accepted edition depends, in wave C, before the beta. That placement is the map's; review, scheduled publishing and notices are placed by Bob (see "Settled by Bob, 17 December 2026, on the map revision's questions"). (Proposal, for the case's account and the docket.)
- A project is a focus on the record, not a container. An imported case's documents and findings are team-scoped records naming the read-only project created on import as their focus; where they are stored is design, not a conflict. (Design.)
- The map does not place the docket's public shelves, the notices or the team's public identity in a storage scope, though the public door reads only the published scope. (Design.)

## In the new architecture

- **Packages and waves.** `slice/publication`, wave 6: preparing a case, the case document's grammar and checks, the two signings, what a case carries, minimal disclosures, and corpus export. `slice/public-read`, wave 6: the credential-free reads, kept a separate package with its own door. `tool/case-checker`, wave 6: a pure function a stranger can run, kept standalone. `slice/bias`, wave 6: the disclosure a case prints. `slice/import`, wave I, before the beta: import, recreation and acceptance. Wave 6 also brings the case's tensions, the publishing part of `case-inputs`, a project's stage, cleaned documents, covered photos and source disclosure (`sources`). Wave C, before the beta: the case's account, the docket, the held case check and review copies, with the weekly seal of the notices (rule 153). `slice/network`, after the beta: the rest of the notices. Scheduled publishing is after the beta. (Bob, 17 December 2026 (harvest map §6, item 82), for every placement here but the case's account, the docket and the held case check, which are the map's.)
- **The first spine** ends with a member publishing a signed case with its declared bias that a stranger can check, and with corpus export. The map asks for a minimal two-signature ceremony and minimal preparation and disclosures first.
- **Storage scope.** Published editions are their own scope: signed, pinned by hash, read-only. The public door reads only that scope, so a caller with no credential never touches the working record. A project's drafts and working material are in the project's scope. For corpus export, each scope exports its part and the verifier checks hashes across the whole.
- **`kernel/record`.** The case-document checks register with the check gate; the kernel does not import them.
- **`kernel/ops` and `kernel/work`.** Signing, publication, acceptance and attestation are authored acts. They are never routed, and no machine credential reaches them. Drafting the account or the statement of what changed is looking, and returns a proposal.
- **Tables.** Corpus export reads many packages' tables in bulk. The map expects that to be a justified, declared exposure.
- **Not placed by the map:** see the last two items under "Settled and open".

## In the old code

- **Modules that carry the construct:** `publication`, `ratification`, `case-authoring`, `case-grammar`, `case-catalogue`, `case-disclosures`, `case-inputs`, `case-account`, `case-carriage`, `case-tensions`, `case-check`, `project-stage`, `publish-schedule`, `public-read`, `review`, `docket`, `case-checker`, `case-import`, `accepted-work`, `network-notices`, `corpus-export`, and `sources` for what of a source may be published.
- **Built, by the Publication document's account:** one-way publication and editions; the bar; the fence; the case document and both signings; the published record and the public verification reads; the review copy with its grants, comments and export; acknowledgements; the team's public identity.
- **Stated as not built by the Publication document, with requirements files that say otherwise:** the complete edition, the case file, the checker, import and acceptance, the docket and withdrawal, notices. The in-force requirement files govern (see "Settled and open"). `case-import` and `accepted-work` themselves carry requirements marked not yet met.
- **The attribution surface:** the Publication document says the attribution levels have no surface; the purposes of `publication` and `case-tensions`, in force, say those modules let a member choose how their words are credited in a case edition. The in-force purposes govern over the draft's note; no member-facing screen for the choice is recorded (see "Settled and open").
- **Not built, by every source read:** the audience catalogue; verification of a rendering by its pixels; regrade; a member-facing chooser for risk tiers.
- **Draft or not yet met:** `publish-schedule` is a draft for review; `case-inputs` is drafted and not in force; `case-check`, and parts of `accepted-work`, `sources` and `review`, are marked not yet met.
- **A known structural gap:** between teams sharing one hosting account, the published store was not yet separate per team.

No module's code was read. The lists are from the Publication document, the module registry, the harvest map, and each requirements file's status line and purpose.

## Sources

- `docs/architecture/BIO_Publication_v0_1.md`, whole: §1 to §3 (the construct, its objects, its rules), §5 (the ceremony), §5A (what changed; watching), §5B (notices), §5C (forms, presentability, off-the-record sources, import), §5D (docket and withdrawal), §5E (listing), §6 and §6A (audiences; the review copy), §7 (attribution; public identity; who leads), §8 (risk tiers, which belong to Action), §9.
- `docs/architecture/BIO_Communications_Platforms.md`, whole.
- `docs/architecture/BIO_Design_Requirements_v2.md`, requirements 4, 5, 6, 9, 10 and 14.
- `docs/architecture/BIO_Investigation_v0_1.md` §11.
- `docs/architecture/BIO_Membership_Architecture_v2.md` §8.
- `build/requirements/corpus-export.md`, whole.
- The "Purpose" (and status line) of `build/requirements/` for these eighteen: `case-grammar`, `case-authoring`, `case-carriage`, `case-catalogue`, `case-checker`, `case-disclosures`, `case-inputs`, `case-account`, `publication`, `ratification`, `public-read`, `docket`, `publish-schedule`, `review`, `case-import`, `accepted-work`, `network-notices`, `sources`.
- `docs/architecture/CORPUS-STANDARD.md` and `docs/development/VERIFICATION.md`, read whole and found not to bear on this construct.
- `docs/harvest/HARVEST-MAP.md`, `docs/harvest/SPLIT-DESIGN.md` and `docs/harvest/PRINCIPLES.md` in this repository, for the decisions of 16 and 17 December 2026.
- In this repository, for the cross-spec matters under "Settled and open": `docs/specs/01`, `03`, `07`, `08`, `16` (rule 13), `17b` (rule 79) and `17f` (rule 110).
- For Bob's rulings on the map revision's questions, 17 December 2026: `docs/harvest/MAP-QUESTIONS.md` question 4; `docs/specs/verification/MAPQ-4a-post-beta-modules.md`, `MAPQ-4b-post-beta-modules.md`.
- For the recency pass of 17 December 2026: `docs/specs/verification/RECENCY-VERDICTS.md`; in the old repository, `build/requirements/case-check.md` (Purpose, R1 to R5), `strength.md` (R1, R10, R29, R30, R34, R40), `action-holds.md` (Purpose), `case-carriage.md` (Purpose), the status lines of `case-checker`, `case-import`, `docket`, `network-notices`, `accepted-work`; `docs/development/DECISIONS.md` DEC-180; `build/rulings.md` K2248, K2315; `BIO_Publication_v0_1.md` §7 point 3; `BIO_Design_Requirements_v2.md` requirement 6 and its amendment; and on branch `origin/design/actions`, `docs/development/actions-design/DECISIONS.md` D23, D24 and `HANDOFF.md` H6, H8.

## Corrections

### 17 December 2026, from verification

| Where | Change | Why (source) |
|---|---|---|
| Rule 44 | Limited to the three cases the sources name (acknowledgement list, statement writer, citations read "version undetermined") | Publication §3 rule 13, lines 119-123; header, line 12; §3 rule 18, lines 220-237 |
| Rule 91 | "Re-checked daily" becomes re-checked periodically, the daily schedule the old build's; members see undetermined as such | Publication §7 point 3, lines 609-619 and 643-657 |
| Rule 165 | Two independent places is "should", for critical work products | Design requirement 10, lines 287-291 |
| Rules 9a, 21a, 23a, 37a | New: no review board or approval process; at least one relied-on finding; audience guidance sourced, undetermined, never a default; requirement 6's metadata | Design requirement 4, lines 109-115; Publication §3 rule 2, line 65; §7, lines 679-685; design requirement 6, lines 138-149 |
| Rules 52a, 52b, 54a | New: publisher named as writer where no draft holds the sentence; a recipient's reading never withheld as the writer's, all withheld when the writer is undetermined; a draft bound to its case by the publisher's named act, one draft one case, undetermined without the link | Publication §3 rule 13, lines 128-158; §6A.4, lines 557-562 |
| Rule 107a | New: the review copy's author does not move with its date | Publication §6A.3, lines 509-512 |
| Rule 168a | New: three risk tiers for evidence packages, undetermined where unstated | Publication §8, line 720; Communications Platforms, lines 284-300 |
| Rule 177a | New: the honest limit of exit | Membership §8.2, lines 1412-1418 |
| Standing | "Nineteen" module purposes becomes eighteen; `case-inputs` a draft, not in force; modules with requirements not yet met named; Bob's 17 December quotations marked where the harvest documents only paraphrase them | Status lines of the eighteen requirement files; `HARVEST-MAP.md` §6 items 30-32; `PRINCIPLES.md` §3.6a |
| Why it matters | Two quotations corrected to the source's words | Publication, table of objects, line 54; Membership §8, line 1364 |
| Terms, Acknowledgement | Notes spec 07's other sense of the word | Spec 07, Terms |
| How it works, directory | Says rules 158-159 rest on requirement 10 and the rest is the network site's policy | Design requirement 10, lines 279-285 and 297-303 |
| Who does what | The account is written by the member who writes the case; acceptance is a team's reasoned act | Investigation §11, lines 165 and 172 |
| Settled and open | Scheduled publishing also in `ratification`'s purpose (in force); the domain ruling's standing; new "Open, across specs": checks assigned by 17f rule 110 and 17b rule 79, 16 rule 13's held unsigned state, who publishes (08 rule 78), "manager", "cover", rule 69, rule 55 against requirements 4 and 12, the axes of strength, rule 131 against 03 rule 82, who sets the bar | `ratification` Purpose; Publication §7, lines 616-619 and 656-657; the specs named; reading notes |
| Old code | Attribution surface: Publication document against the `publication` and `case-tensions` purposes; `case-inputs` a draft; `case-import` and `accepted-work` not yet met | Those requirement files' Purpose and status lines |
| Rule 33 | Not changed. A reading note asked whether "never identical to the last edition's" presses an invention. The old interfaces register separates an authored claim about this edition's material (the statement of what was left out, byte-checked) from a fact about the case (scope, not byte-checked); the rule is the former | `docs/development/INTERFACES.md`, line 513, contract 7.0.0 |
| Omitted (digest) | Not added: none; all eleven listed items are covered by the ten new rules and the existing rule 54 | As above |

### 17 December 2026, by recency

Bob's instruction of 17 December 2026: where entries contradict, the most recent governs.

| Where | Change | Earlier entry (date) | Later entry (date) |
|---|---|---|---|
| Rules 26, 26a-26d; Terms; How it works; Who does what | New: the "checked for publication and held" state of a case, so spec 16 rule 13 rests on a defined state; rule 26's "writes nothing" gains its one exception; the open item closes | Ladders, `escalation` R4: a determination rests on published findings (5 Oct, before 8 Oct) | D23 and D24, Bob (9 Oct, `origin/design/actions` DECISIONS.md, dated in the document); `case-check` Purpose and R1-R5 (T45, 11 Oct; T46 latch, 12 Oct; status line) |
| Rules 9, 117, 119, 126; Terms; How it works; Who does what | "Manager" reads "owner"; the manager-not-owner open item and the "who publishes" item close | Publication §3 "a manager of the project, by default its owner" restating A&T "project manager" (Bob, 30-31 Jul) | DEC-72, Bob: manager is the existing owner role, no third role (10 Aug) |
| Rule 23, 23a; Who does what | A member joined to the project sets the bar, with a reason. A delegated entry overriding Bob's earlier ruling | DEC-105, Bob: the owner (1 Oct) | `strength` R40, design session under delegation (T47, K3003, 12 Oct) |
| Terms Bar; rules 22, 25, 78; How it works | Three axes; the bar a pair on capture and connection, testimony shown beside; the axes open item removed | Case Making R2 two axes (DEC-21, Bob, 2 Aug) | `strength` R1, R10 (Bob-approved 26 Sep); DEC-82, Bob (29 Sep); bar `{capture, connection}` in R40 (12 Oct) |
| Rule 69 | Restated per `strength` R29: anonymous levels count only beside an independent corroborating leg; cover or name at testimony's grade D; the open item and the cover-as-named item close | DEC-102, Bob (1 Oct); `strength` R29, R30, R34 | "Nobody sets a grade" is not an entry (a proposal in the harvest map and the writer's text in `PRINCIPLES.md`); Bob's item 32 (17 Dec) supports the earlier rule, which stands |
| Rule 72 | Adds: never equal to a named source's grade, whoever vouches; how computed stays open (gap) | DEC-112, DEC-119 (Bob, 1-2 Oct) | HARVEST-MAP §6 item 32, Bob (17 Dec) |
| Rule 55 | **Withdrawn**; rule 9a cites requirement 12 | Investigation §11, Bob (9 Oct) | Design requirement 12, new wording, Bob (17 Dec) |
| Rules 46a, 47 | 46a new: bias factored out, published findings stand under "bias removed"; 47 **withdrawn**: marked framing belongs to drafts | Declared Bias "licenses or blocks" (27 Jul and later); Investigation §11 marked framing (Bob, 9 Oct) | HARVEST-MAP §6 items 23, 33, Bob (17 Dec); "factored out" read as excluding marked framing (inferred) |
| Rule 131 | Names the four grounds; the open item against spec 03 rule 82 closes: not a contradiction | Publication: "a personal fact of a class K1493 lists" | K1493, Bob (5 Oct); same source as 03 r82 |
| Rules 62, 67 | Rule 67 stands as Bob's later narrowing; rule 62 points to it; the contradiction closes | Design requirement 6 amendment "whole and unredacted", Bob (K1483, 5 Oct; dated in the document) | DEC-180 (K2108), K2248, K2315, Bob (8 Oct; dated in the rulings log); `case-carriage` Purpose (T37, T39) |
| Rule 61 | Adds: a litigation hold stops a scheduled publication | Research note S1, DESIGN §9 (not entries) | `action-holds` Purpose (T45, K2781 delegated, 11 Oct; amended T51, 26 Oct) |
| Rule 36a | New: the checks of spec 17f rule 110 and spec 17b rule 79 run with this spec's; not a contradiction, a gap closed by reference | — | Those specs' rules |
| Rule 108; Settled and open | The objection item closes: the later Investigation document governs | Publication §6A "NOT ruled" (draft, 14 Sep onward) | Investigation §11, Bob (9 Oct) |
| Settled and open, "cover" | Two-senses item removed: one label, published at the member's choice | Membership §3 admin label (by 26 Jul) | Bob, attribution by cover (14 Sep); Publication §3 rule 7, amended by Bob (1 Oct) |
| Settled and open, hosting | Closes: a case is published at the team's own copy | Communications Platforms (April 2026) | Publication rulings (Sep-Oct); K3595, Bob (16 Oct), Cloudflare per spec 15 |
| Settled and open, directory | Closes on believeincities.org; how it relates to civicsmith.org's list stays open (gap: two lists, not a contradiction) | Platform document, requirement 10 (April-June 2026) | Bob (1 Oct); DEC-255, Bob (14 Oct) |
| Settled and open, what is built; Old code | The in-force requirement files govern; the Publication document's build notes are a draft's | Publication document build notes (draft, to 15 Oct by git) | Requirement status lines (in force; the later side is the draft, which cannot override an entry) |
| Settled and open, scheduled publishing | Closes: not a contradiction, the Publication document is silent | — | `ratification` Purpose (in force) |
| Settled and open, attribution surface; Old code | The in-force purposes govern over the draft; whether a member-facing screen exists stays open (gap) | Publication §7 header (draft) | `publication`, `case-tensions` Purposes (in force) |
| Terms; rule 112 | Member-facing words say "team"; the docket label reads "Listed by the team" | "group" in sources | Bob ruled "team" (15 Oct) |
| Not changed | Rule 32 is correct on requirement 6 as Bob amended it; rule 28 (refusal below the bar) and rule 24 stand | K1483, Bob (5 Oct); Investigation §9, §2 (9 Oct); DEC-72 (10 Aug) | Publication §3 rule 8 (14 Sep); verdicts find no contrary later entry |
| Stays open: domain verdict | Same date: ruled by a design session under delegation, and called "not ruled, chosen provisionally" in a build note | REC-164 ruling (23 Sep) | Build note (23 Sep) |
| Stays open: audiences, catalogue, regrade, finding signed before its evidence, requirement 6 metadata mapping, requirement 4 skill files | Gaps no entry addresses | — | — |
| Stays open: activity cut-offs | Proposed and tunable | — | — |
| Stays open: re-architecture items | The harvest map's placements and storage are proposals; Bob's 17 December decisions put import in the beta, so the map must place what import needs (design) | — | HARVEST-MAP §3-4 (proposal); §6 items 15, 24, 29, 34, 35 (Bob, 17 Dec) |
| Earlier 17 December rows | The "Settled and open" row's new open items are resolved above except those listed as staying open; the rule 9a row now cites requirement 12 rather than rule 55; no other earlier row conflicts with a later entry | Corrections of 17 Dec, from verification | This pass |

### 17 December 2026, Bob's rulings

| Where | Change | Ruling |
|---|---|---|
| Rule 12a; How it works; Who does what | New: publishing opens what the case carries; the rest of a hidden project's thinking opens only by the publisher's choice, default no | Bob, 17 December 2026 (harvest map §6, item 57) |
| Rule 29 | The refusal of a contradicted sentence is final, in any medium; no "send anyway" | Bob, 17 December 2026 (harvest map §6, item 49) |
| Rule 89 | Adds: a document the copy creates carries the store's recorded producing team, whatever a caller wrote | Bob, 17 December 2026 (harvest map §6, item 52) |
| Rule 91 | States the four verdicts and the file per `instance-setup` R8; the fourth verdict settled, "provisional" dropped | Bob, 17 December 2026 (harvest map §6, item 56) |
| Rule 114a | New: what a non-member sends to the docket is held in the inbox until a member acts | Bob, 17 December 2026 (harvest map §6, item 53) |
| Rule 158 | Directory work products never withdrawn; an upheld report flags them | Bob, 17 December 2026 (harvest map §6, item 51) |
| Rule 161a | New: the civicsmith.org list and the directory kept apart; a listing's removal is a withdrawal of a shared service, reason published, reconsidered by another steward | Bob, 17 December 2026 (harvest map §6, item 51) |
| Settled and open | New "Settled by Bob, 17 December 2026, on the open questions"; closed: the domain's fourth verdict, the two lists; new open: to whom rule 12a opens, the listing grounds, review-copy recipients under item 53 | Items 49, 51, 52, 53, 56, 57 |
| Corrections, by recency, "Stays open: domain verdict" | Superseded: the verdict is settled | Bob, 17 December 2026 (harvest map §6, item 56) |
| Not changed | Rules 9a, 55 and 99 stand under the narrowed design requirement 12: no person approves or rejects a member's work, and a project's owners deciding who reads a review copy is the team's own act | Bob, 17 December 2026 (harvest map §6, item 48) |

### 17 December 2026, Bob's rulings on the open questions

| Where | Change | Ruling |
|---|---|---|
| Rule 12a; How it works; Who does what | The publisher's options for a hidden project's thinking are keep closed, open to the team, or open to the public; default closed (was "default no", audience unstated) | Bob, 17 December 2026 (harvest map §6, item 66) |
| Rule 12b | New: opened to the team, nothing is public; opened to the public, it crosses with the signed case under the publisher's signature (rule 10 holds), labelled as thinking and never relied on (rule 11 read with this one exception); a source the case withholds stays withheld whichever is chosen | Bob, 17 December 2026 (harvest map §6, item 66); the coexistence with rules 10 and 11 is this spec's reading |
| Rule 9 | The publisher is the owner whose signature commits the case | Bob, 17 December 2026 (harvest map §6, item 67) |
| Rules 51, 100a; Who does what | 100a new: a review-copy recipient's comment or acknowledgement waits in the inbox until a member records it; only then does it join the copy, count, or change the date. Rule 51 points to it | Bob, 17 December 2026 (harvest map §6, item 69) |
| Rule 75a; How it works; Who does what | New: a source's consent or withdrawal waits in the inbox until a member records it; a withdrawal waiting there holds any publication naming the source, a scheduled one included | Bob, 17 December 2026 (harvest map §6, item 69) |
| Rule 161 | Adds: the listing rule says who may be listed; the three grounds say when a listing may be withdrawn; both stand | Bob, 17 December 2026 (harvest map §6, item 72) |
| Settled and open | New "Settled by Bob, 17 December 2026, on the questions the rulings raised"; closed: to whom rule 12a opens, the listing grounds, review-copy recipients under item 53 | Items 66, 67, 69, 72 |

### 17 December 2026, Bob's rulings on the map revision's questions

| Where | Change | Ruling |
|---|---|---|
| Settled and open | New "Settled by Bob, 17 December 2026, on the map revision's questions": `case-tensions`, the publishing part of `case-inputs`, `project-stage`, `doc-clean`, `image-cover` and `sources` in wave 6; `review` and the weekly seal of the notices (rule 153) in wave C; `publish-schedule` and the rest of `network-notices` after the beta | Bob, 17 December 2026 (harvest map §6, item 82) |
| Open, from the re-architecture | The item placing the case's account, review, the docket, scheduled publishing and notices after the first spine narrowed: review, scheduled publishing and notices placed by the ruling; the case's account and the docket now in wave C by the map's placement, a proposal. The item on the deferred `sources` module closed: `sources` is in wave 6 | Bob, 17 December 2026 (harvest map §6, item 82) |
| In the new architecture | Packages and waves restated to the ruling; "Not placed by the map" points to the last two items, not four | Bob, 17 December 2026 (harvest map §6, item 82) |
| Sources | `MAP-QUESTIONS.md` question 4 and its evidence files named | Bob, 17 December 2026 (harvest map §6, item 82) |
