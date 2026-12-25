# p14-published: account

**State.** Built, committed and pushed on `claude/p14-published`. No pull request is open, and it isn't landed. `pnpm check` of ui/published, ui/shell, ui/interface and edge/words passed; biome is clean. `origin/main` was 48 commits ahead when last fetched and merged without conflict in a trial, so take it in before landing.

**Must be known first.** On `main`, `app/plane` `PageUndrawn` says that a public address asked for as a drawn page answers `page_undrawn`. So these screens open by a link inside the interface, and not from an address somebody was sent. That package isn't this unit's. It is named in `docs/engineering/slices/port/owed/p14-published.md`. I read the contract item only and didn't try it against the real program.

**Done**
- `ui/published`: `publishedCase` (`/public/cases/<case>`; with no case, the list), `publishedEdition` (`.../editions/<n>`), `publicDocket` (and one entry of it), `reviewCopy` (`/review#<secret>`). Joined in `ui/interface`. `ui/entry` is unchanged: its links already lead to these addresses.
- Canon: `n5rbt9` folded under `5nqts2` with `--as architect` (`fold-431-published.json`), and the key list written. Nothing else was folded.
- OWED row met: a reader's link has its secret, project and grant after the `#` alone.
- Where the screens differ from the drawings: `ui-drawings.md`, under `ui/published`.

**`ui/shell` contract changes (all added; no user must act)**
- `Screen.foot` and `Screen.named`; the published frame now draws the path, as drawn.
- `article`, `ArticleShown`; `heading`'s `as: "published"`; the arrangements `explain` and `onscreen`.
- `HandedLink` `review_copy`; `ReviewLink`, `reviewSecret`, `readReviewSecret`. `ui/case` makes its links by these.
- `canon merged --dry-run` says the merge would raise no contract notice.

**Notices.** None open on ui/published, and none taken. `canon notices --below` for the four packages lists 52 open ones, in packages this unit doesn't change; the pull request must name each and say why it isn't touched (item 533).

**Decisions, each with its tradeoff**
1. A case's facts are read from the last line of its signed text, as `writeCaseDocument` promises, and not by `readCaseDocument`. Smaller page; the browser doesn't judge the text again. The team's program judged it, and the signature check covers the text.
2. `Partly<T>` types every fact as possibly withheld, and the test withholds each field in turn. A fact whose form (`is`, `by`, `kind`...) is withheld is withheld whole, so a little more is hidden than the order names.
3. `found/signatures` is imported as a value, to check the signature in the browser. Costs its size; the page says to use the checker instead of trusting it.
4. Two screens for one case, since a screen has one address form. The list of cases shares the case's screen, because the shell refuses the two addresses apart.
5. The print is a view of its own, and `beforeprint` turns to it for the browser's own menu. It carries every section and the signed page, so some things are said twice.
6. Each finding asks for its other editions (`readPublishedFinding`): a request a finding. The first 100 editions are looked through, and the page says when there are more.
7. The docket's form asks `docketDoor` only once somebody wants to answer, and is absent where `send_to_docket` isn't offered.
8. "Deliverer undetermined, for older records" has no form in `Delivered`, which is one of two values, so nothing draws it.

**Looked at, and not**
- Looked at in Chromium, light theme, with made-up data: the case at both widths; the print, docket with its form, and review copy at desktop. The docket, one entry, the list and the review copy were drawn at phone width and none was wider than the screen, but I didn't look at those pictures.
- Not looked at: the dark theme; a real printout; `beforeprint` from the browser's menu (a scripted event came back before the redraw, which is expected of a script and settles nothing); the signature check in a browser (it is tested in Node with a real Ed25519 signature).
- After the last pictures only words, the risk line's "Undetermined" and the note on further editions changed.

**For whoever decides**
- Technical: the canon names no screen for the list of published cases, though the team's page and the drawing's path lead to one. *Recommend* an entry under `wx0txe`. It is built as a list meanwhile.
- Technical: `/public/findings`, `/public/fingerprints`, `/public/checker` and `/seals` have addresses and no screen. *Recommend* leaving them as data; the case's page says what they hold.
- For Bob: none.

**For the next unit.** The words still come whole with `ui/shell`. This package brings as values only `ui/shell`, `edge/words` and `found/signatures`. `src/start.ts` of ui/interface is the place to divide. Scratch pictures: `node <this folder>/shot.ts [case|print|docket|answer|entry|cases|review]`.
