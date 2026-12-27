# Design: whose body a records request asks
1. A second kind, `federal_records_request`, for what goes to a federal agency: FOIA alone, the two FOIA deadlines, their routes
   and letters, `shape: "records_request"` (it is one of the product's records requests). Every user keys laws, stages, venue,
   receipt, deadlines and guides by kind, so all follow at once; the only act is action-keeping's `own`. Levels within one kind
   would need the addressee's level everywhere, and a federal agency stands in no profile.
2. Within `records_request`, City against County and State: a records law says whom it binds (`binds`: levels, text, citation),
   a venue and a deadline whose body they are for (`bodies`). Same field on the City's own meeting rules, the Brown Act's, claims'.
3. The validator refuses a wrong pairing: laws of a kind that bind no body in common; a venue or deadline of a kind for a body
   none of its laws binds (`laws_apart`); a law's window on a kind that doesn't name it (`value_invalid`).
4. A federal request's venue and receipt are `{undetermined, citation}`: each agency's rules say where; its time starts at the part that answers.
5. FOIA read today: appeal's 10-day extension was missing; 90 days to appeal, start of the time and tolling told in the guide.
