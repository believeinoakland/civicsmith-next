# Verification: ux-frames-and-screens

**Verdict:** coverage is complete and the 91 screen entries are faithful, each in its frame with exact act lists; 10 defects remain, mostly in surface-rule placement and in same-as rows whose keys do not carry the unit.

Map rows are line numbers in `map/ux-frames-and-screens.tsv`.

## Findings

1. **Row 285, key f02fb3: a capture refusal rule is on the setup screen.** Source (Setup page surfaceRules mustShow[6], instance-setup R46): "Each capture refusal (BAD_LOCATOR, SOURCE_REFUSED, ...) in its own sentence; none the plane no longer makes". Entry f02fb3 (Set up your team's Civicsmith) must show: "Each capture refusal in its own sentence, and none the system no longer makes." This rule belongs to the old setup page's intake form. Rows 283-284 rule that form out as mechanism ("replaced by the redesigned screens"), and the redesigned setup screen captures nothing. The rule belongs on Add (y550ez), or it should be same-as bva8mf. On f02fb3 it is misplaced.

2. **Row 282, key f02fb3: the installer's refusal rule is on the wrong screen.** Source (mustShow[3], installer R4): "A refusal before install says nothing was created." It is entered on the setup screen f02fb3, not on Create your Civicsmith team (7n78m9), where a refusal before install happens. The two neighbouring installer rules (mustShow[2] and mustNeverShowOrDo[0]) were placed on 7n78m9.

3. **Row 129, keys t6q5xx,w872jp: a contradiction is settled without a note.** Source (ACT mustShow[0], affordances R2): "Every act's button carries its rung's name and weight pips." w872jp: "Only an act heavier than reversible shows a weight mark ... A button without a mark does something the member can undo." The later side (layouts §6 "Weights on every act", S26) holds in the canon. The row's note says only "The act is not a screen", with no contradiction and no superseded source row. The brief requires every contradiction to be noted in the map.

4. **Row 131, keys y7tt9b,ceyemr: a prohibition is lost.** Source (ACT mustShow[2]): "The ballot's denominator: '2 of 3', never 'pending approval'". y7tt9b keeps the denominator ("2 of 3 endorsements") but drops the prohibition "never 'pending approval'". No other key carries it.

5. **Row 416, keys 1y40v2,7gxsvz: the rule is narrowed.** Source (§6 Drafts without the assistant): "No place, law or venue appears in Civicsmith's own wizard text: they come from the team's profile and templates." 7gxsvz says: "Civicsmith's own words never name a city, county or state." Law and venue are dropped, and so is the statement that they come from the team's profile and templates. No entry found by search carries them.

6. **Row 425, keys be8w1b,q1egev,c9w4tj: the same-as keys do not carry the unit.** Source (§6 Acting on a table's rows): "Its name opens a panel directly beneath it: where it came from (source and passage), what is undetermined about it and what evidence would help ... a filter keeps only the rows with something undetermined, with their count. Sorting keeps each open panel with its row; on a phone each row is a card with every value labeled ... Adding evidence never changes a figure". be8w1b says only that rows are acted on where they are. The note claims the detail "is the spec 12 and dimensions entries; checked be8w1b and its neighbours". Its group (61z1nq, 1eemvj, my39fm, 58xw4m, c9w4tj, bxj6ma) holds none of this detail, and full-text search finds no row panel, undetermined-row filter, phone card or "never changes a figure". Only the money trail's period (w1n2k5) is held. This content is lost.

7. **Rows 45 and 33, keys 8kxkt0 and ch7f9n: screens have no `meets` link.** The Objective screen (source: "what success means and how it is measured ... aspirations ... goals") meets nothing, although the canon holds its requirements: The objective and its condition (kr48g2: v93nft, 2dqpv4, f4mp44) and Intent (p2w4va, vtmew6). The screen "Can't open this" ("something the member may not see") also meets nothing, although 8vc2p7 ("Hidden and absent answer identically") exists. Each screen entry should link `meets` to the requirements it serves.

8. **Row 353, keys mfsxfm,ypnn56: meaning is lost.** Source (Action plan purpose[0]): "...for deciding what to do about one or more matters, suspected or determined; an outline, not a graph (a graph view may come later)." Neither mfsxfm ("The plan page: matters, options, scenarios, and what each option became") nor ypnn56 states that the plan is an outline and not a graph.

9. **Row 432, keys avjdqm,jghyy1,g9d4dd,50n2r8,1gp92p: the disposition is wrong.** Source (§6 Who pays for the assistant): "its use summed without naming anyone ... exploring No, Ask every day or Yes ... a member stopped is told whose limit, never a cost". The note itself says "The one-provider panel of the alpha is superseded by spec 11's accounts and limits". The keys carry the replacement, not the unit, and jghyy1 contradicts it ("per member and by name"). The row should be `superseded`, as the registry rows for teamai and projectai already are, not `same-as`.

10. **Row 440, key b8ek7r: part of the unit is lost.** Source (§7 S19): "A member chooses their handle when they join, and it never changes. Joining says so before they choose." b8ek7r: "A member's handle is fixed at joining and never reused." No key carries the display rule "Joining says so before they choose". Neither the join screen (cvq9k8) nor n94zrj states it.

## Inferred, not confirmed

- **Coverage.** Every registry screen (91), all 6 frames, every layouts.html heading section, and every surfaceRules purpose, mustShow and mustNeverShowOrDo item (21 surfaces) has a row. I computed this with python from the source; I did not hand-count it. statesToDesign, primaryActs and accessibilityAndLanguage have no rows. I took them to be outside this worker's scope.
- **Act lists.** Every entered screen's act list matches the registry's final acts exactly, appended blocks included. No ruling ids or dates appear in any entry this map names. Every "Its rule's home: X (the screen meets it)" claim was confirmed as a `meets` link.
- **The check.** Run normally, check.mjs crashes: it reads "civicsmith-copy:..." as a local path (ENOENT). With --partial it prints "map and canon agree". The full coverage step was done by hand, as above.
- **Recovery codes (btggfk).** This screen also has no `meets`. I found no requirement about recovery codes in the canon, so this may be a gap in an earlier wave rather than this worker's defect.
- **Group sizes.** The Dock frame (2 children) and the Imported frame (1 child) are below the group bound of 3. The worker noted this, and the member's-view organization requires those frames, so I did not count it.
- **Outside this map.** wbh9js (the edition's public page shows when it was signed and when published) sits in the Public frame, but the published case is in the Published frame. It was entered by the spec 12 map, not this one.
