# The screens by which a member finds what is held

## Met

- The screens: some words may stand outside the place where a piece's `wordsWider` is true, and the limit on use (`useLimit`), are said beside each passage marked that Find shows.
- `ui/find`: Find in this, at `/app/find-in/<document>/<project or question>`.
- `ui/find`: Ask, Explore connections and Public registers.
- The screens: the limit on use (`useLimit`) beside every row of a register; that rows brought in for a project become the whole team's; that a page may be short and go on: all said on Public registers.

## Owed by others

- `ui/document`: lead to `/app/find-in/<document>/<within>`, as its drawing has it. A link there is all it takes.
- `ui/projects`: lead to `/app/find-in/<project>`, and to `/app/find/<project>`, which begins with what the project is focused on.
- `ui/subjects`, `ui/question`, `ui/projects`: open the kinds `entity`, `question`, `project`, `action`, `plan`, `observation`. Until then their names here are no links.
- `slice/following`: watching and flagging several at once (`crnvxr` offers both on a picked set). Until then Find offers them for one item picked, a document, a subject or a follow.
- `slice/inquiry`, `slice/action`, `slice/plans`: `registerMarkable` of `slice/following`, for the kinds `question`, `action` and `plan`. Until then a mark on one is refused (`item_unknown`), so Find offers neither watching nor flagging for them; once a kind is registered, `ui/find` adds it to `markedKind` (`src/parts.ts`).
- `slice/inquiry`: citing several things in one act. Until then each document or passage of a held set is cited by a press of its own, under one choice of question and role.
- Nobody's yet: when a member last looked, for "New since you last looked" (`r36beb`). Until then Find offers what changed in the last day, 7 days or 30 days.
- `intake/capture`: who captured a document (as `p11-ui-document.md` has it): the drawing names them on each row.
- `substrate/entities`: in how many documents a subject is named, which the drawing has on its row.
- `substrate/time`: an act for the event found in an agenda or minutes. A match of that kind can be cited and no more. Nor is a date drawn for a member who only asks: `record_dated_facts` takes a question that cites the document, so the form asks for one.
- `substrate/time`, `substrate/money`, `substrate/norms`, `substrate/analysis`, `substrate/organisations`: the types of what their acts take as `unknown` (a date, a period, a party, an issuer, a held state, an extent, a validity). Find in this writes each in the shape the contract answers it in, and no type holds the two together.
- `slice/assistant`, with `ui/ai`: asking in plain words on Ask, its answer with what it looked in, and reading what turns up for a standing question (`read_standing`, which `slice/standing` has). Until then Ask is "Find and count", and no standing question is read by the assistant.
- `slice/registers`: the assisted part (`REGISTERS_WAIT.assisted`). Until then Public registers says that asking across the registers comes later, and offers no act.
- `kernel/dimension`, or `substrate/traverse`: an op that answers the kinds of connection there are, by name and owner. The names of most kinds stand in no type, and some in no comment (`line_<kind>`, `line_holds_<capacity>`, `identity_<claim>`), so Explore connections keeps them by hand, and a kind it lacks can be followed only by following every kind.
- `substrate/money`, `substrate/norms`, `substrate/obligations`: a short name for a fact, a rule and an obligation, by their ids. Until then a chain says "a payment", "a law or a standard" and "something owed".
- `slice/registers`: what was said of how a register a member named is read, whole: `Register` answers its columns, and neither its files, how they are written, nor its key. Until then, correcting one whose columns were described asks for its file to be looked at again and each column said once more, since `correct_register` puts what is said now in place of all of it.
- `kernel/instance`, or `substrate/entities`: a list of the spaces of numbers the active profiles have. Until then a column of numbers in a register a member names is of no space, and "Say whose a number is" isn't offered on its rows (`name_alone`).
- `kernel/authority`: a list of the caller's own projects (as `ui/intake` needs it). Until then a register is brought in for a project only where Public registers was opened from that project (`/app/registers/<project>`).
- `ui/projects`: lead to `/app/registers/<project>`. `ui/question`: lead to `/app/ask/<question>` and `/app/explore/<question>`. `ui/subjects`: lead to `/app/explore/<subject>`.
- `ui/intake`: lead from Add and from Watched addresses to `/app/registers`, as their drawings have it.
- `ui/wizards`: "Keep asking this", which starts at Ask (`2149dt`).

## Owes

- Overlaps with the size of what is shared (`overlaps` of `substrate/ties`): Explore connections shows a shared post as a chain of two steps, without that size.
- On Public registers: a row's earlier versions, an import's earlier readings and the rows of one, taking over what paused because its member left, setting another last day, and removing a row or words (`remove_register_row`, `expunge_register_words`).
- Naming a register: one with several files, or with two names written in parts (a donor's and a candidate's). One file, at an address or in a document, can be named.

- What a table's column holds beyond its type: its role, how it resolves, and how its figures are written (`declare_table`); and of a rule entered from a passage, when it was in force and what it supersedes. Each belongs to the page of a calculation and of a standard.
- A money fact's debt part, balance class, what it buys and concerns, and its fund and account: on the money trail.
- Hits of several parts held in one set: each part's rows are picked and held by themselves.

## Where the screens differ from their drawings

- Find: a search answers part by part, each under its own heading, as the drawing's search "answered by three routes" has it, and not as one mixed list (`h231mb`). The held set stands above the results and not in a strip beneath them, since there may be many parts; the strip of what is picked is under each. "Count" counts what matches (`count_matches`) and opens no calculation. "Cite these together" opens in the held set, and nothing in it is chosen beforehand. What was typed and could not be read, the wider reading, narrowing by a field's values, and what can be typed are the canon's, and are added.
- Find in this: nothing is ticked beforehand (`jszacq`), where the drawing has four kinds ticked. How exact a date is isn't asked: it is read from how the date is written (`4wp6ct`). The fields of a fact begin empty, but for a date and a figure that are what was found itself. "Keep finding this" opens to how often and until when, which the act needs. The assistant's proposals are not in the first release, by the drawing itself.
- Ask: only the drawing without the assistant is built. Each part of the record has its own count (`h231mb`), where the drawing has one row. What is kept asked and what turned up are listed beneath, where the drawing has "Stop asking" alone.
- Find, narrowing by a value: the line to search by then shows the words with it, as `(sewer fund) AND grade:"B"`, so that it is seen, and changed or taken off there.
- Explore connections: "Every connection between them" is headed "Connections found between them", and the screen says what isn't listed, since a walk gives one way on through equal ones and no longer way to what it reached. Nothing is ticked beforehand (`jszacq`), and none ticked follows every kind; the canon's ten kinds are offered, where the drawing has five. "List every connection" and "Find the most direct path" are no buttons: both are shown as soon as there is an end. "Use a preset" is three buttons. "Open a question" stands on each chain. "Keep looking" looks two steps further, since a walk that stopped at its limit can't be gone on with. "Chains that stop at a name the record lacks" are among the others, their end said to have no name. Combined walks and "Ask the assistant to research this" are not in this release, by the drawing itself.
- Public registers: "List the registers your team holds" is no button, since they are listed. The imports stand under what is held. Working out what an import would add comes before it, as the act needs. Naming a register goes on to what its columns hold, without which nothing can be brought in. The number watched, its register and how often are asked in that order.

## Must act

- `ui/shell` * -> none: `foundIn` is new, there to be used. A step of a `graph` may have no grade (`Connection.grade` is `null`), since a hunch has none (`em9qzk`); only `ui/find` draws one.
- `ui/assets` * -> none: one rule for marked words was added.
- `edge/words` * -> none: words were added, and some of this package's own say more exactly what they claim.
