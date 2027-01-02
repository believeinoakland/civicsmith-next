`slice/action` is written whole from its contract, in the split of the packages over 100 KB (harvest map §6 items 525, 528 and 529, wave 14). It stands over `slice/action-keeping`.

## What it does

- Starts an action, from nothing, from a plan's option or from a step, and judges a start before it is made by the one judge (`judgeStated`).
- Changes it, one thing at a time, with the member's reason where one is needed; moves it; keeps what it promises and what it rests on.
- Records what was sent, its receipt, what came back, and that nothing came; takes an entry back; lays a reply out claim by claim; marks pressure; links what arose; opens a question from an action or an entry.
- Ties a reply to the step its action was started for, and unties it when it is taken back.
- Raises one item where a determination under an action has moved. Expunges its words, and the copies that other packages hold.
- `app/plane` starts it; `edge/words` has its words.
- Judges what a records request seeks in its own transaction, by `progressionOf` of `substrate/calendar`, so `changeIn` takes a change of `seeks` as `changeAction` does. `fl22-a.md` loses its point on this package.
- Mends a flaw of `slice/action-keeping` (`n7sxsedpa`): an office that was corrected is judged by the one it reads as alone, so that no venue or law of an office that it isn't is offered as its own. One case shows it.
- Offers a kind of action for the office spoken to (`flb2-foia.md`, "Must act"): the venue and the records laws that are for its body, those of another body's left out, and where that can't be told, why. A request to a federal agency has its own law's stages; a petition goes by the request it follows, not by the court.

## How it was checked

Its cases run over worlds of the packages beneath. A blind check read it against its contract; its nine findings and three asides are mended, with cases where a behaviour changed but for two. No case shows, in this package, that a partner the member may not see stays though its role was expunged (the keeper's case shows the write it rests on). Nor does one show this: a determination of which one norm is withheld can be taken off a list by a member who sees the rest; the tests' worlds have no limited norm, so that rests on reading the code. `pnpm typecheck` passed whole, and `pnpm check` of `slice/action`, before the last merge of `main` (at 923), which had no conflict. After it `pnpm check` passed for `app/plane`, `edge/words` and `slice/action-keeping`, the packages that both sides or this branch changed since; the rest is `ci`'s.

## Contract changes, and who must act

- `slice/action` `armActions`, new -> `slice/action-dates`: `recordReceived` calls it once its transaction has committed.
- `slice/action` `ActionStart` gains `citing` and `lastDeparture` -> `slice/action-dates`, `slice/litigation-holds`: their tests' worlds give them. `app/plane` is met here.
- `slice/action` `actionKinds`, `judgeStated`: a kind is a `KindOffered`, with `level`, `laws` and a `venue` that may say why it isn't told -> `slice/action-dates`: `beforeStarting` answers it so.
- `slice/action` `ReasonedChange`: `laws` takes a law by its key (`LawKept`) -> `slice/action-dates`: a proposal of `laws` can name one so.
- `slice/action` `ContactUnknown`, `SentAsked`, `receivedIn`, `ACTION_MAX` -> none: their words alone.

## Technical decisions (harvest map §6)

**slice/action, as it is built** (a session, under Bob's delegation, items 208 and 243). (a) A member who restates a list keeps in it what they may not see, told by what each entry names; the bound (`ACTION_MAX`) counts only what they state, since a refusal would tell how much is hidden. *Tradeoff:* an action can hold more in all than the bound. (b) A law of the same level and citation as one on the list is that law and keeps its key, and one whose citation was expunged stays by its key. (c) A letter is recorded with whoever signed it, though they have left the team. (d) Another package that records a reply in its own transaction arms by `armActions`. *Tradeoff:* a caller that forgets leaves the reply to the next firing. (e) A project, a matter and a question named by `linkArisen` arise from a reply alone; `askFromAction` takes any entry that stands. *Reading.* (f) A member links a project only where they take part in both. *Tradeoff:* one who sees the other and hasn't joined it asks somebody who has. *Reading.* (g) A day is refused as `day_malformed` only where it lies wholly ahead, or is none, so a receipt dated before its sending is taken. *Tradeoff:* a slip stays until somebody corrects it. (h) One item stands for an action, led by the first determination that moved. (i) The product of a step is the entry, not its document, since a reply may be held by an account alone. (j) A law is offered by the office's level and never put on an action by itself; a member may state one that wasn't offered. Where no office is given, what is for some bodies alone isn't named as everybody's.

## Left open

- `found/jurisdictions` ties a kind to an office by the name of its venue alone; only the order of the kinds suffers.
- The rest is on [the unit's page](docs/engineering/slices/port/owed/w14-action.md).

Known faults of what this branch adds: none. One of `main` shows through it, and is named under "Notices" (`ntx0e1d8n`).

## Notices

- Closed by this: `nn8yq0343` (a reply taken back is no longer a step's product), `nbce22kt2` (`ACTION_ITEMS` raises for a determination that moved), `n2sknbf4z` (a kind's venue and laws are offered for the office's level), `n7sxsedpa` (above).
- `ntx0e1d8n`, on `dueDate` of `substrate/calendar`, stays open. Its second part is true of `levelOf` in `slice/action-keeping` too, as on `main`: an office named by its body alone, "Finance Department", is taken for Oakland's, so its level, and with it the venue and laws offered here, may be another city's. The notice asks that both packages change together, the other half being on `claude/sm-b3-cal`. By what a body's name tells whose it is isn't settled: "Oakland City Council" has `within` in its entry as "Finance Department" does. So it isn't mended here.
- On `slice/action`, of pieces that are packages of their own now, so not touched here: `slice/litigation-holds` has `nzpr2d8jd`, `ndrs78cyg`, `nrc1mh7ag`, `n0kawkytq`, `nmqkbtvdv`, `nneeqyyyj`; `slice/action-dates` has `nk3xv3mer`, `na19nd85d`, `n6bf59vwn`. `n90awym4h` closes when all four have done their shares; this one's is done.
- `n4fh9ga3g`, on `EntryShown`: that an entry names the copy that took a sent document's place waits for `intake/withholding` to say how a document gives way.
- On `app/plane`: `nskt0cra0` waits for `claude/sm-22-j`; `n05sr445d`, `neghax7v9` and `nyadcsz8p` give what they name to the keeper of the holds, `slice/litigation-holds`, which has no code on `main` yet.
- Every other that `canon notices --below` names is on a package beneath that this branch only uses, and is its own job's.

Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
