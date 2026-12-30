# What is asked of the assistant in analysis, and of the calendar by it

29 December 2026. It answers `nbxh6a7e9` and `n7bb45kqx`, and rests on `vq7txc`, `fahg3b`, `72p2gr` and `6kg9g3`, and on items [1128](../../../harvest/rulings/1128.md) (Bob's) and [1144](../../../harvest/rulings/1144.md) (pull request 1154).

## 1. A member asks for work in analysis: `askForAnalysis` of `substrate/analysis-proposals`

| | |
|---|---|
| **What** | One of three: a recipe for a question in the member's words, from the tables, documents, money facts and calculations they chose; what the columns of one table hold; where the table is in one file and what its columns are called; or what one remark on a spreadsheet means. The second and third are one kind of work, `analysis_table` |
| **By whom** | A member in their own session, with suggestions on for their own account. The assistant never asks |
| **In whose sight** | The member's, and that of the run that would do it: a run sees the project it is over and what is open to everybody. So the member names the project, or none. What they see and the run wouldn't is refused at once, and nothing is paid for a look at what stays hidden. What is kept from AI is refused as it is handed over, since the member may do the work themselves |
| **Refused** | Suggestions off (`suggestions_off`: "You have not switched on the assistant's suggestions."); a recipe from nothing (`nothing_chosen`); over 200 things (`too_many`); something not there for the member (`table_unknown`, `input_unknown`, `capture_unknown`, `workbook_unknown`, `finding_unknown`, `project_unknown`), or held back (`document_not_in_use`); something the run couldn't read (`out_of_reach`); a question that is empty, too long, or holds a telephone number or a street address |
| **Written** | Nothing here. The request goes to the member first, who does the work or starts the assistant on it. It names each thing by its id or key, with the document of a table or a file, since in this work the assistant looks for nothing |
| **Asked again** | As it is handed over (`handOverJudge` of `app/plane`): suggestions still on, and all of it still there for the run |

**Buttons,** all on Calculation: "Ask how to work it out", with the member's question, on a table, a trail and a calculation, and where one begins, where they choose the table and the document; "Ask what its columns hold" on a table; "Ask where the table is" in the form that reads one in; "Ask what this means" on each remark. Each says that the request comes to the member. What comes back changes nothing until a member takes it up.

An answer of the assistant's may offer this act by name (`OFFERED`).

## 2. The assistant asks for a due date: `workOutDeadline` of `substrate/calendar`

`proposeDeadline` counts the date already, but its answer is made for a page, and tells whether nothing has passed. It would take 6.6 KB of each call of an AI. So the assistant is given another look over the same count, with four arguments.

| | |
|---|---|
| **What** | The day something falls due by a rule of the places chosen, counted from a day or an event; or a day stated already, with no rule. And how that stands to a day: the one named, or today where none is |
| **By whom** | The assistant in a run, and any member. In the sight of the call: an event it may not see is `event_unknown` |
| **Answered** | Each day whole, `YYYY-MM-DD`: the day due, or the first and last it may be; the day counted from; how much was counted, and whether of every day or of business days; the day it is judged on; and `before`, `on_the_day`, `after`, `nothing_owed` or `undetermined`, said by the program. Where the rule allows more time, the later day beside it with how many days that is and of which kind, and undetermined where it can't be counted. Whether the calendar was confirmed |
| **Refused** | A rule, event or office that isn't there; a day that is none |
| **Written** | Nothing. "After" says that the day is over, never that something was late or a rule broken |
| **Which parts** | Asking, explaining a rule, and checking |

*Tradeoff:* an AI knows a rule only by the key that a duty or an action it read names; the list of the places' rules stays a member's. So where nothing held names the rule, it can judge a day stated, and leaves the count open.

No screen changes: How this date was worked out has its own.
