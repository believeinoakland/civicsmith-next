# What `access` leaves

## Met

- `kernel/credentials`, "A sign-in that says whether the device is the member's own or a shared one": `signIn` takes `computer`, and the server ends the session by it. The page of `ui/shell` doesn't say it yet (below).
- What `notices-2` asks of `kernel/authority`, `substrate/policies` (`releasePolicy`) and `substrate/organisations` (`expunge`): an act declares that it asks for the password (`kernel/ops`, `asksPassword`), and one that can never be undone always does, with no change to its package. So the changes of `intake/capture`, `intake/sources` and `intake/fetch` on `claude/notices-2-intake` wait for this one's merge alone.

## Owed by others

- `ui/shell`: (1) send the password beside the arguments (`Asked.password`) for each act whose description says `asksPassword`, and ask it in the dialog without a screen saying so: of `always` at once, of `by_arguments` once the act is refused `password_required`; today it is asked only where a screen says `password`, and put among the arguments. Until then no such act can be done from a page. (2) Give `sign_in` its `computer`, `own` or `shared`, on a screen that signs in and as a locked page is opened again (`#unlock` in `src/start.ts`, always `own`); left out, the server takes the computer for a shared one. (3) `frictionOf` cites `t6q5xx`, whose notice `n1mr4janj` asks the same. (4) `pageHtml` names a referrer policy of its own, `same-origin`, which overrides the `no-referrer` the program sends.
- `ui/signing`, `ui/entry` and the screen of a member's account, when they are written: the list (`signIns`, `endSignIn`), and the sentence on add-ons (`screen.add-ons.warning`) as somebody joins and before publishing.
- `slice/case-signing`, when it gets its code: publishing is declared irreversible, so the door asks for the password, and its contract also takes one among the arguments of the act and a `confirmPassword`. Take both out, or the member gives it twice.
- `slice/ai-accounts`: connecting an AI account takes the password among its arguments, by `confirmPassword`. It works; it could declare `asksPassword` in its place, with its next change.
- `slice/projects`, `slice/understanding`, `slice/action` and every other package without code: a test that asks one of its acts that can never be undone at the door registers a check of passwords (`registerPasswordCheck`) and gives one.
