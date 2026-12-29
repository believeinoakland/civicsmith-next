// The open specification of each format: published words that a stranger builds a checker from. They say what
// `slice/case-document` and `slice/case-judging` do under that version, so they change together and only as a new
// format. Paths, digests and names of checks are written out here and not made from the code, so that a mistake in the
// code cannot agree with itself.

import { type CaseFormat, gradingMethodText } from "@civicsmith/slice-case-document";

// canon:ndm7nh — The case file's format is published and versioned, under an open specification
// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
const VERSION_1 = `# The case file, \`civicsmith-case/1\`

A case file carries one edition of a published case, with its evidence, so that anyone can check it and recreate its findings without a copy of Civicsmith and without the publisher's help. This document says what is in one, how every digest is made, what every signature is over, and what a checker does. Anyone may write a checker from it.

**Recreating is not endorsing.** A case that recreates is intact and consistent with itself. That does not make it true.

## 1. The words used here

- **Digest:** the SHA-256 of some bytes, as 64 lower-case hexadecimal characters. The digest of a text is that of its UTF-8.
- **Canonical JSON:** JSON with the keys of every object in order of their UTF-16 code units, no white space outside strings, and strings and numbers as JavaScript's \`JSON.stringify\` writes them. A field with no value is written \`null\` and never left out, unless this document says that it may be.
- **Instant:** a moment in UTC, \`YYYY-MM-DDTHH:MM:SSZ\` or \`YYYY-MM-DDTHH:MM:SS.sssZ\`.
- **Day:** a day of the calendar by UTC, \`YYYY-MM-DD\`.
- **Moment:** an instant, or a day alone. The day says that it was some time on that day. A case gives it where the instant would show when material from an unnamed source came in, by falling on the same day.
- **Id:** the name of a thing in the publisher's record, such as \`CASE-2026-7h3k9m2x5q8d4w6r\` or \`INQ-2026-0001-harbor-lease\`: a prefix in capitals, a year, a number of at least four digits or sixteen lower-case letters and digits, and for some kinds words joined by hyphens.
- **Place:** a position in a list, counted from 0. Parts and editions are counted from 1.
- **Path of a field:** the names from the top down, joined by periods, a place in brackets: \`findings[0].strength\`.

A text from outside is refused, and not read in part, if it is over 8,388,608 bytes, nests deeper than 32 levels of objects and lists, or lists more than 20,000 files.

## 2. Parts

A case file is one or more ZIP archives, called parts. Each part holds, with nothing in it compressed:

- the manifest at \`manifest.json\`, the same bytes in every part;
- each file the manifest lists in that part, at that file's path.

A large case is split into parts and never trimmed. An archive that holds two entries of one name is not read, since two programs could take different files from it. A part is read only if it is within these bounds: 10,000 entries, the manifest among them; 2,147,483,648 bytes of files in all; 16,777,216 bytes for the archive's own directory; and 4,096 bytes for the name of an entry. One past any of them is not read at all, so a case of more files, or larger, has more parts. An entry the manifest does not list is no part of the case. A file is known by its digest: a copy that matches the manifest may come from anywhere.

## 3. The manifest

\`manifest.json\` is canonical JSON with exactly these fields. Nobody signs it, so nothing is believed because the manifest alone says it.

| Field | What it holds |
|---|---|
| \`format\` | \`civicsmith-case/1\` |
| \`team\` | the publishing team's short name: lower-case letters and digits, in words joined by hyphens |
| \`displayName\` | the name the team went by when it published, or \`null\`. It is not signed, and anyone could change it in a copy |
| \`case\`, \`edition\` | the case's id and the edition's number |
| \`document\` | the digest of the case document |
| \`keys\` | every public key that a signature of the case is by, and no other: at least one, each the bare base64 of its wire form, of one of the two kinds section 6 names |
| \`parts\` | each part in order, as \`sha256\` and \`bytes\` |
| \`files\` | every file but the manifest, in order of path, each as \`path\`, \`sha256\`, \`bytes\` and \`part\` |

A part's \`bytes\` is the sum of its files' sizes. Its \`sha256\` is the digest of one line for each of its files, in order of path: the path, a space, the file's digest, a space, its size in bytes, and a newline.

## 4. The files

\`<finding>\` is a finding's key in the case document: words of lower-case letters and digits joined by hyphens, at most 64 characters. \`<material>\` is a document's or an observation's fingerprint, \`sha256\` in the case document. \`<digest>\` is the file's own.

| Path | What it is | Present |
|---|---|---|
| \`case.md\` | the case document (section 5) | always |
| \`case.md.sig\` | its signature | always |
| \`complete-edition.html\` | the complete edition (section 9) | always |
| \`findings/<finding>/finding.json\` | the text the finding's signature is over (section 6) | for every finding in \`findings\` or \`chain\` |
| \`findings/<finding>/finding.json.sig\` | that signature | the same |
| \`materials/<material>/material.sig\` | the signature of a document or an observation | for each in \`materials\` |
| \`materials/<material>/original\` | its original bytes | where it travels \`whole\` |
| \`materials/<material>/extracted-text.json\` | its extracted text, or that of its covered copy (section 7) | where it travels \`whole\` or as \`covered_copy\` and \`text\` is not \`null\` |
| \`materials/<material>/copy\` | the copy carried in its place | where it travels as \`photo_copy\`, \`cleaned_copy\` or \`covered_copy\` |
| \`materials/<material>/attestations/<digest>\` | a timestamp's token, alone and not the authority's whole response | for each attestation by \`timestamp\` |
| \`materials/<material>/containers/<digest>\` | the container it was taken from | where \`travels.container\` is not \`null\` |
| \`calculations/inputs/<digest>\` | a table or a figure (section 8) | for each input carried, and for the readings of a recipe's identifiers where every input is |
| \`calculations/workbooks/<digest>\` | a workbook's cleaned copy | for each calculation by workbook |
| \`lists/<digest>.json\` | a rule's list of questions, as canonical JSON | for each list that a rule with an outcome names |
| \`places/<digest>.json\` | the shipped profile of a list's place, its calendar and language, as canonical JSON | for each that such a rule names |

No other file is in a case file. The original of something that does not travel whole, its text, and a workbook as it was supplied are never in one, under any path; but a file that held nothing to clean is its own cleaned copy, and stands at that path alone.

## 5. The case document

\`case.md\` is UTF-8 text. Its first line is \`civicsmith-case/1\` alone. Its last line is the case's facts, as canonical JSON. Between them is the page a person reads, written from those facts in the fixed words of the format. The text ends with a newline.

The facts and the page are one statement: the page is what the format's own code writes for these facts, and a text whose page is anything else is refused. The fixed words and the layout of the page are published with the format's source, as \`fixedWords\` and \`writeCaseDocument\`; a checker that does not write the page again must say that it did not compare it. In the page, each further line of a text of the case's own begins with \`|\`, and a character that cannot be seen is written as its number, such as \`\\u{200b}\`.

The facts have exactly the fields below; a text that lacks one, or has another, is refused. \`A or null\` says a field may be \`null\`.

### The case

| Field | What it holds |
|---|---|
| \`format\`, \`language\` | \`civicsmith-case/1\`; \`en\` |
| \`method\` | \`grading\` and \`checks\`: the versions of the grading method and of the publication checks |
| \`team\` | \`slug\`, and \`address\`, that of its public page |
| \`case\`, \`edition\`, \`title\` | the case's id, the edition's number, the title |
| \`project\` | the project's id: \`PROJ\`, a year and sixteen lower-case letters and digits, joined by hyphens. One of another form is refused |
| \`addressed\` | \`to\` whom and \`for\` what |
| \`area\` | the area of government, in words |
| \`risk\` | \`file_freely\`, \`file_with_caution\`, \`not_without_counsel\` or \`undetermined\` |
| \`stakes\` | \`team\` and \`matter\`, each \`{says, since}\` or null |
| \`relatedWork\` | a list of \`{team, title, address}\` |
| \`previous\` | the edition before, or null: \`{edition, document, preparedAt, title, findings}\`, each finding \`{inquiry, claim, role, strength}\`. |
| \`publisher\` | a credit |
| \`preparedAt\` | a moment, as is everything else a case says was \`at\`, \`since\`, \`declaredAt\`, \`acceptedAt\`, \`asOf\` or \`lastLooked\` |
| \`statementWriter\` | \`{by, from}\`, \`from\` being \`draft\` or \`publishing\`; or \`{undetermined: true}\` |
| \`acknowledgments\` | \`read\`, a list of \`{by, at}\`; \`leftOut\`, the counts \`writer\`, \`publisher\` and \`undetermined\`; and \`draft\`, \`{tiedBy, at}\` or null |
| \`statements\` | \`says\`, \`why_this_subject\`, \`scope\`, \`left_out\`, \`acknowledgment\` and \`what_changed\`, each a list of sentences |
| \`account\` | a list of sentences |
| \`machineDrafts\` | a list of \`{part, then}\`: a part that began as the assistant's draft, and whether a member \`revised\` or \`adopted\` it. A finding is \`{finding}\` |
| \`exclusions\` | a list of \`{what, why}\` |
| \`bar\` | \`{capture, connection, declaredAt, reason}\`, each letter or null and not both null; or null for no bar |
| \`findings\` | the case's own findings: a list of \`{key, role, edition, sha256, strength}\`, \`role\` being \`relied_on\` or \`supporting\`, \`sha256\` the digest of the finding's text (section 6) |
| \`chain\` | every finding the case holds, those its own rest on included |
| \`materials\`, \`calculations\` | the evidence |
| \`searched\` | \`at\`; \`levels\`, for \`meaning\`, \`content\`, \`documents\` and \`internet\` each \`{outcome, subjects, looked, neverLooked, undetermined, unidentified, lastLooked}\`; and \`looks\`, a list of \`{level, asked, outcome, at}\` |
| \`timeline\` | \`theyDid\` and \`weDid\`, each a list of \`{when, what, source}\`, \`source\` being \`{material}\` or \`team_record\` |
| \`actions\` | a list of \`{is, what, when}\`, \`is\` being \`act\`, \`escalation\` or \`evidence_seeking\`; or \`stopped_pursuing\`, which also has \`reason\` |
| \`determinations\` | what the evidence shows of acts of an office set beside rules, on the case's findings: a list, as below |
| \`rulesLeftOut\` | absent, or what Civicsmith states of those acts that the owners left out though it points the other way, as below |
| \`outcomes\` | what members carried into this edition of what came of it: a list, as below |
| \`lens\` | the declared bias in force: \`sets\`, a list of \`{set, revision, scope}\`; \`statements\`, a list of \`{id, kind, subject, text, justification, citations, withheld}\`; \`fingerprint\`; and \`pinsNotAdopted\`, a list of \`{set, revision, scope, state}\` |
| \`contradictions\` | a list of \`{findings, standing, sides, acknowledged, publisherSays}\`. \`standing\` is \`in_tension\`, \`explained\` or \`held_irreconcilable\`, with two sides, each \`{at, says}\`, the second perhaps \`{notCarried: true}\`, a side in the team's record that the case does not carry; or \`not_shown\`, with the first side alone, where the other is a record the publisher does not show and says no more of. \`acknowledged\` is \`{by, at}\`, \`by\` a credit. \`publisherSays\` is null or words. They were looked for in what each finding in \`findings\` claims and in what its legs name, and no deeper. A finding in \`chain\` that is not in \`findings\`, or one that a leg names by \`published_case\` or \`imported_finding\`, stands beneath those. What it claims and what it rests on was looked through only where it is also a finding in \`findings\` or what a leg of one names. An empty list therefore does not say that there are none, and the page names each finding beneath |
| \`people\` | a list of \`{name, basis, cites}\`, and of one whom the case's owners name beside their race, ethnicity, sex, age or the like \`beside\`, why they do |
| \`personFacts\` | absent, or the facts about people that the case gives since they are material to it, such as race: a list of \`{fact, why, cites}\`, not empty, \`cites\` naming one finding at least |
| \`ties\` | a list of \`{by, at, signs, ties}\` |
| \`comments\` | a list of \`{by, at, text}\` |
| \`thinking\` | what the publisher opened of the project's own thinking, on which nothing rests: a list of \`{is: "question", text}\`; \`{is, text, why, by, at}\`, \`is\` being \`ruled_out\`, \`hunch_cleared\`, \`concluded\` or \`taken_back\`, \`why\` words, null or \`{leftOut: "says_of_a_rule"}\`, and \`by\` a credit; and, in place of either, \`{is: "withheld", for}\`, \`for\` being \`source\` or \`limited_material\`. \`leftOut\` says that the reason, or the claim concluded, said in a member's own words whether a rule was followed and is not shown; where the claim did, \`text\` is the question's words |

A **credit** is \`{level}\` for \`team\` or \`project\`, which name nobody, or \`{level, name}\` for \`cover\` or \`name\`. At \`cover\` the name is the member's cover: a label, in whatever words an administrator of the team gave or the member chose as they joined, which is never to be a legal name. No check can tell that it is none. At \`name\` it is the handle the member has in the publisher's copy of Civicsmith, two to forty-one lower-case letters, digits and hyphens that do not begin with a hyphen, and never a legal name. A person outside the team is \`{recipient}\`. A **sentence** is \`{text, cites, as}\`, \`as\` being \`fact\`, \`opinion\`, \`question\` or \`own_reason\`. A **cite** has \`to\`, and what names the thing: \`finding\`; \`leg\` (\`finding\`, \`leg\`); \`material\`; \`calculation\`; \`timeline\` (\`lane\`, \`item\`); \`action\`, \`determination\`, \`outcome\`, \`look\`, \`exclusion\` and \`contradiction\` (\`item\`); \`level\`; \`lens\` (\`statement\`); or \`previous_edition\`. A **strength** has \`capture\`, \`connection\` and \`testimony\`, each \`{state, letter, sourceWithheld}\` for \`graded\`, with a letter from A to D and whether it rests on a source the case withholds (section 12), or \`{state, letter}\` for \`unrated\` or \`undetermined\`, with \`null\`. A **date** is \`{value, precision, zone}\` or null.

The lens's \`fingerprint\` is the digest of the canonical JSON of the statements in order of \`id\`, each as \`{id, kind, subject, text}\`.

### A finding of the chain

\`{key, inquiry, question, version, claim, againstOffice, falsifier, legs, grounds, independence, appliedToClaim, concludedUnder, dividedFrom}\`.

- \`inquiry\` is the id of its question. No question has two findings.
- \`againstOffice\` is null, or \`{office, criteria, condition, cause, effect, recommendation}\`; a part is \`{says, legs}\`, \`criteria\` being the rule or the duty that the publisher says applied to what the office did, \`cause\` may be \`not_established\`, and \`effect\` and \`recommendation\` may be null.
- \`falsifier\` is \`{stated}\`, or \`{none: true, acceptedBy, acceptedAt}\`.
- \`grounds\` is a list of \`{label, assertedBy, at, statement}\`: the sets of reasons each said to be enough by itself.
- \`independence\` is \`{state, shared}\`.
- \`appliedToClaim\` lists the bias statements applied to the claim.
- \`concludedUnder\` is \`in_force\` where the finding was concluded under the declared bias in \`lens\`, or the difference was settled; \`another\` where it was concluded under another and nobody has looked again since; or \`undetermined\`. It is disclosed and counts against nothing.
- \`dividedFrom\` is null, or \`{parent, siblings, othersNotPublished}\`.

A **leg** is one thing the finding rests on. Every leg has \`role\` (\`supports\` or \`cuts_against\`), \`ground\` (a label or null), \`facts\` and \`target\`. \`facts\` is what a grade is worked out from and nothing else in the document says: \`own\`, with the bounds of its letter on \`capture\` and \`connection\`, each \`{kind, letter}\`; \`hunch\`; \`independentOf\`, the places of the legs that are independent evidence beside it; and \`applied\`, a list of \`{statement, effect}\`, \`effect\` being \`{did: "lowered", axis, to}\`, \`{did: "excluded"}\` or \`{did: "inference_refused"}\`. By the target's \`kind\` it also has:

| \`kind\` | Target | What the leg states |
|---|---|---|
| \`content\` | \`document\`, \`address\` | \`version\`, \`{capture}\` or \`undetermined\`; and \`passages\`, a list of \`{capture, extent, chain, quoted, address}\` |
| \`inquiry\` | \`inquiry\` | nothing more: the finding of that question in the chain |
| \`calculation\` | \`calculation\` | nothing more |
| \`published_case\` | \`case\`, \`edition\`, \`finding\` | \`published\`: \`{manifest, address, strength}\` |
| \`imported_finding\` | \`imported\`, \`edition\`, \`finding\` | \`accepted\`: the same three, and \`team\`, \`case\`, \`edition\`, \`shownTheirs\`, \`recreated\`, \`missing\`, \`unconfirmed\`, \`accepted\` (\`{by, at, reason}\`) and \`openIssues\`. \`shownTheirs\` is whether a key on that team's own page is shown to have signed the edition, and \`unconfirmed\` says in words what the publisher could not confirm of it. The target and \`accepted\` name one \`edition\`; a text in which the two differ is refused |
| \`standard\` | \`norm\`, \`portion\` | \`standard\`: \`{title, madeBy, citedAs, access, binding, text, heldIn}\`, \`binding\` being \`{answer, body, because}\` |
| \`occurrence\` | \`obligation\`, \`occurrence\` | \`occurrence\`: \`{duty, owedBy, owedTo, due, heldIn}\` |
| \`derived_connection\` | \`id\`, \`relationship\`, \`from\`, \`to\`, \`method\`, \`asOf\` | \`connection\`: \`{from, to, relationship, asserted, heldIn}\`, \`asserted\` being \`{by, says}\`. \`asOf\` is a day |

### A document or observation

\`{is, sha256, document, title, text, custody, travels, author, source, origin, cutFromServed, archivedCopy, attestations, captureGrade, selfAttested, releases, sealed}\`.

- \`is\` is \`document\`, \`photo\`, \`member_document\` or \`observation\`, a member's own account, which has no author, origin or archived copy, none of \`captureGrade\`, \`selfAttested\`, \`releases\` and \`sealed\`, and whose \`source\` is null unless it relays somebody who asked not to be named.
- \`sha256\` is its fingerprint, by which everything in the case names it, and \`document\` its id. Where \`sealed\` is false the fingerprint is the digest of its original. Where it is true, it is the digest of the text \`civicsmith-original/1\`, a newline, a secret of 64 hexadecimal characters, a newline, the digest of the original and a newline. The case carries a copy that leaves something out of the original, and the original's own digest would let anyone find what that is by trying. A photo or document stated by its fingerprint alone is sealed too, where a copy the publisher makes of it leaves something out. The publisher keeps the secret, one for a document, and can show that an original is the one meant by giving both. A passage's \`capture\` and \`address\`, a timestamp, a signature and a signed account are all over the fingerprint as stated.
- \`text\` is the digest of its extracted text, null unless it travels whole with one, or as a covered copy with the copy's own: the document's text with the mark \`█████\` where something is covered, less any part that may still tell it. Where a covered copy states none, words quoted from it are not checked here: whoever reads the copy can.
- \`custody\` is a list of \`{who, did, at}\`, \`who\` being \`{named}\`, \`{member}\` with a credit, or \`unrecorded\`.
- \`travels\` is \`{as: "whole", container}\`; \`{as: "photo_copy", copy, pixels, covered}\`; \`{as: "cleaned_copy", copy, nothingToClean}\`; \`{as: "covered_copy", copy, covered, leftOut}\`; \`{as: "fingerprint"}\`; \`{as: "private_list"}\`, for a list of private persons by race, sex, age or the like, or a register that somebody gave, which isn't known to have been public, and of which nothing is carried or quoted; or \`{as: "passages_only", citedAs, access, howToRead}\`, for a standard whose text may not be published; or \`{as: "register_extract", rows}\`, for a file the publisher keeps of a public register's rows. \`nothingToClean\` is true where the document held no hidden details, and then, and only then, \`copy\` is \`sha256\`: the file is its own copy. Of a \`photo_copy\`, \`covered\` is whether areas of the picture are covered; where it is false the picture is shown as it was taken, without its camera details. Of a \`covered_copy\`, \`covered\` lists what of a person is covered in the copy: \`home_address\`, the house number and street of a home, or \`phone_number\`. \`leftOut\` lists what the copy leaves out besides, since it could hold the same out of sight, by the names \`found/redaction\` gives them.
- \`origin\` is the address the document came from. Of one that is not shown whole, a link that opens it to whoever is given it is not given: \`origin\` is then the site, a space and \`(a private link, which isn't given here)\`.
- \`author\` is \`{named}\` or \`{undetermined: true, asOf, basis}\`; \`source\` is \`{named, basis}\`, \`{named, basis: "already_public", citation}\` or withheld, as below.
- \`attestations\` is a list by who vouches: \`{by: "member", at, credit, signed}\`, \`signed\` being \`{statement, signature}\` or null; \`{by: "timestamp", authority, at, token}\`; \`{by: "archive", locator, at}\`; \`{by: "project", at}\`; or \`{by: "team"}\`.
- \`cutFromServed\` is true where a document that came from no address itself was cut from an archive file that did. An attestation by \`archive\` is then of that file, and vouches for what was in it. An observation, and material whose source is withheld, have no such field.
- \`archivedCopy\` is the address of a public archive's copy, which an attestation by \`archive\` gives as its \`locator\`, or null.
- \`captureGrade\` is how faithfully the publisher's copy was obtained, \`A\`, \`B\` or \`C\`, or null where the record cannot tell it: the letter before anything is taken from it for a source not named. The bound \`document_capture\` of a leg on the document is the same letter. The page says it as the method counts it, one lower where section 12 lowers it.
- \`selfAttested\` is \`{by, at, reason}\`, \`by\` a credit, where something that would vouch for the document is lacking and an owner relies on it all the same, a relied-on finding resting on it; and otherwise null. What would is a timestamp and, where \`origin\` is not null or \`cutFromServed\` is true, an archive's copy; what came from no address has nothing to archive. The page calls a document that lacks either self-attested only, and says which it lacks. A timestamp shows that the copy existed by then, and nothing of how it was obtained.
- \`releases\` is a list of the scan holds once placed on the file and since released: \`{how: "members", day, found, reasons}\`, with the two reasons of the two members who released it, or \`{how: "second_engine", day, found, engine}\`, where a second engine found it clean. \`day\` is the day of the release. \`found\` is a list of \`{engine, is, name}\`, \`is\` being \`found\` or \`warned\` and \`name\` that engine's own name for it.

**Where the source is withheld,** the case tells of when by the day alone. The material is a \`photo\`, a \`member_document\` or an \`observation\`, never something the publisher fetched. \`source\` is \`{withheld: true, reason, knows, genuine, receipts}\`. \`knows\` is \`{words}\`, how the source knows what they told, or \`{notSafeToSay: true}\`. \`genuine\` is \`{by, who, how}\` where something independent of the source and of the publisher shows the document to be genuine, \`by\` being \`issuer\`, \`public_copy\` or \`other\`, and otherwise null: the document then loses a letter (section 12). Whether what is said there is independent, only a reader can judge. \`receipts\` is a list of \`{fingerprint, day}\`: the receipt of each time the source handed the document to the team, and the day it came in; it is empty for a source who came another way. A receipt's id never stands in a case, since with it anyone could try each instant of the day until one gave the fingerprint. For an observation \`source\` is \`{withheld: true, reason, knows}\`: whoever it relays is not named. \`origin\` and \`archivedCopy\` are null, and no attestation is by an archive, whose address tells the time. \`custody\` is a list of \`{who, did, day}\`, \`day\` being null where the time is not known. Here alone \`who\` and \`author\` may also be \`{withheld: true, reason}\`: whoever handed something over unnamed is its source, whoever wrote it, so material with such a hop is in this form. Each attestation has \`day\` where it would have \`at\`, and so do \`selfAttested\`, and an undetermined \`author\`, where it would have \`asOf\`. A member's attestation also has \`knowsSource\`: one who knows who the source is vouches for them by it. The page says who does, or that nobody does; and whether anything independent supports the source in the findings that rest on the material, which is any leg that stands in \`independentOf\` of a leg on the material, has the same \`role\` as that leg and counts on some axis. \`document\` is an opaque id, a prefix, a year and sixteen lower-case letters and digits, since a number would tell its place among what came in; and \`materials\` is in the order of the digests. Section 11 finds a case that departs from either.

A timestamp's token tells its own time to the second. So the only one such material carries is one the team asked for after the day had ended, at an hour that is the same for every file. It proves that the bytes existed by then, and not that they came in on the day stated, which is the team's word. \`earlierTimestamp\` is \`left_out\` where the team holds an earlier one, which would tell the hour, and otherwise \`none\`. The service that gave the earlier one has seen the digest at that hour.

**A row of a public register** travels as an extract, and the file it stands in never does. \`rows\` has one for each row a leg cites, \`{address, register, cells, leftOut, file, line, standing, laterVersion, useLimit}\`. \`address\` is the passage's own (section 7). \`register\` is \`{name, source, address}\`. \`cells\` is a list of \`{heading, written}\`, \`written\` null for a cell emptied as the file arrived, and \`leftOut\` the headings of the columns left out then. \`file\` is the file the row was read from: \`origin\`, \`{came: "served", address, at, changed}\` or \`{came: "given", at, published}\`, the \`address\` null where the publisher's record tells it no more, the document the file was read from having been cut back or expunged; \`inside\`, the file within an archive, or null; \`bytes\`; \`sha256\`; and \`of\`, whether that digest is of the whole \`file\`, of the \`file_in_archive\` or of the source's \`answer\` to a query. \`sha256\` and \`bytes\` are null of an answer from which anything was left out, since that could be found from them by trying. They are null too of a file that the publisher held as a document of its record, once that was expunged: no address of the file is stated then. What was left out need not show in the extract: it may have stood in another cell or row of the same answer. \`line\` is the row's line in it, counted from 1. \`standing\` is \`{standing: "stands"}\`, or \`gone\`, \`not_found\` or \`not_read\` with \`since\`. \`useLimit\` is \`{law, words}\`, the limit a law or the register puts on the use of its rows, or null, and the page shows it wherever it shows the row. Words quoted from the row are its cells in their order, with white space or marks between them and nothing else but the cells' headings. A dash that touches a word or stands before a figure is no such mark, nor is a comma, a colon or an apostrophe alone between two digits, since each could make another figure of them. To check past the extract, get the file from its source, compare its digest where the extract states one, and read that line.

**A photo's copy is verified by its picture.** \`pixels\` is the digest of these bytes: the text \`civicsmith-pixels/1\`, a newline, the width, \`x\`, the height, and a newline, then the picture's samples. The picture is upright, as a JPEG's own orientation has it, and as it is stored for a PNG. Its samples are red, green and blue, 8 bits each, rows from the top; a gray picture has each value three times. The file's own digest, \`copy\`, only informs: the same picture in another file is not a difference, and a checker says that the bytes are others. \`pixels\` is null where \`covered\` is false and the picture is one whose pixels the publisher's program does not read, as a GIF, a WebP, a progressive JPEG or a very large one: the copy is then verified by \`copy\`, and other bytes are a difference.

### A determination and an outcome

A **determination** is one act of an office and the rules a member set beside it: \`{determination, act, rests, norms, rules, cause, effect, by, at}\`. It has no strength, and nothing in the case rests on it. The evidence decides whether a rule was followed, and Civicsmith states what the evidence shows; no member chooses or words an outcome. \`rules\` and \`effect\` are absent from the earlier form, whose rules are in \`norms\`; with \`rules\`, \`norms\` is an empty list.

- \`determination\` is its id, and \`act\` is \`{what, office, when, actedBy}\`: the act in words, the office, the date or null, and by name those who decided, signed or carried it out.
- \`rests\` is a list of the findings it rests on: \`{from: "this_case", finding}\`, by the finding's key; \`{from: "published", case, edition, finding, claim, published}\`, of another edition the team published, \`published\` being \`{manifest, address, strength}\`; or \`{from: "accepted", finding, claim, accepted, stake, publishedOn}\`, of another team's, \`accepted\` being what a leg on an \`imported_finding\` states, \`stake\` that team's own declaration as \`{says}\`, \`none_declared\` or \`not_read\`, and \`publishedOn\` a day or null.
- \`norms\` is a list of \`{norm, title, citedAs, portion, inForce, binding, outcome, asked, done, questions}\`: the norm by its id, title and citation, and its portion or null for the whole; \`inForce\`, \`{answer, because}\`, whether it was in force on the date of the act, \`answer\` being \`in_force\` or \`undetermined\`; \`binding\`, as for a standard; \`outcome\`, \`compliant\`, \`noncompliant\` or \`unclear\`; what it asked, and what was done or null where the record does not show it; and the questions an unclear outcome leaves open.
- \`rules\` is a list of rules, as below.
- \`cause\` is why it happened, or \`not_established\`; \`effect\` is what came of it, or null. Both are a member's words, and stand only where a rule was not followed. \`by\` is a credit.

What was asked, what was done and a cause are each \`{says, shownBy}\`. \`shownBy\` is a list of cites to a finding, a leg, a document or observation, a calculation, an item of the timeline or an outward act; or \`{notCarried: true}\`, something in the publisher's record that the case does not carry, of which nothing more is said.

An **outcome** is what a member carried into this edition: \`is\`, \`on\` (the day it is dated), \`says\`, \`shownBy\`, \`carriedBy\` (a credit) and \`carriedAt\`. By \`is\` it also has:

- \`success\`, something changed for the better: \`success\`, the record's id;
- \`harm_addressed\`, one part of what a breach did was addressed: \`consequence\`, the record's id; \`breach\`; and \`how\`, \`remedied\`, \`mitigated\`, \`compensated\`, \`acknowledged\`, \`cannot_be_undone\` or null;
- \`cure\`, a later act by which the rule reads followed, on the part that was not followed or on all of it: \`breach\` and \`curedBy\`. Where the dates of the two acts do not show which came first, the page says so.

\`breach\` and \`curedBy\` are \`{determination, norm}\`, the place of a determination in \`determinations\` and of a rule in its \`rules\`, or of a norm in its \`norms\` where it has none.

\`rulesLeftOut\` is \`{named, others}\`. The owners choose which rules a case sets beside an act, and say so where one they left out points the other way: the case states that a rule was followed, and by the one left out the act was one that a rule was not followed in, or the other way round. \`named\` lists each, \`{at, norm, title, citedAs, portion, part}\`, \`at\` being the place in \`determinations\` of the first act statement that it points against and \`part\` that of the outcome left out, as of an outcome below; \`others\` says that something was left out so of which no more can be told. It is absent where there is neither. Whether something else was left out only the publisher's record can say.

### A rule beside an act

Every rule has \`{norm, title, citedAs, portion, words, heldIn, inForce, binding, rows}\`: its id, title and citation; the portion or null; its words or null; \`heldIn\`, the passages said to hold them, each \`{document, extent}\`, \`document\` being a fingerprint; \`inForce\`, \`{answer, because}\`, \`answer\` being \`in_force\`, \`not_in_force\` or \`undetermined\`; and \`binding\`, as for a standard. It has besides either \`none\` or an outcome.

- \`none\` says that no outcome is stated: \`no_list\`, there is no list of questions for the rule; \`other_wording\`, \`other_body\` or \`other_citation\`, its list is for another wording, for another body's rule or for one cited otherwise; \`overridden\`, another rule took its place, with \`overriddenBy\`, their citations; or, of a rule that has a list, the kind of what stands in the way: \`words_unread\`, the rule's words couldn't be read, and \`words\` is then null and \`heldIn\` empty; \`unread\`, a document tied to the act hasn't been read yet; \`removed\`, something was removed for good; or \`held_back\`, the team holds something it can't publish. Which of these four is right only the publisher's record can say: a checker says which is given, and no more. \`rows\` is then a list of \`{requires, did}\`, words of the rule and what was done, \`{says, shownBy}\` or null; it is empty beside those four, beside an outcome, and where \`words\` is null.
- An outcome has \`{list, part, questions, stands, answers, leftOut, by, worked, reaches, says}\`:
  - \`list\` is \`{list, version, sha256}\`. \`part\` is null where the list asks about all of the rule; else \`{key, speaksOf, notLookedAt}\`, the list's own: what the outcome speaks of, and what wasn't looked at, which is never empty. No outcome is given without them. \`questions\` repeats of each question of the list \`{question, asks, quotes, kinds, record, ways}\`, \`kinds\` being \`{document, calls}\`.
  - \`stands\` is \`{inForce, binds, overriding, laws}\`: each of the first two, and each law of the list in \`laws\` and no other, is \`{reads}\`, \`yes\` or \`no\`, or \`{reads: "not_known", why}\`, \`why\` being \`rule_untold\`, or \`law_untold\` of a law. \`overriding\` is a list of \`{law, citation}\`, or null.
  - \`answers\` has one entry for each question before which something was laid, in the list's order: \`{question, laid, looks, keeper}\`. A passage \`laid\`, or written by the \`keeper\` of a record, is \`{laid, of, shows, day, votes, elsewhere, through, sums}\`, \`votes\` null or \`{inFavor, against, present}\`; \`sums\`, of a question that takes an amount, is \`{each, through}\`, every sum of money in the document whatever it is called, each \`{read, said}\`, \`said\` being what the team says that sum is, or null; for any other question it is null. A sum that is neither read in a passage nor said to be another leaves the question not known. Words of a passage, a list or a document held are of its own \`document\`. A look through a record is \`{looked, listed, held, terms}\`: \`listed\` has \`{of, through, days, year, begins, reaches}\`, each of \`days\` \`{day, read}\`; \`held\` has \`{day, of, through, named}\`; \`terms\` has \`{term, read}\`. \`of\` is \`{document, as, marks, copy, had, dated}\`. \`through\` is \`whole\`, \`unchecked\`, \`part\` or null.
  - Words read in a document are always \`{passage, words, text}\`, \`passage\` being \`{document, extent}\` and \`text\` \`own\`, \`checked\` or \`machine\`. Those a machine read and nobody checked count for nothing.
  - \`leftOut\` is a list of \`{question, document, why, says}\`, \`why\` being \`another_act\`, \`other_kind\` or \`says_nothing\`.
  - \`by\` is \`{place, corrected, level, act, actShownBy, dated}\`: \`place\`, \`{profile, sha256}\`; the days for which the team corrects the calendar; the office's level; \`{first, last}\`, the days the act may have been on, or null, and the words that show them; and \`{document, read}\` for each document that gives its own day.
  - \`before\`, absent for most, is \`{edition, at, reads}\`: the newest earlier edition that stated another outcome of the rule, the rule's place there, and that outcome. The earlier edition isn't in the file, so a checker says nothing of it; a reader compares the two texts, the last by the digest in \`previous\`.
  - \`worked\` is what the steps give, \`{method, list, version, states, stood, reads}\`; \`reaches\` is a list of \`{record, to}\`, the last day that is listed of each record; and \`says\` is the whole of what Civicsmith says.

**Order and ids.** What was laid is named by its place: \`laid-1\` and on, passages before what a keeper wrote, and \`looked-1\` and on, each counted through the rule in the order of the list's questions. Within a question it stands in the order of its canonical JSON without that id, and so does every other list here whose order isn't the list's own. Of two things alike in all else one stands. So the order tells nobody who laid what, or when.

**The method** \`civicsmith-outcome/1\` and the form of a list, \`civicsmith-rule-list/1\`, are written out at the head of \`packages/found/rule-questions/contract.ts\` in Civicsmith's source, and Civicsmith's sentences are made by \`civicsmithSays\` of \`packages/slice/case-facts\`.

### A calculation

Every one has \`calculation\` (its id), \`question\`, \`terms\`, \`period\` (a date), \`kind\` (what it computes, or null), \`inputs\`, \`method\` (\`bio-calc/1\` or \`bio-calc/2\`), \`recomputed\` (\`agrees\`, \`differs\` or \`unbound\`, as found when the case was prepared) and \`disclosed\` (words or null). \`terms\` is \`{counts, population, definition, measuresOn}\`: what is counted, in words; out of what and by what definition, each words or null; and the date it measures, or null. One by a recipe may have \`figures\` there too, and beside \`results\`: what was chosen of its figures, and which they are. \`kind\` is one of \`count\`, \`total\`, \`share\`, \`ratio\`, \`difference\`, \`comparison\`, \`span\`, \`unit_cost\`, \`budget_against_actuals\`, \`ranking\`, \`estimate\`, \`target\`, \`outcome_share\`, \`consistency\`, \`before_after\`, \`reasons_missing\`, \`reasons_repeated\`, \`waiver_share\`. One by a recipe also has \`recipe\`, \`methodNote\` (its author's words, or null), \`settings\`, \`moneyFacts\`, \`results\` and \`resultKey\`, and \`workbook\` is null; one by a workbook has \`workbook\` and \`methodNote\`, which is \`{purpose, sources, steps, limitations}\`, each in words, or null, and \`recipe\` is null. Section 8 says how each is made again.

## 6. The signatures

A signature is an armored SSH signature (SSHSIG, version 1) in the namespace \`bio-ratify\`, by a key of one of two kinds: \`ssh-ed25519\`, or \`sk-ecdsa-sha2-nistp256@openssh.com\`, which a device or a security key holds. Neither says more than the other. \`ssh-keygen -Y verify\` checks one of either kind. Each is over the bytes of one line that ends in a newline:

| What is signed | The line |
|---|---|
| the case document | \`bio-ratify-case <case id> <edition> <digest of case.md>\` |
| a finding | \`bio-ratify <its question's id> <digest of finding.json>\` |
| a document or an observation | \`bio-ratify <its id> <its fingerprint>\` |
| a member's own words for one | \`bio-capture-account <its fingerprint>\`, a newline, then the words of \`signed.statement\` exactly as they stand, with nothing after them |

The first three are all by one key, that of the owner who published. The last is by the member's own, and its signature is \`signed.signature\` in the case document. Every key is in the manifest's \`keys\`, and every key there made a signature.

**Several signed together.** A device may ask its owner at every signature, so one signature may be made over several of these lines at once. Each file of a signature then holds that same armored signature, followed by lines that lead from its own line to what was signed. The first is \`civicsmith-together\`; each after it is \`left <digest>\` or \`right <digest>\`, at least one and at most 64. To check one:

1. Take the digest of the line \`civicsmith-statement\`, a newline, and then the bytes the signature is for, as the table gives them, the newline included.
2. For each \`left <other>\` or \`right <other>\` in order, take the digest of one line that ends in a newline: \`civicsmith-pair <other> <digest so far>\` for \`left\`, \`civicsmith-pair <digest so far> <other>\` for \`right\`.
3. The signature is over the line \`civicsmith-together <last digest>\` and a newline.

\`ssh-keygen\` passes over what follows an armored signature, so it takes the file as it stands, and a shell can do the rest:

    digest=$( (echo civicsmith-statement; cat line) | sha256sum | cut -d' ' -f1)
    while read -r side other; do
      case $side in
        left) digest=$(printf 'civicsmith-pair %s %s\\n' "$other" "$digest" | sha256sum | cut -d' ' -f1) ;;
        right) digest=$(printf 'civicsmith-pair %s %s\\n' "$digest" "$other" | sha256sum | cut -d' ' -f1) ;;
      esac
    done < signature
    printf 'civicsmith-together %s\\n' "$digest" | ssh-keygen -Y verify -n bio-ratify -f keys -I owner -s signature

Here \`keys\` holds the line \`owner <kind> <key>\`. The lines tell nothing of the other things signed but digests, and any one can be checked without them. Where no \`civicsmith-together\` follows the signature, it is over the line of the table itself.

**A device's signature** is the browser's answer (W3C Web Authentication, algorithm ES256) in the form OpenSSH gives it, \`webauthn-sk-ecdsa-sha2-nistp256@openssh.com\`. In SSH's wire form it holds that name, the two numbers of the signature, one byte of flags, a counter of four bytes, the page's origin, the browser's client data, and the extensions. The device signs the digest of the address its key was made for, which is the last field of the key; the flags; the counter; and the digest of the client data, whose \`challenge\` is, in base64url, what an SSH signature signs. A checker also refuses one whose flags don't say that somebody was there (bit 0) or say that more follows (bits 6 and 7); that has any extensions; whose origin is not an \`https\` page at the key's address or beneath it (\`http\` for \`localhost\` alone); or whose client data is anything but one JSON object with no white space between its parts, of \`type\` (\`webauthn.get\`), \`challenge\` and \`origin\` in that order, then \`crossOrigin\` if it is there, which must be \`false\`, since \`true\` says that it was made inside another site's page, and then \`other_keys_can_be_added_here\` if it is there, which some browsers add with the words \`do not compare clientDataJSON against a template. See https://goo.gl/yabPex\`. What a reader learns of the device is its counter and its flags: whether it knew its owner by a finger, a face or a PIN or only felt a touch (bit 2), and whether the key can be, and is, on other devices too (bits 3 and 4). Nothing in it names the device.

The team's public page lists its keys. A key that is in the file and not on a list taken since the case was published is a stranger's. The file cannot show whether a key since revoked signed before or after.

**The text of a finding,** \`finding.json\`, is canonical JSON and a newline, with \`format\`, \`inquiry\`, \`question\`, \`version\`, \`claim\` and \`againstOffice\` as the chain has them; \`falsifier\`, \`{stated}\` or \`{none, acceptedOn}\`; \`legs\`, each as \`target\`, \`role\` and \`ground\`, with \`version\` and \`passages\` for one on content; and \`grounds\`, each as \`label\`, \`on\` and \`statement\`. \`acceptedOn\` and \`on\` are the days of what the chain gives as \`acceptedAt\` and \`at\`. So the same finding has the same text in every case it is in, unless a document it cites is sealed in one and not in the other.

## 7. Passages

**The extracted text** of a document is canonical JSON: a list of its units in reading order, each \`{extent, text}\`.

**A passage's \`address\`** is the digest of the canonical JSON of \`{"capture_sha", "chain", "extent", "v"}\`: the passage's \`capture\`, which is its document's fingerprint, the passage's \`chain\` (a text or null), its extent in canonical form as a text, and the number 1.

An extent says which part of a document is meant. It has \`kind\`, and \`ref\`, which a person reads and no digest covers. The canonical form is canonical JSON of the fields below, one that is absent as \`null\`:

| \`kind\` | Fields of the canonical form |
|---|---|
| \`document\` | none: the whole of it |
| \`pdf-page\` | \`page\` from 0, \`rect\`, and \`run\` where stated |
| \`sheet-cell\` | \`sheet\`, \`cell\` |
| \`sheet-range\` | \`sheet\`, \`range\`, and \`run\` where stated |
| \`slide-shape\` | \`slide\`, \`shape\`, and \`run\` where stated |
| \`doc-para\` | \`para\` from 0, \`run\` |
| \`doc-table\` | \`table\` from 0, \`cell\` |
| \`image\` | \`cited_as\` (\`bytes\` or \`text\`), \`part\` in lower case, \`page\`, \`rect\` |
| \`doc-part\` | \`part\`, and the extent's \`element\` as \`ref\` |
| \`envelope\` | \`cited_as\` (\`envelope\`), \`item\`, \`part\`, \`at\` in canonical form, \`name\`, \`n\` |

A \`rect\` is \`[least x, least y, greatest x, greatest y]\`. A cell is written \`B7\` and a range \`B2:C9\`, without \`$\`, in capitals, a range always with both corners.

**A passage is where it is said to be** when its words stand in the text of the units that are the same place as its extent, lie inside it or hold it, joined in order by a space. Runs of white space count as one space, and the words may not begin or end inside a word. A document holds all its parts, a page its rectangles, a sheet its cells, a slide its shapes, a paragraph its runs, a table its cells. A picture cited as itself has no words to find.

## 8. Calculations

**An input** is \`{name, readFrom, people, is, figure, sha256, carried}\`. Where \`carried\` is \`true\`, its file is canonical JSON: of a table, \`{fields, rows}\`, each row its cells in the order of the fields, an empty one \`null\`; of a figure, \`{figure}\`. A field of a table is \`{name, type}\` and perhaps \`composed\`, \`unit\`, \`currency\`, \`locale\`, \`zone\` and \`role\`, which is \`period\` for the one field, if any, that holds each row's own period; a figure has \`sign\` and \`precision\`, and either \`value\` or \`low\` and \`high\`, and perhaps \`lowPrecision\`, \`highPrecision\`, \`approximate\`, \`unit\`, \`currency\` and \`asRead\`. In these two, and where this section says so, a field with no value is left out. Where \`carried\` is \`{notCarried}\`, the input may not be published, \`sha256\` and \`figure\` are null, and the calculation cannot be made again from the case file.

**A recipe** is \`{method, inputs, steps, output}\`: data, never code. Each step has a name, \`as\`, and an \`op\`: \`select\`, \`count\`, \`sum\`, \`difference\`, \`ratio\`, \`share\`, \`group\`, \`span\`, \`compare\`, \`round\`, \`join\` or \`sort\`. Numbers are exact decimals, and a rounding always states its places and its mode. A row that cannot be decided is set aside, counted by why, and never read as zero. A cell in which \`[telephone number left out]\` or \`[street address left out]\` stands, whatever its field's \`type\` and whatever stands beside it, holds no value: wherever either version would read or match it, it is as an empty cell is, and its row is set aside as \`cell_mistyped\`, not \`cell_empty\`. So a \`select\` drops a row that any of its conditions excludes, whatever its other conditions read, and sets aside any other row by the first of its conditions that can't be decided; a pair of a crosswalk with such a cell at either end pairs nothing; and such a cell is never equal to another, not even to one written the same. The engine is published with the checker's source. It holds two versions, \`bio-calc/1\` and \`bio-calc/2\`, and makes a recipe again by the one the recipe names, which is the calculation's \`method\` too.

\`bio-calc/2\` has all that \`bio-calc/1\` has, and more:

- A \`group\` may combine its rows \`over\` a period, beside the fields it groups \`by\`, which may then be none. The period is \`{unit}\`, a \`day\`, \`week\`, \`month\`, \`quarter\` or \`year\`; \`{unit, body}\`, the \`fiscal_year\` of a body, or of every body for \`*\`; or \`{unit, start, end}\`, one \`named\` by its first and last day.
- **A row's own period** is the cell of the field whose \`role\` is \`period\`, whatever that field's \`type\`: a date; a date-time; a text of EDTF (ISO 8601-2), as \`2024-06\` or \`2024-01-01/2024-03-31\`; or a whole number, which is a year. It is taken as whole days in the zone the field states, or in UTC where it states none. A date-time with an offset of its own is brought into that zone, and one without is read in it.
- **Each row goes to the period asked for** that holds its own. A row whose own period holds a whole period asked for and more is left out as \`period_coarser\`, any other that runs past the edge of one as \`period_crosses_edge\`, and neither is ever divided. One wholly outside a \`named\` period is not counted. One whose period cannot be told, or in which of the periods asked for it lies, is set aside, and what is measured of every group it may belong to is undetermined.
- The \`measure\` of a \`group\` may be, beside \`count\` and \`sum\`, the \`last\`, \`first\`, \`average\`, \`highest\` or \`lowest\` of a field. An average states its places and its mode.
- **What a \`group\` answers** is a table with a row for each group, in the order the groups are first met. Its fields are those of \`by\` as they stand in the table read; then, over a period, the field of the period, under its own name, with \`type\` \`date\`, its \`role\`, and its \`zone\` where one is stated; then the measure, a field named as its \`op\` is, with \`type\` \`number\` and the \`unit\` and \`currency\` of the field measured, or \`integer\` for a count; and for an average then \`count\`, an \`integer\`, how many rows are in the group. A period stands in its cell as its one day, \`2024-01-05\`, or as its first and last, \`2024-01-01/2024-01-31\`. A count is a text of digits, any other measure a figure, and an undetermined one an empty cell.
- **What a \`group\` can't settle** is undetermined, and the rows that leave it so are set aside. The last and the first go by the rows' own periods and not by their order: where more than one row may be it and their figures are not the same, each of those rows is set aside as \`time_undetermined\`; where they are the same, it is the first of them. A highest or a lowest, where the figures of the group are not all the same, is not settled by approximate ones, each set aside as \`approximate_unsettled\`, nor, where there are none, by ranges, each row that may be it set aside as \`readings_overlap\`; of equal figures it is the first. Before any of this, a cell that is empty (\`cell_empty\`) or holds no figure (\`cell_mistyped\`) is set aside and leaves the measure of its group undetermined, but for a last or a first that its row can't be. The \`count\` beside an average is undetermined only where it can't be told which rows are the group's, or whether they may be added.
- **A \`sum\`, and an average** as a sum is, finds the rows' periods in the field whose \`role\` is \`period\`, where \`bio-calc/1\` looks for a field named \`period\`. Rows of different periods are added only over a period asked for, and never where their own periods overlap without being the same. Where it can't be told whether two overlap, as of two rows each of an approximate month, the measure is undetermined and both are set aside as \`time_undetermined\`. After a \`join\`, figures of the right table keep the period, and whatever else a sum holds its rows to, that the right table states of them; and figures a \`group\` answered without such a field are added only where the rows it grouped agree on it.

**\`settings\`** is what else the engine is given. \`calendar\` is null or \`{office, weekend, years}\`: the days of every week that are not worked, and for each \`year\` its other \`closed\` days. A business day of a year not listed is undetermined. \`identifiers\` is a list of \`{space, version, sha256}\`: the digest of a table with two fields, \`written\` and \`normal\`, by which a join reads the identifiers of that space. Two more are there only where a recipe groups over such a period, and are otherwise left out: \`weekBegins\`, the day a week begins on, one of \`sun\`, \`mon\`, \`tue\`, \`wed\`, \`thu\`, \`fri\` and \`sat\` as the days of \`weekend\` are, or null where it could not be told; and \`fiscalYears\`, a list of \`{body, start}\`, \`start\` being the day that body's year begins on, as \`MM-DD\`, or null where it could not be told. A year that begins on \`02-29\` begins on the 28th where there is no 29th. \`fiscalYears\` lists each body the recipe names, once, and no other. No row lies in a week, or in a fiscal year, whose beginning could not be told, and a body with a null \`start\` is not given the year of \`*\`.

**\`moneyFacts\`** is null where the recipe was given no money facts of the publisher's record, and otherwise \`{withdrawn, transfers}\`: how many of those named for it, by itself or through another calculation, had been withdrawn and were left out, which are never counted as zero; and whether any that was counted moves money between two funds, so that a total across funds may hold one amount twice. Both are the publisher's word, as the engine reads neither.

**\`results\`** is \`{output, undeterminedRows, steps}\`. An output is, by \`is\`: \`figure\`; \`ratio\`, with \`value\`, \`numerator\` and \`denominator\`; \`comparison\`, with \`stands\`; \`undetermined\`, with \`why\`; or \`table\`, with \`fields\` and \`rows\`. A step is \`{step, op, inputRows, output, apart}\`, a table given by its count of rows, \`{is: "rows", rows}\`, and \`apart\` the rows set aside as \`{why, side, rows}\`. A \`group\` over a period, and no other step, has \`leftOut\` too: the rows left out of the periods asked for, as \`{why, rows}\`, \`why\` being \`period_crosses_edge\` or \`period_coarser\`. The recipe made again over the inputs carried must give the same results, whole.

**\`terms.figures\`** is what the member who made a recipe chose of its figures: \`{resolution, combining, states, named}\`. \`resolution\` is \`{by: "natural"}\`, each figure standing for its own period, or \`{by, over}\`, a longer period \`asked\` for, or \`accepted\` when it was suggested, \`over\` being as a \`group\` has it. \`combining\` is \`sum\`, \`last\`, \`first\`, \`average\`, \`highest\` or \`lowest\`, or null. \`states\` says which counts where sources give one figure in several states: \`{by: "latest"}\`, by the sources' own dates; \`{by: "standing", standing}\`; or null where nothing was chosen. \`named\` lists the states chosen by themselves, before that, a money fact by its id and an input by its name.

**\`figures\`** lists, for each input once, the figures the result was made from: \`{input, count, standings, span, unplaced, listed, leftOut, chosen}\`. \`count\` is how many counted; \`standings\` how many of each standing, \`partial\`, \`preliminary\`, \`final\`, \`amended\` or \`undetermined\`, one with none perhaps left out; \`span\` the first and the last day their periods reach, \`{from, to}\`, or null; \`unplaced\` how many have no period known by its days. \`listed\` has the first 100, each \`{of, period, standing}\`: \`of\` is \`{fact}\`, a money fact's id, \`{row}\`, the number a row has in its sheet, or null for all of the input; \`period\` is a date, \`{written}\`, \`{start, end}\` or null; and \`standing\` is what its source says of it, never that it is right or wrong, and \`undetermined\` where the record has no single standing for it. \`leftOut\` is \`{count, listed}\`, the first 100 of those left out, each with \`why\` too: \`earlier_state\`, \`other_standing\`, \`other_state\`, \`counted_once\`, \`adjusted_left_out\`, \`period_outside\`, \`period_crosses_edge\` or \`period_coarser\`. \`chosen\` is, for another calculation, what was chosen of its own figures, as \`terms.figures\` has it, and otherwise null. An input all of which was left out is here and not among \`inputs\`; of one that is not carried, nothing is listed. Both \`terms.figures\` and \`figures\` are the publisher's word, as the engine reads neither, and a calculation that lacks one says nothing of it.

**\`resultKey\`** is the digest of the canonical JSON of \`{inputs, method_version, recipe}\`, \`inputs\` holding each input's digest by its name, or \`not_carried\`.

**A workbook** is \`{copy, original, nothingToClean, bindings, results, recompute, checks}\`, the third true where it held no hidden details, and then, and only then, \`copy\` is \`original\`, which is otherwise sealed as a document's \`sha256\` is. A binding is \`{sheet, range, input, inputRange, agreed}\`: a rectangle of the workbook's cells, and the input it is tied to. Of a table, \`inputRange\` is a range of the same size in which the names of the fields are row 1 and the first field is column A. Each cell must be its source's. A field's name, and a cell of a field whose \`type\` is not \`number\` or \`integer\`, agree as text, exactly. A figure, and a cell of a field of numbers, agree by exact decimal value: the source read with the marks of the field's \`locale\`; a workbook's cell of digits with at most a point, and perhaps an exponent (\`1.5E-7\`), as that number, whatever the locale, and any other as its source is. What does not read as a number, and what two locales would read differently where none is stated, agree only as the same text, a figure's being its \`asRead\`. A cell in which \`[telephone number left out]\` or \`[street address left out]\` stands, the workbook's or its source's, agrees with none, not even with one written the same, since what was left out of the two can't be compared. \`results\` is a list of \`{sheet, cell, value}\`, the cells the case reads its results from and what the file holds there. \`recompute\` says what making the formulas again found when the case was prepared: \`{at, outcome, engine}\`, or \`{at, outcome: "not_recomputed_here", why}\`. A checker that does not run a workbook's formulas says so. \`checks\` is a list of \`{outcome, at}\`, each check a second member made: \`agrees\`, \`disagrees\` or \`could_not_check\`. It is empty where none was made, which is no fault. A kind, a method note and a check are the team's own statements, and no checker can confirm them.

## 9. The complete edition

\`complete-edition.html\` is one page that opens with nothing installed. It is made from the case document, that text's digest, and the manifest's \`keys\` and \`displayName\`, and from nothing else, so the same four always give the same bytes. The code that makes it is published with the format's source, as \`writeCompleteEdition\`. A checker makes it again and compares, or says that it did not.

## 10. Checking a case

For each finding of the chain a checker answers one of three things. **Recreated in part** names what is missing, and **did not recreate** names what differs.

1. **Files.** Each file's digest and size are the manifest's. A file that is not at hand is missing, and is never judged as if it differed. A photo's copy is judged by its picture.
2. **The manifest** departs from the case for any of:
   - \`manifest_other_case\`: it names another case, edition, team, format or case document;
   - \`path_refused\`: a path is not one of section 4, is listed twice or is out of order;
   - \`part_differs\`: a part's digest or size is not that of its files, it holds none, or a file is in a part not listed;
   - \`file_missing\`: a file the case needs is not listed;
   - \`file_differs\`: a file's digest is not the one the case document states;
   - \`file_unexplained\`: a file is listed that the case document gives no reason for;
   - \`original_listed\`: the original, or the text, of something that does not travel whole is listed, or a workbook as it was supplied, but for the copy of a file that held nothing to clean.
3. **Signatures** hold, as section 6 says.
4. **Passages** are where they are said to be, and each address is the passage's own.
5. **Timestamps.** Each token is an RFC 3161 timestamp token over the document's fingerprint as the case states it, and gives the time stated, or falls on the day stated where only a day is. A token of an unnamed source's material that falls on the first day it came in, or before, could tell the hour, and is a fault whatever is stated of it. That day is the earliest of \`receipts\`, of the day the project vouches for it and, of an account, of the day its author does; where there is none of these, the earliest \`day\` of a hop of \`custody\` whose \`who\` is withheld; and where there is none of either, this is not judged here. A later day does not prove that a timestamp tells no hour: it may be the first one asked, answered late, or be of a later time the source handed the material over. \`openssl ts -verify -token_in\` checks that its authority signed it.
6. **Calculations** made again give what is stated. One that the case itself says \`differs\` is said to differ, and is no fault of the findings on it.
7. **Grades.** Each finding's strength, worked out by section 12 from the facts of the chain, is the one stated.
8. **The publication checks** of section 11 find nothing.
9. **The complete edition** is the one the case document gives.
10. **The rules.** Each rule with an outcome, worked out again by the list and the profile in the case file, gives \`worked\` and \`says\` as stated, and the checks of section 11 that go by those files find nothing.

A list that a checker doesn't know was changed by somebody or is newer than the checker: what it gives must not be taken for Civicsmith's, and the finding is recreated in part. The same is so where the checker's own calendar of the place gives another outcome, and where a list or a profile is in a form it can't read. A list that was corrected since lowers nothing: a checker says so, says what the correction says, and whether it may touch this outcome. What differs or is missing of a rule counts against the findings of this case that its determination rests on, or against the case where it rests on none.

A fault of one finding, of one of its legs, or of the evidence it rests on counts against it and every finding that rests on it, and no other. A fault of the case as a whole counts against every finding. A leg on another published edition is as strong as that edition states; whoever wants to confirm it checks that edition's case file, whose manifest has the digest given. The same is so of an edition that a determination rests on, and a checker says of each that it was not checked. A document that is not included, once fetched, is confirmed by its digest and completes a finding recreated in part, unless its fingerprint is \`sealed\`: then only the publisher can show that it is the one meant.

What a checker cannot do is said and is not counted: whether the extracted text is what the original says, whether an archive's copy is there, whether an earlier timestamp is held as the case says, and whether the case still stands, which the team's docket says. Of every rule with an outcome these are the team's word: that the rule stood as said, and that the office belonged that day to the body whose records its list asks for; that each document is about this act and of the kind said, and each left out is not; that a day found in the words shown is the one meant, that a document held for a day of a record is that day's, and, where the case carries no text of it, that a record's list of days has no more; that a sum of money in a document an amount was read in, which the team says is another sum, is that; how far each document was read, and that words a machine read were checked; that a copy was had from the body itself, or an unnamed source's document is genuine, where that is said; and that the team holds nothing else by which a question would read otherwise. An edition may be withdrawn. The docket then says so and gives the edition's number, and its case file checks as it did before. One document may be destroyed alone, and the edition stays: a case file got from the publisher after that lacks the document's file, so an archive that held it has another digest than the manifest gives. The file is then missing, and the docket says that it was destroyed and why.

## 11. The publication checks, \`civicsmith-checks/1\`

These are judged from the case document alone. The sentence checks read English.

| Check | It finds a fault where |
|---|---|
| \`no_relied_on_finding\` | no finding is relied on |
| \`finding_below_bar\` | a relied-on finding does not reach the bar on an axis the bar sets |
| \`strength_differs\` | a finding's stated strength is not what its facts give |
| \`chain_incomplete\` | a finding of the case, a finding or a calculation that a leg rests on is not there, or a question has two findings |
| \`evidence_unreached\` | a finding, a document or a calculation is there that no finding of the case comes to rest on, nor a determination that rests on one, or on what an earlier edition of the case found on the question of one, by what its rules name, or that an outcome names |
| \`grounds_malformed\` | a leg names a set of reasons not declared, or cuts against the claim while in one; or a set is declared twice or holds no supporting leg |
| \`finding_text_differs\` | a finding's stated digest is not that of its text |
| \`hunch_uncleared\` | a leg is a hunch |
| \`anonymous_uncorroborated\` | a relied-on finding rests on an anonymous account or attestation, or on a source not named for whom no member the case names vouches, that nothing independent bears out; but a document shown to be genuine is borne out by what shows it. Or an outcome of a rule rests on a document whose source is not named and that is not shown to be genuine |
| \`independence_overstated\` | a leg is said to be independent of another that the case shows it is not |
| \`material_unlisted\` | a leg, or a calculation's input, rests on a document the case does not list; or a standard, an occurrence or a connection names none; or a rule names a document the case does not list |
| \`passage_misstated\` | under a relied-on finding a leg on content quotes nothing, unless its document travels as \`private_list\`; or no passage is the one its target addresses, one is of another capture, or an address is not the passage's own |
| \`material_not_presentable\` | a relied-on finding rests on something that travels as its fingerprint; something fetched travels as a copy with nothing covered, or an observation as a covered one; something carried whole is quoted and has no text; or something travels as passages only and may not; or a document that a rule names travels as its fingerprint, or one that its outcome rests on as passages only |
| \`original_carried\` | a photo or a member's document travels as it was taken in, unless it held nothing to clean and that is said; or what does not travel whole is carried in another way, as an input, a result or a workbook's cells, a table said to be not carried for a covered copy included; or the copy of a photo or a covered copy is the original by the fingerprint stated, or a covered copy is a file carried whole as something else; or the digest of its text is stated and it is no covered copy |
| \`original_fingerprint_told\` | something that travels as a copy other than its own file, or as \`private_list\`, or a photo that travels as its fingerprint, is not \`sealed\`, or something that travels whole, as its own cleaned copy or as a register's extracts is |
| \`cover_unexplained\` | a covered copy covers nothing, or lists one thing twice |
| \`private_list_told\` | what travels as \`private_list\` is an observation; or a leg quotes a passage of it, or its target's \`address\` is not that of the document as a whole, by its extent \`{"kind":"document","ref":"document"}\`, or rests on it through a standard, an occurrence or a connection; or a calculation, an event of what was done, a rule or the words of a side of a contradiction name it; or no leg that supports a finding rests on anything but such documents and standards |
| \`extract_differs\` | a document that travels as a register's extracts is not one, has two of one row or one no leg cites, or leaves the register, a heading or a limit blank, or states one of \`sha256\` and \`bytes\` alone, or neither of a file that is no answer and whose \`address\` or \`published\` is stated, or both of an answer where the extract shows that something was left out, by an emptied cell, a column in \`leftOut\`, or \`[telephone number left out]\` or \`[street address left out]\` in a cell; or what a leg quotes of it is not the cells of the row it cites |
| \`standard_text_carried\` | a standard whose text is not free travels whole or as a copy |
| \`standard_passage_unrelied\` | words of such a standard are quoted that no finding relies on; a rule's words are relied on by the findings of the case its determination rests on |
| \`benchmark_called_violation\` | something is called nonconforming, violated, a breach or not met against a standard that does not bind the body: in the title, a claim, a sentence, an outcome, or what a determination says of the act, of what was asked or done, or of the cause. Words quoted in a sentence, an outcome or a determination are not judged, and nor are those that the \`criteria\` or the \`condition\` of a finding against an office quote of their legs |
| \`office_finding_unsupported\` | a finding against an office leaves a part blank, or takes it from no leg; or a leg of its \`criteria\` states a standard whose \`binding\` has the answer \`benchmark\` |
| \`calculation_incomplete\` | a calculation does not state what it needs to be made again, or leaves its question or a part of its terms or of its method note blank |
| \`custody_incomplete\` | a hop of custody is not recorded, or a name or a reason in the evidence is blank, those of a release from a hold among them; or \`archivedCopy\` is an address that no attestation by \`archive\` gives |
| \`withheld_source_unexplained\` | how a source not named knows, or what shows their document to be genuine, is blank |
| \`self_attested_undisclosed\` | a document a relied-on finding rests on has no timestamp, or has an \`origin\`, or \`cutFromServed\` true, and no attestation by \`archive\`, and \`selfAttested\` is null or blank; or it is not null and neither is lacking, or no relied-on finding rests on the document |
| \`capture_grade_differs\` | a leg on content states another letter for \`document_capture\` than the \`captureGrade\` of its document; or \`copy\` of what was laid before a rule's question is not that letter, or not null for an observation |
| \`acceptance_incomplete\` | another team's finding recreated in part and nothing is said to have been missing; or the reason it was accepted for, or one of the things missing, not confirmed or still open, is blank |
| \`determination_unsupported\` | a determination rests on no finding, on one said to be this case's that is none, on this edition of the case or a later one, or on none of this case's while no outcome names it; is stated twice; names no norm, or one norm and portion twice; leaves something blank, or says too little of an accepted finding; or states what was asked, what was done or a cause that nothing shows, or that a part the case does not have shows, or a cause that nothing the case carries shows. Of an effect the same is asked as of a cause. Of rules: something is blank; one norm and portion stands twice; \`overriddenBy\` is empty; a question is answered, or a document left out of it, that \`questions\` lacks, or one stands twice; or one with no outcome whose \`words\` are given has no \`rows\`, and its \`none\` is none of \`words_unread\`, \`unread\`, \`removed\` and \`held_back\`. Or \`rulesLeftOut\` names a rule against a determination that states none as followed or not followed, or that states that very rule; names one twice; or leaves one blank; or its \`others\` is true and no determination states a rule as followed or not followed, which is told of the first |
| \`determination_overstated\` | an act is noncompliant with a norm whose \`binding\` is not \`binds\`; what was done is null and the outcome is not unclear; an unclear outcome has no question, or another has one; or a cause is stated though no norm has the outcome \`noncompliant\`. Of rules: \`worked\` names another list than \`list\`; \`stands\` says otherwise than \`inForce\` and \`binding\`; \`worked\` gives the reason \`held_unread\` or \`evidence_removed\`, which no case may tell; \`says\` is blank; or a cause or an effect is stated though no rule reads \`not_followed\` |
| \`outcome_unsupported\` | an outcome is stated twice, is blank, or is shown by nothing or by a part the case does not have; a success is shown by outward acts and the team's own lane of the timeline alone; a harm or a cure names no noncompliant norm of a determination; or a cure is by no other determination that finds the same office compliant with the same norm and portion, and of a rule on a part of the same \`key\` or on all of it, or by an act that came before the breach by the dates of both |
| \`hour_told\` | something tells the hour that material from an unnamed source came in. A day it may have come in is any its receipts, its custody, the publisher's record of it or a member's word for it gives, or the one as of which its author is undetermined; near is within a day of one. A time of day in words is one by a clock, an hour, as in "at two", or a part of the day, as in "that evening". It is a fault that: the material states no such day, or its id is not opaque, or the materials of a case that has any are not in the order of their digests; an instant is on such a day; one of the publisher's own acts has a time of day near one; a timestamp of something from a source that is named is dated on such a day, or an archive's address anywhere gives a time on one; a timestamp of the material is dated on the first day the publisher had it or before, or on a later day it came in again, unless that is the day right after another; a day near one stands with a time of day in what the case says of the material, or a time of day in what a hop of it did, or, unless another day alone is named with it, in how the source knows, why a name is withheld, why its author is undetermined, the reason of \`selfAttested\` or one of a release; the same in the publisher's own words of what it did and chose, where a time of day is enough if the thing told of is itself dated near one: its own acts, what came of a search, what a hop of other material did, a comment, an exclusion, a stake, a tie, a reason, one that a norm binds or was in force included, a set of reasons' statement, what would overturn a finding, a bias statement, what a calculation counts, its method note and what is disclosed of it, what work it accepted lacks or leaves open, why another document's author is undetermined, its words on a contradiction, the cause a determination gives, an outcome, and what is opened of its thinking; a day near one with a time of day, both in digits as a device names a file, in another document's title; or a sentence gives a day near one with a time of day that nothing it cites gives. Or, in any case, a receipt's id stands anywhere. What \`previous\` states is not judged. But for a receipt's id, neither are words quoted from a document, a table's cells, what others did, in the timeline or in an act judged, the case's title, its questions and claims, its form against an office, another document's title in words, what was asked in a search, and a time told in any other way, as "just after lunch", or in four digits after a day that may be its year: only a reader can judge those |
| \`calculation_undisclosed\` | a relied-on calculation differs or is unbound and does not say so in words |
| \`searched_inconsistent\` | what is said of a search is not what its counts give |
| \`lens_inconsistent\` | a bias statement applied is not printed, the fingerprint is not that of those printed, or some are printed with no set adopted |
| \`machine_drafts_inconsistent\` | a part is listed twice, or a finding listed is not in the chain |
| \`reference_unlisted\` | something else in the document names what it does not hold; a person has no name or no cited basis; a fact about people is blank, has no reason or names no finding of the case; \`beside\` is blank, or stands in a case with no \`personFacts\`; or a contradiction bears on no finding, has a side that says nothing, or is acknowledged under a blank name |
| \`metadata_missing\` | the title, whom it is addressed to and for what, the area, a stake, an act or, in \`thinking\`, words, a reason or a name is blank |
| \`previous_edition_missing\` | an edition after the first does not state the one before, or a first edition states one |
| \`statement_missing\` | a statement is empty; \`what_changed\` is asked from the second edition on |
| \`tie_unattested\` | nobody who signs attests that they have no undeclared tie |
| \`sentence_framed\` | a sentence outside the acknowledgment cites a bias statement |
| \`sentence_unsupported\` | a sentence states a fact and cites nothing, or cites what is not there |
| \`sentence_fact_not_cited\` | a quotation, a date, a figure or a name in a sentence is in nothing it cites |
| \`sentence_contradicted\` | a sentence denies a finding's claim, in any tense, though what will or would be denies nothing of what was, states one as established that is not, reads a leg that cuts against as support, or says that an act complied, or did not, where no determination it cites found so and nothing else it cites says so |

These go by the lists, the profiles and the texts in the case file besides.

| Check | It finds a fault where |
|---|---|
| \`determination_overstated\` | \`worked\`, \`says\`, \`part\`, \`questions\`, \`reaches\`, an id or an order of a rule is not what its list gives from its \`answers\`; its profile is not of the list's \`place\`; or a day of the act, of a document or of a record stands in none of the words shown for it, those a machine read and nobody checked, a member's own account and a copy without a letter showing none, and a document's own words giving that day alone; or a list of a record's days begins by another than the first in \`days\`, or reaches past the last, past the day it was made or, where it gives none, past the last day its copy may have been taken; or words are given as a document's that are another's; or a day a copy was taken is none its document's custody or attestations give, or is stated of a kind that the list does not call \`by_then\` |
| \`rule_words_differ\` | a rule's words are not its list's, but for spacing, line breaks and how a mark is drawn; or a passage of \`heldIn\` does not hold them; or \`requires\` of a row does not stand in them |
| \`answer_words_differ\` | words given of a document do not stand in its text at that place; or, of a document that the list says is of one act alone, the text has another place that the question asks for and the answer does not give; or, of one that an amount was read in, a sum of money that \`sums\` lacks; or, of a list of a record's days, a day that \`days\` lacks, one that can't be told where \`through\` is \`whole\`, or a year beside the one in \`year\`, which is a whole unit; or, of one left out as \`says_nothing\` of a question that no record answers, a place that the question asks for; or, of a document held for a day of a record, a unit in which a term stands, or words that the list has the record searched by, is not given whole in \`named\`; or a passage laid is not made of whole sentences; or the text names no such day; or the file is no extracted text at all. The text is asked unit by unit, and then with its units joined, a line break between each two: a place that runs over two counts where the document is said to be read whole |
| \`list_not_ours\` | the list is none that Civicsmith shipped, as far as the checker knows. A checker says that it does not know it, and not that it differs |
| \`words_accuse\` | a member's own words, anywhere in the case, say that somebody violated, broke or failed to follow a rule, or that they followed one, by the words that \`packages/found/jurisdictions\` lists for English as \`accusing_words\` and \`followed_words\`. Words in quotation marks are the member's too, unless they stand in a passage the case quotes, other than of a member's own account, or in a rule's words it gives. A finding's or a calculation's question, a question among what is opened of the project's thinking, the very words of such a question where they are the \`text\` of what was \`concluded\` and its \`why\` is \`leftOut\`, words of a document, an office, a court, another team or a reviewer outside the team, and Civicsmith's sentences are not judged |

The last two checks of the first table judge as a sentence, too, the words of an outcome and of what a determination says was asked, was done, was the cause and came of it, by what their \`shownBy\` cites; the names of the act and the norm may be used in them. Where \`{notCarried: true}\` stands among it, only \`sentence_contradicted\` does.

These need the publisher's record. The publisher's copy judged them before the case was signed, and nobody can judge them from the file, which a checker says: \`counsel_matter\`, \`finding_moved\`, \`contradiction_undisclosed\`, \`material_not_in_use\`, \`source_not_consented\`, \`withheld_source_misstated\`, \`self_attested_misstated\`, \`withdrawal_waiting\`, \`person_without_basis\`, \`acceptance_lapsed\`, \`statement_repeated\`, \`copy_outdated\`, \`home_details_unchecked\`, \`home_detail_told\`, \`person_fact_unsaid\`, \`unpublished_reference\`, \`independence_misstated\`, \`edition_misstated\`, \`tie_undisclosed\`, \`standard_misstated\`, \`stake_misstated\`, \`extract_misstated\`, \`calculation_misstated\`, \`actions_misstated\`, \`determination_misstated\`, \`outcome_misstated\`, \`lens_misstated\`, \`searched_misstated\`, \`machine_drafts_misstated\` and \`framing_carried\`.

## 12. The grading method

What a leg's own facts do not say is taken from where the case document does: whether it is a member's account (\`is\` is \`observation\`), whether its source, or whoever an account relays, is withheld, and whether that is an account, a document, or a document shown to be genuine; how the member who vouches for it is credited, from the documents it rests on; and what it inherits, from the finding or the edition it rests on. Of a source not named only a member who knows them vouches, and with none the leg counts as credited to the team. A document shown to be genuine needs nobody's word: it counts by itself unless a member is named, and then as they are credited. A leg that rests on a document the case does not list has no letter.

**Weighing the case under another lens** changes only the statements applied to its legs, and grades again. It weighs the analysis there is. It cannot write the analysis another lens would have written.

`;

const TEXTS: Readonly<Record<CaseFormat, string>> = {
  "civicsmith-case/1": `${VERSION_1}${gradingMethodText("civicsmith-grading/1")}\n`,
};

export const caseFileSpecification = (format: CaseFormat): string => TEXTS[format];
