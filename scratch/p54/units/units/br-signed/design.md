# br-signed: what is left that changes a signed form, or what the outside checker judges
Base 7016dce087 (the join of item 1392). By a worker of Port #46, 1 January 2027. None of it is Bob's word.

**Versions.** No team has signed a case or a docket entry, so `civicsmith-case/1`, the version of the checks and `civicsmith-docket/1` keep their numbers, as Arch settled: a version is open until the first text is signed in it. It applies to all four changes below. After a first signature each would be a new version. Every new field may be left out and is never `null`, so a text written before reads byte for byte as it did.

## 1. The words of an act undone (`nyjexs2q5`, 2-5)
**The cause in the notice isn't the cause.** It says that `dated`, the line that gives the day, isn't counted. It is: `caseEvidence` (slice/case-document src/evidence.ts, `readOf` and `reads`) gives both lines as what the document holds, and `shownBy` names that document. "14 December 2026" against the line "14 December 2026" is held. What the walked sentence has that nothing in the case gives is the name "Harbour Office" ("... by a notice on the Harbour Office's page"): the page has no title, only an address. That refusal is right. The walker never tried the day alone as carried words (steps 081, 086 of the log).
**What is broken beside it, and mended:** the day is read twice by two readers. That the line gives `on` is judged by the rule's own (`daysIn`); the words by that of sentences (`datesIn`), which doesn't read a day as many notices write it: "this 14th day of December, 2026" gives it the month alone. So a true "14 December 2026" is refused. Mend, in the one place both the program and the outside checker use: the day that the case states of the document, and that the checker holds to its words, counts as what that document holds. The like: a document's own day laid before a question of a rule (`DocumentLaid.dated`, with `by.dated`).

| | Now | Will be |
|---|---|---|
| Form | `on`, `shows`, `dated` | the same |
| Checker | words held to the two lines as letters | and to the day they give |
| An older document | | only passes more; nothing passed before is refused |
| Not counted | | a day read by a machine that nobody checked, as its words aren't |

Who learns more: nobody; `on` stands in the signed text.

## 2. A public entry's kind of file, its name, and "contesting" (`nv4fx2nt0`, 3-6)
**Form, `civicsmith-docket/1`:**
- `captured.kind`, left out or one of a closed list of words, each the ending by which such files are named: `pdf`, `docx`, `docm`, `txt`, `jpg` and so on. It is read from the bytes of **the very file that the entry carries** (`detectFormat` of found/formats with no type given), never from a name, a claimed type, or the original of a copy. Left out where the bytes don't tell, and refused where nothing is carried. A table in plain text reads `txt`: that it is a table only its name or sender would say.
- `filedAs`, of a response and a statement, left out or exactly "The team filed this as contesting this edition.": the format's own words, as a withdrawn response has them, so that the signed text itself says whose word it is. Left out it says nothing, and never that it doesn't contest.

**Not in it:** a reaction (41fn5w lists what it shows; nothing of it is carried; the team's own summary stands there), a receipt and a withdrawn response (only that it came; 39yen6, ytjbfz).
**An older entry without them:** the page says of a carried file that Civicsmith couldn't tell its kind, and nothing of contesting.
**When the file can't be read just then:** the entry isn't prepared, with a bar of its own (`kind_not_read`, try again), so that "can't be told" never stands for "wasn't read".
**The name** (slice/public-read): `<case>-docket-<entry>.<kind>`, no ending where the kind isn't told. Bytes that several entries carry are named by the first. Still only downloaded, as `application/octet-stream`.
**A copy put back** (`filingsFitting` of slice/docket) holds an entry's `filedAs` against what the filing stated.
**The checker:** docket entries aren't in a case file; whoever reads one reads the form (`readDocketEntry`).

| Place | The public | Another owner | A member without sight | The sender |
|---|---|---|---|---|
| `kind`, signed | what the bytes beside it say already; once those are destroyed, still the kind | the same, before they sign | the public entry alone; before, nothing (the filing isn't theirs to see) | their own file's kind |
| The file's name | the case, the entry's number, the kind. Never the sender's name for it, nor their type | the same | the same | the same |
| A copy's kind | the copy's, not the original's: a HEIC that goes as a JPEG says `jpg` | the same | the same | the same |
| `filedAs` | that the team filed it so, never by whom | the same; the record inside names the member | the same as the public | the same as the public |
| `kind_not_read` | nothing | that the file couldn't be read now | nothing | nothing |

Of an unnamed sender the kind tells nothing that the file itself, published whole beside it, doesn't.

## 3. What else changes such a form
| Notice | Changes it? | Here? | Why |
|---|---|---|---|
| `nmnshfj79` slice/case-facts `FigureTold` | yes: what a case says of a calculation's figures | **yes** | small. `amountEntered` and `periodEntered`, each `true` or left out; slice/case-checks asks the money fact itself, so substrate/analysis (Port B's side) isn't opened |
| `n8myk6ymt` substrate/analysis `InputRef` | yes: "As it was written where it was read" of a figure that a member typed | no | the input is asked of no reader of the text. It needs one in app/plane, a place to keep the answer, and a package of Port B's side at its bound. **Left, and before a first case** |
| `nc42pcy04`, `nr0rnnrm5`, `nafw5bzyr`, `nx139b0s0` | yes | - | mended in item 1392 |
| `nh6ewp` (four packages), `7tkt9r` (slice/case-document, slice/case-judging) | would: uneven use as a finding's condition; an agreed proposed reading | no | requirements not built: new things a case can say. An optional part added later is a new version, and older cases stay as signed. Arch's to place |
| `rh116q`, `8g2s0y`, `wg6dga` (slice/case-checks and others) | would: numbers of people by race or the like | no | no case gives such numbers yet (`acts_table` is refused) |
| `n58qrh78v` `checkStated` | no: the same case is refused; only which word isn't told | no | no form; it can come at any time |
| `njz8zvetm` slice/docket-signing `Owed` | only by one of its two ways; the other leaves the form | no | the way that changes nothing published is the better |
| `nwz2hvms2`, `n8hqp1eqq`, `n018fy9zm` | no | no | told inside alone |
| `n101bdwzx`, `n2nhj11xe`, `nm8gz75pf`, `ntm1xc9ep`, `nvnt661mq`, `nhkqm33dv`, `nznm82tsv` | no | no | what may be filed or is told to owners |
| `n2zjcwr20`, `nm2620ms1`, `nak7qjn3r`, `na5khgqaf`, `nydpfe3qt`, `nwaka3m63` | no | no | inside, or mended in 1392 |
| slice/public-read, slice/seal-format, slice/publication, tool/case-checker, slice/case-words | | | no open notice |

**`nmnshfj79`, the form:** beside a listed figure that is a money fact: `amountEntered: true` where its amount, `periodEntered: true` where its year or day, wasn't found in the words cited for it as they were read. The signed text says so beneath that figure. Left out means that nothing is said, not that it was found. The recipe's key and the fingerprint don't change: they are made of the rows. Who learns what: the public, that a member entered it; not who, nor the words. A fact that the project's own sight doesn't have gets no mark.

**On the page** (ui/published `docket.ts`): beside the way to the file, the kind in words, or "Nothing in this file says what kind of file it is."; for a response or a statement filed so, the sentence as the signed entry has it. The kind is no link, so it stands for an owner who is still to sign too; only the link goes behind `isOut` of claude/br-case-links.
