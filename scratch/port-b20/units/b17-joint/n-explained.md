`ui/shell` has a new function, `explained` (in pull request of claude/sm-b17-joint, item 1261, step 2): it shows an AI's reason as it was written, or "No explanation is shown." where there is none or an empty text. An AI's own words come as an empty text to a member who may not see all that the AI had read, so a blank line, or no line, would tell them that something is hidden. `setAside` uses it already, so each list of what was set aside has it without a change; the key `screen.shell.aside-no-reason` is gone.

Who must act: the screens that still show an AI's reason by `written`, or leave the line out where it is empty. For each, `explained` in its place:

- `ui/action`: src/action-proposed.ts (why a day depends on another; why laws, a tier or what is sought are proposed), src/counsel-theories.ts (why a theory is proposed), src/text-sentences.ts (why a sentence was pointed out), src/due.ts (why something is a dependency, twice).
- `ui/case`: src/case-suggested.ts (why a sentence was flagged), src/docket-filed.ts (why a response is suggested; its summary reads the same whether it is `null` or empty).
- `ui/matter`: src/making*.ts, to be looked at: whether the note of a row of a proposed determination is shown before it is taken up.

Until the packages beneath these give an empty text (step 4 of item 1261), nothing is shown wrongly by it.
