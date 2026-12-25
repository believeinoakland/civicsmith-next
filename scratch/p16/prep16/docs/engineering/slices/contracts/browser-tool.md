# Civicsmith's own browser tool: the contract, its choices and what it asks of others

Package `tool/browser-capture`, canon entry `s614wy`, implementing `qpt20g`. Bob put it in the first build (harvest map §6 item 359). It is always optional: a saved file, dropped in, does the same for everyone. 22 December 2026.

## How it works

1. **Once for each team.** On their team's Civicsmith, the member presses the tool in the browser's toolbar. It shows the site's address, says that any site can claim to be a Civicsmith, and keeps the address if they press again. Teams already kept are shown beside it.
2. **On a page.** They press the tool. It opens its own page and shows the address and title, what is taken, what is left, what it costs them, and their team with its address. Nothing has been taken yet.
3. **One act.** They press "give". The tool opens the team's page in a new tab, makes the copy, and hands it to that tab once the member is signed in there.
4. **On the team's page.** They see what came, answer what any upload asks, and file it. Until then it is only in that tab's memory. It enters as received material.

The copy goes from tab to tab inside the browser. The tool sends it nowhere else. All it asks of the network is the source again, for a file or for a page's pictures and styles. It asks nothing of the team's server, so it needs no sign-in of its own and holds no secret. A thief of the tool's stored data learns which teams' addresses are kept, and nothing more.

## What the browsers allow

Read 22 December 2026. **This session's network does not allow `developer.chrome.com`, `developer.mozilla.org` or `extensionworkshop.com`.** Mozilla's pages were read in the repositories they are published from. Google's were read in the repository of its old documentation site, last changed on 5 December 2023; its current pages were **not** opened, and each claim marked † is to be read again there before the build. Apple's and Microsoft's were read at their own addresses.

| Claim | Page |
|---|---|
| `activeTab` gives access to the one tab, on a press, with no warning at installation, and only to frames of the page's own origin. It ends when the tab goes elsewhere: in Chrome at another origin, in Firefox and Safari at another document | [MDN, activeTab][at]; [Chrome][cat]† |
| In Chrome `activeTab` also lets a tool reach other tabs of the same origin, and its cookies if it asks for `cookies`. The tool runs only in the pressed tab and asks for no `cookies` | [MDN, activeTab][at] |
| Safari takes the press as the grant and does not ask again for that page | [MDN, activeTab][at]; [Apple, permissions][ap] |
| Firefox lets no tool into its PDF viewer or reader view | [MDN, content scripts][cs] |
| An answer from a script must be JSON in Chrome | [MDN, executeScript][ex] |
| `postMessage` delivers only to the origin named | [MDN, postMessage][pm] |
| An opened page keeps its opener only if its `Cross-Origin-Opener-Policy` is `unsafe-none` | [MDN, COOP][co] |
| A browser sends a `SameSite=Strict` cookie only with requests that start on the same site | [MDN, Set-Cookie][sc] |
| A manifest can name sites that may message a tool only by listing them, and Firefox has no such key | [MDN data, externally_connectable][ec] |
| `incognito: not_allowed` works in Chrome, Edge and Firefox, and not in Safari | [MDN data, incognito][in] |
| Saving a page through the browser (`pageCapture`) exists in Chrome and Edge only | [MDN data, permissions][pd] |
| Firefox gives each installation a random origin | [MDN, Chrome incompatibilities][ci] |
| MDN's data for browser tools has no row for Chrome on Android. It lists Firefox for Android and Safari on iOS | [MDN data, scripting][sd] |
| Google asks for the narrowest permissions and none for later; broad site access lengthens review; every update is reviewed; most took under a day in early 2021; a one-time fee registers a publisher | [permissions][gp]†, [review][gr]†, [register][gg]† |
| Mozilla must sign every tool, in its store or not; it takes up to 24 hours, or longer by hand; it can review at any time, and block a tool so that nobody can run it | [signing][ms], [blocking][mb] |
| Mozilla: no code from outside; data sent must be declared; one clear press can count as consent, but only for a tool in Mozilla's own store, for what the person acted on and nothing more, and a reviewer may still ask for express consent. The manifest's own declaration (`toolManifest`) meets the general rule either way | [policies][mp] (6.2.1, 6.2.2.2), [consent][mc] |
| Microsoft: certification takes up to seven business days; no code from outside; updates only through its store; a tool "must not reference other browsers"; hiding one leaves it with those who have it; it must have a clear, current privacy policy that speaks mainly of Edge and not of other browsers | [publishing][ep], [policies][el] (1.5.1, 1.5.2) |
| Google: a tool that handles what a page holds or where a person browses must publish a privacy policy, even if everything stays on the device | [privacy][gv]†, [user data][gu]† (3, 5, 14) |
| A new permission: Chrome turns the tool off until the member accepts, for one that brings a warning only; in Firefox a member who declines keeps the older release, which goes on working | [permission warnings][gw]†; [request the right permissions][mr] |
| Apple: a Safari tool ships inside an app, by a member of the Apple Developer Program, after review. On a Mac it may also be signed, notarized and given out directly | [Apple, distributing][ad] |

**Tried here,** with Chrome for Testing 159 and a throwaway tool (not in the repository):
- A tool's page with no permission for any site opened a page by `window.open`, heard its message, and handed it 8 MiB addressed to its origin. The page saw a `chrome-extension:` sender. This is what the whole design rests on.
- With `Cross-Origin-Opener-Policy: same-origin` on that page, the two were parted and nothing passed.
- A script in a tab showing a PDF read the file from its own address. The server had said not to store it, and was asked a second time. That try used a permission for the site in place of a real press.
- The tool's script could not read a shown picture of another host, by fetching it or by drawing it, nor that host's style rules. The tool's own page could not fetch them either. (Tried by the blind check.)
- `/give` with no opener policy, then a sign-in page with `same-origin`, then `/give` again: the two windows were parted for good. With no policy on either, they stayed joined. (Blind check.)
- A window that went to another origin still reads as open, and its address can't be read. The opened page could send the tool's tab to another address. (Blind check.)
- A page saved as MHTML kept hidden text and comments. It left out typed values and passwords, hidden fields and scripts. It was saved through the browser's debugging interface, not through `pageCapture`.

- With the built tool, installed by its own manifest and pressed by its toolbar button: `activeTab` alone let it read the page, a closed part of it included, and a PDF of 5 MB, and hand both over. The browser's own pages were closed to it. This is the package's own test (`test/pressed.test.ts`).

**Not tried:** the same in Firefox, Safari and Edge. If one of them parts the two windows, the member sees `team_silent` and can save the copy and drop it in. The way round it is a permission for the team's one site, asked for when the team is kept. It would change `TOOL_PERMISSIONS` and `ToolHost` alone.

## Choices, with tradeoffs

1. **Tab to tab, not to the team's server** (`ync1qf`). *Cost:* a second tab and a second press, on the team's page. That page has to ask what every upload asks in any case.
2. **No permission for any site, even the team's.** *Cost:* the team's pages can't tell whether the tool is installed, so they mention it and never open it.
3. **The team is known by the address the member kept, and nothing else.** With several teams none is chosen beforehand. *Cost:* if a team's address lapses and a stranger takes it, the tool would open the stranger's page. The member would see no team they know there. Pinning the team's public key would close this, for a signed answer at every giving; it can be added to the exchange as a new version.
4. **A web page is copied as shown, not as sent.** One HTML file, which `found/formats` already reads. The same in every browser. *Cost:* it is made by the tool, so it is never the same bytes as Civicsmith's own fetch, and says so at its head. *Cost:* pictures a page keeps on another host are often missing, which is ordinary on large sites. The member is told before they act, and how many afterwards. Styles are kept as the browser worked them out. Reading those pictures would take a permission for every site. Chrome's own MHTML was the other way, and has the pictures: it is one browser family, a further permission, and it keeps hidden text and comments.
5. **What a page hides is left out and counted.** A page can carry an account's details in a closed menu. Hidden is judged by how the browser lays the page out (`LeftOutKind`). *Cost:* a member opens a folded section before pressing. *Limit:* words of the colour of their background, or covered by something else, count as shown, so a page can put words in the copy that the member did not see. The copy keeps their colour and place.
6. **Every field is emptied, not only passwords.** Any part of a page that can be typed in counts as a field, so an unsent message stays behind. *Cost:* a form's filled-in values, or a document open in an online editor, are brought as a saved file or picture.
7. **A file is read again at its address, from the browser's own copy where it has one.** No browser hands a tool the bytes a tab shows. *Cost:* the source may see a second request. It may also answer with another file of the same type: a report renewed each day, or what a form led to. The tool can't tell, so the member is told both beforehand.
8. **Capture's own limits, shown beforehand, and 100 MiB at most**, since the copy is in memory in two tabs. Only archives may be larger for capture, and browsers download those and don't show them. *Cost:* the limits are written here a second time (`largestOf`), so the build holds a test that they equal `CAPTURE_LIMITS`.
9. **Off in private windows.** What is done there is not meant to be linked with an account. *Cost:* a member who reads in private windows saves the file.
10. **The team's page cannot tell Civicsmith's tool from another.** Firefox gives no fixed origin to check. *Cost:* another tool the member installed could offer them a file. They would see it before filing, and it earns no more than any upload.
11. **Both sides in one package,** so an exchange cannot be read two ways. *Cost:* the interface imports a `tool/` package.
12. **Types from `intake/fetch`,** so a new cost there does not compile here until it is shown. *Cost:* the build must take types only, and the entry binds fetch's `readPublicAddress`.
13. **An address fetch would refuse is refused before the member acts,** by fetch's own reading. `intake/fetch` now takes `http`, so such a page can be given, and the member is told beforehand that the connection was unprotected (`connection_unprotected`).
14. **A page that claims to be a Civicsmith can still be given.** Keeping it is offered beside giving it, so no site escapes by carrying the mark. *Cost:* one more thing on the tool's page.
15. **Before a second team is kept, those already kept are always shown.** A look-alike name can't be found reliably by comparing. *Cost:* the member has to read them.
16. **The page the tool opens can send the tool's own tab elsewhere,** as any opened window can. It matters only where a kept address is in other hands (choice 3): the giving ends, and a stranger's page may stand where the tool's was. Its address shows it is not the tool. Closing this would mean opening the page with no link back, and then nothing could be handed over.
17. **The tool lets its copy go as soon as the team's page has it.** *Cost:* a member who reloads or closes that page before filing gives the page again.

## Updating and withdrawing

- **Each store updates the tool by itself.** It fetches no code and never looks for a new version. No release of Civicsmith waits for a store, and no tool release waits for Civicsmith. The two agree on a version when they meet (`TOOL_PROTOCOLS`).
- **A new permission is never added in passing.** In Chrome one that brings a warning turns the tool off until the member accepts it. In Firefox a member who doesn't accept stays on the older release.
- **A faulty release** is replaced in the stores. `TOOL_OLDEST` rises in the next Civicsmith release, after which teams that have updated take nothing from the old one. *Limit:* a team that has not updated still does.
- **Withdrawing it altogether:** a last release that only says how to save a file, then the listings are taken down. Hiding a listing alone leaves the tool with those who have it.
- **A store that refuses, delays or removes it** costs that browser's members the shortcut only.

## What others must change

As first asked. What `kernel/provenance`, `intake/fetch` and `intake/capture` owed is done, and joined here: a copy received carries `CopyStated` and the address as `judgeOwnBrowserAddress` answers it. What is still owed is in the build's report ([`../port/s-browser-tool-port.md`](../port/s-browser-tool-port.md)).

| Who | What |
|---|---|
| `kernel/provenance`, then `intake/fetch` and `intake/capture` | `OwnBrowser`, `HandOver` and `Arrival` should carry three things the member's browser states: the kind of copy (`as_sent` or `as_shown`), when it was taken by that device's clock, and what was left out. A reader ought to know that a page was put together in the member's browser, and when. Until then only a page's own head says so, and for a file nothing does |
| `intake/fetch` | *Done on landing:* `beginOwnBrowserFetch`'s comment says that nothing is opened where the tool already holds the copy. `began` is then when the member filed it, which can be long after the copy was taken: that is why the stated time above is needed beside it |
| `intake/fetch` | `beginOwnBrowserFetch` refuses `http` (`address_not_https`), though `f79d4s` now takes a site that offers nothing else. It owes the same here: such an address accepted, and the connection stated as unprotected. The tool then adds that to its costs |
| `intake/fetch` | A way to ask whether `beginOwnBrowserFetch` would take an address without beginning anything, the team's own hosts included. `ReceivingHost.takesAddress` needs it. Until then the page binds `readPublicAddress` and its own origin, and another of the team's hosts is refused only at filing |
| `intake/capture` | Nothing else. A file from the tool is an ordinary `own_browser` upload with `means: "browser_tool"`. The page opens the ticket when the member files, so its hour is never short |
| `ui/shell` | A page at `/give`, closed to framing, with `Cross-Origin-Opener-Policy: unsafe-none`. *Recommended:* a member signs in on it without leaving it, so that no other page needs that policy. Otherwise every page signing in passes through needs it too, in the same tab, or the browser parts the two windows for good. The exchange begins again each time the page loads. A session has to be found by a tab that another origin opened: its first request carries no `SameSite=Strict` cookie, and tab storage is empty. Every page carries `civicsmith-team` |
| `ui/screens` | The page that shows `ReceivingView`: who is signed in; everything the tool states, as text; a view of the copy with no scripts and no requests; fetch's three costs; the upload's questions; and that closing or reloading the page before filing loses the copy |
| A new edge package | The tool's entry, its own pages, the bound words, and a package for each store. It needs its entry and a name (*recommended:* `app/browser-tool`). Edge's words name no other browser |
| `edge/words` | `ToolWords`, and the words of the team's page |
| The canon | Beside `qpt20g`: that the tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields. The contract is the only place that says so now |

## What a member would meet

**Settled** by the canon or by Bob:
1. The tool is optional, and a saved file always works (`qpt20g`, item 359).
2. One press for each page. The assistant can suggest it and never starts it (`qpt20g`).
3. The costs are shown before they act (`qpt20g`).
4. The copy has the grade of received material, whatever the tool states (`w3w457`, `hdyjxk`).
5. They must be signed in to their team, and state what any upload states (`tyq3dm`, `170x29`).
6. *Not settled, a session's reading alone:* material from the tool can't be limited to projects, as anything fetched in their own browser can't. Neither the canon (`72kdx3`) nor Bob says it: item 310 speaks only of material "fetched from a public source".

**Decided** by this session under Bob's delegation, each with its cost above:

7. They press twice: "give" in the tool, and "file" on the team's page.
8. They first show the tool their team, by pressing it on the team's site. With several teams they choose each time.
9. Of a web page, hidden parts, fields and drafts, scripts, other origins' frames, sound and video are left out, with a count. Some pictures may be missing, and are counted too.
10. All the words the page shows are taken, their own name included, and the page's whole address. A file is taken whole, with whatever is filled in or hidden in it. They are told before.
11. Nothing over 100 MiB, or 50 MiB for a picture. The limit is shown before.
12. Not in private windows, not on files of their own device, not on the browser's own pages, and not on their only team's own pages. In Firefox, not on a PDF: they save it and drop it in.
13. Chrome, Edge, Firefox (Android too) and Safari (iPhone and iPad too). Not Chrome on Android, whose members save the file.
14. If the team's page falls silent for a minute, the copy takes more than ten minutes, or nobody signs in for half an hour, the tool stops, and offers to save the copy if it has one.
15. A tool older than their team takes from is refused, with what to do.
16. The tool's page must stay open until the copy is handed over. Closing it ends the giving. The team's page must stay open until they file.

**Truly Bob's**, for the coordinator to raise (written for him in `FOR-BOB-browser-tool.md`):

17. **In whose name is the tool published, and who holds the stores' accounts?** Google, Mozilla, Microsoft and Apple each publish under a named account. Google asks a one-time fee and Apple a membership. Whoever holds the accounts can send an update to everyone who has the tool, so they matter as much as the key that signs a release. *Recommended:* the same organization that signs Civicsmith's releases, with two people able to reach each account. Kind: information only he holds. Entry: `qpt20g`. The code does not wait for it; the first submission to a store does.

    The same answer settles who publishes, keeps current and answers for the tool's **privacy policy**. Microsoft and Google require one. *Recommended:* the same organization, one policy text, with Edge's listing speaking mainly of Edge.

[at]: https://github.com/mdn/content/blob/main/files/en-us/mozilla/add-ons/webextensions/activetab_permission/index.md
[cs]: https://github.com/mdn/content/blob/main/files/en-us/mozilla/add-ons/webextensions/content_scripts/index.md
[ex]: https://github.com/mdn/content/blob/main/files/en-us/mozilla/add-ons/webextensions/api/scripting/executescript/index.md
[pm]: https://github.com/mdn/content/blob/main/files/en-us/web/api/window/postmessage/index.md
[co]: https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/headers/cross-origin-opener-policy/index.md
[sc]: https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/headers/set-cookie/index.md
[ci]: https://github.com/mdn/content/blob/main/files/en-us/mozilla/add-ons/webextensions/chrome_incompatibilities/index.md
[ec]: https://github.com/mdn/browser-compat-data/blob/main/webextensions/manifest/externally_connectable.json
[in]: https://github.com/mdn/browser-compat-data/blob/main/webextensions/manifest/incognito.json
[pd]: https://github.com/mdn/browser-compat-data/blob/main/webextensions/manifest/permissions.json
[sd]: https://github.com/mdn/browser-compat-data/blob/main/webextensions/api/scripting.json
[cat]: https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/docs/extensions/mv3/manifest/activeTab/index.md
[gp]: https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/docs/webstore/program-policies/permissions/index.md
[gr]: https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/docs/webstore/review-process/index.md
[gv]: https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/docs/webstore/program-policies/privacy/index.md
[gu]: https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/docs/webstore/program-policies/user-data-faq/index.md
[gw]: https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/docs/extensions/mv3/permission_warnings/index.md
[mr]: https://github.com/mozilla/extension-workshop/blob/master/src/content/documentation/develop/request-the-right-permissions.md
[gg]: https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/docs/webstore/register/index.md
[ms]: https://github.com/mozilla/extension-workshop/blob/master/src/content/documentation/publish/signing-and-distribution-overview.md
[mb]: https://github.com/mozilla/extension-workshop/blob/master/src/content/documentation/publish/add-ons-blocking-process.md
[mp]: https://github.com/mozilla/extension-workshop/blob/master/src/content/documentation/publish/add-on-policies.md
[mc]: https://github.com/mozilla/extension-workshop/blob/master/src/content/documentation/develop/firefox-builtin-data-consent.md
[ep]: https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension
[el]: https://learn.microsoft.com/en-us/legal/microsoft-edge/extensions/developer-policies
[ap]: https://developer.apple.com/documentation/safariservices/managing-safari-web-extension-permissions
[ad]: https://developer.apple.com/documentation/safariservices/distributing-your-safari-web-extension
