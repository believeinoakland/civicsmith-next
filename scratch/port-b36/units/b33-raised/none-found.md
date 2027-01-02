Weight 2. Read in the code of main, not run.

Where the job that answers from the record finds no page at all, no job is made (found/ai-jobs src/from-record.ts) and the exchange takes `answers: null` (slice/assistant src/exchange.ts, `prepares` and `looksFurther`). The member then reads "How far this answers what you asked wasn't settled.", beside "Pages read: 0". Nothing untrue is said, yet nobody is told plainly that the search found nothing.

Should: the member reads what was searched for, and that nothing was found in what was searched; never that there is nothing. What could not be searched is told beside it, as now.

Nobody meets it until the job is offered.
