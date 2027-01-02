Weight 2. Read in the code of main, not pressed. The button that ends an escalation (src/ending.ts:182, `end_escalation`) can never succeed. The op weighs "Terminal" and demands a reason; the screen sends what the shell gives, but doesn't tell it to ask (`reason: "asked"`), so an empty reason is sent and refused on every press.

Should: the act says `reason: "asked"`. One line. The like in six places of ui/case is raised there.
