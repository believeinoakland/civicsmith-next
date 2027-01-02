# Left of nbpaxtmm3: F13 alone (the language of a letter)
Not built, since the canon forbids it as it stands:
- jszacq (1 January 2027): "Nothing is preselected, but for a default that an entry names". No entry names this one.
- xqks2a (Start and send), "must never": "Never invent or default a value."
- vzafjt: "What goes to an office goes in the office's language", which needn't be the member's own.
Risk of the member's own: sentences are checked in English alone, so an English letter by a member who reads Spanish would begin as "es", and its sentences go unchecked unless they notice.
Needs, through Arch: a fold that names the default (the member's own, or the language of the team's place) in xqks2a or vzafjt. Then it is one line in `aboutIt`, packages/ui/action/src/text-prepare.ts: `starts: text?.language ?? <default>`, with `view.liking.language` passed in for the member's own.

# To run
packages/ui/action packages/edge/words
(test/blanks-read.test.ts of ui/action has passed by `pnpm once`.)
