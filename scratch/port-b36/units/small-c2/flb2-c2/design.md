# flb2-c2: design

A passage p of a norm N0 whose text is kept. A line runs from N0 through the norms that supersede it, one after another
(it never divides: `w039b7`, a unique index and a check of the record). p begins kept. For each later norm S, with P the
norm it supersedes:

| P holds p | S holds p | S's text | S says | p |
|---|---|---|---|---|
| any | yes | kept | anything | kept |
| yes | yes | not kept | corrects | free |
| yes | no | any | corrects | free |
| yes | any | any | corrects, but words of its text were expunged or its bundle purged | as it was |
| yes | any (not kept) | not kept, or p not named | follows, or never asked | as it was |
| no | not named, or not kept | any | anything | as it was |

- Unlike the page: a later norm that names p as not kept opens it only if it corrects (`aj7pvs`, 882 (5), and the
  form's own words "The earlier text stays with your members").
- Every kept norm answers for its own passages, so one freed here stays kept where another keeps it.
- Old rows and a complete copy made before: null, so as they were, which is kept.

`corrects` must be true or false where the norm superseded has held state text and `textKeptInTeam` of its detail, and
null anywhere else: else `correction_refused`, judged after `supersession_refused`, so that a norm the caller may not see
is answered as one not held.

The argument is optional in `declareNorm`'s type (absent reads null): some twenty packages' tests declare norms with no
such question, and this unit may not change them. A needed answer left out is refused, so nothing opens by it.
`Norm.corrects` goes with `supersedes`: null to a caller who may not see the norm superseded.
