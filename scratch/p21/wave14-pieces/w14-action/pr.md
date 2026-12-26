TITLE: slice/action has its code: starting, changing and moving an action, what was sent and what came back

BEFORE IT IS OPENED: take out this head (three lines), and what has landed since by the pull request of slice/action-keeping, slice/determinations and the others beneath; give `ci`'s and the last merge's facts as they then are.
-----
`slice/action` is written whole from its contract, in the split of the packages over 100 KB (harvest map §6 items 525, 528 and 529, wave 14). It lands after `slice/action-keeping`.

## What it does

- Starts an action, from nothing, from a plan's option or from a step, and judges a start before it is made by the one judge (`judgeStated`).
- Changes it, one thing at a time, with the member's reason where one is needed; moves it; keeps what it promises and what it rests on.
- Records what was sent, its receipt, what came back, and that nothing came; takes an entry back; lays a reply out claim by claim; marks pressure; links what arose; opens a question from an action or an entry.
- Ties a reply to the step its action was started for, and unties it when it is taken back.
- Raises one item where a determination under an action has moved. Expunges its words, and the copies that other packages hold.
- `app/plane` starts it; `edge/words` has its words.

## How it was checked

Its cases run over worlds of the packages beneath. A blind check read it against its contract; its nine findings and three asides are mended, with cases where a behaviour changed but for two. No case shows, in this package, that a partner the member may not see stays though its role was expunged (the keeper's case shows the write it rests on). Nor does one show this: a determination of which one norm is withheld can be taken off a list by a member who sees the rest; the tests' worlds have no limited norm, so that rests on reading the code. After main was merged in, `pnpm typecheck` passed whole, and `pnpm check` of `slice/determinations`, `edge/words` and `app/plane` passed.

## Contract changes, and who must act

- `slice/action` `armActions`, new -> `slice/action-dates`: `recordReceived` calls it once its transaction has committed.
- `slice/action` `ActionStart` gains `citing` and `lastDeparture` -> `slice/action-dates`, `slice/litigation-holds`: their tests' worlds give them. `app/plane` is met here.
- `slice/action` `ReasonedChange`: `laws` takes a law by its key (`LawKept`) -> `slice/action-dates`: a proposal of `laws` can name one so.
- `slice/action` `ContactUnknown`, `SentAsked`, `receivedIn`, `ACTION_MAX` -> none: their words alone.
- `slice/action-keeping` `ActionSays`: a `null` in place of a law's citation or a partner's role leaves what stands -> none: only `slice/action` writes by it.

## Technical decisions (harvest map §6)

**slice/action, as it is built** (a session, under Bob's delegation, items 208 and 243). (a) A member who restates a list keeps in it what they may not see, told by what each entry names; the bound (`ACTION_MAX`) counts only what they state, since a refusal would tell how much is hidden. *Tradeoff:* an action can hold more in all than the bound. (b) A law of the same level and citation as one on the list is that law and keeps its key, and one whose citation was expunged stays by its key. (c) A letter is recorded with whoever signed it, though they have left the team. (d) Another package that records a reply in its own transaction arms by `armActions`. *Tradeoff:* a caller that forgets leaves the reply to the next firing. (e) A project, a matter and a question named by `linkArisen` arise from a reply alone; `askFromAction` takes any entry that stands. *Reading.* (f) A member links a project only where they take part in both. *Tradeoff:* one who sees the other and hasn't joined it asks somebody who has. *Reading.* (g) A day is refused as `day_malformed` only where it lies wholly ahead, or is none, so a receipt dated before its sending is taken. *Tradeoff:* a slip stays until somebody corrects it. (h) One item stands for an action, led by the first determination that moved. (i) The product of a step is the entry, not its document, since a reply may be held by an account alone.

## Left open

- `changeIn` with a change of `seeks`: `substrate/calendar` answers no flow's stages at once, so a flow named there is refused as `progression_unknown`. `changeAction` judges it whole. The coordinator ruled that this waits for `progressionOf` of `substrate/calendar`, and is no finding against this unit. The page says what is needed.
- `found/jurisdictions` ties a kind to an office by the name of its venue alone; only the order of the kinds suffers.
- The rest is on [the unit's page](docs/engineering/slices/port/owed/w14-action.md).

Known faults: the first of these. `changeIn` promises to judge all that `changeAction` does, and can't for `seeks`. The coordinator let it stand until `substrate/calendar` has the item.

## Notices

- Closed by this: `nn8yq0343`, `nbce22kt2`; and `nt86ycmd0`, unless `slice/action-keeping` has closed it.
- On `slice/action`, of pieces that are packages of their own now, so not touched here: `slice/litigation-holds` has `nzpr2d8jd`, `ndrs78cyg`, `nrc1mh7ag`, `n0kawkytq`, `nmqkbtvdv`, `nneeqyyyj`; `slice/action-dates` has `nk3xv3mer`, `na19nd85d`, `n6bf59vwn`; `slice/action-keeping` has `n5w9a03y0`. `n90awym4h` closes when all four have done their shares; this one's is done.
- `nt33ek19d`, on `ActionDeed` of `slice/action-keeping`: the note of a reply's first mark of pressure. It isn't touched here; its user is `slice/litigation-holds`.
- Those on `slice/determinations`, `slice/project-stances`, `slice/inquiry` and the packages beneath them are their own jobs'.

Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
