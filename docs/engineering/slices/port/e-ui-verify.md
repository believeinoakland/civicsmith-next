# `ui/shell`, verified

23 December 2026, at 32f9d26e. Read against the canon, `contract.ts` and the task. Read: every entry `ui/shell` and `ui/assets` cite, and the four standards. The package's own tests were not run. The probes are a copy of its test page with one more screen, run in Chromium over its test program, and small scripts in Node; they are in the scratchpad, `e-ui/verify/p`.

**Checked and in order:** all 88 screens of the canon stand in the survey, `ch7f9n` as the shell's own without its key; the 242 citations in the two packages carry their entries' titles as far as they were compared (five in `ui/assets` weren't); no old ids, no TODOs, no SQL; no clock or randomness of its own; the addresses and forms are those of `app/plane` on its branch.

**Not checked:** `ui/feed`'s contract beyond its listing; the look against the old files, but by the assets' own tests as read; a real screen reader; the survey's op lists, op by op.

## V1, defect

`packages/ui/shell/src/start.ts:294 (and :216, :314-318)`

A member can't sign in on a device whose last activity is older than the away time. `#signedIn` calls `#active(true)` while `#me` is still null, and `#active` returns at once then, so the old time stays; `#whoIsHere` finds the member away and signs them out again. It repeats at every attempt: whoever signs out in the evening can't get in the next morning, until the site's storage is cleared.

*Evidence.* Probe: `civicsmith:active` one hour old, then signing in from the first page. The requests were sign_in, own_facts, sign_out, own_facts, and the page stayed `front`. No test signs in with an old time.

*Breaks.* cagrsg; contract `startInterface` (Away from the device), `ActOptions.signs`

## V2, defect

`packages/ui/shell/src/start.ts:216-221`

If `sign_out` is refused or unanswered when a page is opened after its member was away, `#whoIsHere` signs out and calls itself with no wait and no end, and floods the program.

*Evidence.* Probe: `sign_out` answering `failed`, own_facts still answering: 382 sign_out requests in 1.5 seconds. The page never gets past loading.

*Breaks.* kr2j97; contract `startInterface`

## V3, defect

`packages/ui/shell/src/start.ts:209-214`

A program that refuses `own_facts` for a cause of its own (`being_put_back`, `not_started`, `failed`) is taken to say that nobody is signed in. The member is sent to the first page and shown the sign-in form, is not told why, and nothing is asked again, though the words of these codes say that the page asks every 30 seconds. `offered` refused is taken as no act at all.

*Evidence.* Probe: own_facts answering `being_put_back` at /app/thing/one: the address became `/`, the sign-in fields were shown, own_facts was asked once although the test clock ran 500 times faster.

*Breaks.* 9yzbj1, ch7f9n; contract `Reading`, `ProgramCode`

## V4, defect

`packages/ui/shell/src/acts.ts:141-150, 478; src/instance.ts:135`

The receipt of an act that changes whether it can be done again is never seen. After the act the needs are read again; where they now refuse it, or no longer list it, `draw` returns the refusal or nothing in place of the button, and the receipt and the items refused hang on that button. This is the usual case for an act that ends something (retired already, closed already). The member who has just succeeded reads only `Refused`.

*Evidence.* Probe: a terminal act whose needs refuse it once it is done: receipt absent, refusal shown.

*Breaks.* ne7r9a, 33xz5s, c9w4tj; contract `act` (four beats)

## V5, defect

`packages/ui/shell/src/instance.ts:135-138`

After every act, and after unlocking, the answers of `needs` are deleted and not kept while they are asked again. Every act with a target leaves the page until the program answers, with its receipt and any open form of another act, and comes back as a new element. The keyboard's focus falls to the page's body.

*Evidence.* Probe: a MutationObserver saw the buttons absent after one act, and `document.activeElement` was BODY afterwards. If the second answer never comes, they stay away.

*Breaks.* contract `Reading` (`While something is asked again its last value stands`); y353p0, 3y9hax, n7xh77

## V6, defect

`packages/ui/shell/src/acts.ts:376-379`

Escape or Cancel while an act is working forgets that it is working. The button is ready again though the first request is under way, so the member can send it twice, and is led to think that they stopped it.

*Evidence.* Probe: a terminal act not yet answered, Escape, opened and confirmed again: `aria-busy` was gone, and two requests were sent.

*Breaks.* 3y9hax; contract `act` (`a second press does nothing`)

## V7, defect

`packages/ui/shell/src/acts.ts:134`

An act's standing is held by op, `on` and label alone. Two buttons of one op that has no target, such as one in each open row's panel, share one standing: pressing one opens both, a reason typed for one stands in the other, and an act for good done on one disables both. Their fields have the same ids. The contract says nothing of it and nothing throws. 85 op declarations have `target: null`.

*Evidence.* Probe: two acts of one reasoned op with different `args`: one press opened two forms with the id `act-shared_act-screen-shell-pick-reason`.

*Breaks.* 05dwjr, be8w1b, h3ek58; contract `ActOptions`

## V8, defect

`packages/ui/shell/src/start.ts:508-515; src/instance.ts:120`

While the page is locked, what was unanswered is still asked again. The session has been ended, so the answer says so, `#over` runs, and the locked page with all that was typed is thrown away. Any answer of that kind still on its way when the page locks does the same.

*Evidence.* Probe: a reading unanswered, 31 minutes away, 30 seconds more: the lock was gone and the page was `front`.

*Breaks.* cagrsg; contract (`the password brings it back as it was, with what was typed`)

## V9, defect

`packages/ui/shell/src/reach.ts:26`

`look` never refuses an authored op. The contract promises that one given here throws as it is asked. It is posted instead, so a screen that evades or mistakes the type writes to the record just by being drawn.

*Evidence.* Probe: `look(create_project)` in a screen's `asks`, with the op offered as authored: posted to /api/ask as the view was read. The only test is a type error.

*Breaks.* contract `look`; skfwwy, 33xz5s

## V10, defect

`packages/ui/shell/src/frame.ts:310`

The band's explanation is the same for every band. On a draft shared for review, whose band says who outside can read it, it says `Your team's Civicsmith shows this to nobody outside`, which is false. On another team's case it is wrong too.

*Evidence.* Probe: band `review`, `Shared with Ann outside`; its explanation holds the sentence.

*Breaks.* wr2gex, gyreax, 0wgzgq

## V11, gap

packages/ui/shell/src/frame.ts:310 (`screen.shell.not-public-means`)

The same explanation tells every member of the court order. `gyreax` puts it there; `6skcb0` gives each team's administrator the choice whether members are told, at joining and at a first act. How the two stand together is not said in the notes, and no part of `InterfaceParts` carries the choice.

*Evidence.* `InterfaceParts` has no such ask; the notes name the court notice only as owed by kernel/instance.

*Breaks.* gyreax, 6skcb0

## V12, defect

`packages/ui/shell/src/given.ts:60-66`

A draft that arrives after the member has begun to type turns their words into the machine's. The field keeps the member's text, draws it dashed under the draft's label, and `typed` answers blank, so the act says that nothing was written.

*Evidence.* Probe: typed `My own words`, then drawn with `draft` and `starts`: class `cs-draft`, value `My own words`, `typed()` = "".

*Breaks.* g0dss1, 00kyqw; contract `FieldOptions`

## V13, defect

`packages/ui/shell/src/given.ts:215, 322`

The filter for what is undetermined can't be turned off once nothing is undetermined. Its button is drawn only while some row is; when the last is settled the filter still holds, and the table shows its headings and no row, as if it were empty.

*Evidence.* Probe: filter on, then the same rows with none undetermined: no `tr` in the body and no button.

*Breaks.* 05dwjr, 9yzbj1

## V14, defect

`packages/ui/shell/src/given.ts:95-106`

A file chosen is kept after its field is drawn anew (a lock, a panel closed and opened), but the field then says that no file is chosen. The act still sends the file, unseen.

*Evidence.* Probe: a file chosen, locked, unlocked: `files.length` is 0; `given.file` still answers it, since `#files` is untouched. Parts and folds the member opened are closed too.

*Breaks.* vdg0d2; contract `field`, `startInterface` (`as it was`)

## V15, defect

`packages/ui/shell/src/acts.ts:376; src/frame.ts:264; src/start.ts:487`

The keyboard's focus is lost whenever something closes: an act's dialog or reason form (Escape, Cancel, or done) and the member's menu. It falls to the page's body and not to the button that opened it.

*Evidence.* Probe: Escape in an act's dialog: `document.activeElement` is BODY.

*Breaks.* n7xh77 (WCAG 2.4.3), zngj89

## V16, defect

`packages/ui/shell/src/start.ts:822-828`

With one act's dialog open, opening another further down does not bring the keyboard into it. Only the first `[data-first]` of the page is looked at, and it was entered already. A screen reader isn't told of the second dialog.

*Evidence.* Probe: two dialogs open: the focus stayed on the second act's button.

*Breaks.* n7xh77; contract `act`

## V17, defect

`packages/ui/shell/src/tips.ts:112`

An explanation opened by the keyboard closes at once where reaching its element scrolls the page, since any scroll closes it.

*Evidence.* Probe: Tab to a button out of view: hidden after 50 ms and after 400 ms. The same with a button in view: shown.

*Breaks.* zngj89, az6zqv, 75ds8y

## V18, gap

`packages/ui/shell/src/tips.ts:95`

By touch, no button, link, field or summary ever explains itself: a tap closes explanations there. A member on a phone can't learn what an act that runs at once does before pressing it, what its weight means, or what a tab or a named thing is.

*Evidence.* Probe: a tap on a weighed button: the box stayed hidden. The notes don't name it.

*Breaks.* zngj89, 4fd37n, zwsd4k, 95p2xs, 6214yv

## V19, defect

`packages/ui/shell/src/acts.ts:415-422`

A dry run that is refused, fails or isn't answered is passed over in silence, and so is one still on its way. The dialog looks the same as when nothing would be refused. It is run once, as the dialog opens: where `args` said that something was missing, it is never run after the member gives it.

*Evidence.* Probe: dry run answering `failed`: the dialog says nothing of it.

*Breaks.* 33xz5s, 26aehp, v00sb1, 9yzbj1

## V20, gap

`packages/ui/shell/src/acts.ts:139-141, 164`

Where what an act needs can't be read (`failed`, or any refusal but the two that pass), the act is absent, nothing says why, and it isn't asked again.

*Evidence.* Probe: `needs` answering `failed`: no button, no word, asked once.

*Breaks.* 9yzbj1, 2g6e7b

## V21, defect

`packages/ui/shell/src/instance.ts:103-105`

`taken` gives a stale value. Two asks with the same request count as the same, and the value kept is what the earlier function made. A screen whose function turns on its memory (a filter, a page) doesn't change when the member changes it.

*Evidence.* Probe: `taken(look(list), (v) => v.filter((n) => n > memory.least))`: after `remember({ least: 2 })` the value is still [1,2,3].

*Breaks.* contract `taken`, `ScreenView.remember`

## V22, defect

`packages/ui/shell/src/address.ts:71-77, 40`

`/app/question` and `/app/question/:subject` are not found to clash, though both open `/app/question`. Which one opens is decided by the order they were declared in, and the screen about one thing opens with no subject.

*Evidence.* Probe: with the `:subject` screen declared first, `/app/question` opened it.

*Breaks.* contract `startInterface` (`two ... one address ... are a defect, and throw`), `Screen.at`

## V23, defect

packages/ui/shell/src/kit/marks.ts (`undetermined`)

A reason that is there but says nothing is taken: `undetermined(together())` and `undetermined(written(""))` don't throw, and draw `Undetermined, ` with nothing after it.

*Evidence.* Probe: neither threw. The test tries only null and empty lists.

*Breaks.* k5yf9r; contract `undetermined`

## V24, defect

`packages/ui/shell/src/given.ts:278`

A row's name that is a `thing`, which is the usual case, is drawn as a link inside the button that opens the row's panel. A press does both, and neither is right by keyboard or for a screen reader. The button has no explanation of its own.

*Evidence.* Probe: `<button class="mk-open"><a>`. The nesting test uses plain names.

*Breaks.* 7nyfjr, 05dwjr, 95p2xs, n7xh77

## V25, gap

packages/ui/shell/src/given.ts:200-300; contract.ts (`Column`, `TableOptions`)

An undetermined cell can't open its row's panel at that item: nothing in the contract says which cell is undetermined. On a phone the headings that sort are hidden from sight and still take the keyboard's focus.

*Evidence.* No such part in `Column`; `thead` gets the class `sr` on a phone.

*Breaks.* 05dwjr, n7xh77

## V26, gap

`packages/ui/shell/src/given.ts:77-87, 148-160`

Two things a screen reader isn't told: that a field holds a draft and whose (the label isn't tied to the field), and the help of a set of choices (not tied to its fieldset).

*Evidence.* Probe: the drafted field has no `aria-describedby`.

*Breaks.* 00kyqw, n7xh77

## V27, gap

`packages/ui/shell/src/start.ts:235-238; contract.ts:690`

The assistant's panel is never told what it stands beside. It is made with an address of two nulls and `Panel` has no other way in, so `ui/ai` can't tell which question or document the member asks about.

*Evidence.* `nowhere` is passed to both panels; a guide is told only the screen's id, not what it is about.

*Breaks.* 5em39g, jyarfw

## V28, gap

`packages/ui/shell/contract.ts:543`

An act that signs can't be made with this contract. `args` answers at once, while a browser signs only through a promise; `signCase` takes the signatures and the password together. The words `Your key signs it` stand on a dialog that has no way to have the key sign.

*Evidence.* `ActOptions.args` is synchronous; `ActOptions.bytes` too.

*Breaks.* cg6zej, 9exrp4; survey's `ui/signing`; slice/case-signing `signCase`

## V29, gap

packages/ui/shell/contract.ts (`ActOptions`)

A large file can't be sent in parts. One press sends one op, `then` can send none, and `look` is not for authored ops, so `begin_upload`, each `put_upload_part` and `finish_upload` would each need a press. The shell's own words send the member to Add, `which sends a large file in parts`.

*Evidence.* No item of the contract sends an op but a pressed `act`.

*Breaks.* y550ez, 3hdj5a; survey `ui/intake`

## V30, gap

`packages/ui/shell/src/device.ts; contract.ts:639`

Nothing can set the language or the sounds. The device keeps both and the shell reads both, but no line sets them and no contract item lets a settings screen do so, or set the theme and the pace. `Your account` can't be built as the canon has it.

*Evidence.* No `set("language"`, or `set("sounds"`, in src. The test writes localStorage by hand.

*Breaks.* xydv97, 4v1g1z, 5eypw9, 6214yv, va8h7j

## V31, gap

`packages/ui/shell/src/start.ts:216-221, 333`

On a member's own device the session is ended at 30 minutes and not locked, so a page closed or reloaded after that asks for the handle and password again and what was typed is gone. The canon keeps an own device signed in, locked at 30 minutes and signed out after 12 hours, and the old interface showed the locked page again. This changes a flow Bob approved. The notes list it as a choice of the session and say that nothing is his.

*Evidence.* contracts/ui-shell.md, choice 5; survey section 4, 1; old browser.mjs `SESSION_LOCKED`. Where `sign_out` isn't answered, the page still says `your session was ended`.

*Breaks.* cagrsg; the task (`raise with him only what must change what he approved`)

## V32, defect

`packages/ui/shell/src/frame.ts:341`

The screen a place leads to has itself in its own path: the home's path reads `Home › Home`, the first a link to the page the member is on.

*Evidence.* Probe: `.mk-crumbs` on /app. The test of the path uses a screen whose title differs from its place's and accepts it.

*Breaks.* fgyexd, 95p2xs

## V33, gap

`packages/ui/shell/src/frame.ts:484`

The team's logo is not drawn on its public pages, only in the working masthead.

*Evidence.* Probe: a team with a logo, signed out: no image in the head.

*Breaks.* nasjdn

## V34, gap

`packages/ui/shell/src/frame.ts:160`

`Made with Civicsmith` is no link. The canon has it lead to a short page saying what Civicsmith is.

*Evidence.* Probe: a `span`. The notes don't name it.

*Breaks.* vd97x0

## V35, gap

`packages/ui/shell/src/kit/marks.ts:36-60, 217-243`

A grade's explanation holds only the letter it has, not its scale's full ladder with the item placed on it. A reached step given no `how` explains nothing, and nothing asks the screen for it. The code cites the entry above the ladder alone.

*Evidence.* `GRADE_READING[given.letter]` is the only step said.

*Breaks.* a3z71f, b19vyf

## V36, gap

`packages/ui/shell/src/weight.ts:44-53`

The list of refusals that say `not yours` lacks codes that mean just that: `not_joined_participant`, `not_a_contributor`, `not_yours`, `not_its_author`, `not_the_author`. A member who isn't in the project is shown a refusal in place of an act that should be absent.

*Evidence.* Their doc comments: substrate/analysis:1424, substrate/money:1307, substrate/organisations:1640, kernel/authority:1020, kernel/credentials:818, slice/guides:425, substrate/ties:426.

*Breaks.* ey2qg5, 4vtfh4

## V37, gap

`packages/ui/shell/src/frame.ts:171, 172, 403`

The shell looks for screens by three ids it never tells anyone of: `account`, `group-identity`, `more`. A screen package that names its screen otherwise loses the link, or on a phone the fifth tab, with no error.

*Evidence.* The ids are not in contract.ts or in the form a screen package keeps.

*Breaks.* xh1y8s, svzte0

## V38, gap

`packages/ui/shell/src/start.ts:303-307, 374`

A browser that refuses storage is provided for in `Device` but not here: `sessionStorage` is read bare, and throws while an address is opened or a member signs in.

*Evidence.* By reading; not run.

*Breaks.* contract `startInterface`; device.ts's own comment

## V39, gap

`packages/ui/shell/src/tips.ts:34-39`

Closing an explanation only hides its box. What it said (a name's card, a grade's reason) stays in the page after a lock, a signing out or a session's end, though the page is said to hold nothing of the member's then.

*Evidence.* By reading: `box.hidden = true` and nothing emptied. The test of the lock reads the page with no explanation opened before.

*Breaks.* cagrsg; start.ts's own comment on `#over`

## V40, standard

`packages/ui/shell/contract.ts:350-374`

`OpRef` is a name with a type put on it, and cites the rule that forbids just that: `each take the provider's typed handle as a required parameter, never a name`. The reason (the size of the program) is in the notes, but a settled entry was departed from with no question raised and no change to the canon.

*Evidence.* contracts/ui-shell.md, choice 2; port report, decided 2.

*Breaks.* rzqj80

## V41, standard

`packages/ui/shell/test/shell.test.ts:562`

A test checks the English of a keyed word: `2 picked` is `screen.shell.held`.

*Evidence.* A change of that wording fails it.

*Breaks.* jfr22y

## V42, standard

`packages/ui/shell/src/view.ts:2, 53`

The head comment names a file that doesn't exist (`resolve.ts`; it is `drawn.ts`), and the type `Needs` is used by nothing.

*Evidence.* grep.

*Breaks.* 253mer

## V43, gap

`packages/ui/shell/test/`

Promises with no test: `fileAddress`; `dataAt`; `part`; `machineWork`; `recreated`; `hunch`, `tension`, `changed`, `itemClass`; `nextSteps`, `storyInBrief`, `people`, `activity`; `forWidth`; the `published` and `setup` frames; `phone: "larger"`; signing in on a shared device; `needs` refused; closing an act while it works; a receipt after the needs change; two acts of one op; the question put after a month.

*Evidence.* Searched for by name in test/.

*Breaks.* contract.ts; 2nzkzj
