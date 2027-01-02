# Blind check of fl22-u (7ccf35852, e5dccb628). Probes: check/pkg/test/workers/p*.cases.ts, output check/out*.txt.

V1 defect — packages/slice/docket-signing/src/unsure.ts:222-240 (takingBack), src/items.ts:230-236
`untold: taken_back` and its To-do `taken_back_unsure` have no way out for an owner who did all it asks. Run (A2): 1 lists f1, 2 lists f2, 3 takes back 1; copy lacks 3; compared; owner takes 1 back again and lists f1 again. Nothing is owed, but `taken_back` and the To-do stay for good, since entry 2 stands before 3. The same where the lacking entry was compared and took nothing back. OWES resolves only by placeEntry/settleCaseNumbers/declineFiling. The only way out is to take back entry 3 itself (accepted, and ends it), which is a taking back and so final (`EntryFinal`), or to take back every entry before it. The contract's "An owner who knows ... that an entry which the copy lacks did it takes that back by its number" says exactly that of the 4th row.
Source: contract.ts:60-75; EntryFinal of slice/public-docket; canon 5zc3q9, 8p0q9n.

V2 defect — src/unsure.ts:222-230, src/unsure.ts:96-124
What a lacking entry took back isn't told where the filing alone (slice/docket) names the lacking entry it is listed by. Run (B): 1 lists f1, 2 takes 1 back, both lacking, `placed` row of 1 lacking too, filing says placed by 1. Before the copy f1 was owed; after comparing (last 2) docketOwes has no item, and untold lacks `taken_back`. The table promises `taken_back` until "none before it stands here that would owe something again". `isListedHere` (prepare.ts) knows of this very case. For the same reason such an entry, whose filing is known, is still told as one that may list every other filing, quote an edition, or disclose (family.cases.ts asserts 8 among ada's, though filing `stands` says 8 lists it).
Source: contract.ts:53-66; docketOwes "never read as nothing owed"; canon 8ghvb1, 8p0q9n.

V3 defect — src/prepare.ts:165,178-196 (isListedHere); contract.ts:72-75
A filing listed by a lacking entry that another lacking entry took back can never be listed again. Run (C; and B): `placed` names 1, filing stands placed by 1, 2 (lacking) took it back. docketOwes says only `taken_back`; its To-do says "take it back here too"; take_back 1 is refused entry_unknown and listing f1 is refused filing_settled. So what is owed in public stays unowed here, with no act. The contract states the refusal, but not what the owner can do; the To-do tells them to do what is refused.
Source: canon 5zc3q9, 8p0q9n; Owed "An entry since taken back lists ... nothing: what it answered is owed again"; the task (say in the contract what the owner can do).

V4 defect — contract.ts:67-68
"Each ends too once ... an owner has said that nothing is lacking (`settleCaseNumbers`)" is not so of the Unnamed column, nor of a disclosure named here. Run (E): unnamed disclosure held, numbers said `sure`, conflict still mayBeDisclosed: true. Run (G): lacking disclosure with a `placed` row and no `answered` row, numbers `sure`, still true (disclosing() reads #named whatever the runs say). family.cases.ts asserts the same after `sure` (ada [1], before: true, late: true).
Source: contract.ts:67-68.

V5 gap — src/prepare.ts:401-408 (newestOf), 660-668 (tell); slice/public-docket/src/judge.ts:148-153
A lacking entry of which nothing here tells the kind may be a withdrawal, a deletion, a grant or a taking back; its taking back is accepted, and the owner is told nothing of that before signing (EntryTold is as for a held one). Run (F): lacking withdrawal 2, take_back 2 accepted, told says nothing; (A): lacking take_back likewise. A signed public entry then says that a withdrawal is taken back, for good. The two contracts say it can happen, but not to the owner at the act.
Source: canon yq38zd, 5zc3q9; EntryFinal.

V6 standard — src/unsure.ts:11, src/prepare.ts:165,176
"In a team that never put a copy back there is no `Unsure`, and nothing more is read" isn't so of a taking back: isListedHere asks entriesLacking (standOf: two queries, the case's `numbers` read among them) before anything asks putBackAt; and for an entry that isn't held newestOf asks it again. The notice: the common path asks putBackAt first and reads nothing more.
Source: notice nrbh5qnw7; 253mer (a comment says what is so).

Tried and sound: runs of two copies, a mistyped number corrected, 5000 named to 100, a last edition lost (D), a filing public again, taking back twice and beyond what was compared, before comparing.

## From the account
A1 defect — src/prepare.ts:181-196, contract.ts:73-75
Account's "limit I could not close": where only slice/docket names the filing that a lacking entry lists and the owner may not see that filing, take_back is accepted, and the filing goes on standing `placed` and is never owed again, though its entry is publicly taken back. The owner isn't told, and the contract doesn't say that this happens. The fault beneath it (slice/docket's `takenBackBy` isn't set by a taking back held here of an entry that is lacking), which makes V3 too, was left with no flaw notice on `FilingStands`.
Source: ListingAsked `take_back` ("What it listed or answered is owed again"); canon 5zc3q9, 8p0q9n; BUILDERS.md rules 6 and 7. By reading and the account; not run.
(The account's decision 6 is V2; its possible question for Bob is V1; "It asks putBackAt first; without a copy put back it reads nothing more" is V6.)
