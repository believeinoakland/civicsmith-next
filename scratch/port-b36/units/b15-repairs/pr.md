# A removed row is told under each of its ids, and three sentences on home addresses say what is done

After 1287. `slice/registers`, `edge/words`. Closes `npp6kxhdv` and `nqepvvgwv`.

**Registers.** Where the period of a file was corrected, more than one id may name one row. `rowsMovedAfter` told that such a row was removed under its own id alone. It now tells it once under each id that named the row, in both ways a row goes: removed by a member, or with the last document that kept it. One function in `src/barring.ts` does both. `slice/case-checks` and `slice/register-imports` compare each `removed` with the id they kept, so they are right by it unchanged. The case that removes a row of two ids now asks for both, once each.

**Words.** `screen.case.home-say`, `screen.docket.publish-look` and `place_entry` said that no home address or phone number of a person is published. A document that was public goes as it is (`vkn739`), and `slice/docket` and `slice/renditions` do so (`wasPublic`). The three now say that exception.

## As rulings (technical, a session's under Bob's delegation; none of it Bob's words)

1. **A removal is told under each id that named the row; the other moves under the row's own id, as before.** *Why:* whoever kept an older id was told by `period_corrected` that it changed, and what is asked for since is answered with the row's own id. A removal alone is for good, and has to reach what was kept from before. *Cost:* a reader gets one entry for each id.
2. **Rows removed before this are not told again.** *Why:* the feed tells what happened when it happened, and nothing is installed.
3. **The words say "a document that anybody could get"**, as the button beside them does ("If anybody can get it, say where").

## What it changes for a review copy

Less than was thought. A member's removal has each kept file that held the row give way to a copy, and that file is then told as gone, which `slice/case-checks` hears too (`documents_gone`). So by reading, a review copy that quotes the row was told by its document already. What nothing else told is `slice/register-imports`, which kept the reasons of a match with such a row.
