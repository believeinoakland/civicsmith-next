# A duty to pay isn't met by a payment whose amount wasn't found in its paper

Until now a duty matched to such a payment read "met", or "met late". Now it reads as not due yet until it is due, and as not known after that, "because an amount that it was said to be paid by wasn't found in the words that it was read from, as they were read". Settles the notice n52y6r719. Stands on `claude/sm-b26-joint` and lands after it.

## What was decided
`O` is packages/substrate/obligations, `F` packages/substrate/obligation-forms.

- **A payment with an amount that its passage was found not to have meets no duty, and makes none late** (`O/src/came.ts:97`, `O/src/occurrences.ts:906` to 915). By `s9p9w3`: a calculation that counts such a figure leaves the duty undetermined once it was due, and the figure by itself can say no more. *Tradeoff:* a true payment behind a bad scan, or an amount typed wrongly by a cent, leaves the duty not known until somebody reads the figure in again and matches it, and nobody is sent a message about that.
- **A calculation that shows the duty met in time still meets it; by one of a later day nobody is called late** (`O/src/occurrences.ts:906` and 911, together), since the payment may have been made in time. A change recorded as "met late" by a calculation is likewise told no more to a reader whose own match is such a payment, or an event that was withdrawn (`O/src/rests.ts:373`). *Tradeoff:* an office that did pay late may be called late by nothing.
- **Where the duty states no amount, the day alone is asked, and it may read "met"** (Arch, 1 January 2027; `statesAmount`, `O/src/came.ts:68`). The code tells it by what the duty holds: by canon `0ek1dp` its amount is the money facts that it cites (`performance.moneyFacts`), and it has no other. *How far it reaches:* a payment can't be matched to a duty that cites none (`not_a_pay_obligation`, `O/src/matching.ts:84`), so this bears only on a duty that was matched and then revised to cite none. A duty only to pay by a day that never cited an amount is met by an event, whose amounts were never asked. *Tradeoff:* a duty whose text states an amount that nobody cites any more reads "met" too.
- **Money still to come leaves the duty overdue after its day**, though its amount wasn't found: by nobody's word was it paid.
- **Where it can't be told whether the passage has the amount, the duty stays "met"**: a scan, a table, a figure recorded before this was asked. Else no scanned payment would meet any duty.
- **A figure read from another goes by that one's passage too** (`O/src/came.ts:60`), or the same number would meet a duty by a detour. One unfound amount among several holds back all, since nothing compares the sum with what is owed.
- **A reason of its own** (`paid_amount_not_found`, `F/contract.ts:410`): `match_unsure` says that it isn't known whether the payment happened, which sends the member to look for the wrong thing. A payment that was only planned, or withdrawn, still says `match_unsure` first.
- **Whoever doesn't see the payment is told what they are told today**: not due yet, then overdue.

## What it doesn't do
- It doesn't say the doubt beside "not due yet". The figure's own page says that the amount wasn't found. Nothing on a screen offers to match a payment yet; that belongs to the form that will.
- It doesn't compare the sum paid with the sum owed.
- It asks nothing of the amounts of an event that a duty was matched to.

No migration. Contracts: `F` 59,527 bytes, `O` unchanged.

## For Arch, a fold under `s9p9w3`
"A duty matched to a payment whose amount its passage was found not to have is not due yet until it is due, and undetermined after that, with that reason, unless a calculation shows that it was met in time. Nothing calls it late meanwhile. Where the payment itself is still to come, the duty stands as without it. Where the duty cites no amount any more, the day alone is asked."

## Notices met
n52y6r719. None raised.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5embNdUJ4JMqDXWzwhN
