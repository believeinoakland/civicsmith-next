# br-route-4: what is left
Pull request open (its number is in findings.md), read blind and mended, not merged. #1239; it holds origin/main as of 753692057.

For part 3 (beside the button):
- `asked_of_thing({ of: { kind, id } })` of ui/feed answers the open requests about a thing, newest first (`AskedShown`): `item` (the to-do's id, which every act takes), `request`, `by`, `at`, `says`, `over`, `words`, `taken`, `with`, `mayTake`, `run` (its own member's alone), `handed`.
- `kind` and `id` are those of the item's subject: a letter's request stands under its action, a table's under its document. A thing that has no page of its own goes by the names of `about` in app/plane src/asked.ts, and `id` is then the work's kind where nothing is named.
- `with: null` with `taken: true`: say that another member has it. (Where that would tell of a hidden project, the request isn't in the answer at all.) `with: null` with `taken: false`: nobody who can act on it has it.
- Offer `take_asked` where `mayTake`; `start_assistant_on`, `forward_asked`, `let_go_asked` as the queue does (`forward_asked` only to a member who is in a project it concerns, as is whoever passes it on); `expunge_asked_words` to `by` alone. Its answer now has `others`: members whose runs hold a copy, each of whom removes their own.
- What answers a request is found by asking each package's open proposals by `request`.
- A request that concerns no project is told to others only there. Until part 3 nobody but its asker meets it.
- `screen.bias.asked` and `asked-says` still say "in your queue", which holds until another takes it.

Not built: a word to the asker in the queue that somebody took it (the canon has it leave their list); `take_back_asked` of the paper, dropped with the reason in §4, 7.
