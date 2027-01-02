# Read of 36c37b4de, before construct.md (suspicions, each then tried)
1. `isPicture` is "whatever is no markup": printer settings in w:sectPr make the section a drawing, so a marked header logo blackens every header's and footer's pictures; a chart's embedded workbook counts as a picture, so a marked picture in or grouped with a chart refuses.
2. `areBytes` takes a line of 100 underscores or dashes (a form's blank) in the drawing for a picture: needless refusal. Also long negative path data.
3. Excel's IMAGE() pictures (rdRichValueWebImage: webImagesSrd) are in a part only a relationship leads to: left out as strays; one marked blackens all.
4. OpenDocument: a drawing names a picture through its style (draw:style-name -> fill-image-name / background-image): not followed, so a group's filled shape stays. The rule says "by whatever attribute".
5. A default namespace declared for two things (document in w by default, graphic in a): nothing is apart, all pictures black.
6. A marked picture whose naming does not resolve (odd target): its twin in the drawing stays, while an unmarked one so named is left out.
7. Relationships to a stray written percent-encoded are left dangling (unrelate).
Held on reading: AlternateContent, svgBlip, SmartArt numbering, slides/layouts/masters, sheet background, equal bytes, doubles in the zip (refused), case and %-codes.

Tried (try3.mts): 1 to 6 all happen; also a repeated relationship id (the first of two is ignored) leaves the marked one's twin; a program's tags on a picture written in letters for bytes refuse (think-cell). Layouts, masters, sheet background hold.
DIFF header+printer | 1:black 2:black | want 1:black 2:kept
DIFF picture beside chart with workbook | removal_unproven/picture_unread | want 1:black
DIFF picture in chart with workbook | removal_unproven/picture_unread | want 1:black
DIFF blank line | removal_unproven/picture_unread | want 1:black 2:kept
DIFF negative path | removal_unproven/picture_unread | want 1:black 2:kept
DIFF webimage | 1:black 2:gone 3:kept | want 1:black 2:kept 3:kept
DIFF odf style | 1:black 2:kept 3:kept 4:kept | want 1:black 2:black 3:kept 4:black
DIFF default namespace | 1:black 2:black | want 1:black 2:kept
DIFF unresolved fragment | 1:black 2:kept | want removal_unproven/picture_unread
DIFF unresolved backslash | 1:black 2:kept | want removal_unproven/picture_unread
DIFF unresolved double code | 1:black 2:kept | want removal_unproven/picture_unread
DIFF tags | removal_unproven/picture_unread | want 1:black
ok   layout and master | 1:black 2:kept 3:kept 
ok   sheet background | 1:black 2:kept 
DIFF twin of the marked by bytes elsewhere, and a repeated id | 1:black 2:kept 3:kept | want 1:black 2:black 3:black
DIFF empty twin | removal_unproven/picture_unread | want 1:black 2:kept
