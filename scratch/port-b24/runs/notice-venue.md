What goes wrong: a profile says which kind of action is brought to which office only by the name of the kind's venue. `slice/action` (`src/kinds.ts`) therefore offers first the kinds whose venue's name is the name of the office spoken to. A name doesn't tell whose an office is (pull request 927: only the profile's entry it was made from, `seededOffice`, does): another place's office of the same name gets the kinds of the team's own place first, and an office that is a venue under a slightly other name gets none first.

What it breaks: `3c0nw4`. Only the order in which kinds are offered suffers: the venue and the laws of a kind go by the level of the office's body (`kindForOffice`).

What to do: a venue that is one of the profile's offices says which, by role and body as its entry in `counterparties` does; the check of a profile refuses one that names no such entry; `slice/action` compares that with the entry the office was made from, profile and all, read for the office that `officeReadAs` answers. A venue that is no office of the profile (a portal, a court it doesn't list) says none, and puts no kind first.

How sure: read in the code on main, 26 December 2026, after pull request 928 told of it; no run was made.
