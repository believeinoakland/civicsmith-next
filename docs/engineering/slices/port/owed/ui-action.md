# `ui/action`

Seven of its eight screens: the Action dashboard, Start an action, Request records, Start and send, Action, Litigation hold and Hold notice. The eighth, Brief counsel, waits for the code of `slice/counsel-packets`.

## Met

- `ui/shell`, or each screen that draws a non-public act: the court notice, by `told_of_court`, over each act of these seven screens that is met first here.
- The screens, in this order: `ui/action`, all but Brief counsel.
- The screens: that an immediate disclosure request's first words stand at the top of the page. The line that a records request begins with by itself stands above everything else in its file, and is shown first on the page; the label of a starter template no lawyer has reviewed is there since Start and send.
- `ui/action`: the kind `action` opens at `/app/action/<action>`, so its names in Find are links. The kind `litigation_hold` opens at `/app/litigation-hold/<hold>`. The kind `plan` is `ui/matter`'s.
- `ui/projects` had, of `ui/action`: Project has its actions and records requests, with starting one; its dashboard, whose move each action is, with its next date, and the way to it from an item of the feed.
- `ui/home` had, of `ui/action`: Action's name leads to `/app/actions`; "An action" is among the places of "What happened?"; the queue leads to the text approved and not sent, to an action, and to a hold or a threat that waits.

## Owed by others

- `slice/action-keeping` `KindShown`: the name of a kind that a profile gives (`label`), raised as a flaw notice. Until then such a kind is shown by its key, with its underscores as spaces.

## Owes

- Brief counsel (`n7d7y9`) at `/app/brief-counsel/<project | action | packet>`: `slice/counsel-packets`, whose code on `claude/six-counsel-packets` rests on the contract of `slice/filings` on `claude/six-filings`, and doesn't type-check over the one here. With it, a way there from an action of the third tier, from a letter that offers a packet, and from a legal threat; and its row in this package's entry of the canon (`ntnpmt`).
- Of `slice/litigation-holds`: removing the words of a hold, of recorded pressure or of why none was needed (`expungeFromHolds`), which the canon gives to no act of Litigation hold.
- Litigation hold, a case prepared for publication: it is called "A case", since no list gives the title of one prepared.
- Help me write this, on Litigation hold and Hold notice: as below.
- Help me write this, on Start an action, on Action, on Start and send and on Request records: `slice/assistant`, with `ui/ai`.
- "Show me how" beside the headings: `ui/wizards`, by `Guide.walks`.
- Eight weeks of work beside the dashboard's numbers: no op gives them.
- What the ops used here offer, and the canon gives to no act of these screens, so that it is built nowhere: of `slice/action`, starting an action for a step of a question's work (`forStep`), and copying other offices as it is started, which the action's page does after.
- Of `slice/action`, on the page of an action: what a records request seeks (`changeAction` with `seeks`) is shown and can be taken up as a proposal, and has no form; a project or a question that stands already is linked to a reply (`linkArisen`) nowhere; the profile's status of a reply (`decided.status`) is shown and never asked, since no op lists them.
- Of `slice/action-dates`: a proposal can be taken up as it stands, and not edited in place; a member changes the same by hand and sets it aside.
- Of `slice/filings`: removing words of a letter, a template, an approval or a review for good (`expungeFromFilings`), which the canon gives to no act of Start and send; checking a member's own words (`checkOwnWords`), which is their hidden project's; and pointing sentences out as a member (`proposeForFilings`), since a member says it of the sentence itself.
- Of `slice/filings`: which other documents may still hold a passage taken out of a letter (`passageElsewhere`), once that field of `claude/six-filings` is on main, beside that the letter was sent; and `texts` reads there with fingerprints that may be `null`, which this package takes already.
- Of `slice/action-dates`: the date of the next stage is put on the action by an act of its own after the sending is recorded, and not in the same act (`next` of `SentWithNext`).
- Start and send, where a sentence is to cite a finding that no determination under the action rests on: no op lists a project's findings by their editions, so such a finding is cited once a determination rests on it.
- "How a records request works" beside the laws of a request: whichever package draws that page of Help (`kchttq`).
- What a jurisdiction profile holds as help for records requests (`records_help`: the portal's address, the faster request, the reasons for more time) is given by no op, so Request records says of it only what the laws, the dates, the venue, the templates and the procedure guide of the kind give.
- Of `slice/guides`: the reviews of a guide, and writing one.
- What the design draws and no op gives: the profile's fact about a motion to strike beside a legal threat, with "Draft a rule your profile lacks"; and the passage of a meeting's minutes that records the team's comment.

## Must act

- `ui/action` * -> none: the package is new.
- `ui/projects` * -> none: its contract is unchanged.
- `ui/home` * -> none: its contract is unchanged.
