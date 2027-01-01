# Blind check of the contract of `tool/browser-capture`

22 December 2026, on commit `2d1f9e49`, against the canon, `intake/fetch`, `intake/capture`, `kernel/provenance`, the browsers' and stores' pages the notes cite, and the task. The package has no `src/` and no tests, so no refusal code has a test to judge. Two throwaway probes were run in Chrome for Testing 159 with the three permissions and, in place of a real press, a permission for one local host. The builder's type check was not repeated.

Checked and found sound: each cited title matches the canon; the permissions are the three, with no site; the tool's address to a window is one origin; a reply addressed to the tool's own origin arrives in Chrome; the grade is always received material; Bob's question 17 is his; no old id, `TODO` or foreign SQL; the package order holds.

25 findings: 12 defects, 11 gaps, 2 standards. `defect`: breaks a source, or cannot be kept. `gap`: missing or unstated. `standard`: a departure from the standards.

### V1 (defect)
**Where:** packages/tool/browser-capture/contract.ts:103-105, 88-89, 110; docs/engineering/slices/contracts/browser-tool.md choice 4

`everything_shown` tells the member that everything the page shows is taken, but pictures and styles kept on another host mostly cannot be read. `parts_unread` stands in the list of what is left, so the two lists shown beforehand contradict each other, and the notes never say how often it will happen.

**Evidence:** Probe in Chrome 159: a page on one host showed a picture and a stylesheet from another host that sends no permission for reading. The tool's script in the page got `Failed to fetch` for the picture, `SecurityError` from a canvas and from the style rules; the tool's own origin could not fetch it either, as it asks for no site. Pictures kept on a separate host are ordinary. The notes' choice 4 promises them 'written into it' and never states this cost. Say in `everything_shown` that pictures and styles of other hosts may be missing, state the tradeoff, and say how a style is taken (as computed) where its rules cannot be read.

**Breaks:** the contract's own promise (70-71, 104); qpt20g; the task (what it takes, choices with tradeoffs)

### V2 (defect)
**Where:** docs/engineering/slices/contracts/browser-tool.md 'What others must change', `ui/shell`; packages/tool/browser-capture/contract.ts:237, 446-449

The rule asked of the team's page breaks the giving at sign-in. `unsafe-none` 'on that page alone' plus a sign-in that navigates 'in the same tab' cuts the two windows apart for good if the sign-in page carries a stricter opener policy.

**Evidence:** Probe: `/give` with no policy, then `/signin` with `same-origin`, then back to `/give`: `opener` is null on both later pages and the tool sees the window as closed, so it would end `window_gone`. Between two pages without a policy the opener was kept. MDN's COOP page says the same of navigations. Require the policy on every page the sign-in passes through, or sign-in without leaving `/give`.

**Breaks:** the contract's `sign_in` promise (236-239); MDN, Cross-Origin-Opener-Policy (the page the notes cite)

### V3 (defect)
**Where:** packages/tool/browser-capture/contract.ts:26-28

The contract says `activeTab` is the pressed tab 'until they leave that page', and that the tool 'can read nothing it was not pressed on'. In Chrome and Edge that is untrue of the permission.

**Evidence:** MDN's activeTab page, and row 2 of the notes' own table: Chrome's access lasts across reloads and new pages of the same origin, and reaches other tabs of that origin. What holds the tool to one document is its own restraint (`inPage`, the mark), not the permission. Say what the permission allows and what the tool does.

**Breaks:** MDN, activeTab; the notes' own table; the task (narrowest permissions, no unsupported claim about a browser)

### V4 (defect)
**Where:** packages/tool/browser-capture/contract.ts:374-376, 68, 172-173, 164-165

'What is taken is of the document `before` spoke of, or nothing is' cannot be kept for a file. The file is asked for again, so the source may answer with other bytes of the same type.

**Evidence:** `file_not_read` covers only a refusal, another type, or being led elsewhere. A daily report at a fixed address, or a page reached by a form's POST, gives a different file that passes. The tool cannot compare it with what the tab shows. Say so in the promise, in what the member is told beforehand (`source_may_be_asked_again` says only that the source is asked), and in what the tool states of an `as_sent` copy.

**Breaks:** the contract's own promise; qpt20g (the member states that these bytes came from this address)

### V5 (defect)
**Where:** packages/tool/browser-capture/contract.ts:310-321, 373-375, 53-54

Any page can turn the tool off for itself, by carrying one `civicsmith-team` element. Such a page gives `team_found`, never `before`, and `give` does nothing unless `before` is shown.

**Evidence:** The two views are exclusive and nothing leads from one to the other. A source that does not want to be captured adds one tag, and the member is offered to keep it as a team instead. 'Every page of a team's Civicsmith' carries it too, so another team's page cannot be given either. An `http` page with the mark has no `TeamOrigin`, and what is shown for it is not said. Let the member give such a page, with keeping it as the side offer.

**Breaks:** qpt20g; the task (a page that makes the tool act)

### V6 (defect)
**Where:** packages/tool/browser-capture/contract.ts:261-265, 289-305, 431-434

The tool offers to give pages that the team's page must then refuse. `http` addresses, private hosts, addresses with a user name, and the team's own hosts pass every check here, and are refused only at filing, after the member has been told the costs and the source may have been asked again.

**Evidence:** `CannotTake.no_web_address` lets `http` through. Filing goes by `beginOwnBrowserFetch`, whose `PublicAddress` (fetch contract 233-257) refuses all of these as `address_not_https` or `address_not_public`, and `own_host`. No code of the tool or of the receiving side says so. The canon's `f79d4s` now lets a site that offers only `http` be fetched with the capture marked unprotected; fetch's contract does not yet follow it. Judge the address before `before` is shown, or on the receiving side before the copy is taken, and name in the notes what fetch owes for `http` (that the connection was unprotected must be stated).

**Breaks:** intake/fetch `AddressCode`, `OwnHost`; f79d4s; bva8mf

### V7 (defect)
**Where:** packages/tool/browser-capture/contract.ts:331-336, 276-279, 402-409, 440-443

Endings that are promised cannot be seen through the hosts, and a giving can hang for ever.

**Evidence:** (a) `window_gone` includes the page leaving the team's origin; `TeamWindow` offers only `say` and `closed`. Probe: after the window went to another origin, `closed` was false and its address was unreadable. (b) `team_silent` covers only the first minute; a page that falls silent after `ready` or midway ends nothing. (c) `ReceivingHost` has no clock and no way to know that the tool's window closed, and `ended` has no code for it, so `receiving` stays for ever if the tool's tab closes or crashes. (d) `ToolHost` has no event for its own page closing, though 386 promises that closing it lets the copy go and tells the team. (e) `alone` ('no browser tool opened this page') cannot be told from `waiting` when a website opened it. Give both sides a limit on silence at every stage, with codes.

**Breaks:** the contract's own promises (276-279, 386, 426-427); 19f91f; kr2j97

### V8 (defect)
**Where:** packages/tool/browser-capture/contract.ts:300-301, 94-98, 91

For a file, `before` would tell the member that hidden content, fields and scripts are left out, though a file is taken whole.

**Evidence:** `leaves` is `NeverTaken[]`, `NEVER_TAKEN` is 'every one, in the order shown', and `LeftOut` says 'nothing of `as_sent`'. A PDF's filled form, comments, hidden layers and scripts all go. Nothing says that `leaves` or `takes` depends on `copy`. More is then taken than the member was shown. State the lists for each `CopyKind`.

**Breaks:** qpt20g; n22xc8; the task (more taken than the member was shown)

### V9 (defect)
**Where:** packages/tool/browser-capture/contract.ts:5, packages/tool/browser-capture/CLAUDE.md first paragraph; docs/engineering/slices/contracts/browser-tool.md 'How it works' and choice 7

'It sends nothing over the network' is false: `takePage` asks the source again for a file, with the member's sign-in, and for pictures and styles.

**Evidence:** contract.ts:112-113 and 172-173 say it does. The notes also rest 'needs no sign-in of its own' on the same words. Say that it sends nothing of the copy or of the member to anyone, and asks only the source again.

**Breaks:** the contract against itself; n22xc8

### V10 (defect)
**Where:** packages/tool/browser-capture/contract.ts:121-124, 295-305

The size limit is not shown before the member acts, and the tool's one limit does not follow the canon's kinds.

**Evidence:** 63h1kb, cited here, wants each kind's largest file stated before a file is added; `BeforeGiving` has no limit and no size, so the member learns it by `copy_too_large` after `give`. An archive of 100 to 500 MB is within its kind's limit and is refused; a picture or spreadsheet over 50 MB passes and is refused at filing (`CAPTURE_LIMITS`), after the whole copy has crossed. The notes state the first cost only. Show the limit in `before`, and hold a file to its kind's limit.

**Breaks:** 63h1kb; intake/capture `CAPTURE_LIMITS`

### V11 (defect)
**Where:** packages/tool/browser-capture/contract.ts:380-385, 356-361, 460-481

Failing to write is a bare `false`, with no code and no words, though `ToolWordKey` is called 'every code it can meet'.

**Evidence:** `keepTeam`, `forgetTeam` and `saveCopy` answer `Promise<boolean>`; no key exists for a team not kept or a copy not saved. The false also covers 'nothing to keep' and 'no copy'. The manifest's name and description, 'message keys' (32), are in no list either, so a build with no words for them compiles, against 483-484.

**Breaks:** 19f91f; xh1y8s

### V12 (defect)
**Where:** docs/engineering/slices/contracts/browser-tool.md 'Updating and withdrawing'; packages/tool/browser-capture/CLAUDE.md 'No permission beyond the three'

The claim that a new permission halts the tool until each member accepts has no page cited, and is wrong for Firefox and for part of Chrome.

**Evidence:** Mozilla's 'Request the right permissions' says that if the person declines, 'the previous version remains installed and available for use'. Google's 'Permission warnings' says the tool is disabled only for a permission that triggers a warning. Correct both places and cite the pages.

**Breaks:** extension-workshop develop/request-the-right-permissions.md; developer.chrome.com mv3/permission_warnings; the task (a claim with no page opened)

### V13 (gap)
**Where:** packages/tool/browser-capture/contract.ts:81-85, 104, 170-172

'Shown' and 'hidden' are not defined, though the whole of what is taken rests on them.

**Evidence:** Nothing says whether text is shown when it is transparent, of size nought, the colour of its background, off the edge, covered, or for screen readers only. A page can so put words into the copy that the member never saw (evidence, and text an AI later reads), or have real content left out. Define the rule and what is done with each case.

**Breaks:** the contract's own promise (170-171); the task (what it takes and leaves)

### V14 (gap)
**Where:** packages/tool/browser-capture/contract.ts:77-80

What counts as a field is not said for areas a person types in that are not form fields.

**Evidence:** Mail and chat drafts are typed in `contenteditable` areas and in custom elements. 'Whatever its kind' reads as covering them; `everything_shown` reads as taking them. An unsent draft would go to the team or not by the builder's guess. Decide and say it.

**Breaks:** packages/tool/browser-capture/CLAUDE.md ('What stands in a field never leaves the page'); the task

### V15 (gap)
**Where:** packages/tool/browser-capture/contract.ts:84-85, 104, 170-172

Frames are only half dealt with: what happens to a frame of the same origin is not said, and 'site' is used where the browser's line is the origin.

**Evidence:** `activeTab` reaches 'same-origin frames' only (MDN). A frame of another host of the same site cannot be read but is not 'of another site'. Whether a frame of the same origin is copied, and whether its fields, hidden parts and scripts are treated by the same rules, is not said.

**Breaks:** MDN, activeTab (scope of the access)

### V16 (gap)
**Where:** packages/tool/browser-capture/contract.ts:46, 311-312, 318, 60-62

The warning that a team of the same name is kept at another origin does not say how names are compared or read.

**Evidence:** The name is whatever the page states. A trailing space, an invisible character or a look-alike letter makes it 'different', so `sameName` is empty exactly when a page is imitating a team. No limit on length or on characters that reverse or hide text is given for it. Say how it is cleaned and compared.

**Breaks:** the task (a page saved to the wrong team)

### V17 (gap)
**Where:** packages/tool/browser-capture/contract.ts:149-155, 203-218, 251-254, 361

No bound is put on what a page or another tool can state: title, address, type, team name, file name, protocol list, left-out list.

**Evidence:** A page's title can be many megabytes or hold characters that reverse text, and goes to the screen, the head, the offer and a saved file's name. `Offered.name` promises nothing of path separators, control characters or its ending matching the type. `readToolSays` is not said to refuse an over-long value. The port report itself names this as the likeliest fault. Bound each and say what reads as `not_ours`.

**Breaks:** z4kz1j (data from outside is checked where it enters); 7q4pf8

### V18 (gap)
**Where:** docs/engineering/slices/contracts/browser-tool.md 'What others must change', provenance/fetch/capture row and `intake/fetch` row; packages/tool/browser-capture/contract.ts:213, 431-434

The time the copy was taken is lost from the record, and the time put in its place is wrong.

**Evidence:** The notes have the ticket opened at filing and `began` mean 'when the member filed it'. `OwnBrowser.began` in kernel/provenance is when the member began the fetch. A copy waiting an hour behind a sign-in is recorded as fetched an hour late, after the source was in fact asked. For a file nothing carries `takenAt`, and a page's own head is 'evidence of nothing'. Ask for a stated time beside the kind of copy, and for what was left out.

**Breaks:** kernel/provenance `OwnBrowser`; qpt20g; tkead5 as cited by intake/capture

### V19 (gap)
**Where:** packages/tool/browser-capture/contract.ts:331-336, 353; docs/engineering/slices/contracts/browser-tool.md choice 3

The page the tool opens can send the tool's own tab elsewhere, and neither the contract nor the notes says so.

**Evidence:** Probe: the opened page set `opener.location` and the tool's tab went to that page's look-alike of the tool. It ends the giving and puts a stranger's page where the member expects the tool. It needs a kept team's address to be in other hands, the case choice 3 already admits. State it as a cost and a limit of design 1.

**Breaks:** the task (a page that makes the tool act)

### V20 (gap)
**Where:** packages/tool/browser-capture/contract.ts:196-229, 373-381, 453-455

What happens when the team's page loads again is not said.

**Evidence:** Signing in that navigates (as the notes ask) makes a new page that says `here` a second time and never calls `signedInNow`. `give` is spent, the page takes 'one only', and messages carry nothing that tells one round from another. Whether a second `here` starts the exchange again, before and after an offer, decides whether sign-in works at all.

**Breaks:** the contract's own promise (236-239, 324)

### V21 (gap)
**Where:** packages/tool/browser-capture/contract.ts:326-327, 390-391, 185-187

When the copy is let go after a giving is not said.

**Evidence:** Only `stop` promises it. After `given` up to 100 MiB of the page stays in the tool's world in the source's tab until that tab moves on, and 'nothing of a copy outlasts it' (391) is not kept by any stated act.

**Breaks:** the contract's own promise (390-391)

### V22 (gap)
**Where:** docs/engineering/slices/contracts/browser-tool.md 'What the browsers allow', 'Updating and withdrawing', and 17

The stores' demand for a published privacy policy is left out, though the cited Microsoft page states it.

**Evidence:** Microsoft's developer policies 1.5.1 and 1.5.2 ask for a clear privacy policy, one that 'should primarily refer to the Microsoft Edge browser'. Someone must write, publish and answer for it, so it belongs with question 17. Google's rules on user data were not opened. The Mozilla row on consent also drops its conditions: only for tools in Mozilla's store, limited to what the person acted on, and at the reviewer's discretion.

**Breaks:** learn.microsoft.com developer-policies 1.5.2; Mozilla add-on policies 6.2.2.2; the task (stores)

### V23 (gap)
**Where:** docs/engineering/slices/contracts/browser-tool.md choice 4

The claim that Chrome's MHTML 'keeps hidden text and fields' has no page and no trial behind it.

**Evidence:** The cited `[pd]` page shows only which browsers have `pageCapture`. It is one of the reasons given for rejecting the alternative. Try it, cite a page, or mark it as not checked.

**Breaks:** the task (a claim about a browser with no page opened for it)

### V24 (standard)
**Where:** packages/tool/browser-capture/contract.ts:438-443, 350, 241

Codes are explained in a list inside another item's comment, not on their own declarations.

**Evidence:** The five `ended.why` codes are described together in the comment above the union, and `tool_stopped` and `not_as_offered` have no comment of their own; `closed_to_tools` and `page_gone` are listed again as literals in `inPage`; `tool_too_old` and `no_shared_protocol` are spelled in three places.

**Breaks:** xh1y8s

### V25 (standard)
**Where:** packages/tool/browser-capture/contract.ts:454

One comment line runs to about 160 characters where the file wraps at 120.

**Evidence:** 'It hears only messages of an origin ... one only,' was not wrapped again after an edit.

**Breaks:** vg78jc (one format)
