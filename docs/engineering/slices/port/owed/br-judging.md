# `br-judging`: what is judged of a case, and what a public entry says of its file

Meets `n7a00qeka`, `n58qrh78v` and `n581eq6qf`, and states who must act for what `br-signed`, which it rests on, changed of the public docket.

## Must act

- `slice/public-docket` `EntryBody`, `EntryCapture` -> none: `filedAs` and `kind` are new and may be left out. `slice/docket`, `slice/docket-signing` and `slice/docket-documents` state them here, `slice/public-read`, `ui/published`, `ui/case` and `edge/words` read and say them, and `slice/case-checks` goes by neither; `slice/import-arrivals` goes by an entry's `kind` alone, and `slice/publication` keeps and gives an entry's text as it was signed.
- `slice/public-read` `PublicFile` -> none: the comment alone; `name` is a text given as before, and no user goes by what is in it.
- `found/recognisers` `DateMatched`, `Matchers` -> none: a date's day could be `null` before; `app/plane` and `slice/find` take it as a day that isn't told.
- `slice/case-check-forms` `CaseFault` -> none: `said` is new and may be left out; `slice/case-checks`, `slice/case-preparation`, `slice/case-signing` and `ui/case` go by it here.
