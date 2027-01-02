# H2: contract.ts from "the manifest" on, slice/restore's and tool/team-copy's lines, the words

H2-1 defect, packages/edge/words/src/words/acts.ts:1080 (ask_for_complete_copy)
  Tells the administrator, before they sign, that the copy has "everything in it". It never has: COPY_LACKS.complete (src/lacks.ts) names sources_unlocked, giver_words, waiting_files, earlier_parts, and private leads stay out too. acts.ts:1076 (begin_export) likewise: "A complete one holds it locked", without a word that what nobody locked stays out.
  Breaks: COPY_LACKS and completeCopyAsked (what a copy leaves out is told before anybody signs); 5871np (each copy says what it left out); m99y27 (everybody is told that something can stay out); awqq55.

H2-2 defect, packages/slice/export/src/signed.ts:10-12, used at src/verify.ts (verdictOf, signature_fault)
  isSignedBy keeps only `.ok` of verifySshsig, so `crypto-unavailable` ("says nothing of the signature") becomes false. isSignedFor is false and verifyExport answers `not_verified` with `signature_fault` for an honest copy, where the runtime can't do the key's kind. Shown by check-H2/crypto.mjs: the same honest manifest is true, then false once crypto.subtle refuses. Others keep it apart: slice/publication and slice/public-docket (not_judged), ui/published (cannot_tell), tool/case-checker (unavailable).
  Breaks: SignatureFault (what was signed "is not by the key stated"), CryptoUnavailable of found/signatures, and "checking a copy" (a stranger's machine checks alike).

H2-3 gap, packages/edge/words/src/words/programs.ts:321 (found.kind_unread) and refusals.ts:1566 (kind_unread)
  Both say that the copy is a complete one that can't be read. From this change on readManifest and verifyExport read complete copies, and answer kind_unread only for a kind of a later release: so the program's check says of such a copy that it is a complete one, which is false. Only slice/restore still answers it for a complete copy, until claude/tc-restore.
  Breaks: KindUnread ("a kind of copy that this Civicsmith does not know, as one of a later release"); 19f91f.

H2-4 gap, packages/edge/words/src/words/refusals.ts:1558 (export_ended)
  "The time for taking this copy is over. What you took is still good." ExportEnded now also means that an administrator withdrew the complete copy; then neither sentence holds: its time isn't over, and what was taken "is no copy".
  Breaks: ExportEnded, and the rule "the states of a complete copy" (ended).

H2-5 gap, packages/edge/words/src/words/codes/slice-export.ts (sources_unlocked)
  "Whether anything was is never told." The members whom it concerns are told (item of intake/source-parts, words/items.ts:75).
  Breaks: m99y27 ("its members are told so themselves, and everybody else only that this can happen").

From the account (H2-2 is its own named tradeoff, and stays a fault: the check can blame nobody without throwing):

H2-A1 gap, docs/engineering/slices/port/owed/tc-export.md ("Met", edge/words: "all that claude/tc-export owes")
  tc-contracts.md, "Owes", claude/tc-export, Words: the program's own words come with claude/tc-program "but for found.*, unchecked.* and lacks.*, which come with the codes". programs.ts:388 has lacks.reduced alone; no lacks.<LacksCode> came, and the page says neither that nor why. (The same page's lines for claude/tc-program have lacks.reduced give way there, so it may be left to that unit; then the page must say so.)
