# Whether the source was asked, said by `intake/fetch` and read by `intake/capture`

## Owed by others

- `fleet/browser`: whether anything was sent where it answers `not-installed` or `answer-unreadable`. Until its contract says so, `intake/fetch` says `perhaps` of a plain request refused so, and a copy whose browser lacks a setting logs its tries as ones that may have asked. It blocks nothing.
- `fleet/browser`: that `open` asks no site, which its description implies and doesn't say; `intake/fetch` takes it so.

## Owes

- `intake/fetch`: its feed of attempts (`attemptsAfter`) says `held` also of a browser that stopped at its work and of a redirect that led to a held host, though the source may have been asked by then. The feed says nothing of asking, and no user of it was found to read `held` as not asked.

## Must act

- `intake/fetch` `SourceAsked`, `SaysAsked`, `fetchAddress`, `fetchPart`, `renderPage`, `openVisit` -> none: each answer has a field more, `source`, which says whether the source was asked, which host and when. `intake/capture` reads it; whoever else calls these may pass over it.
- `intake/fetch` `OrderCode`, `BrowserFull` -> none: the comments no longer say of the whole call that nothing was sent, or that no source was asked; the answer's `source` says it.
- `intake/capture` `RequestState` -> none: a request whose opening ended before anything was asked is refused `opening_over`; it stays as `needs_login` only once the source, or a web archive in its place, may have been asked.
