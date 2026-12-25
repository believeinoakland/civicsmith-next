# `bl-link-fingerprint`: what is kept of a removed link between a source and a person

Harvest map §6 items 757 and 758. `substrate/people` keeps of such a link a fingerprint of the two too, under a key that isn't in the store, by [`bob-25-dec-late.md`](bob-25-dec-late.md), "A removed link's fingerprint". Beyond that page:

- A row of `source_link_removed` keeps `sealed_under` too, a mark of the `LINK_KEY` that its own key was sealed under, since a key opened under another would give wrong bytes and nothing would tell. It leaves in no part.
- A removal held without a fingerprint that today's `LINK_KEY` opens takes the first that comes: from a part, or made anew where the removed link itself comes in a part, since that names its two. Otherwise what is held afterward would rest on the order of the parts. So the table is mutable, and no longer append-only.
- A link that goes takes every link of its pair made until then, and what it had replaced.

## Met

- `substrate/people`, `app/plane`, `dist/bundler`: `qe286610v`, 757 and 758: a fingerprint of a removed link.

## Owed by others

- `edge/words`, and the screen where a source link is expunged, whoever words that act (`claude/tc-screens` first): to say what can still come back, "In a copy put back in another Civicsmith, a link removed after that copy was made comes back when somebody who could read it opens their part of it." No page says that a link was removed, or whose. It blocks nothing; `main` has no such words.

## Must act

- `substrate/people` `PeopleStart`, `startPeople` -> none: `app/plane` and every test's world give `linkKey` in this merge; the refusal is the start's own.
- `substrate/people` `expungeOfPerson`, `peopleLocked` -> none: `intake/source-parts` hands the rows on as they are, and an expunging is asked and answered as before.
- `app/plane` `Installed` -> none: `dist/bundler` draws `LINK_KEY` in this merge.
