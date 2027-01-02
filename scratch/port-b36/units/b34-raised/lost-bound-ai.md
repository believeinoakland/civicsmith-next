Weight 2, before a screen joins events. Read in the code of item 1418, not run.

Since item 1418 a line's bound that is set by an event lost to the reader (withdrawn for them, before another was joined into it) has an empty `event` and no `at`: it is stated, and can't be told. The assistant reads lines by `read_line` and `lines_of_entity`, and nothing in their words (src/model-uses.ts) says what an empty `event` means. So it may tell a member that no end is stated, or name an event without an id.

Should: the words of each op that hands on lines say that a bound with an empty `event` is stated by something that the member can't be told of now, so that whether the line holds can't be said. Words told to an AI go to Arch first.
