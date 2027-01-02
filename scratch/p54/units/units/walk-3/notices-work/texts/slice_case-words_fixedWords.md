On slice/case-words `fixedWords`, kind flaw. Third walk, A-11 and A-12. Both stand in the text that is signed and on the public page, so they are mended before a team publishes its first case.

**Third walk, A-11. Weight 3, public, untrue of a paper.** Seen in edition 2, as a stranger: of contract-2026-14-signed.docx, "For what kind of document it is: Read in ... ¶2: Signed on 1 September 2026." and right beneath "It gives no day of its own."
Cause: `rule.undated` (src/words.ts:457) is said wherever no day was told of the paper (`of.dated === null`: slice/case-document src/rules.ts:100, ui/published src/rules.ts:221). Nobody had pointed at one; that isn't that the paper gives none.
Should: nothing, or "No day of its own was pointed at." The same of `rule.copy_taken` (:456), "It gives no day of its own; its copy was taken on ...".

**Third walk, A-12. Weight 4, public.** Seen in the same edition, a program's numbers in a reader's sentence: "Read in clerks-certificate.pdf, at page 1, counting the file's first page as 1, the area from 56.8, 715.839 to 338.608, 727.839 in the page's own units"; days as "2026-09-03" beside "January 1, 2027"; "Against Harbour Master."
Cause: `label.place_page` and `label.place_area` (src/words.ts:763, :764), drawn by ui/published src/rules.ts:114 to 120; days put into a sentence as they are held (`{day}`, e.g. ui/published src/rules.ts:224, :230); `against.had_to_follow`, whose place is the office's bare name.
Should: in the sentence the page alone, the area with what a checker needs (the content address); each day written out as the page writes others; "Against: {office}." The words of edge/words outside/screens.ts:1387, :1388, :1430, :1436 and :1437 are the same sentences and change with these.

Found by walking on 1 January 2027, third walk, Walker A, on b6804f9ba9; the cause was read on claude/br-joint-1396 5b10c67f5f, where it stands, and in no test.
