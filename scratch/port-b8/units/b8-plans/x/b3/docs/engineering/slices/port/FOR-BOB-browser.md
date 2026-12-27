# For Bob: one question about the team's own browser

Not raised in the canon viewer. It isn't urgent: nothing waits on it until a real sign-in has been tried from a deployed copy.

## `xy09dq` · kind: question

**May the team's own browser stop telling pages that a program drives it?**

You ruled that a fetch presents as the act of the member behind it, and that nothing is added to a request that announces an automated reader. Nothing in our requests does. But a browser driven by a program sets a mark that a page's own code can read (`navigator.webdriver`), and ours sets it. Some sites may refuse a sign-in because of it. We have not tried a real site yet, so we don't know how many.

- **A. Leave the mark on.** It is true: a program does drive this browser, for the member. *Cost:* a site that looks for it may refuse the member's sign-in or ask for more proof. The member then uses their own browser, and what they bring in is graded lower.
- **B. Switch it off.** The member signs in with their own hand, through a tool that acts as their browser does, and their own browser sets no such mark. *Cost:* it hides something true from a site that asks, and may look like getting around a refusal, which you ruled the system never does (`4bcd76`).

**Recommendation:** A for now. Decide again once real sign-ins have been tried and we know whether sites refuse for it. It is built this way today.
