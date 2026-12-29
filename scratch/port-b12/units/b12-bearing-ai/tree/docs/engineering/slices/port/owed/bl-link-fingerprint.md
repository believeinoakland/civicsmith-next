# `bl-link-fingerprint`: what is kept of a removed link between a source and a person

Harvest map §6 items 757 and 758. `substrate/people` keeps of such a link a fingerprint of the two too, under a key that isn't in the store, by [`bob-25-dec-late.md`](bob-25-dec-late.md), "A removed link's fingerprint". Beyond that page:

- A row of `source_link_removed` keeps `sealed_under` too, a mark of the `LINK_KEY` that its own key was sealed under, since a key opened under another would give wrong bytes and nothing would tell. It leaves in no part.
- A removal held without a fingerprint that today's `LINK_KEY` opens takes the first that comes: from a part, or made anew where the removed link itself comes in a part, since that names its two. Otherwise what is held afterward would rest on the order of the parts. So the table is mutable, and no longer append-only.
- A link that goes takes every link of its pair made until then, and what it had replaced.
- By item 758 (5) a removal reaches links made no later than the removed one, not until the removing. So the sentence that page gives for `peopleLocked`, "made until then", says "made no later than the one expunged", and that a later link, in no part opened by then, comes in with its own part.
- A new link of a pair is held as made at least a millisecond after every link of that pair, a removed one too, whatever the clock says. Otherwise one made in the same millisecond, or by a clock that is behind, would stand here and go wherever it travels.
- `print` begins with a check of four characters, a keyed sum of the pair, before the HMAC that the page describes. Each removal has a key of its own, so opening a part tests each against each pair; with the HMAC alone some thousands of both would pass the 30 seconds of one storage operation, and that part could never be opened. The check settles nearly every test for almost nothing, and without the key it tells nothing.

## Met

- `substrate/people`, `app/plane`, `dist/bundler`: `qe286610v`, 757 and 758: a fingerprint of a removed link.

## Owed by others

- `edge/words`, and the screen where a source link is expunged, whoever words that act (`claude/tc-screens` first): to say what can still come back, "In a copy put back in another Civicsmith, a link removed after that copy was made comes back when somebody who could read it opens their part of it." A link that another member made later than the removed one, held only in a part still closed, comes in with that part too, in the same Civicsmith as well. No page says that a link was removed, or whose. It blocks nothing; `main` has no such words.

## Must act

- `substrate/people` `PeopleStart`, `startPeople` -> none: `app/plane` and every test's world give `linkKey` in this merge; the refusal is the start's own.
- `substrate/people` `expungeOfPerson`, `peopleLocked` -> none: `intake/source-parts` hands the rows on as they are, and an expunging is asked and answered as before.
- `app/plane` `Installed` -> none: `dist/bundler` draws `LINK_KEY` in this merge.
