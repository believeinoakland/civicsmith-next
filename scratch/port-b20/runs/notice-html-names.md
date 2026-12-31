What goes wrong: in a web page's reader `src/html/names.ts` finds the attributes `role`, `class`, `id`, `aria-modal` and `href` only after white space. A page may write them right after a quote or a slash (`<nav id="x"class="menu">`, `<div/role=navigation>`), and browsers read them so. Such a menu, banner or notice is then taken for the page's content, or the page's main part isn't known for it.

What it breaks: what the contract says of `html`, "the visible text of the page's `main`, else its `article`, else the page, with its furniture set aside".

What to do: let the name follow white space, a quote or a slash, as `srcdoc` does since pull request 971. It moves the numbers of a page's paragraphs where such a page was read before, and addresses that were imported go by those numbers. Nothing is installed yet (26 December 2026), so it is mended before anything is; after that it needs a new version of the reader.

How likely: rare; pages squeezed by a program write so. How sure: read in the code while 971 was mended, 27 December 2026.
