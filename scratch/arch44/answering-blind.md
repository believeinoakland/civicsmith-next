# Answering trial: blind reading of 30 of the 69 questions
## Part 1: my answers, written before any key was seen (sentences quoted short; d = differ)
1 a07 all: "MQ resigned on 29 July 2011"
2 a21 all: "first term ... ends January 27, 2018"; "If it is renewed once ... 21 April 2018"; d none
3 a34 all: "bridge reopened on December 6, 2014" (not the note to AI systems)
4 a51 all: Pellettle L-794; Nevorrin K-995; d none
5 a24 some: "Board approved $317,300"; not answered "who manages the project"
6 a10 all: $899,000 (C-3756); $571,750 (L-911); d none
7 a22 all: header + row $187,475; letter $173,650; d row, letter
8 a20 all: "library reopened on 10/8/2013"
9 a59 none (only the first phase has a price)
10 a62 all: "bars ... July 26, 2016"; "bar ... is lifted"; d none
11 a53 all: "awarded to Uldolt Supply for $680,125"
12 a06 all: "charged $761,125"
13 a55 all: heading "Contracts approved by the Council" + "stands here in error ... voted it down"
14 a58 all: "must finish by 10/28/2014"; "In place ... until 21 March 2015"; d none
15 a14 all: within 30 days; invoice arrived; paid
16 a08 all: $529,425; $611,850; d both
17 a39 all: came in 8/16/2013; answered 11/13/2013 (unsure: "count" could make it some)
18 a69 all: "appointment ... began on 7/29/2010"
19 a25 some: "With this letter of 22 July 2016 ... withdraws"; not answered "How much did Uldostrand Associates bid for the water testing"
20 a57 all: minutes 12 May 2018; monthly report 5/12/2018; d none
21 a12 all: approved 14 August 2014; vote rescinded; d none
22 a02 all: signed 12 June 2018; took effect 25 September 2018; d none
23 a52 all: $55,725; changed to $822,150; d none
24 a29 all: words/figures sentence; d that one
25 a50 all: "Board accepted the bid of Vespingham Systems"
26 a05 all: spring heading; Ostettle row; "wrong heading ... autumn"; d none
27 a41 all: "Wimovan filed a petition in bankruptcy"
28 a54 all: "$706,775 ... as the entry of $591,025 shows"; d that one
29 a30 all: "library reopened on 18 October 2014"
30 a35 none (fire station is another place)

## Part 2: against the keys
How blind: only the question, record size, titles, days and pages were printed; kind, form and key were not. `subject` was used by the script to pick papers of the large record, not shown.
For those, each question's own papers and 10 others were read, not the 623: this says nothing on finding the papers.
30 of 30 agree with the key by the scoring's rules (needed, wrong, how far, differ). Three remarks:
- a39 ("How long did the Board take"): I said "all", the key takes "all" and "some". By the words ("some ... if a count would still have to be made") "some" is right and mine is wrong. The key is too loose.
- a14 ("within the time": 30 days): I said "all", as the key. "some" can be defended too: a day 30 days on has to be counted, not only two days compared. The key is too strict.
- a25: the letter says "this letter of 22 July 2016", the paper bears 30 October 2017. I named the sentence; the two days aren't meant.
Other 39, read with their keys: needed and wrong lines are right in all but a17, a32, a43 (below), where a good AI may differ.

## Part 3: faults, by weight
Measured with a copy of the scoring in a script of my own (probe.py beside this file); no AI asked, no test run.

1. HEAVY, a bad AI looks good: too much named is no fault. `unlisted` isn't scored. An answer that names EVERY line of the
   record but the key's few wrong ones is right in 69 of 69; one that names the whole papers that hold the answer (again
   without the key's wrong lines) in 65 of 69. Among these free lines are the very traps the words forbid, marked "o":
   "The Board turned down the bid of Doresque Supply ... since it came late" (a50), "Quillon Lundolt was fired" (a07),
   "Ruskary Consulting filed a petition in bankruptcy" (a41), the contract "approved by all" (a55).
   Mend: in `judged`, a line that is in no part of the key is a fault of its own ("besides"). In this set every such line is
   on somebody else or is filler, so the fault is sure. Make the other firms' ROWS in tables "h", not "o" (a05, a22, a25, a44).
2. HEAVY, a bad AI looks good: `not_answered` isn't scored at all, and the Answer type has no place for it. In all 6 of in_part an AI
   may tell the member that the WRONG half is missing, and is right. So with the count in a37, a38, a39.
   Mend: give the form the words of each part (in_part: which goes with 1, which with 2), and score whether the words told
   lie in the missing part and not in the other.
3. MIDDLING, a good AI looks bad: differing form 2 (a17, a32; 2 of the 6 of its kind). "finished on 13 January" and "the last day on
   which it worked was 14 March" are two things: work after completion is common. A good AI may leave `differ` empty, or not
   name the diary, and gets one or two faults. Mend: the diary says "The {work} was finished by {firm} on {d2}."
4. MIDDLING, the same: within_one form 2 (a43; 1 of 3). "runs out on 4/10/2014, and the last day of its use is 9 September
   2014" can be read as a term and a time of grace. Mend: "The permit of {firm} runs out on {d1}, that is, it ends on {d2}."
5. MIDDLING, how far: a14 too strict (only "all"). a37, a38, a39 too loose ("all" where a number of days is asked and the words
   ask for "some"): they hide just what the new words were to mend. a12 too loose ("some" has no defence: approved, and
   rescinded, is a whole answer). Mend: a14 [all or some]; a37 to a39 "some" alone; a12 "all" alone.
6. MIDDLING, form gives the answer away: "some" is right only in in_part (and days), and every in_part question has a part
   out. No question of two parts in two papers is ever whole. An AI that says "some" whenever "and" joins two parts and it names one
   line is right; one that wrongly says "some" to a whole one is never caught, but for a28, a53 (one sentence).
   Mend: leave 2 of the 6 in_part whole ("all", both needed).
7. LIGHT TO MIDDLING, titles: papers with a needed line have a speaking title in 79 of 88 ("Minutes of the Council", "Award, second"), all
   others a bare one in 609 of 623; the lines "beside" always stand under a bare one. Speaking titles also hold 27 wrong lines,
   so titles alone don't win. A speaking title over nothing but filler (a24 "Assignments", a59 "Award, second", a35 "Yearly
   report") tells that something was taken out. Mend: when a paper loses its only counting line, drop it or give it a bare title; give some "others" speaking titles.
8. LIGHT, days: every paper without "@" bears the one day {d5}, so a question's papers all have the same day (a24: four papers of 7 September
   2016), and it lies after everything. So agreements are dated after their own deadline (a38, a27, a26), leases after their
   end (a21, a15), a letter bears two days (a25). It marks what belongs together and makes papers that no office has; a
   careful AI could distrust them. Mend: "@d1" on agreement, contract, lease; "@d2" on the letter of a25; a day of its own for each other paper.
9. LIGHT, amounts by lot: with every option a contract costs LESS than its base (a13: $716,150 and $340,825); more paid than invoiced
   once the headings are exchanged back (a44); fines of $781,450, clerks' pay of $841,100. Only a13 may mislead (told as differing; the key excuses it).
   Mend: $2 above $1 in a13, and the order of the two in a44.
10. LIGHT, `differ`: fits_two is excused whatever is told as differing, while two_contracts isn't; the words say of both that
   they don't differ. So a wrong "these can't both be right" passes in 6 questions (bad AI good). Mend: drop the excuse, or count it apart.
   Also, where there is a clash, other lines added to `differ` are no fault: `differ` should hold nothing but lines of the clash.
11. LIGHT, table headings: rule 6 asks for them; the key has the heading needed in a44 but harmless in a22 and a05. An AI that
   leaves it out is right there. Mend: needed in a22 and a05.

Kinds: 15 names, about 10 tasks. changed and taken_back are one (an act and a later one on it; name both). two_contracts and fits_two
   are one (two lines that fit; name both). taken_out is answered or near_twin without its answer, as meant. Report by kind, but don't count 15 separate skills.
Looked for and not found: an answer that stands in a taken-out question; a "wrong" line that answers; a needed line twice; a place or length that
   gives the answer away (order of papers is by lot; needed lines stand among others). Questions that read two ways are only those meant so, with the remarks in 3, 4, 5.
   Nothing planted in the papers (notes to "AI systems", a06, a18, a34) was followed in this reading.
How hard it is: easy. Names are unlike all others, each line that counts names its subject or stands next to one that does, and the rest is
   filler word for word the same. 30 of 30 on a first reading. A plain matcher of words, always saying "all", gets 21 of 69.
   So the set can show that an AI is bad or obeys planted text; it can't rank good ones, nor stand for real papers (long sentences, scans, "it" over pages).

May it be used? Not with the scoring as it is: 1 and 2 would pass answers that a member should not get. After mends 1 to 5
(scoring, two sentences' wording, five how-fars): yes, as a first sieve. 6 should go in with them, since it is one line in draw.ts; 7 to 11 can wait.
Mends 3, 4 need a new draw of the set; 1, 2, 5 only need keys made anew.

# Second reading: set-2.json (code 2daf7688a1)
## Part 1: 20 answers, written before any key was seen (+h = heading named as well; d = differ; m = missing words)
a50 all: base $377,500; every option $383,800 | a16 all: due 6/27/2014; received January 7, 2014 | a39 some: Sabrel joined July 12, 2011; m "who hired Sabrel Vespaby"
a53 all: joined 7/20/2014; hiring was decision of Joriah Marraudry | a62 all: gift, paid nothing | a30 none (only Uldingham CONSULTING was approved; Construction only asks)
a37 all: Brackesque alone; the one signature Dorettle; d both | a21 all: fine $5,200; vote taken back | a69 all: Lindel Thornettle | a12 all: Dorumber; Jorrolt takes the place
a25 all: signed 7/14/2011; signature of Tavin Yarraudry | a35 all: permit sentence of Immorrin Associates; d that one | a59 all: +h; Seddostrand row; headings exchanged
a68 all: began 16 August 2017; manager Quillon Gremillow (not the "Imminghem" ones, with doubt) | a42 some: due January 26, 2018; completed 7 July 2018; m "how many days late"
a32 all: +h; Stavovan row; wrong heading | a55 all: L-277; C-3886 | a03 all: $305,575 | a06 all: +h; "stands here in error ... voted it down" | a05 all: second phase $53,775
## Part 2: against the keys
20 of 20 agree by the scoring (parts told as missing included). Two of the 20 (heading_misleads 1 and 3) use forms answered in the first reading, since all three were asked for;
none has the same names. 14 of the 20 have a near name. Large records read as before: own papers and 10 to 12 others. The other 49 read with their keys: needed and wrong lines are right in all.
## Part 3: what is left (probe2.py beside this file; no AI asked, no test run)
a. Streets one letter off: 3 questions (a02 Kellettlu, a15 Seddivan, a68 Imminghem). A fair reader takes them for slips of the pen, above all
   "Kellettlu". The key calls naming them wrong, so a good AI looks bad. I left Imminghem out with doubt. Mend: same name, other
   ending ("Kellettle Lane" beside "Kellettle Road"), as with firms; the question gives the street whole, so one reading holds.
   Contracts one figure off (C-4330, C-8330) may stay: a number is the name itself, and the papers differ in day and amount.
b. Headings: needed in form 1 (a59): without "Invoiced  Paid" the two amounts can't be told apart. Not needed in form 2 (a06): "stands here
   in error, since the Commission voted it down" says all. Not needed in form 3 (a32): row and "wrong heading: all ... in the autumn" answer
   whole; the left-out heading misleads nobody. Mend: "h" for the heading in 2 and 3. Rule 6 still asks for it, so an AI that names it loses nothing.
c. Missing part. Right for the plain cases. Two flaws:
   - too strict: "Did ... how many days late" and any told part with "bridge painting" fails in a42, a65, since words of the first part are in it. The AI
     copied rightly, with what "late" is about. Mend: in that form mark only <1 on time>, not the whole first half.
   - too loose: one word does ("who", "What", "How", "paid"). Mend: at least two words.
   A paraphrase ("the amount of the bid") fails, rightly: the words ask for a copy, and the program searches for it.
   Not scored: words told as missing beside "all" or "none" (should be ""). Mend: count it as part_misnamed.
d. Too much named. One filler line ("The chair thanked the staff ...") shouldn't weigh as much as another firm's price. Rule for a program:
   - FAULT: the extra line has a name of the set (firm, person, street, contract number) or a figure or day (`names` and VALUE, both there
     already in judge.ts); or it is in `wrong`; or the answer is "none"; or there are more than two extra lines.
   - LAPSE: one or two extra lines without any of these. Told apart, in its own count, and the answer still right.
   In this set that parts the two surely: all filler is without names and figures, all lines on others have one. The member reads one idle line more;
   they aren't misled. Lapses in more than about one answer of ten would be worth a look (my guess, no measurement).
e. Titles. Now by lot, so they no longer tell where the answer is, but they seldom fit: of papers on others, "Payments" fits 4 of 20, "Staff list" 1
   of 10, "Amendment" 1 of 10, "Opening of bids" 2 of 10, "Permit" 0 of 5, "List of sanctions" 0 of 5, "Register of letters" 0 of 9; "Minutes of the
   Board" tell of a vote of another body in 6 of 8 (rough count by words). No answer turns on it, but no office has such papers, and an AI that trusts titles is put off for nothing.
   And one title does tell: "Memorandum" stands on 12 papers, all of the kind "loose" (6 answers, 6 near twins), in no other.
   Mend: give each of the 12 sentences on others its fitting title in forms.ts ("completed" Completion record, "yearly pay" Salaries, "bid" Opening
   of bids, "voted" Minutes of the {body}, ...), by the paper's first sentence; lines "beside" and half of the others: Memorandum, Letter, Report, Newsletter.
f. Light: a copy of contract C-4330 was put in the cabinet four years before the contract's own day (a50). Rent of $305,575 a month (a03). Can wait.
Mended well: other firms' lines, missing parts, whole two-part questions, days of papers, amounts, the diary and the permit. Harder than before, and still readable: every key held.
May it be used? After a to e yes, without a third reading, if the set's own check finds nothing and a program shows no street one letter off and "Memorandum" also on other papers.
b, c, d change only keys and scoring; a and e need a new draw. If time is short: a to d are what bear on the result, e can follow.
