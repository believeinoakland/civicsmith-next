An AI's run can write words of its own into the field's name of a flagged place, and they are told to whoever sees the document.

`flag_for_redaction` takes `{ "at": "metadata", "field": ... }`, and `removalPlace` (src/values.ts) asks only that `field` is text: no bound but the 500,000 bytes of the whole call, and nothing asks whether the document has a property of that name. `flagRun` keeps it, `redactionsOf` answers it, and the document's page says it (`coverPlace` in ui/document/src/keeping.ts: `identifier(place.field)`). `FLAG_FREE_WORDS` names only `reason` as a machine's own words, and says that the place is told by the document alone.

So a run that read a limited document may put what it read there into `field`, and whoever sees the flagged document is told it, though they are not told the flag's reason. When the run's words are removed, `forgetFlagWords` empties the reason alone, so these stay. A home address or a telephone number in it isn't cut either. A member can write there as well, by a request made by hand, in a flag and in a copy that they bring (`redact_document`, `by_member`).

It is beside `n8qqnrppr`, which is of a passage's extent; its mend doesn't reach this. Found by reading the code, not by a run; no real AI works for a team yet.

One mend: a machine's flag of a hidden field is held to the names that the reading of the document has, and refused (`arguments_malformed`) where the document has none of that name or its properties weren't read; or `place.field` is counted as a machine's own words in `FLAG_FREE_WORDS` and emptied with the reason by `forgetFlagWords`, and a member is then shown "a hidden field" for it.
