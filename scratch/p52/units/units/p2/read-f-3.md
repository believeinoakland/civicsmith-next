# P2, F: reading ab84f848e0 and d95e85f681 with fresh eyes
NO TEST WAS RUN. Type checks (nice) pass for slice/filing-facts and slice/filings with their tests; biome passes. Mended in 6125d427de, comments of two contracts alone, which nobody but this reader has read.

## 1. My own table, before the accounts
| Reader | Before an approval (`approving.lists`) | At the act | Afterwards (`approval.listsNobody`) | To-do |
|---|---|---|---|---|
| the approver, who sees the table | the document, each heading, its first five values, whether they may say so | must say why, each document once; else `exhibit_lists_people` | their word and reason, as long as they see the document or could as it went | as an owner, see below |
| another owner who sees one of those columns | the same, for an approval of their own | the same; asked anew | the word and reason | none, where one approver said so of every column that this owner sees |
| another owner who sees none of them | nothing | `list_unknown`, as for any document | nothing, nor that something is withheld | none |
| one who sees another column of it, that the approver didn't | that column | asked of it | nothing of the other's word | told |
| a member of no project of it, a program | nothing; a program approves nothing | | | none |

**Offered** only where: not known to have been public; no member marked it; each telling column's values were read; none names a race, a sex or the like. Arch's four conditions, each in `listsIn`.
**Kept:** the reason, in a slot of the approval's act (`lists_nobody.<place>`); document id and a keyed print for each column. No heading, no value.
**Can be expunged:** the reason, with the approval's act (`slotsOf` takes every slot but the stake). That it was said stays, with who and when. A document expunged takes the exhibit and its tables; the id stays, as elsewhere.
**What an approval covers after a later change**
| Change | Covered? |
|---|---|
| another column or table declared since | no: owners who see it are told, the approver too if an owner. An approver who is no owner reads it on the letter's page alone |
| a member marks the document since | no: told, whatever was said |
| a new version of the letter | no: asked anew |
| the document found to have been public | nothing left to ask; only the approver reads the word then |
| the approval taken back | no: the word stops counting |
| the reason expunged | yes; the page says that the words went |

## 2. Found
| | Weight | What | Done |
|---|---|---|---|
| A | **2, once J fills the slot** | The slot gave "as many values as were read", and left-f told J that 200 rows are enough. A true list whose first rows say "U" and a later one "Hispanic" would then be offered as listing nobody, against Arch's "never where the values themselves name a race", and against the refusal's own words ("no value under it names"). The contract asks for every different value now, or `null`, by which it isn't offered | 6125d427de; left-f.md, for J |
| B | 5 | A column with nothing at all beneath its heading, an empty form, can't be said to list nobody, and stops the letter | left: on the safe side |
| C | 4 | A heading that is itself the value, "Hispanic" over yes and no, is offered, since its values name nothing. The approver sees both, and says so by name | left, as Arch's word has it; the screen's line in left-f 4a covers it |

No other of weight 1 or 2. Looked for and not found: a read or an approval going round for ever (the columns are read for the same exhibits that the judge goes by); the word telling of a table in a hidden project (`nobodyShown` asks the column itself); a fingerprint of a heading left after an expunging; a place where slots are listed by name and this one lacks.
d95e85f681 is right: nothing looks a document through for an address or a phone number.
**Packets and tables of figures:** nothing built; Arch is asked (read-f-2.md, A).

## 3. Cases, traced by hand
- **lists-nobody** (filings), each act: `prepare`, `readOutgoing`, `approveText` (all six fields; `why` with `drafted: null`). No contest reads as a fact about a person. `listsNobody: []`: no other refusal stands, so `exhibit_lists_people` with the document; twice: the second alone is named; bo: nothing is asked of him, so `list_unknown`. bo's approval raises ann's To-do, hers ends it, "Ethnicity" raises it again. "Hispanic" as the sixth value: the same first five, `maySayNobody` false, refused first.
- **lists-people**, second case: "Black or African American" is parted at "or", and both parts are whole words of the list. "1", "W" and "34" are none.
- **exhibit-list**: its column has no values to read, so it is refused as before.
- The others only gained `listsNobody: []` and `lists: []`; every call of `approveText` in packages has it but `ui/action`, which is A's.
