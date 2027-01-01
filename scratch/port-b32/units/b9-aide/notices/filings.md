What goes wrong: how a member resolves a sentence that was pointed out, "it stands, and why, in their own words", is a `Wording` (`ResolutionAsked.stands`), which takes the mark of a machine's draft, and `resolvedJudged` (`src/sentences.ts`) keeps it. So a draft may stand where a member gives their reason.

What it breaks: `4kb8pd` (no draft is ever placed in a field that states a member's reason for an act) and `dfk3b4`.

What would mend it: `stands` is plain words, or a mark there is refused, as `slice/case-drafts` does by `never_drafted`. Look at the other reasons that are a `Wording` in this contract and in `slice/action` (`OverrideAsked.reason`).

How sure: read in the contract and the code on 27 December 2026; not run. The assistant drafts for a text whole (`states`), and whoever places the draft puts it in the text's words.
