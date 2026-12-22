# Reading the privacy checks and the openings

For canon `x28xse`'s seven checks and harvest map §6 item 336's "opportunities". One reader for each packet, from sections H (data), K (openings) and, where they bear on data, A and L. No names; the same words get the same answer in every packet. Two of the seven are not the provider's to answer: the team's keep-away and first-use notice, which are Civicsmith's own, and whether the developer is a Chinese organization, which hidden names can't show and the coordinating session fills in from public record.

Answer for each kind of account in kinds.json (merge kinds where every answer is the same, listing them all):

- **train**: is what is sent used to train models? `no` (words say it isn't, by default) · `no-with-exception` (state the exception) · `off-by-setting` (it is, until the holder turns it off; say who can) · `yes` · `conflict` · `not-addressed` · `not-read`. A route through other companies' models counts what is said of them too.
- **people**: may people at the provider read what is sent? `never` · `on-cause` (only for stated causes, such as suspected abuse, support the customer asks for, or a legal demand; list them) · `open` (reviewed as a matter of course, or for purposes such as improving the service) · `conflict` · `not-addressed` · `not-read`. Do not say whether `on-cause` is good enough; that is the product owner's to decide.
- **kept**: is it stated how long it is kept? `stated` (give the figure and any longer exception) · `stated-without-figure` ("as long as necessary") · `not-addressed` · `not-read`. Say in `note` whether zero retention is offered, and on what terms.
- **place**: where it runs or is stored: `stated` (give it) · `not-addressed` · `not-read`. **law**: the governing law, given, or the same two.
- **passed**: is each company it is passed to named? `named` (a list exists) · `kinds-only` · `not-addressed` · `not-read`.

**Openings.** What the packet offers that a volunteer civic group in one city, or its members, could take up: grants, credits, nonprofit, education, research, open-source or government programmes, free tiers that fit real use, discounts. For each: what it is, who qualifies, what must be done to get it, whether this group plainly qualifies, plainly doesn't, or it isn't shown (FACTS.md: it may or may not be a registered nonprofit), and its quotations. Leave out what plainly doesn't fit, but say in one line what was left out.

Write out-P/<id>.json: {"packet":"P07","accounts":[{"kinds":["…"],"checks":{"train":{"verdict":"…","quotes":[…at most 4],"why":"at most 35 words","note":null},"people":{…},"kept":{…},"place":{…},"law":{…},"passed":{…}}}],"openings":[{"what":"…","who":"…","how":"…","fits":"yes|no|not-shown","quotes":[…]}],"left_out":"one line"}
