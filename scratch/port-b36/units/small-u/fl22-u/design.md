# nrbh5qnw7: what a copy put back can't know

Two sorts of entry: HELD (public here, no row in `placed`/`answered` says of what) and LACKING (not here).
`slice/public-docket` says which are lacking (`entriesLacking`): runs of numbers, each with the instant by which all of a
run were public (the first put-back whose comparison reached it; else the last put-back before the next entry held; else
the last put-back), and `later`: while nobody compared, any number of others by the last put-back. An earlier statement
beyond today's last is a mistake and counts for nothing.
A lacking entry is NAMED where `placed` or `answered` has a row of it: then what it is is known.

| Kind | Asked by | HELD, no row | LACKING, named | LACKING, not named | Not compared | Ends |
|---|---|---|---|---|---|---|
| listed (a filing) | docketOwes, To-do, prepareEntry | one alone that fits: listed. Else mayBeListedAs | listed, not owed; told at preparing | mayBeListedAs, for one filed by then and of which no later entry is known | notAllNamed | it is listed or declined; the entry is taken back; compared |
| quoted (an edition) | docketOwes, To-do, prepareEntry | known by its text | mayBeListedAs (the row doesn't say which edition) | the same, for one published by then | notAllNamed | it is quoted; the entry is taken back; compared |
| disclosed (conflict, late) | docketOwes, undisclosedOf, To-do | mayBeDisclosed, for what was raised by then | answered: disclosed. A disclosure with no `answered`: mayBeDisclosed | mayBeDisclosed | mayBeDisclosed | it is answered; the entry is taken back; compared |
| taken back (what an entry listed, quoted, disclosed) | docketOwes, To-do | known by its text | a taking back: untold | untold `taken_back` while an entry before it stands | untold (the To-do is `numbers`) | each entry before it is taken back (again); compared |
| untold | docketOwes, To-do | - | - | `taken_back`; a lost edition: the other two, as before | the same | as above |

More than 100 lacking: the last 100 are named and notAllNamed is true.
Floor: what is known of a thing at entry k (its entry taken back by k; its listing named) rules out every entry before k.
A filing's instant is when it was filed (readFiling's history), not FilingDue.since, which restarts (T7).

Taking back a lacking entry: public-docket takes it where compared and the number is within what was found, not taken back
already. Its kind and edition are unknown: the text names the newest edition. docket-signing refuses one its rows show to
be final, and one that slice/docket says a filing stands by, since that package reads the taking back from the entry itself
and would never owe the filing again.

Code: src/unsure.ts (was unnamed.ts) is the one place. Its first question is putBackAt.
