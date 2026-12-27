Closes the flaw notice `nyt66wh6g` (`found/formats` `openDocument`), once merged.

## What was wrong

A web page's reader found the attributes `role`, `class`, `id`, `aria-modal` and `href` each by a pattern of its own, which asked for white space before the name. Browsers also read a name right after the quote that closed the value before it, or after a slash (`<div id="x"class="modal">`, `<div/role=navigation>`). Such a menu or notice was taken for the page's content, and a main part marked so was not known. The patterns also took a name that stands inside another attribute's value: `title="a class=modal"` made a block a dialog.

The same mistake stood in one more place, the look into a page within a page (`srcdoc`) for a script: `<img src='x'onerror='go()'>` was missed there, and `title='an onerror=go'` could be taken for one.

## What changed

- `src/html/names.ts`: `attributesOf` goes over a tag's attributes in turn and is the one place that says where a name begins. The address of a link, the standing of an element and the whole attributes of a tag read in part all rest on it. The five patterns are gone.
- `src/files/scan.ts`: a page within a page is asked for a script at its tags' attributes, by the same function.
- `src/cursor.ts`: the reader's form goes from 6 to 7.

## Decisions

- **Every attribute is read in turn, and none is searched for.** Only so is a name inside a value told from a real one. The cost: an element with ordinary attributes took about a fifth longer to judge in a measurement of that function alone (2.5 against 2.2 microseconds). The time grows with the text alone, measured on tags of up to 5 million characters.
- **The form of the reader is raised.** It changes with any change to how a document is cut into units, and the paragraphs of a page written so may be numbered otherwise now. The cost: every cursor stored by the earlier form, of any format, is refused as `cursor-differs`. Nothing is installed yet, so nothing is migrated.
- **The search of a whole text for files and scripts keeps its patterns.** They already take a quote or a slash before a name. That search goes over the characters of any format, from any place, and a quote there may be a program's or JSON's, so it can't know which value is open. The cost, as before: words in a value or in a text that look like an event's attribute (`title="see onclick = x"`) are told as a script.

## How it was checked

- New rows in `test/html.test.ts`, in the test of dialogs, banners and notices and in the test of scripts. Both tests fail without the mend.
- The 3,390 tags of 125 pages at hand, those of the package's tests among them, were judged by the old functions and the new: no difference in any element's standing or link.
- `pnpm check packages/found/formats` passed, the numbered paragraphs of the four public bodies' pages with it.

## Contract

No word of it changes. Nobody must act (`docs/engineering/slices/port/owed/flb2-names.md`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcedpBCJyzLgpHHJ36Bo
