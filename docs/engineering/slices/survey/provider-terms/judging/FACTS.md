# The use being judged: a neutral fact sheet

The application is called "the application" here. Nothing below is a claim that any term allows it.

**Who and where**
- The application is free, open software. Its makers run no service for anyone and hold nobody's account, key or data.
- Each group of volunteers ("the group") runs its own copy in its own account with a cloud hosting company. A copy has members, who sign in to it. It is reached over the web, by its members only, except for the finished work the group publishes.
- The group is not a business and sells nothing. It may or may not be a registered nonprofit.

**Whose account, who pays**
- Each person connects their own account and pays the provider themselves. A personal subscription serves only the person who holds it: no other member's requests go through it.
- An API account, or a subscription the provider sells to a team, may be held by a person, by a project within the group or by the whole group, and may then serve the members it was connected for.
- Nobody is charged for access, and no access is resold.

**How an account connects.** Three routes are judged apart:
- *R1, key:* the person enters an API key (or a key that comes with a plan). It is kept in the hosting company's secrets store in the group's own hosting account. The hosting company's gateway adds it to each request. The application's own code cannot read it.
- *R2, provider's program:* the provider's own program, unmodified, runs in a container in the group's hosting account, one for each person. The person signs in on the provider's own page. The program keeps its sign-in, encrypted between uses. The application sends the program a text and receives a text.
- *R3, sign-in held apart:* where the provider gives a sign-in to applications, a small separate program in the group's hosting account keeps the token encrypted, adds it to requests to that provider alone, and renews it.

**What a request is**
- A member asks a question and the application sends one or several requests in answer, some without a person watching each one. Some work runs on a schedule the member set. The pace is that of a person's work, not bulk.

**What the work is**
- Members investigate how public bodies and public officials do their jobs, from public records, to publish findings with their evidence, to write to officials, and to file requests and complaints. It names real people, chiefly in their public roles.
- The AI reads documents, finds passages, and drafts. It decides nothing: a person reviews, concludes, signs and sends. Every published statement of fact cites a record. No person is given a score. No identification from faces or other biometrics.
- Nothing is used to train a model.
