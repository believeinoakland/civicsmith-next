Found by reading the code, beside G17 of the first internal walk. Weight 1: an office that answered can be recorded as not having answered.

Way: a request is sent on 1 December, with a reply due by 23 December; a reminder is sent on 10 December; the office's reply comes on 20 December and names no letter. A member judges the reply ("denied"). After that `evaluateResponse` takes `found: "none"` ("nothing came back by the clock"), and it is then the evaluation in force.

Cause: a reply that names no letter answers the last sending before it (`answeredBy`, slice/action-keeping src/fold.ts:62), here the reminder. `unansweredBy` (src/attached.ts:101) goes by `answers` alone, so the request still counts as unanswered, and its date, which stands `overdue` until a member settles it, says that nothing came. `notJudged` (src/judging.ts:55) looks besides only for replies not judged yet, and this one is judged.

To do: a sending after which a reply of the office's own came, whichever letter that is said to answer, isn't one that nobody answered. A sending made after the last reply still is, so that silence after a new letter can be found. The words of `NotUnanswered` in contract.ts say so.
