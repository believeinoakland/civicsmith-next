# `p14-published`: the published case, its docket and a review copy

## Met

- The screens: "The secret of a reader's link only in the fragment of its address" (s-case-drafts). `/review#<secret>`, the project, the grant and the secret all after the `#` (`handedAddress` of `review_copy`, `reviewSecret` of `ui/shell`).
- The screens, in this order: `ui/published`, of (3).

## Owed by others

- `app/plane` `PageUndrawn`: a public address asked for as it is drawn (`readPublicPath`'s form for a person) still answers `page_undrawn` in place of the interface's page. Until it answers `pageHtml` for `/public/cases`, a case, an edition of it, its docket and an entry of that, these screens open only by a link from another page of the interface, and an address somebody was sent opens none. On `main`: the item and its code, nothing else.
- `app/plane`, with `ui/interface`: the addresses `publicPath` gives a page and no screen draws are `/public/findings/<question>`, `/public/fingerprints/<sha256>`, `/public/checker` and an edition's `/seals`. What each says stands on the case's own page, and nothing in the interface leads to them.
- `ui/case`, when it is built: it makes a reader's link by `handedAddress("review_copy", reviewSecret({ project, grant, secret }))`.

## Must act

- `ui/shell` * -> none: added are `article`, `ArticleShown`, `ReviewLink`, `reviewSecret`, `readReviewSecret`, the arrangements `explain` and `onscreen`, the link `review_copy`, `Screen.foot`, `Screen.named` and `heading`'s `as`; every other item promises the same.
