# Findings, roster-names (probes p1.ts, p2.ts, p3.ts beside this file; view FIRST unless said; "before" = the merge base)

V1 defect. staff-roster.ts organizationOf. A heading is refused where surnameFirst() is non-null, which is also so where the shape only opens the line. "Planning, Building and Code Enforcement Department", "Parks, Recreation Commission", "Parks, Recreation and Youth Development" above "Staff Roster" (or as first line; roster and chart alike) gave the organization before and now give null. "Oakland, California" too, though in place of a name of an organisation it is ambiguous. Contract: null only "where the document states none"; the function's own comment says only "a lone name, printed surname first".
V2 defect. Same test misses surnames of several words: first line "Van Dyke, Dick" or "Garcia Lopez, Maria" is given as the organization, against the same comment; mayBeLongSurname exists and isn't used.
V3 defect. unread and whole lines newly tell addresses and phones: "1234 Broadway, Apt 5", "1234 Broadway", "5550101", "Fax 5550101", "Tel 555 01 01", "0958" (rest of a cut number) in unread; "Birch, Bo, 1234 Broadway, Apt 5" as a row. None was told before. intake/acquisition keeps the whole reading. UnreadLine "without its contact points"; "A contact point is never read"; vkn739.
V4 defect. "District 5: Elm, Di", "Council Member: Birch, Bo", "Planning: Birch, Bo", "Members: Birch, Bo; Cedar, Cy": no row, not in whole, only unread, where "District 5: Di Elm" is a row; a roster so printed throughout reads 0 rows and below_floor.
V5 defect. Name then unit: "Birch, Bo, Planning Department" gives no row and isn't counted; whole roster of them reads 0 rows. Kind-of-unit guard runs first. "Birch, Bo, Planning" is a row.
V6 defect. Given name or surname that is a phrase word: "Birch, A., Director", "Birch, I., Director", "Birch, June, Director", "Birch, April", "Birch, Will, Director", "May, Theresa, Director": no row.
V7 defect. Lower-case particle joined: "al-Rashid, Omar, Director", "d'Angelo, Ann, Director": no row; directory gives "al-Rashid, Omar Ali" the name "Omar Ali" grade C, against tables.ts comment and the contract.
V8 gap. "Van Dyke, Dick" is name_not_divided ("opens with a name"), and counts as a name in detection always; the directory says may_be_surname_first of the same line.
V9 defect. "Roster of Member Cities" + five "City, California 94612": was below_floor, now match certain. selfNamed is "never sufficient alone".
V10 gap. Five "Planning, Finance Director" lines: was below_floor, now likely roster; with a comma, unit pairs are given as names.
V11 gap. "Bo Birch, Director" -> "Birch, Bo, Director": delisted + item_added, though the later roster prints the name; possibly_delisted only looks at whole/unread lines.
V12 gap. Chart: "Bo Birch, Director" -> "Birch, Bo Director": holder Bo Birch -> null, though the later reading's unread holds the name.
V13 gap. Title-case prose: the exemption covers the whole matched opening, not only an initial "A": "Roads, Bridges And Sidewalks", "Approve, Adopt The Budget" now rows.
V14 gap. "Chair: Garcia Lopez, Maria Elena" gives two names, each with the title Chair; the line may be one name surname first.
V15 gap. contract says such a line counts as a name "only where"; "Garcia, Maria Elena Director" is counted paired and named by the span "Maria Elena".

After the account was read:
A1 defect. Technical decision 4 (a word in capitals after the comma is a degree): directory "Van Dyke, DICK" gives the name "Van Dyke" grade C, a surname alone, the flaw the second commit set out to mend.
A2 gap. Technical decision 4: "Van Dyke, Dick" kept as name_not_divided / titles_not_divided on a roster: see V8; the tradeoff lets the meaning of the contract's codes fail.
