# Civicsmith's own browser tool: the contract, its choices and what it asks of others

Package `tool/browser-capture`, canon entry `s614wy`, implementing `qpt20g`. Bob put it in the first build (harvest map §6 item 359). It is always optional: a saved file, dropped in, does the same for everyone. 22 December 2026.

## How it works

1. **Once for each team.** On their team's Civicsmith, the member presses the tool in the browser's toolbar. It shows the site's address, says that any site can claim to be a Civicsmith, and keeps the address if they press again.
2. **On a page.** They press the tool. It opens its own page and shows the address and title, what is taken, what is left, what it costs them, and their team with its address. Nothing has been taken yet.
3. **One act.** They press "give". The tool opens the team's page in a new tab, makes the copy, and hands it to that tab once the member is signed in there.
4. **On the team's page.** They see what came, answer what any upload asks, and file it. Until then it is only in that tab's memory. It enters as received material.

The copy goes from tab to tab inside the browser. The tool sends nothing over the network, so it needs no sign-in of its own and holds no secret. A thief of the tool's stored data learns which teams' addresses are kept, and nothing more.

## What the browsers allow

Read 22 December 2026. **This session's network does not allow `developer.chrome.com`, `developer.mozilla.org` or `extensionworkshop.com`.** Mozilla's pages were read in the repositories they are published from. Google's were read in the repository of its old documentation site, last changed on 5 December 2023; its current pages were **not** opened, and each claim marked † is to be read again there before the build. Apple's and Microsoft's were read at their own addresses.

| Claim | Page |
|---|---|
| `activeTab` gives access to the one tab, on a press, with no warning at installation, and not to frames of other sites. It ends when the tab goes elsewhere: in Chrome at another origin, in Firefox and Safari at another document | [MDN, activeTab][at]; [Chrome][cat]† |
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
| Mozilla: no code from outside; data sent must be declared; a tool sending only what one clear press asks for counts that press as consent | [policies][mp], [consent][mc] |
| Microsoft: certification takes up to seven business days; no code from outside; updates only through its store; a tool "must not reference other browsers"; hiding one leaves it with those who have it | [publishing][ep], [policies][el] |
| Apple: a Safari tool ships inside an app, by a member of the Apple Developer Program, after review. On a Mac it may also be signed, notarized and given out directly | [Apple, distributing][ad] |

**Tried here,** with Chrome for Testing 159 and a throwaway tool (not in the repository):
- A tool's page with no permission for any site opened a page by `window.open`, heard its message, and handed it 8 MiB addressed to its origin. The page saw a `chrome-extension:` sender. This is what the whole design rests on.
- With `Cross-Origin-Opener-Policy: same-origin` on that page, the two were parted and nothing passed.
- A script in a tab showing a PDF read the file from its own address. The server had said not to store it, and was asked a second time. That try used a permission for the site in place of a real press.

**Not tried:** the same handing over in Firefox, Safari and Edge, and a real press of the toolbar button. If one of them parts the two windows, the member sees `team_silent` and can save the copy and drop it in. The way round it is a permission for the team's one site, asked for when the team is kept. It would change `TOOL_PERMISSIONS` and `ToolHost` alone.

## Choices, with tradeoffs

1. **Tab to tab, not to the team's server** (`ync1qf`). *Cost:* a second tab and a second press, on the team's page. That page has to ask what every upload asks in any case.
2. **No permission for any site, even the team's.** *Cost:* the team's pages can't tell whether the tool is installed, so they mention it and never open it.
3. **The team is known by the address the member kept, and nothing else.** With several teams none is chosen beforehand. *Cost:* if a team's address lapses and a stranger takes it, the tool would open the stranger's page. The member would see no team they know there. Pinning the team's public key would close this, for a signed answer at every giving; it can be added to the exchange as a new version.
4. **A web page is copied as shown, not as sent.** One HTML file, which `found/formats` already reads. The same in every browser. *Cost:* it is made by the tool, so it is never the same bytes as Civicsmith's own fetch, and says so at its head. Chrome's own MHTML was the other way: one browser family, a further permission, and it keeps hidden text and fields.
5. **What a page hides is left out and counted.** A page can carry an account's details in a closed menu. *Cost:* a member opens a folded section before pressing.
6. **Every field is emptied, not only passwords.** *Cost:* a form's filled-in values, where they are the evidence, are brought as a saved page or picture.
7. **A file is read again at its address, from the browser's own copy where it has one.** No browser hands a tool the bytes a tab shows. *Cost:* the source may see a second request, which the member is told beforehand.
8. **100 MiB at most**, since the copy is in memory in two tabs. *Cost:* a larger file is saved and dropped in, up to capture's limits.
9. **Off in private windows.** What is done there is not meant to be linked with an account. *Cost:* a member who reads in private windows saves the file.
10. **The team's page cannot tell Civicsmith's tool from another.** Firefox gives no fixed origin to check. *Cost:* another tool the member installed could offer them a file. They would see it before filing, and it earns no more than any upload.
11. **Both sides in one package,** so an exchange cannot be read two ways. *Cost:* the interface imports a `tool/` package.
12. **Types from `intake/fetch`,** so a new cost there does not compile here until it is shown. *Cost:* the build must take types only.

## Updating and withdrawing

- **Each store updates the tool by itself.** It fetches no code and never looks for a new version. No release of Civicsmith waits for a store, and no tool release waits for Civicsmith. The two agree on a version when they meet (`TOOL_PROTOCOLS`).
- **A new permission is never added in passing.** It would halt the tool until each member accepts it.
- **A faulty release** is replaced in the stores. `TOOL_OLDEST` rises in the next Civicsmith release, after which teams that have updated take nothing from the old one. *Limit:* a team that has not updated still does.
- **Withdrawing it altogether:** a last release that only says how to save a file, then the listings are taken down. Hiding a listing alone leaves the tool with those who have it.
- **A store that refuses, delays or removes it** costs that browser's members the shortcut only.

## What others must change

| Who | What |
|---|---|
| `kernel/provenance`, then `intake/fetch` and `intake/capture` | `OwnBrowser`, `HandOver` and `Arrival` should carry the kind of copy (`as_sent` or `as_shown`). A reader ought to know that a page was put together in the member's browser. Until then only the file's own head says so |
| `intake/fetch` | `beginOwnBrowserFetch`'s comment has the interface open the address afterwards. From the tool the page was open already, so nothing is opened, and `began` is when the member filed it. Say so; no type changes |
| `intake/capture` | Nothing else. A file from the tool is an ordinary `own_browser` upload with `means: "browser_tool"`. The page opens the ticket when the member files, so its hour is never short |
| `ui/shell` | A page at `/give`, with `Cross-Origin-Opener-Policy: unsafe-none` and closed to framing, on that page alone. Signing in must come back to it in the same tab without leaving the origin. A session has to be found by a tab that another origin opened: its first request carries no `SameSite=Strict` cookie, and tab storage is empty. Every page carries `civicsmith-team` |
| `ui/screens` | The page that shows `ReceivingView`: who is signed in; everything the tool states, as text; a view of the copy with no scripts and no requests; fetch's three costs; and the upload's questions |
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
6. Material from the tool can't be limited to projects, as anything fetched in their own browser can't (`72kdx3`).

**Decided** by this session under Bob's delegation, each with its cost above:

7. They press twice: "give" in the tool, and "file" on the team's page.
8. They first show the tool their team, by pressing it on the team's site. With several teams they choose each time.
9. Hidden parts, fields, scripts, other sites' frames, sound and video are left out, with a count.
10. Everything the page shows is taken, their own name included, and the page's whole address. They are told before.
11. Nothing over 100 MiB.
12. Not in private windows, not on files of their own device, not on the browser's own pages. In Firefox, not on a PDF: they save it and drop it in.
13. Chrome, Edge, Firefox (Android too) and Safari (iPhone and iPad too). Not Chrome on Android, whose members save the file.
14. If the team's page doesn't answer within a minute, the tool stops, and offers to save the copy.
15. A tool older than their team takes from is refused, with what to do.
16. The tool's page must stay open until the copy is handed over. Closing it ends the giving.

**Truly Bob's**, for the coordinator to raise:

17. **In whose name is the tool published, and who holds the stores' accounts?** Google, Mozilla, Microsoft and Apple each publish under a named account. Google asks a one-time fee and Apple a membership. Whoever holds the accounts can send an update to everyone who has the tool, so they matter as much as the key that signs a release. *Recommended:* the same organization that signs Civicsmith's releases, with two people able to reach each account. Kind: information only he holds. Entry: `qpt20g`. The code does not wait for it; the first submission to a store does.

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
[gg]: https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/docs/webstore/register/index.md
[ms]: https://github.com/mozilla/extension-workshop/blob/master/src/content/documentation/publish/signing-and-distribution-overview.md
[mb]: https://github.com/mozilla/extension-workshop/blob/master/src/content/documentation/publish/add-ons-blocking-process.md
[mp]: https://github.com/mozilla/extension-workshop/blob/master/src/content/documentation/publish/add-on-policies.md
[mc]: https://github.com/mozilla/extension-workshop/blob/master/src/content/documentation/develop/firefox-builtin-data-consent.md
[ep]: https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension
[el]: https://learn.microsoft.com/en-us/legal/microsoft-edge/extensions/developer-policies
[ap]: https://developer.apple.com/documentation/safariservices/managing-safari-web-extension-permissions
[ad]: https://developer.apple.com/documentation/safariservices/distributing-your-safari-web-extension
