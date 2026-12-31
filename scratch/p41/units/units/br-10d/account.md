# 10d, account
New in packages/ui/case/src: rules-seen.ts (what is asked, what is there, which notices are of rules), rules-stated.ts (names and the case's own sentences), rules-told.ts (owners' notices, putting in and taking out), case-rules.ts (Case), ceremony-rules.ts (the ceremony). Changed: case-seen, case, case-citing, case-documents, case-needs, ceremony, ceremony-seen, ceremony-notices, review-shown, review-file, parts, docket-seen (one parsing of a case's facts); edge/words screens, items, slice-case-checks.
- One reading, `ruled`, for Case and the ceremony: where the reader stands, then the draft, then the acts. Only an owner's page asks for more than the chosen acts, and only while the draft is written.
- What a non-owner doesn't see is held by three places: `askRules` (not asked), `mayChoose` (no button, no offer), `rulesTold` (no notice). The unseen entry: `actsHere`.
- A notice of an act that isn't drawn (its place taken) stands after the acts: found on reading over, `shown` had swallowed it.
- `rulesBack` gives an unseen entry back by its key.
Drawn in Chromium through the real shell, with every answer from fixtures: Case as owner (1180 light) and as a member (390 dark), the ceremony with a prepared text (1180 light) and with no rule (390 light), Review copy (1180 light). Mended by it: a leading " · " at a fault, a notice shown twice, an outcome apart from its part, owners' notices not set off from the case's words.
Tests added: three on Case, one on the ceremony, one more line in the file of the review copy.
Check passed on e85ec81849 (6 tasks ran, none failed).
