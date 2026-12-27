**What is wrong.** A keeper's writing that names a day is held against the *earliest* day that the question may be tested against, where the contract says the *latest*. (`src/silence.ts`, in `silenceOf`: `days.some((d) => d < until.days[0])`.) The head's rule on silence says: "A keeper's writing that names a day before the last one looked at, as that of one meeting, speaks of that day and is none (`other_day`)", and `AbsenceFrom` says that the last day looked at is "the latest where it may be several". Two lines above, the writing's own date is rightly held against the latest.

**What it states.** A false "not followed", wherever a last day is counted in more ways than one (`either`, a holiday that may or may not move it, an unstated calendar). Two made-up cases on the drafts of pull request 1076:

- A request received on Wednesday 4 March 2026, under the text of 2026. The last day may be Saturday 14 March, Monday 16 March, or later. The agency writes "No determination was made by 14 March 2026" and "No notice of extension was sent", and decided on Monday 16 March, in time. The outcome is `not_followed`.
- A grand jury's report of 22 June 2026: the ninetieth day is Sunday 20 September, which may move to the Monday. The clerk of the court writes "No response was received by 20 September 2026"; the response came on Monday 21 September. The outcome is `not_followed`.

**The mend.** Compare with `last`, as the date of the writing is. It moves an outcome from `not_followed` to `undetermined`, so by the rule on versions it is a new method if an outcome by `civicsmith-outcome/1` is held anywhere by then. No list is shipped today, so none is.

Found by the second blind reader of the drafts of lists 1 to 8 (pull request 1076), whose task left the form as it is.
