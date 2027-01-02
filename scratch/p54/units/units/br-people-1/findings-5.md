# Fifth reading of br-people-1 (PR 1208), from head 0d8cefab1, by somebody new: NOT CLEAN
Read: canon 6mfsp9, k8jkfx, vdyj3p; the paper; the diff; renditions copy-text, covered-text, covering, letters, tables, viewer, kinds, carrying (from 100), copies (to 120), consuming, forget; case-evidence look, said, standing, material, files, pins (part); case-checks quoted, covered, calculations, legs, searched, and the parts of conflicts, cited, settling, copied, materials that give words; case-judging extracted-text and two checks; found/passages relation; publication contents; ui/case case-home; intake/text passages; content typing, making, content; question-reading targetAsked; found/redaction redact, pdf/redact, pdf/content, words, text, places, web, office (1-420, 700-1696), cells (first half); found/images clean, clean/pdf (first half); formats units, open, blocks.
NOT read: found/redaction pdf/kept, pdf/find, fonts, graph, scrub, office-drawings, office-parts, office-pictures, values, xml, find, the rest of cells and office 420-700; review-copies beyond a search; the older tests. None is changed by this branch.

## The five suspicions of findings-4
1. withOtherReadings: NO FAULT. passageParts of the whole gives `pdf-page` places to the page's own text alone; an annotation has an envelope place, a picture's words an image place (intake/text passages.ts partsAt, standsAt). A page not in `cut` is proved to read as the original (pdf/redact.ts proveText); a picture shared with a cut page refuses the copy. cleanPdf rewrites no page's content.
2. ref/element/sheet of the original: NO FAULT. A unit goes out only where the copy has the same canonical place (copy-text.ts textOfCopy), and `ref` is made of the canonical fields (formats units.ts). Nobody outside renditions reads coveredText's `leftOut`.
3. Hidden layer beneath a scan: FAULT, as on main, not mended: D below.
4. An old edition's bytes: NO FAULT by the code read: a held case from before is void (`lists_unsaid`), and an edition's files are owed and taken in as it is published (contents.ts evidenceFiles, publish.ts); its later reads were only searched, not read whole.
5. A shape's number shifted: NO FAULT. Other words at the number aren't the original's without some, so markedAtGaps gives null and the place is left out.

## Faults mended (one commit, slice/case-checks; read by nobody else)
F. LEAK, quoted.ts asCovered. A typed passage's chain is `{step: typed, member, text_sha256}`. Where something of it was covered, it went out with the copy's words and that chain: "█████, Black, denied" beside the digest of "Jane Doe, Black, denied". Reachable by the acts a member has. k8jkfx: no fingerprint may tell. Now not quoted (`cited_again`).
G. LEAK, small, legs.ts. A leg on a whole document that rests on a typing (all that a photo can have) published an address made of the same digest. Now made without the chain.
B. LEAK, narrow, quoted.ts. A leg on the covered cell alone was quoted where the same words stood elsewhere in the block: for words of under four letters ("7", "Lee"), which found/redaction doesn't look for elsewhere. Now words that stand less often in the copy than in the document aren't taken for the copy's (standsLess).
A. LEAK, narrow, calculations.ts showsRows. `line.includes(piece)`: a covered "7" was found in "47", so the table went out with it. Now no table from a copy that covers listed_person, as the paper's section 9 says.
Tests: a case in beneath.cases.ts (A, B) and one in composing.cases.ts (F, G). support.ts says `covered` where a mark is `listed_person`; PIXEL moved there. That each failed before the mend was read, not run.
Runs, before the rule of 17:30: both files once together, where the typing case failed by the test's own mistake; then composing.test.ts once more, passed. beneath.test.ts passed before a last edit that took out a branch for photos (below), which it doesn't touch. The package's other suites were not run.
Tried and dropped: words typed from a covered photo. A photo has no text, so only all of it can be cited typed, and nothing is quoted.

## D. Not mended: a question of shape
pdf/content.ts `show`: an area takes the letters that lie in it. On a scan whose hidden layer (drawing mode 3, or words painted under the picture) is set off from the picture, the area takes other words and leaves the name in the FILE, where a search or copy-and-paste finds it. The text is safe (`untold`). The screen says only "Look at these places in it, whose words nobody could read". As on main, but part 1 makes areas on scanned lists the ordinary way to cover names.
Proposed: `RedactOptions` gains `bySight: readonly number[]`, the places marked by eye (`byHand` of standingAt). On a page where such an area meets a picture, every letter that shows nothing goes: those of mode 3, and those wholly beneath a picture painted after them; told as `hidden_words`. The case loses nothing, since such a page is out of the text already. It fits part 2a, which opens found/redaction. Until then the screen could say: "If words can be selected there, cover the whole page."
No canon notice raised: it might hold this merge back, which is the coordinator's to weigh. It must be in before the first case is published.

## For 2b
A paragraph marked whole is looked for elsewhere as a whole, or by four of its words in a hidden part; a name of two words in a fetched file's title isn't found by it. Names given as words will find it.

## body.md
Told what the code does; the mends, D and item 1180 are added.
