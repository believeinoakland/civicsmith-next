# nrbh5qnw7: what a copy put back can't know

Two sorts of entry: HELD (public here, no row in `placed`/`answered` says of what) and LACKING (not here).
`slice/public-docket` says which are lacking (`entriesLacking`): runs of numbers, each with the instant by which all of a
run were public (the first put-back whose comparison reached it; else the last put-back before the next entry held; else
the last put-back), and `later`: while nobody compared, any number of others by the last put-back. An earlier statement
beyond today's last is a mistake and counts for nothing.
A lacking entry is NAMED where a row here names it (`namedByRows`), or a filing the caller may see stands by it.

Each table of src/tables.ts, and whether `namedByRows` reads it:

| Table | In | Why |
|---|---|---|
| `placed` | yes | the entry, what it was signed as, and its filing |
| `answered` | yes | a disclosure |
| `let_in` | yes | a deletion |
| `reasons`, `expunged`, `under_hold` | yes, of kind `let_in` | `which` is `<case>#<entry>` of a deletion; each may be read into the copy after `let_in` was |
| `told_held` | yes | a deletion |
| `told_published` | yes, twice | `removal` `<case>#<entry>` is a deletion; `number` of a row with `is_entry` carries a copy: it lists a filing or is a disclosure, which isn't told, but quotes nothing, takes nothing back and isn't final |
| `under_way` | no | a copy put back keeps of it only what is public there, so the entry is held or the row is gone |
| `carried`, `sessions` | no | by the placing's id alone, with no number; `carried` never leaves |
| `numbers` | no | the last number an owner said, which may be mistyped and is said again; `entriesLacking` goes by it |
| `told_cited` | no | names an edition, no entry |
| `conflicts`, `kept` | no | name no entry, and never leave |


| Kind | Asked by | HELD, no row | LACKING, named | LACKING, not named | Not compared | Ends |
|---|---|---|---|---|---|---|
| listed (a filing) | docketOwes, To-do, prepareEntry | one alone that fits: listed. Else mayBeListedAs | listed, not owed; told at preparing | mayBeListedAs, for one filed by then and of which no later entry is known | notAllNamed | it is listed or declined; the entry is taken back; compared |
| quoted (an edition) | docketOwes, To-do, prepareEntry | known by its text | mayBeListedAs (the row doesn't say which edition) | the same, for one published by then | notAllNamed | it is quoted; the entry is taken back; compared |
| disclosed (conflict, late) | docketOwes, undisclosedOf, To-do | mayBeDisclosed, for what was raised by then | answered: disclosed. A disclosure with no `answered`: mayBeDisclosed | mayBeDisclosed | mayBeDisclosed | it is answered; the entry is taken back; compared |
| taken back (what an entry listed, quoted, disclosed) | docketOwes, To-do | known by its text | a taking back: untold | untold `taken_back` while an entry before it stands | untold (the To-do is `numbers`) | each entry before it is taken back (again); compared |
| untold | docketOwes, To-do | - | - | `taken_back`; a lost edition: the other two, as before | the same | as above |

More than 100 lacking: the last 100 are named and notAllNamed is true.
Floor: the last entry k known to have done the thing (held, or named here), whether it was taken back since or not, rules out
every entry before k, since k's signer was told of those. The entry that takes k back is no floor: a lacking one may have taken
k back first, and another done it again. The first lacking entry after k stays in doubt too: a copy taken before an earlier
put-back knows nothing of that, where the thing was still owed and could be signed. A disclosure k that answered several
conflicts whose other side its signer couldn't see is no floor, since they were told of all together.
Every kind takes its floor so: `listing` and its unnamed entries held (max of the entry taken back and the one named), `quoting`
and `disclosing` (`after`), each for held and lacking alike.
`lacksTarget`: LACKING, not named (as far as the owner may see): true. LACKING, named: false. HELD: false.
A filing's instant is when it was filed (readFiling's history), not FilingDue.since, which restarts (T7).

Taking back a lacking entry: public-docket takes it where compared and the number is within what was found, not taken back
already. Its kind and edition are unknown: the text names the newest edition. docket-signing refuses one its rows show to
be final, and one that slice/docket says a filing stands by, since that package reads the taking back from the entry itself
and would never owe the filing again.

Code: src/unsure.ts (was unnamed.ts) is the one place. Its first question is putBackAt.
