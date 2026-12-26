# `gd-1`: a guide its check can't read is kept from the assistant, and a number with something joined to it is covered

Closes `nbz7kvd21` (`slice/guides`), `nfedkhy7s` (`slice/answer-check`) and `nt5r6xn71` (`slice/renditions`).

## Met

- `slice/guides`, `slice/answer-check`, `edge/words` and the paper of `slice/assistant`, of `bob-25-dec-late.md`, "A guide in another language" (`q0nrfxk5y`, 837).
- `slice/guides`, of `six-answer-check.md`, "Owed by others": its `CLAUDE.md` names `slice/answer-check`'s check, and `RulesCheck` can say that it can't read a guide.

## Decided

- `slice/answer-check`: a guide's language is told by its own words, since neither a guide nor a call of `RulesCheck` names one. Each text of two words or more tells it by itself: half of its words are known (a quarter in a citation), no more than four in a row are not, none is a function word of another language but in a name. One word alone is told by the whole guide, for it gives no order. *Tradeoff:* a short text of rare words, or a label such as "Los Angeles contracts", isn't told to be English, and the guide is kept from the assistant until it is put in plainer words; a list of checklist words keeps that rare. Every procedure guide of the held profiles passes.
- `slice/renditions`: a telephone number's own digits are kept beside those it was covered with, so that `tellsCovered` knows it in a case's words without the country's code or the footnote's figure that was joined to it.

## Must act

- `slice/guides` `RulesCheck`, `WithheldFromAssistant`, `Given` -> none: `slice/answer-check`, `edge/words` and the paper of `slice/assistant` are brought into step here; `app/plane` registers the check as before.
- `slice/answer-check` `guideRules` -> none: `app/plane` hands it to `slice/guides`, and nothing else asks it.
- `slice/assistant` `guideRules` -> none: the paper's comment alone.
