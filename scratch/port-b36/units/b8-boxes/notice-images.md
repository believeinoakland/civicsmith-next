What goes wrong: of a web page with a quote inside an attribute's value that began with none, `cleanDocument` leaves in what it promises to take out. `tagEnd` (`packages/found/images/src/clean/html.ts`) takes any `"` or `'` right after a `=` as the beginning of a quoted value; a browser does so only for the first character of a value, and in `href=/x?q="a` the quote is a character of the address.

What it breaks: the tag is taken to go on to the next quote of its kind, or to the page's end where there is none, and what stands there is not looked at: a `meta` that names the author, a comment, a `link`. The copy holds them, and nothing says so.

Tried by hand, 27 December 2026, on `untoldIn`: `<a href=/x?q="a>one</a><meta name="author" content="Ann"><p>x</p>` gave nothing to leave out; the same without the quote gave the `meta`. `<a href=/x?q="a>one</a><!-- secret --><p>x</p>` gave nothing either.

What to do: know whether the reading stands before an attribute, right after its `=`, or in a value with no quotes, and let a quote begin a value only right after the `=`. `tagEnd` in `packages/found/redaction/src/xml.ts` does it so since the pull request from `claude/sm-b8-boxes`, and may be taken as it is.

How likely: seldom, in pages written by hand or put together by a site's program. How sure: certain, run. Weight: middle.
