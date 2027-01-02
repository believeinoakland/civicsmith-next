# The third, fresh reading of L1 (slice/held-copies): b3c75a35c2 and e6dea7f7a3

**No test was run.** Not blind: the two earlier readings were opened in the same step as the rulings, so my table below owes something to theirs.

## The coordinator's question
**Can anybody who may not know of the hold learn by a part's number that more than 200 MB are locked? Yes, at e6dea7f7a3. Weight 2, mended in 25d221957c.**

| Way | Who | Before | Now |
|---|---|---|---|
| `openTakings`, `downloads[].part` | an administrator who can't see the hold, the one who agreed among them | read the number | `null` for whoever can't see the hold |
| the same | who placed the hold or asked, and sees it no more | read the number | `null` |
| `takingsOf`, and a taking by its id | only who sees the hold, or has a part | | the same one function (`shown`) |
| an item of a download | all with a part | no number, never had one | the same. How many downloads there were is told; a part taken twice and two parts look alike |
| refusals of the door (`file_part_unknown`) | whoever asked, who must see the hold to get that far | | the same |
| an AI, any other member | nothing at all | | the same |
| a member's own file (L3) | its member: how many parts **their own** file has | | nothing of the team's. That there is a hold they learn, as item 1366 wants; which, only if they see it |

What an administrator who can't see the hold still learns: that there is a legal dispute, who asks and why (item 1424). The one who agreed reads the lawyer a fingerprint without the part's number; time and order stand beside it, and the lawyer's file must equal one of them.

## My table: a download, by what befalls it
| Befalls | Before the row is written | Under way | Last entry given, last bytes not | Done |
|---|---|---|---|---|
| a stop | refused | breaks off at the next piece | **was ended all the same: a, mended** | stays; not called back |
| another asked for (after a suspension) | refused | breaks off (b3c75a35c2, right) | the same as a, mended | stays |
| the hold released | refused | breaks off by the asker's sight, asked anew before the last entry | goes out; 1424 asks a stop, not this | stays |
| asker or administrator gone | refused | breaks off | goes out | stays |
| a copy destroyed | not in it | breaks off, by `making` | goes out as it was | stays |
| the 7 days end | refused | goes on | goes on | stays |
| two at once | each a row, its own fingerprint | each alone | each alone | kept once, never changed |
| a fingerprint twice, malformed, of no download | | | `fingerprint_kept`, `fingerprint_malformed`, `download_unknown` | |

## Found
| | Weight | What | Done in 25d221957c |
|---|---|---|---|
| a | 3 | Between the last entry and the last bytes a stop wasn't seen: the door had a fingerprint kept, and ended the file | `gaveWhole` refuses as `taking_over` where it was stopped or another asked for since; the door already breaks off at a refusal. In the fingerprint's case |
| b | 2 | the part's number, above | `Download.part` is `null` without the hold's sight. In the same case |

Nothing else. **It holds:** the head's promise (no digest of a copy; the fingerprint is of sealed bytes); a fingerprint is written by no member's act, and by no op; it travels in a team's copy with its row and goes with its hold; `null` for good where a download broke off; `isNewest` is read from fresh rows before each piece. Canon yeq2a5, 5qbxm3 and the rulings ask no more of these two commits.

**Cases traced by hand:** the fingerprint's, line by line, with its new end (eve stops while `open`; the first download has no fingerprint, so the refusal comes from the stop and not from `fingerprint_kept`); the changed end of two-members' third case, as read-l1-2.md has it: ann may ask since dee administers and the fourth is suspended; with eve back only `isNewest` breaks it off; five takings read `over, over, stopped, over, over`.
