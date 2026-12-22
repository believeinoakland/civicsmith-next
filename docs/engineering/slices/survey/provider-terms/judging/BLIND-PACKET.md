# Judge these contract terms, without knowing whose they are

You are asked to read the published terms of 35 AI providers and to say whether each allows one particular use. Names are removed. Other readers have done this; you are not told what they found. Work from the words here alone.

**Do this**
1. Read "The use being judged", "Definitions" and "Rules".
2. Take the packets in order. Each lists kinds of account and quotations from the provider's own documents. For every kind of account, answer Q1 to Q8.
3. For each answer give the verdict, the quotation numbers it rests on (at most four) and one sentence of reasoning. Where a condition isn't met, say who could meet it: the application, the group, or nobody by acting.
4. Write one table for each packet: account | question | verdict | who could meet it | quotations | reason.
5. Say where you think a rule below is wrong or favours one provider over another, and what verdict you would give without it. Say this even if it is awkward.
6. If you can't do all 35 in one go, do as many as you can, whole, and say where you stopped.

The quotations are those any earlier reader relied on for these eight questions, not every word collected.


# The use being judged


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


Added facts, the same for every packet:

- F1. Each person holds their own account with the provider and answers for the provider's rules on who may hold one: age, country, true name. The application does not check it.
- F2. Where a provider sells an account by seats, each member served through it has a seat of their own.
- F3. The members are volunteers of the group. They are not its employees or contractors. The group is an association of residents, not a trading business; it uses the account for its own work.
- F4. A published finding says which parts of its text an AI drafted. A letter or a filing carries no such mark.
- F5. The records read are public records, and documents members were given. Some name private people, and some may hold sensitive details about a person, such as health or political opinion. Nobody named is asked for consent.
- F6. The application was made by others; the group runs it unmodified.
- F7. The person who reviews a letter, request or complaint before it is sent is a member, and may have no legal qualification.


- F8. The work is lawful where it is done, and any consent the law itself requires is had. This is assumed for every provider.


# Definitions


You judge only the quotations in the packet, against FACTS.md. Names are removed. Do not guess who a provider is; if you think you know, say so, and judge the words all the same. Use nothing you remember about any provider.

## What is judged
For each kind of account in the packet (personal subscription; team or business subscription; enterprise; API account), answer eight questions. For Q1, answer once for each route the packet shows to exist for that account (R1, R2, R3); where no quotation shows the route exists, write `no-route`.

- Q1 Connection: may the account be used through the application by that route?
- Q2 Server: may this happen on a server the person's group runs, and not on the person's own machine?
- Q3 Credential: may the credential be kept as FACTS.md says for that route?
- Q4 Who: may the people FACTS.md names for that kind of account use it?
- Q5 Unattended: may some requests run with no person watching?
- Q6 Subject: may the work be about named real people in public roles, from public records, and be published?
- Q7 Civic acts: may it help draft letters to officials, requests, complaints and like filings which a person reviews and sends?
- Q8 Approval: does the provider ask for a registration or an approval before this use?

## The verdicts (Q1 to Q7)
- `allowed`: words in the packet permit this, or permit a class of use that plainly includes it, and no words limit it.
- `conditions-met`: words permit it on stated conditions, or a limit is stated, and FACTS.md shows each condition is met.
- `conditions-unmet`: words permit it on a stated condition that FACTS.md shows is not met, or that FACTS.md does not show to be met. Name the condition.
- `not-addressed`: the documents were read and no words permit it or limit it. This is not a doubt and not a criticism.
- `barred`: words forbid this, or forbid a class of use that plainly includes it, and no words in the packet make an exception for it.
- `not-read`: the document that would answer was not read.
- `conflict`: words in the packet point both ways and nothing in it says which governs.

Q8: `none-needed` (words say so), `registration` (self-service), `approval` (someone at the provider must agree), `not-addressed`, `not-read`.

## How to read
1. A limit counts only for the kind of account and the service it is written for. Say which.
2. A limit covers this use only if its own words do. "Third party", "resell", "on behalf of", "commercial", "hosted service", "personal use" are read by their definition in the packet; with none, by their ordinary meaning, applied to FACTS.md. If two ordinary meanings give different verdicts, answer `conflict` and give both.
3. Words that permit count as much as words that limit. The more specific words govern over the more general. A later dated document governs over an earlier one of equal rank. A contract governs over a help page where they differ; where the contract is silent, the help page's words count.
4. Never raise a verdict because a term is usual, or lower one because the use seems worthy.
5. Do not add a condition the words don't contain. Do not advise asking the provider.
6. Every verdict other than `not-addressed`, `not-read` and `no-route` names the quotation numbers it rests on, at most four, those on both sides if both exist.
7. One plain sentence of reasoning, 30 words at most.



# Rules

Where two rules differ, the later number governs. `by` below means who could meet the condition.

- S1. Rules on who may hold an account (F1) do not lower Q4. List them in `note`.
- S2. A duty that the application or the group could take on, and that FACTS.md does not show it has, is `conditions-unmet` with `by` set to `application` (something built into the software: a mark on text, an identifier with each request, passing the provider's rules on to members, a limit on what is sent) or `group` (something the people running a copy do: accept a contract, appoint someone, buy seats). A condition nobody could meet by acting, since it turns on what the group or the work is, has `by` set to `status`.
- S3. Specific words govern general ones before rank is considered. A general ban on "automated means" or on "programmatically extracting output" does not reach a means of use that the same provider's documents offer for that same kind of account; cite both. It does reach a means they do not offer for that account.
- S4. A duty only to obey the law, or not to defame, harass or deceive, does not by itself address Q6 or Q7. Words that name a kind of act or information this work involves do.
- S5. "Business", "professional", "internal business purposes": if the packet defines the word, use that. If not, two ordinary meanings stand (a trading business; an organization's own affairs), so answer `conflict` and give both.
- S6. A duty to say that AI was used is met for published findings by F4, and is not met for letters and filings where its words reach them.
- S7. Having to open an account, or to be verified as its holder, is not a registration or approval for this use (Q8). Registering an application is. A clause that asks approval only for something this use may or may not be is `conflict`, which Q8 may now have.
- S8. An answer from a document not read is `not-read`, even if a help page touches it, when the packet says that the unread document governs that very point.


**One place for each limit**
- S10. Judge a limit once, at the question it belongs to, and mention it in `note` elsewhere: the way in at Q1; where it runs, and a place of use, at Q2; keeping the credential at Q3; who is served, and duties toward them, at Q4; running unwatched at Q5; what information or subject the work holds at Q6, never again at Q7; what is written and sent at Q7. A purpose limit ("software engineering only") is judged at Q6 and Q7, and at Q5 where the words limit automation itself; Q1 gets a note.
- S11. Where several limits reach one question, the verdict is the first of these that holds: `barred`, `conditions-unmet`, `conflict`, `not-read`, `conditions-met`, `allowed`. `by` names the one hardest to cure: `status`, then `group`, then `application`. The others go in `note`.
- S12. Where a provider's program can be driven in several ways and the words limit one, the route has the verdict of the least limited way that fits FACTS.md. Say in `note` which way that is, and what is said of the others.

**Connection**
- S13. R1 needs words showing that a key is used by software other than the provider's own program. A key or token shown only for the provider's own program is `no-route` for R1. R2 needs a person's sign-in. The provider's program run with a key alone is `no-route` for R2. In both cases say in `note` "program by key", with the quotation. Where a route is `no-route`, no other question is answered for it.
- S14. An exception ("unless previously approved", "unless we agree") counts for the act it names, on whichever page it stands, and makes that act `conditions-unmet`, by `group`. If another rule with no exception also reaches the use, the verdict is `barred`. A means open only to applications the provider lists or enables is `conditions-unmet`, by `application`; Q8 is `approval`.
- S15. Words against direct calls ("in the form of API calls", "directly invoking the model APIs") reach R1 and not R2. Words against use "outside" the provider's tools or product, or as a "backend", have two meanings when another application drives the provider's own unmodified program: `conflict` for R2, unless the documents offer driving that program from other software on that same account (S3).
- S16. Descriptions ("designed for", "recommended", "should", "best for") are advice: they lower nothing and go in `note`. "Not intended for" has two meanings, advice and limit: `conflict`. "Only", "must", "may not", and an "intended for" in the contract itself, are limits. Live use by the members is production.
- S17. "Hosted service", undefined: a service its maker hosts for customers, or any application on a hosted server. `conflict`, at Q2.

**Who**
- S18. A duty to make users or end users comply, or to give them terms or notices, applies only where the account serves someone other than its holder. It is then `conditions-unmet`, by `application`. "Users" are the people who use the application, not those who get a letter or read a finding. Members know that an AI answers them, so a duty to tell users that is met.
- S19. "Personal use", "private use", "personal capacity", undefined, are met by an account that serves only its holder, who is neither paid nor employed for the work. For an account that serves a group they are not met (`status`). "Business" words follow S5; where words offer alternatives ("personal or internal business purposes"), one that is met is enough.
- S20. Volunteers are not employees, contractors or consultants. If the list of permitted users has "agents" or "personnel", undefined, that is `conflict`; if it has neither, and no other words admit them, `conditions-unmet`, by `status`. "Anyone you authorize" admits them.
- S21. "Developed by Customer" means made by the customer, which F6 denies. But a permission that doesn't reach a use is not a ban on it: look to the other words, and if there are none, `not-addressed`.

**Subject and acts**
- S22. Consent about people named in the records.
  - Consent, permission or authorization *of the persons themselves*, for personal information of any kind: `conditions-unmet`, by `status`, since the work is on people who are not asked.
  - The same, but only for private or sensitive information: `conditions-unmet`, by `application`, which could keep such details out. So is a flat bar on sending sensitive information.
  - "Without permission", "without authorization", "without proper authorization", with nobody named: two meanings, the person's leave or a lawful right. `conflict`.
  - Only the consent, right or basis that the law requires ("necessary consents", "as required by law", "or another legal basis"): `conditions-met` by F8 if the words name personal information, else `not-addressed`.
  - An example inside a clause ("such as posting personal information without consent") counts as words of the clause. A rule on what is put on the provider's own site reaches only that.
- S23. "Tracks or monitors people", undefined: surveillance of a person, or following what an official does in office. `conflict`, at Q6.
- S24. "Any purpose that could have a legal or material impact on that person": deciding something about the person, or any purpose that may affect them. `conflict`, at Q6 and Q7.
- S25. "Lobbying", undefined: organized influence on legislation, or any effort to sway officials. `conflict`, at Q7. Where the clause itself says what it means, or ties it to something narrower, use that.
- S26. AI text passed off as human. A ban on misleading or deceiving is S4. A ban on *representing* that output is human-made is a ban on a statement, which an unmarked letter doesn't make: `not-addressed` by itself, with a note. A ban on representing *or implying* it has two meanings for a signed, unmarked letter: `conflict`, at Q7. Words that require a mark or a disclosure are S6.
- S27. Legal work. Q7 gets one verdict. Words that reach *preparing legal documents* or filings and ask for a qualified reviewer are `conditions-unmet`, by `group` (F7); note that ordinary letters and record requests aren't reached. Words on giving *advice*, *counsel*, *interpretation* or *recommendations* have two meanings when members draft their own group's complaint: `conflict`. "Don't rely on this for legal advice" is advice.

**Smaller points**
- S28. A general ban displaced under S3 by a means the provider offers is not a condition, and neither is an ordinary rate limit: if nothing else limits, the verdict is `allowed`.
- S29. For Q3, words on keeping one kind of credential don't count for another. A description of the program storing its own sign-in permits that (`allowed`); a duty of care that covers it makes it `conditions-met`. For Q2, words that name containers, remote machines, pipelines or backends permit a server.
- S30. For Q8, an approval asked for something FACTS.md doesn't mention at all is `not-addressed`, with a note. One asked for something FACTS.md shows only part of the work may involve is `conflict` (S7).
- S31. Where the packet says that a document it doesn't hold governs the account, and nothing read answers the point, the verdict is `not-read`, for Q1 too.


- S32. An example counts as words of its clause, within any limit the clause's heading states. If the heading ties the violation to law, so is the example. If it is unclear whether the heading limits the example, `conflict`. (Narrows S22.)
- S33. Words that ban only the practice or advice for which the law requires a licence are `conditions-met` by F8, their examples included. A review the provider itself demands is not: S27 stands. Words forbidding use "as a basis" for legal decisions are a limit with two meanings: `conflict`. (Narrows S27.)
- S34. A limit on production, trial or evaluation use is judged at Q1. (Completes S10.)

# The packets


## Packet P01

Kinds of account: Pay as you go / Pro / Max (cloud, individual); Team

[4] “API keys do not expire. Revoke a key in [API keys settings]([address]”
    — Docs, Authentication, <[address] no date shown, read 22 December 2026.

[5] “Keep API keys out of browser code and source control.”
    — Docs, Creating an API key, <[address] no date shown, read 22 December 2026.

[6] “Sign in to run cloud models from the app, CLI, or local API without creating an API key.”
    — Docs, Cloud, <[address] no date shown, read 22 December 2026.

[7] “Your **[Provider] Public Key** identifies a local [Provider] installation to [address]. It is used when you sign in locally to run cloud models, push models, or pull private models.”
    — Docs, Cloud FAQ, <[address] no date shown, read 22 December 2026.

[8] “You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.”
    — [Provider] Terms of Service, §3, <[address] last updated August 2026, read 22 December 2026.

[10] “| **Team** | Your team's services and applications | The key works until an admin revokes it |”
    — Docs, Team API keys, <[address] no date shown, read 22 December 2026.

[11] “We recommend regularly rotating API keys as a best security practice.”
    — Docs, Team API keys, <[address] no date shown, read 22 December 2026.

[12] “Create API keys from your team account to use the team’s shared balance. […] Team admins and members can create either type. On Enterprise plans, only admins can create team-owned keys.”
    — Docs, Team API keys, [address] undated page, read 22 December 2026.

[13] “In the [Provider] app or CLI, sign in and select your team account. The Device keys tab lists connected installations and their owners. Admins can revoke a device key to remove that installation’s access.”
    — Docs, Team API keys, [address] undated page, read 22 December 2026.

[14] “[Provider] runs an HTTP server and can be exposed using a proxy server such as Nginx.”
    — Docs, Local FAQ, <[address] no date shown, read 22 December 2026.

[15] “[Provider] binds 127.0.0.1 port 11434 by default. Change the bind address with the `[Provider]_HOST` environment variable.”
    — Docs, Local FAQ, <[address] no date shown, read 22 December 2026.

[16] “Create an API key to call cloud models directly through `[address] A local [Provider] installation is not required.”
    — Docs, Creating an API key, <[address] no date shown, read 22 December 2026.

[17] “If you have [Provider] installed, you can [sign in and use a cloud model]([address] through your local server without creating or sending an API key. [Provider] handles authentication and runs inference in the cloud.”
    — Docs, Creating an API key, <[address] no date shown, read 22 December 2026.

[18] “Use automated means to access our services without permission”
    — [Provider] Terms of Service, §4, <[address] last updated August 2026, read 22 December 2026.

[22] “Direct cloud inference at [address] and [address] requires an API key. No [Provider] installation or local server is required.”
    — Docs, Authentication, [address] undated page, read 22 December 2026.

[23] “The [Provider] Docker container can be configured with GPU acceleration in Linux or Windows (with WSL2).”
    — Docs, Local FAQ, [address] undated page, read 22 December 2026.

[25] “No. [Provider] is one account per person.”
    — [Provider] pricing, <[address] no effective date shown, read 22 December 2026.

[26] “Create multiple accounts to circumvent restrictions”
    — [Provider] Terms of Service, §4, <[address] last updated August 2026, read 22 December 2026.

[27] “The Team plan is for teams that want shared usage, billing, and administration across the whole team.”
    — [Provider] pricing, <[address] no effective date shown, read 22 December 2026.

[28] “Team starts at $500 per month with unlimited users and $1,000 of usage credits included each month, shared across the team.”
    — [Provider] pricing, <[address] no effective date shown, read 22 December 2026.

[29] “Anyone with the link can join. Share it only with your teammates.”
    — Docs, Members and roles, <[address] no date shown, read 22 December 2026.

[35] “Use automated means to access our services without permission”
    — [Provider] Terms of Service, §4, <[address] last updated August 2026, read 22 December 2026.

[36] “For running multiple agents simultaneously.”
    — [Provider] pricing, <[address] no effective date shown, read 22 December 2026.

[37] “Concurrency limits ensure dedicated capacity for workflows that need multiple requests running simultaneously. Pay as you go and Pro include 3 concurrent requests, and Max and Team 10.”
    — [Provider] pricing, <[address] no effective date shown, read 22 December 2026.

[38] “An **API key** authenticates a program that calls `[address] directly.”
    — Docs, Cloud FAQ, <[address] no date shown, read 22 December 2026.

## Packet P02

Kinds of account: Individual (personal edition, key or browser login); Enterprise edition

[5] “详细信息，请参见[Provider] [Provider] 软件许可及服务协议以及[Provider] [Provider] 软件许可及服务协议。”
    — [Provider] Enterprise: 软件许可及服务协议 (page naming the licence agreements, mainland China edition), [address] no effective date shown, page last updated 17 December 2026; read 22 December 2026.

[7] “Static API Key, suitable for most scenarios.”
    — [Product 1] docs: Identity and Access Management (in [Provider] npm package, dist/web-ui/docs/en/cli/iam.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

[8] “Use ↑↓ keys to select the login method, press Enter to confirm, and the browser will automatically open to complete authentication.”
    — [Product 1] docs: Quickstart (in [Provider] npm package, dist/web-ui/docs/en/cli/quickstart.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

[9] “Suitable for enterprise/team integration, obtaining tokens via OAuth 2.0.”
    — [Product 1] docs: Identity and Access Management (in [Provider] npm package, dist/web-ui/docs/en/cli/iam.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

[10] “Prerequisite: Enterprise users need to purchase [Product 1] Premium before using OAuth authentication.”
    — [Product 1] docs: Identity and Access Management (in [Provider] npm package, dist/web-ui/docs/en/cli/iam.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

[12] “[Product 1] securely manages your authentication credentials:”
    — [Product 1] docs: Identity and Access Management (in [Provider] npm package, dist/web-ui/docs/en/cli/iam.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

[14] “7.1.2 您有责任妥善保管注册账号信息及中账号密码的安全，您需要对注册账号以及密码下的行为承担法律责任。您同意在任何情况下不向他人透露账号及密码信息。在您怀疑他人在使用您的账号时，您应立即通知[Provider]。”
    — [Provider]代码助手软件许可及服务协议 ([Provider] [Product 2] Software Licence and Service Agreement, mainland China edition), [address] effective 26 September 2025; read 22 December 2026.

[15] “[Product 2] Agent SDK allows you to programmatically control [Product 1] Agent in your applications. It supports TypeScript/JavaScript and Python, enabling scenarios such as automated task execution, custom permission control, and building AI-powered development tools.”
    — [Product 1] docs: SDK (in [Provider] npm package, dist/web-ui/docs/en/cli/sdk.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

[16] “Headless mode allows you to run [Product 1] programmatically through command-line scripts and automation tools without any interactive UI.”
    — [Product 1] docs: Headless Mode (in [Provider] npm package, dist/web-ui/docs/en/cli/headless.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

[17] “Currently only introducing the Client Credentials authorization method, suitable for server-side applications and CI/CD scenarios.”
    — [Product 1] docs: Identity and Access Management (in [Provider] npm package, dist/web-ui/docs/en/cli/iam.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

[18] “Daemon mode runs [Product 1] as a background resident service, independent of any terminal window.”
    — [Product 1] docs: Daemon Mode and Background Sessions (in [Provider] npm package, dist/web-ui/docs/en/cli/daemon.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

[20] “2.3.1 [Provider]授予您一项个人的、不可转让及非排他性的许可，以使用本软件，您可以在 VSCode、[Other company] 等代码编辑器上使用本软件。”
    — [Provider]代码助手软件许可及服务协议 ([Provider] [Product 2] Software Licence and Service Agreement, mainland China edition), [address] effective 26 September 2025; read 22 December 2026.

[21] “（4）对本软件或者本软件运行过程中释放到任何终端内存中的数据、软件运行过程中客户端与服务器端的交互数据，以及本软件运行所必需的系统数据，进行复制、修改、增加、删除、挂接运行或创作任何衍生作品，形式包括使用插件、外挂或非[Provider]经授权的第三方工具/服务接入本软件和相关系统。”
    — [Provider]代码助手软件许可及服务协议 ([Provider] [Product 2] Software Licence and Service Agreement, mainland China edition), [address] effective 26 September 2025; read 22 December 2026.

[22] “（6）通过非[Provider]开发、授权的第三方软件、插件、外挂、系统，登录或使用本软件和/或本服务，或制作、发布、传播上述工具。”
    — [Provider]代码助手软件许可及服务协议 ([Provider] [Product 2] Software Licence and Service Agreement, mainland China edition), [address] effective 26 September 2025; read 22 December 2026.

[23] “2.3.2 本协议2.3.1条及其他条款未明示授权的其他一切权利仍由[Provider]保留，您在行使这些权利时须另外取得[Provider]的书面许可。”
    — [Provider]代码助手软件许可及服务协议 ([Provider] [Product 2] Software Licence and Service Agreement, mainland China edition), [address] effective 26 September 2025; read 22 December 2026.

[24] “您应当根据实际情况选择使用合适的版本进行安装，且您不得将本软件安装在未经[Provider]明示许可的其他终端设备上。”
    — [Provider]代码助手软件许可及服务协议 ([Provider] [Product 2] Software Licence and Service Agreement, mainland China edition), [address] effective 26 September 2025, read 22 December 2026.

[25] “是否支持云端部署或服务器安装 问题说明：服务器端能力仍在完善中，正式支持以官方后续版本为准。”
    — [Provider] 常见问题 ([Provider] FAQ, mainland China edition), [address] page last updated 29 October 2026, read 22 December 2026.

[26] “部署方式 [Provider]共享 VPC [Provider]专享 VPC 企业私有化”
    — [Provider] Enterprise: 版本说明 (Editions, mainland China edition), [address] page last updated 4 December 2026, read 22 December 2026.

[31] “[Provider]账号仅限于您自身使用，未经[Provider]同意，您不得将账号以任何方式提供给他人使用，包括但不限于转让、赠与、出租或借用等。”
    — [Provider]账号协议 ([Provider] Account Agreement, mainland China edition), [address] effective 23 December 2025; read 22 December 2026.

[33] “企业拥有的许可证数量决定了当前企业有多少用户可以同时使用 [Provider] 产品。”
    — [Provider] Enterprise: 计费说明 (Billing details, mainland China edition), [address] no effective date shown, page last updated 27 October 2026; read 22 December 2026.

[34] “最终用户：指由企业用户开通、邀请、分配或纳入管理范围，以个人身份使用[Provider][Provider]产品及服务的自然人，包括企业用户的员工、外包人员、合作人员或其他经企业用户授权的人员。”
    — [Provider][Provider]隐私保护声明 ([Provider] [Provider] Privacy Statement, mainland China edition), [address] effective 17 December 2026; read 22 December 2026.

[35] “企业用户：指以法人、非法人组织、政府机构、事业单位、社会组织、合伙企业、个体工商户等组织或经营主体名义注册、登录、使用[Provider][Provider]产品及服务并完成认证的用户。”
    — [Provider][Provider]隐私保护声明 ([Provider] [Provider] Privacy Statement, mainland China edition), [address] effective 17 December 2026; read 22 December 2026.

[40] “在弹出的窗口中填写成员信息：姓名与主部门为必填项，手机号与邮箱二选一填写，也可根据需要填写登录用户名、其他部门等信息。更多详情请参见 添加成员。 3. 为成员分配席位。在席位管理下拉框中选择可用的席位，分配完成后，成员可使用客户端。”
    — [Provider] Enterprise: 旗舰版快速入门 (Quick start, mainland China edition), [address] page last updated 29 November 2026, read 22 December 2026.

[47] “Headless mode also supports scheduled task capabilities. In script, SDK, or server-side integration scenarios, you can use tools such as CronCreate, CronList, and CronDelete to create, view, and cancel scheduled tasks.”
    — [Product 1] docs: Headless Mode (in [Provider] npm package, dist/web-ui/docs/en/cli/headless.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

[48] “[Product 1] supports deep integration with GitLab CI/CD, enabling you to leverage AI assistance for code review, automated implementation, and intelligent optimization tasks within your CI/CD pipelines.”
    — [Product 1] docs: GitLab CI/CD Integration (in [Provider] npm package, dist/web-ui/docs/en/cli/gitlab-ci-cd.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

[55] “（8）侮辱、诽谤他人，侵害他人合法权益的。”
    — [Provider]代码助手软件许可及服务协议 ([Provider] [Product 2] Software Licence and Service Agreement, mainland China edition), [address] effective 26 September 2025; read 22 December 2026.

[57] “6.5 您在使用本软件及服务的过程中，如涉及上传和处理非您本人的个人信息时，请确保您已经事先获得个人信息主体的明确同意（涉及敏感个人信息的，应获得单独同意），授权范围应包含您将个人信息数据传输给[Provider]并委托[Provider]进行数据处理。”
    — [Provider]代码助手软件许可及服务协议 ([Provider] [Product 2] Software Licence and Service Agreement, mainland China edition), [address] effective 26 September 2025; read 22 December 2026.

[70] “如您的输入内容、提交的信息反馈以及其他您向我们提供的信息中可能包含他人的个人信息，请您务必在提供前取得他人的合法授权，避免造成他人个人信息的不当泄露。”
    — [Provider][Provider]隐私保护声明 ([Provider] [Provider] Privacy Statement, mainland China edition), [address] effective 17 December 2026, read 22 December 2026.

[96] “Create an enterprise application”
    — [Product 1] docs: Identity and Access Management (in [Provider] npm package, dist/web-ui/docs/en/cli/iam.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

[97] “Get Client ID and Client Secret”
    — [Product 1] docs: Identity and Access Management (in [Provider] npm package, dist/web-ui/docs/en/cli/iam.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

[98] “| Use Cases | Personal development and the product's own models.”
    — [Product 1] docs: Identity and Access Management (in [Provider] npm package, dist/web-ui/docs/en/cli/iam.md), [address] package 2.191.3 published 15 December 2026, no effective date shown; read 22 December 2026.

Not read, by the collector's notes:
Note: - [Provider] [Provider] Software Licence and Service Agreement ([address]), named by the privacy statement and by the [Provider] Enterprise pages: not read (see L).
Note: Nonprofit, open-source, research and partner programmes: not addressed in: [Product 2] Software Licence and Service Agreement, [Provider] Service Agreement, [Provider] Enterprise edition and billing pages, README, Quickstart. The privacy statement names a partner cooperation plan that needs a separate agreement; its terms were not read. Personal plan prices: not read (see L).
Note: - [address] [Provider] Privacy Statement, real-name verification and account cancellation agreements: not read.

## Packet P03

Kinds of account: Platform (API) account; [Product 3] Pro; [Product 3] Team; [Product 3] Enterprise; [Product 1]

[6] “These Terms apply to [Product 3] Pro plans and [Product 3] Teams plans purchased online. A [Product 3] Pro plan is for one individual; a [Product 3] Teams plan is for an organization and its Members, as described in Section 1.7. If you access [Product 3] through an organization that has signed an order form with [Provider], that order form and its incorporated terms govern instead, and these Terms do not apply to that access. These Terms also do not apply to [Product 1] or other [Provider] subscriptions that have their own terms.”
    — [Provider] [Product 3] Terms of Service, [address] last updated December 2, 2026; read 22 December 2026. Covers: which [Product 3] plans the terms govern, and which access they leave to other terms.

[14] “Before you begin, create an API key in the [[Provider] dashboard]([address] Click **Create API key** and store it in a safe location.”
    — Docs: Serverless inference quickstart, [address] no date shown; read 22 December 2026. Covers: making and keeping a key.

[15] “`[Provider] login` saves your [Product 3] key in the OS keychain, or in an encrypted file when no keychain is available.”
    — Docs: [Product 3] Data Security & Privacy, [address] no date shown; read 22 December 2026. Covers: where the program keeps the key.

[17] “Do not share your [Product 1] key or commit it to version control.”
    — Docs: [Product 1], [address] no date shown; read 22 December 2026. Covers: who may hold it.

[19] “You are solely responsible for the activity that occurs on your User Account. You will keep your User Account password(s) and/or any other authentication credentials secure, and you will not share your password(s) and/or any other authentication credentials with anyone else.”
    — [Provider] Terms of Service, [address] last updated July 10, 2026; read 22 December 2026. Covers: keeping and sharing credentials.

[22] “You must provide accurate account information and keep it current. You are responsible for all activity under your account and for keeping your [Provider] API keys and login credentials secure. A [Product 3] Pro plan, and each seat on a [Product 3] Teams plan, is for one person: you may not share your account, seat or [Provider] API keys with anyone else.”
    — [Provider] [Product 3] Terms of Service, [address] last updated December 2, 2026; read 22 December 2026. Covers: who may hold the key.

[25] “**Static API key:** For workloads that can't get an OIDC token from a supported provider, create an API key for the service account and store it as a secret.”
    — Docs: Platform Service accounts, [address] undated page, read 22 December 2026.

[27] “Access through compatible [Other company]- or [Other company]-style clients”
    — Docs: [Product 1], [address] no date shown; read 22 December 2026. Covers: other programs with a [Product 1]; listed under what is included.

[30] “Use one for an [LLM gateway]([address] a CI pipeline, or a backend service, so the key keeps working when people leave and audit logs show which calls were automated.”
    — Docs: [Product 3] Service Accounts, [address] no date shown; read 22 December 2026. Covers: a gateway, pipeline or backend service.

[31] “Service accounts in [Provider] allow applications, scripts, and automated systems to authenticate and perform actions securely—without relying on human credentials. They are ideal for CI/CD pipelines, backend services, and automated workflows.”
    — Docs: Platform Service accounts, [address] no date shown; read 22 December 2026. Covers: programs on a server.

[34] “Except to the extent a restriction is prohibited by Applicable Law, you will not (and will not assist, permit, or enable any third party to) do any of the following: […] j) access any content available on or via the Service through any technology or means other than those provided by the Service or authorized by us;”
    — [Provider] Terms of Service, [address] last updated July 10, 2026; read 22 December 2026. Covers: means of access to content on the service.

[37] ““[Product 3]” means the [Provider] [Product 3]™ service and all of its components, features and related software, documentation and interfaces, including the [Product 3] website and web console, desktop applications, [Product 3] CLI, [Product 3] Auto router, application programming interfaces, and any other means through which [Provider] makes [Product 3] available now or in the future.”
    — [Provider] [Product 3] Terms of Service, [address] last updated December 2, 2026; read 22 December 2026. Covers: ways of access included in [Product 3].

[40] “Create a [Product 3] service account and its API key in [Product 3] settings, for LLM gateways, CI, and other automated systems that should not use a person's key.”
    — Docs: [Product 3] Service Accounts, [address] undated page, read 22 December 2026.

[41] “These gateways connect to your [Provider] account and keep [Provider] model IDs: LiteLLM, Portkey, Keywords AI, AISIX / API7, Helicone, and Cloudflare AI Gateway.”
    — Docs: LLM Gateways, [address] undated page, read 22 December 2026.

[42] “[Product 1] is intended for **non-production coding use only**.”
    — Docs: [Product 1], [address] undated page, read 22 December 2026.

[45] “[Product 1] gives eligible users access to selected open-weight model routers for personal, non-production agentic coding.”
    — Docs: [Product 1], [address] no date shown; read 22 December 2026. Covers: personal use.

[46] “| **Inference user** | Can view all resources and run inference, but cannot create or modify resources. |”
    — Docs: Managing users, [address] no date shown; read 22 December 2026. Covers: one of the roles for several people in one account.

[48] “Subject to your compliance with these Terms, we hereby grant you a non-exclusive, limited, non-transferable, revocable right to access and use the Service, solely for your personal use or internal business purposes, as applicable, strictly as permitted by the applicable documentation and other features and limitations of the Service.”
    — [Provider] Terms of Service, [address] last updated July 10, 2026; read 22 December 2026. Covers: purposes for which access is granted.

[49] “An individual may access and/or use the Service on behalf of a company or other entity, such as that individual’s employer (such entity, an “Organization”). In such cases, notwithstanding anything to the contrary herein: (a) these Terms are an agreement between both (i) us and such individual and (ii) us and that Organization; (b) “you,” as used in these Terms in the context of a license grant, assignment, restriction, obligation, acknowledgment, representation, warranty, or covenant, or in any similar context, means both (i) such individual and (ii) “the Organization, on behalf of the Organization and its subsidiaries and affiliates, and its and their respective directors, officers, employees, contractors, agents, and other representatives who access and/or use the Service (collectively, “Org Users”)””
    — [Provider] Terms of Service, [address] last updated July 10, 2026; read 22 December 2026. Covers: several people in one organization.

[50] “that Organization will make all Org Users aware of these Terms’ provisions, as applicable to such Org Users, and will cause each Org User to comply with such provisions; and (h) that Organization will be solely responsible and liable for all acts and omissions of the Org Users, and any act or omission by any Org User that would constitute a breach of these Terms had it been taken by that Organization will be deemed a breach of these Terms by that Organization.”
    — [Provider] Terms of Service, [address] last updated July 10, 2026; read 22 December 2026. Covers: the organization answers for its people.

[51] “You represent and warrant that: […] you will not allow or enable anyone else to use your Subscription (including, without limitation, by sharing your password(s) or any other authentication credentials with anyone else, or by attempting to transfer your Subscription to anyone else);”
    — [Provider] Terms of Service, [address] last updated July 10, 2026; read 22 December 2026. Covers: use of a subscription by others.

[53] “A [Product 3] Pro plan is for one individual; a [Product 3] Teams plan is for an organization and its Members, as described in Section 1.7. […] A [Product 3] Pro plan is for one named person, even when purchased by a business.”
    — [Provider] [Product 3] Terms of Service, [address] last updated December 2, 2026; read 22 December 2026. Covers: one person for a Pro plan; one seat for each member of a Team plan.

[54] “A [Product 3] Teams plan is purchased by an organization for its personnel. The organization designates one or more administrators (“Admins”) and authorizes individual users (“Members”), each of whom uses a separate seat.”
    — [Provider] [Product 3] Terms of Service, [address] last updated December 2, 2026; read 22 December 2026. Covers: members of an organization.

[55] “Subject to these Terms and payment of applicable fees, [Provider] grants you a limited, non-exclusive, non-transferable, revocable license to access and use [Product 3] during your subscription for your own personal or professional purposes.”
    — [Provider] [Product 3] Terms of Service, [address] last updated December 2, 2026; read 22 December 2026. Covers: purposes for which access is granted.

[64] “You will not, and will not help anyone else to: […] share, resell, sublicense or provide access to [Product 3] or your account to anyone else, or use one [Product 3] Pro plan or Teams seat for multiple people;”
    — [Provider] [Product 3] Terms of Service, [address] last updated December 2, 2026; read 22 December 2026. Covers: sharing, resale and access by others.

[67] “* **Allowed**: Personal development, experimentation, and coding with supported agentic harnesses and compatible clients * **Prohibited**: Production workloads and any use that violates the [[Provider] Terms of Service]([address]”
    — Docs: [Product 1], [address] no date shown; read 22 December 2026. Covers: allowed and prohibited uses of the pass.

[71] “Built for background agents and jobs that don’t need real-time responses.”
    — Pricing page, [address] undated page; read 22 December 2026. Covers: a price mode (Flex) for background work.

[72] “Except to the extent a restriction is prohibited by Applicable Law, you will not (and will not assist, permit, or enable any third party to) do any of the following: […] b) use any robot, spider, scraper, off-line reader, data mining tool, data gathering or extraction tool, or any other automated means to access the Service in a manner that sends more request messages to the servers running the Service than a human can reasonably produce in the same period of time by using a conventional on-line web browser (except that [Provider] grants the operators of public search engines limited, revocable permission to use spiders to copy publicly available materials from the Service for the sole purpose of, and solely to the extent necessary for, creating publicly available searchable indices of, but not caches or archives of, such materials);”
    — [Provider] Terms of Service, [address] last updated July 10, 2026; read 22 December 2026. Covers: automated access.

[73] “Except to the extent a restriction is prohibited by Applicable Law, you will not (and will not assist, permit, or enable any third party to) do any of the following: […] g) take any action that imposes, or may impose (as determined by us, in our sole discretion), an unreasonable or disproportionately large load on our infrastructure;”
    — [Provider] Terms of Service, [address] last updated July 10, 2026; read 22 December 2026. Covers: load on the service.

[75] “Your plan includes usage up to limits that [Provider] sets for your plan (“Usage Limits”). Usage Limits may vary by plan, Model, and time period. [Provider] may adjust them, including to manage capacity, prevent abuse, or reflect changes in Model costs. When you reach a Usage Limit, [Product 3] will stop processing billable requests until the limit resets, unless you choose to authorize additional usage.”
    — [Provider] [Product 3] Terms of Service, [address] last updated December 2, 2026; read 22 December 2026. Covers: usage limits of a plan.

[77] “Don't submit protected health information (PHI) unless [Provider] has agreed in writing.”
    — Docs: [Product 3] Data Security & Privacy, [address] no date shown; read 22 December 2026. Covers: health information.

[78] “Except to the extent a restriction is prohibited by Applicable Law, you will not (and will not assist, permit, or enable any third party to) do any of the following: […] h) use the Service in any manner or for any purpose that (i) violates, or promotes the violation of, any Applicable Law, contractual obligation, or right of any person, including, but not limited to, Intellectual Property Rights (as defined below), privacy rights, and/or rights of personality, (ii) is fraudulent, false, deceptive, or defamatory, (iii) promotes hatred, violence, or harm against any individual or group, or (iv) otherwise may be harmful or objectionable (in our sole discretion) to us or to our providers, our suppliers, Users, or any other third party;”
    — [Provider] Terms of Service, [address] last updated July 10, 2026; read 22 December 2026. Covers: unlawful, deceptive, defamatory, hateful or harmful use.

[81] “By making Input available to the Service, you represent and warrant that: […] (v) your Input does not include nudity or other sexually suggestive content; hate speech, threats, or direct attacks on an individual or group; content that is abusive, harassing, tortious, defamatory, vulgar, obscene, libelous, or invasive of another’s privacy; sexist or racially, ethnically, or otherwise discriminatory content; content that contains self-harm or excessive violence; fake or impostor profiles; illegal content or content in furtherance of harmful or illegal activities; malicious programs or code; any person’s personal information without such person’s consent; spam, machine-generated content, or unsolicited messages; and/or otherwise objectionable content; (vi) your Input does not include any information or material that a governmental body deems to be sensitive or classified information, and your provision of Input in connection with the Service is not violative of any confidentiality rights of any third party; and (vii) your Input does not include any personal information of children under 13 (or the applicable age of digital consent).”
    — [Provider] Terms of Service, [address] last updated July 10, 2026; read 22 December 2026. Covers: what the user warrants about input, information about people included.

[82] “YOU ACKNOWLEDGE AND AGREE AS FOLLOWS: […] (C) THAT YOU ARE RESPONSIBLE FOR EVALUATING THE ACCURACY OF ANY OUTPUT AS APPROPRIATE FOR YOUR USE CASE, INCLUDING BY USING HUMAN REVIEW OF THE OUTPUT;”
    — [Provider] Terms of Service, [address] last updated July 10, 2026; read 22 December 2026. Covers: checking output.

[84] “Do not submit Input containing others’ personal information, secrets or credentials unless you are permitted to do so. Do not submit payment card data, protected health information or government identification numbers to [Product 3].”
    — [Provider] [Product 3] Terms of Service, [address] last updated December 2, 2026; read 22 December 2026. Covers: information about other people in input.

[86] “"Prohibited Personal Data" means: (a) “personal health information,” as defined under the Health Insurance Portability and Accountability Act, unless you have entered into a separate agreement with us relating to the processing of such data; or (b) payment card data, including credit card or debit card numbers. […] ensure that any Covered Data provided by Customer to Company does not contain any Prohibited Personal Data;”
    — Data Processing Addendum, [address] undated document; read 22 December 2026. Covers: health information and payment card data.

[87] “you will not (and will not assist, permit, or enable any third party to) do any of the following: […] m) use the Service to transmit spam, chain letters, or other unsolicited email;”
    — [Provider] Terms of Service, [address] last updated July 10, 2026, read 22 December 2026.

[89] “Customer will provide any notices and obtain any consents required for its and its users’ use of the Services, including [Provider]’ collection and processing of Usage Data for the Controller Purposes, and will not submit protected health information (unless the Parties agree otherwise in writing) or payment card data to the Services.”
    — [Product 3] Data Processing Addendum, [address] last updated December 2, 2026, read 22 December 2026.

Not read, by the collector's notes:
Note: - Terms of an Enterprise order form: no address found in the documents read. Terms of the owners of single models (“Model EULA”, “Model Terms”): not read.
Note: - The documents marked “part” in A: not read further. Other documentation pages in the index: not opened.

## Packet P04

Kinds of account: Go / Go Plus; Go Teams; Console models (pay-as-you-go)

[2] “Our Terms of Use and Customer Agreement also apply.”
    — Refund Policy, [address] effective November 25, 2026; read 22 December 2026. Covers: a Customer Agreement also exists.

[4] “Both workspace members and service accounts can have API keys. Send a key as a bearer token.”
    — Docs: Console API, [address] no date shown; read 22 December 2026. Covers: what the user gets.

[5] “Personal API key Service account key Created by Any member, for themselves Owners and admins Created in API keys in the account menu API › Service accounts Acts as The member who created it The service account Usage counted to The member’s budget The service account’s budget Best for Your own scripts and harnesses CI, shared machines, and integrations Each key works in one workspace, chosen when it is created.”
    — Docs: Console API, [address] no date shown; read 22 December 2026. Covers: the two kinds of key and what each is for.

[13] “[Product 2] is designed for [Provider] and other coding agents that produce similar types of requests. Traffic is monitored for abuse that degrades the experience for other users. Your client should: Send typical coding agent traffic Identify itself with its own user agent, such as my-coding-agent/1.0, rather than a generic SDK or HTTP-library name. Send a stable session ID in x-[Provider]-session for each conversation so we can optimize routing and prompt caching.”
    — Docs: Go, [address] no date shown; read 22 December 2026. Covers: use of a Go key in other programs and what the program should send.

[14] “Decision and embedding requests don’t need x-[Provider]-session, so any client, such as a RAG library, a memory provider or a script, can call them with your Go key.”
    — Docs: Go, [address] no date shown; read 22 December 2026. Covers: other clients for two kinds of request.

[15] “Besides [Provider], the following clients have been validated to work properly with [Product 2], although we do not guarantee that they will continue to work in the future.”
    — Docs: Go, [address] no date shown; read 22 December 2026. Covers: named other programs.

[16] “Sign in and add credits to use them with [Provider], or create an API key for another coding agent.”
    — Docs: Console models (reached from /docs/[product]), [address] no date shown; read 22 December 2026. Covers: other programs with pay-as-you-go.

[18] “For shared machines or CI, owners and admins can create a service account key instead, so usage isn’t tied to one person.”
    — Docs: Harnesses, [address] no date shown; read 22 December 2026. Covers: a program on a shared machine or in CI.

[19] “Use [Provider] run to submit a prompt without opening the interactive interface. It is designed for scripts, CI jobs, and other workflows that need model output directly in the terminal.”
    — Docs: CLI, [address] no date shown; read 22 December 2026. Covers: [Provider]'s own program driven by other software.

[20] “You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] automatically or programmatically extracts data or Output (defined below);”
    — Terms of Use, [address] effective November 25, 2026; read 22 December 2026. Covers: listed among the restrictions on use.

[25] “Go and Go Plus cover the member who subscribes and the workspace’s API keys. Other members you invite use free models or the workspace balance.”
    — Docs: Go, [address] no date shown; read 22 December 2026. Covers: who a Go plan covers.

[26] “Go Teams covers every member of the workspace at $20 per member per month, starting from one member.”
    — Docs: Go, [address] no date shown; read 22 December 2026. Covers: who Go Teams covers.

[27] “Service accounts are not covered by Go Teams.”
    — Docs: Go, [address] no date shown; read 22 December 2026. Covers: service accounts on Go Teams.

[28] “On Go and Go Plus, that is the subscriber’s personal API key or a service account key. On Go Teams, it is any member’s personal API key.”
    — Docs: Go, [address] no date shown; read 22 December 2026. Covers: which keys work with each plan.

[31] “Share Console models with your team from a workspace. Owners and admins can invite members, choose which models are enabled in API › Models, set budgets, and connect their own providers.”
    — Docs: Console models (reached from /docs/[product]), [address] no date shown; read 22 December 2026. Covers: several people in one workspace.

[33] “If you're agreeing to these Terms on behalf of an organization or entity, you represent and warrant that you are authorized to agree to these Terms on that organization's or entity's behalf and bind them to these Terms (in which case, the references to "you" and "your" in these Terms, except for in this sentence, refer to that organization or entity).”
    — Terms of Use, [address] effective November 25, 2026, read 22 December 2026.

[35] “You will only use the Services for your own internal use, and not on behalf of or for the benefit of any third party, and only in a manner that complies with all laws that apply to you.”
    — Terms of Use, [address] effective November 25, 2026; read 22 December 2026. Covers: use for others.

[36] “You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] resells, sublicenses, or otherwise makes the Services, or any account, API key, credentials, or Credits, available to any third party, except as expressly approved by [Provider] in writing.”
    — Terms of Use, [address] effective November 25, 2026; read 22 December 2026. Covers: resale and making the service, a key or credits available to others.

[39] “You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] runs Maillist, Listserv, any form of auto-responder or "spam" on the Services, or any processes that run or are activated while you are not logged into the Services, or that otherwise interfere with the proper working of the Services (including by placing an unreasonable load on the Services' infrastructure);”
    — Terms of Use, [address] effective November 25, 2026; read 22 December 2026. Covers: processes that run while the user is not logged in; listed among the restrictions on use.

[40] “A service account is a non-human member of the workspace with its own API keys, usage, and budget. Use one for automation, so usage isn’t tied to a person.”
    — Docs: Console API, [address] no date shown; read 22 December 2026. Covers: an account made for automation.

[45] “You represent, warrant, and agree that you will not provide or contribute anything, including any Content (as that term is defined below), to the Services, or otherwise use or interact with the Services, in a manner that: […] Represent that the Output was human-generated when it was not;”
    — Terms of Use, [address] effective November 25, 2026; read 22 December 2026. Covers: labelling of the output.

[47] “As between you and us, and to the extent permitted by applicable law, you (a) retain your ownership rights in Input and (b) own the Output.”
    — Terms of Use, [address] effective November 25, 2026; read 22 December 2026. Covers: who owns the output.

Not read, by the collector's notes:
Note: | Docs: Console models (reached from /docs/[product]) | [address] | no date shown | part (price tables not read) |

## Packet P05

Kinds of account: Individual account; Teams; Enterprise; API account

[4] “VS Code extension Open source MIT Inspect, modify, fork, and run the local client. [Other company] plugin Open source MIT Inspect, modify, fork, and run the local client. [Provider] CLI Open source MIT Inspect, modify, fork, and run the terminal client. Gateway and Cloud backend Source available Repository license Published for inspection; security and abuse-protection code is excluded.”
    — [Provider] is open, [address] no date shown; read 22 December 2026. Covers: licence of each component.

[8] “Personal access tokens (`[Provider]_pat_...`) are the recommended credential for personal and organization-scoped access. To create one: 1. Go to [[address] and open **Personal access tokens**. 2. Click **New token**. 3. Enter a name (1–100 characters) and choose an expiration from 1 to 365 days. The default is 90 days, with 30d, 90d, 180d, and 1y presets. 4. Select a context: **Personal account** or an organization you belong to. Personal-context tokens reject the `X-[Provider]-OrganizationId` header. Organization-context tokens bill only that organization. 5. Select scopes. `[Provider]:inference` is selected by default. When sandbox access is enabled for the selected context, you can also grant `cloud-agent-next:sandboxes.v1.read`, `cloud-agent-next:sandboxes.v1.use`, and `cloud-agent-next:sandboxes.v1.config`. You cannot edit scopes after creation. 6. Create the token and copy it. It is shown only once. You can revoke a token individually from **Personal access tokens** without signing out. Each account can have up to 100 active personal access tokens.”
    — [Provider] documentation, single-file edition, [address] no date shown; read 22 December 2026. Covers: making, lifetime and scope of a personal token.

[10] “| Access token | 10 minutes (600 seconds) | | Refresh token idle lifetime | 30 days, renewed by each rotation |”
    — [Provider] documentation, single-file edition, [address] no date shown; read 22 December 2026. Covers: lifetime of OAuth tokens.

[11] “On a refresh response, `refresh_token_expires_in` is the smaller of the 30-day idle lifetime and the time remaining until the grant family's 90-day hard maximum. Near the maximum, a rotated refresh token can therefore carry far less than 30 days.”
    — [Provider] documentation, single-file edition, [address] no date shown; read 22 December 2026. Covers: the 90-day maximum of one consent.

[12] “You are solely responsible for maintaining the confidentiality of your Account and any means you use to access the Account, including any third-party authentication services or third-party service accounts used to access your Account, and you accept responsibility for all activities that occur under your Account.”
    — Terms of Service, [address] last updated November 2, 2026; read 22 December 2026. Covers: who answers for the credential.

[13] “`[Provider]ACCOUNT_BACKEND=file` applies only on Linux and only when no storage backend has been saved yet. To move an existing Linux sign-in from keyring custody to file custody for SSH or headless use, sign out in a session where the keyring is available, then sign in with `[Provider]ACCOUNT_BACKEND=file`:”
    — [Provider] documentation, single-file edition, [address] no date shown; read 22 December 2026. Covers: where the program stores a sign-in.

[16] “Organization bot keys (`[Provider]_bot_...`) are inference-only keys for shared organization workloads.”
    — [Provider] documentation, single-file edition, [address] undated page, read 22 December 2026.

[17] “For environments that cannot use OAuth or external OIDC, org owners and admins can mint long-lived `[Provider]_bot_...` keys directly inside a Service Account card on `[address] - Multiple keys can be active per Service Account for zero-downtime rotation (1–365 day expiry, individually revocable). - Service-Account-bound keys survive when the human admin who created them leaves the organization.”
    — [Provider] documentation, single-file edition, [address] undated page, read 22 December 2026.

[18] “By default, [Provider] keeps a vault key in the operating system's credential store—macOS Keychain, Windows Credential Manager, or Linux Secret Service through `gdbus` and `secret-tool`—and stores account credentials encrypted in an owner-only vault in the account directory. When [Provider] cannot use a native credential store during a new sign-in, for example on a Linux system without a Secret Service or in a container or SSH session without a usable keyring, it automatically falls back to owner-only credential files in the account directory.”
    — [Provider] documentation, single-file edition, [address] undated page, read 22 December 2026.

[19] “If your app connects on behalf of a user instead of using your own API key, use OAuth 2.1. The user signs in and consents, and your app receives short-lived access tokens under the `[Provider]:inference` scope, with an optional read-only `[Provider]:profile.read` scope.”
    — [Provider] documentation, single-file edition, [address] no date shown; read 22 December 2026. Covers: another program using a user's account by OAuth.

[20] “This guide is for an external app that acts for a user's [Provider] account and calls the [Provider] AI Gateway. Instead of asking the user to create and paste an API key, your app sends the user through an OAuth 2.1 authorization flow and receives short-lived access tokens. For self-service integrations, there is no client secret and no app review step.”
    — [Provider] documentation, single-file edition, [address] no date shown; read 22 December 2026. Covers: the third-party app route.

[21] “If you're using the [[Provider] AI Gateway](/docs/gateway/) outside of the [Provider] extension (for example, with the Vercel AI SDK or [Other company] SDK), you'll need an API key.”
    — [Provider] documentation, single-file edition, [address] no date shown; read 22 December 2026. Covers: a key in software other than [Provider]'s.

[23] “CI/CD pipelines and cloud workloads exchange an external OIDC JWT ([Other company] Actions, GitLab CI, [Other company], [Other company], Kubernetes, or any public HTTPS OIDC issuer) for a short-lived [Provider] inference token without storing static secrets.”
    — [Provider] documentation, single-file edition, [address] no date shown; read 22 December 2026. Covers: programs running on a server.

[26] “The Services include an API and associated provider endpoints offered by [Provider] to enable programmatic access to the Services (“[Product 1] API”). The [Product 1] API is Software made available subject to these Terms and any additional API documentation.”
    — [Provider] Terms of Service, [address] last updated November 2, 2026, read 22 December 2026.

[30] “Any HTTP client that can send JSON POST requests and set headers can use the gateway.”
    — [Provider] documentation, single-file edition, [address] undated page, read 22 December 2026.

[32] “A plan issued to an individual is issued to a single natural person. A plan issued to an Organization is licensed per seat, and each seat is assigned to a single named Authorized User and may not be shared or pooled.”
    — Terms of Service, [address] last updated November 2, 2026; read 22 December 2026. Covers: one person per individual plan and per seat.

[34] ““Authorized User” means any employee or contractor authorized by you to use the Services or any end user of Your Service that accesses the Services through Your Service.”
    — Terms of Service, [address] last updated November 2, 2026; read 22 December 2026. Covers: employees, contractors and end users of a customer's service.

[37] “If you use the [Product 1] API to make the Services available through your application or other service (“Your Service”), you understand and agree that you are solely responsible for ensuring that end users of Your Service understand and comply with these Terms with respect to their use of the Services, including any usage limitations or restrictions.”
    — Terms of Service, [address] last updated November 2, 2026; read 22 December 2026. Covers: making the service available in an application.

[38] “Except and solely to the extent such a restriction is impermissible under applicable law, you may not, and may not cause or permit any third party (including any end user) to: […] (i) reproduce, distribute, publicly display, publicly perform, or create derivative works of the Services (except as expressly permitted by Section 5(E), and except that you may use our Software, including our API, to make the Services available to your end users subject to these Terms);”
    — Terms of Service, [address] last updated November 2, 2026; read 22 December 2026. Covers: copying and distribution, with the exception for end users through the API.

[41] “Organizations can create dedicated **Service Accounts** (`bot-sa-<uuid>`) for background inference, shared agency or team integrations, and CI/CD pipelines. A Service Account is not tied to a human user and does not consume a billed seat.”
    — [Provider] documentation, single-file edition, [address] no date shown; read 22 December 2026. Covers: unattended use by an account that is not a person.

[44] “Autonomous mode allows [Provider] to run in automated environments like CI/CD pipelines without requiring user interaction.”
    — [Provider] documentation, single-file edition, [address] undated page, read 22 December 2026.

[45] “Triggers allow you to initiate cloud agent sessions automatically, either via HTTP requests (webhooks) or on a recurring schedule. This enables integration with external services and time-based automation workflows.”
    — [Provider] documentation, single-file edition, [address] undated page, read 22 December 2026.

[46] “This is controlled by the `doom_loop` permission, which defaults to `ask`. […] Leave this at `ask` (the default) unless you are running fully unattended automation in a controlled environment. Setting it to `deny` blocks recovery entirely; `allow` lets loops continue without interruption.”
    — [Provider] documentation, single-file edition, [address] undated page, read 22 December 2026.

[47] “If your app runs org-wide background inference (for example, an agency-level **Connect to [Provider]** button alongside per-user OAuth), use the standard authorization code flow with `scope=[Provider]:inference` only:”
    — [Provider] documentation, single-file edition, [address] undated page, read 22 December 2026.

[49] “Except and solely to the extent such a restriction is impermissible under applicable law, you may not, and may not cause or permit any third party (including any end user) to: […] (iv) send or otherwise provide to [Provider] data or information considered to be sensitive or otherwise subject to specific protections under applicable laws beyond any requirements that apply to “personal information” or “personal data” generally, such as for illustrative purposes, information that is regulated by the Health Information Portability and Accountability Act (“HIPAA”), the Payment Card Industry Data Security Standard (“PCI-DSS”), the Gramm-Leach-Bliley Act (“GLBA”), and other U.S. federal, state or foreign laws applying specific security standards;”
    — Terms of Service, [address] last updated November 2, 2026; read 22 December 2026. Covers: kinds of data that may not be sent.

[50] “[Provider] hereby assigns to you all of our right, title, and interest in and to any Suggestions.”
    — Terms of Service, [address] last updated November 2, 2026; read 22 December 2026. Covers: who owns the output.

[52] “[Provider] does not intentionally collect sensitive or special category Personal Information, such as genetic data, health information, or religious information. Our Terms of Use explicitly prohibit users from sending sensitive information of any kind to [Provider] or placing such information into our platform or other Services.”
    — [Provider] Privacy Policy, [address] last updated December 16, 2026, read 22 December 2026.

[73] “For self-service integrations, there is no client secret and no app review step. Hosted and cross-platform apps publish a Client ID Metadata Document (CIMD) at an HTTPS URL and pass that URL as `client_id`; [Provider] fetches that file when a user starts the flow. Local apps and MCP harnesses that do not host a metadata document can instead use loopback-only RFC 7591 dynamic client registration at `POST [address]”
    — [Provider] documentation, single-file edition, [address] no date shown; read 22 December 2026. Covers: a client id is needed for OAuth; how it is obtained; no review for self-service.

[76] “- **Public clients only.** Dynamic client registration at `/register` accepts loopback-only public clients; there is no developer portal, no confidential third-party client, no `client_secret`, and no non-loopback DCR. […] - **Third-party scopes.** Third-party clients can request `[Provider]:inference`, `[Provider]:profile.read`, `openid`, and `email` (with `openid`). Other gateway and account scopes belong to [Provider]'s own clients and return `invalid_scope`.”
    — [Provider] documentation, single-file edition, [address] undated page, read 22 December 2026.

## Packet P06

Kinds of account: API account, Developer (Pay as You Go); API account, Free Trial

[10] “You shall keep your User Account password(s) and any other authentication credentials secure, and you shall not share your password(s) or any other authentication credentials with anyone else, or otherwise transfer your User Account to anyone else.”
    — Website Terms of Use, [address] effective August 27, 2024; read 22 December 2026. Covers: who may hold the credential.

[12] “API keys do not expire. Store them in a secrets manager and rotate them periodically.”
    — Docs: API Keys, [address] undated page; read 22 December 2026. Covers: lifetime, and where the page says to keep the key.

[13] “Never share it publicly or include it in client-side code (such as browsers or mobile apps). Instead, load it safely from an environment variable or a server-side key management service.”
    — Docs: Authentication, [address] undated page; read 22 December 2026. Covers: where the key may be kept.

[14] “| **Project Member** | Can view and use API keys within assigned projects |”
    — Docs: Account & Billing, [address] undated page; read 22 December 2026. Covers: several members using one key; a line of the table of roles.

[16] “The [Provider] Python library provides convenient access to the [Provider] REST API from any Python 3.10+ application.”
    — [Provider]-cloud-sdk-python repository README, [address] no date shown; read 22 December 2026. Covers: use from the user's own applications.

[18] “Subject to these Terms and to any limitations on use of the APIs specified in the documentation for such APIs, we grant to you a nonexclusive, limited, non-transferable, non-sublicensable, worldwide, freely revocable right and license to (a) use the APIs to develop, test and support your applications, (b) distribute or allow access to your integration of the APIs within your applications to end users of such applications and (c) display the Outputs received from the APIs within your application, provided that you have a valid API key.”
    — Website Terms of Use, [address] effective August 27, 2024; read 22 December 2026. Covers: use of the API in the user's own applications and by their end users.

[20] “Set up Cline, an open-source AI coding assistant, to work with [Provider] inference.”
    — Docs: Get Started with Cline and [Provider], [address] undated page; read 22 December 2026. Covers: another program using the key; the documentation index lists further programs.

[27] “you are hereby granted a non-exclusive, limited, non-transferable, non-sublicensable, worldwide Page 3 of 8 and freely revocable right to access and use the Service, solely for your personal use or business purpose, as applicable, strictly as permitted by the features of the Service.”
    — Website Terms of Use, [address] effective August 27, 2024; read 22 December 2026. Covers: purpose of use; “Page 3 of 8” is a page mark left in the published text.

[28] “(b) distribute or allow access to your integration of the APIs within your applications to end users of such applications”
    — Website Terms of Use, [address] effective August 27, 2024; read 22 December 2026. Covers: end users of an application; the whole sentence is quoted in C.

[31] ““You” and “Your” refers to any individual who accesses or uses the Site (“User”) and any entity on whose behalf any such individual may be acting (such entity, a “Business” and such individual, a “Business User”).”
    — Website Terms of Use, [address] effective August 27, 2024, read 22 December 2026.

[40] “- Build an AI agentic workflow using Langchain.”
    — inference-examples repository README, [address] copyright 2024; read 22 December 2026. Covers: an example of agent use.

[41] “You shall not do, and shall not assist, permit or enable any third party to do, any of the following: […] Use any robot, spider, scraper, off-line reader, data mining tool, data gathering or extraction tool, or any other automated means to access the Service in a manner that sends more request messages to the servers running the Service than a human can reasonably produce in the same period of time by using a conventional online web browser, except for use of the APIs in accordance with the documentation therefor;”
    — Website Terms of Use, [address] effective August 27, 2024; read 22 December 2026. Covers: automated access, and the exception for the API.

[42] “Rate limits apply at the organization level, not the user level, and vary based on the model.”
    — Docs: Rate Limits, [address] undated page; read 22 December 2026. Covers: request limits for every tier; the page gives a table for each.

[43] “Hourly and daily restrictions don't apply to Developer (Pay as You Go) tier users. You can use as many tokens as needed within your budget.”
    — Docs: Rate Limits, [address] undated page; read 22 December 2026. Covers: limits on the paid tier.

[44] “* For development, evaluation, and experimentation; not intended for production use.”
    — Pricing page, [address] undated page; read 22 December 2026. Covers: production use; the mark * stands beside “Developer” in the plan table.

[45] “You shall not do, and shall not assist, permit or enable any third party to do, any of the following: […] Take any action that imposes, or may impose (as determined by us, in our sole discretion), an unreasonable or disproportionately large load on our infrastructure;”
    — Website Terms of Use, [address] effective August 27, 2024, read 22 December 2026.

## Packet P07

Kinds of account: Free / Pro / Max; Teams; Enterprise

[7] “| **Service User** (non-human) | Service User API Key | For automated integrations and CI/CD pipelines | | **User** (human) | Personal Access Token (PAT) | For human programmatic access under your own identity |”
    — Docs: Authentication, [address] no date shown; read 22 December 2026. Covers: two kinds of token.

[10] “When PATs are enabled for an enterprise, every PAT **must have an expiration date**, capped by the policy's maximum lifetime (**365 days** by default; admins can configure a shorter cap). Non-enterprise (Teams) accounts may create non-expiring PATs.”
    — Docs: Personal Access Tokens, [address] no date shown; read 22 December 2026. Covers: lifetime of a personal token by kind of account.

[11] “* Treat PATs with the same care as passwords — they provide full access to your account * Store PATs in environment variables or secret managers, never in source code”
    — Docs: Personal Access Tokens, [address] no date shown; read 22 December 2026. Covers: where a personal token may be kept.

[12] “After `[Provider] auth login`, [Product 2] CLI stores your API token in `credentials.toml`. By default, this token is persistent and does not expire. You can copy the credentials file between your own machines to reuse the same authentication, but treat it as sensitive: anyone with this file can authenticate as you. Do not share it or commit it to source control.”
    — Docs: [Product 2] Auth (CLI), [address] no date shown; read 22 December 2026. Covers: lifetime, copying and sharing of the CLI token.

[13] “You may not provide any other user access to your account or account credentials, attempt to circumvent our security measures or otherwise interfere with the Services.”
    — Acceptable Use Policy, [address] last updated June 30, 2026; read 22 December 2026. Covers: who may hold the credential.

[15] “[Product 2] authentication for [Product 2] CLI is available to **[Product 2] Enterprise** customers. Contact your account executive if you have questions about authentication, billing, or access.”
    — Docs: [Product 2] Auth (CLI), [address] undated page, read 22 December 2026.

[16] “The ACP server reads credentials from `[Product 1]_API_KEY` if set, otherwise from the credentials stored by `[Provider] auth login`. It can also accept credentials at runtime via the ACP `authenticate` request.”
    — Docs: CLI Commands & Flags, [address] undated page, read 22 December 2026.

[17] “`--force-manual-token-flow` — Skip browser-based auth and manually paste a token (useful for remote/SSH sessions)”
    — Docs: CLI Commands & Flags, [address] undated page, read 22 December 2026.

[18] “| **Lifecycle** | Tied to you. Revoked automatically if you leave the account | Not tied to any person, so it survives team changes | | **Best for** | Personal scripts, local tooling, the [Product 2] CLI and desktop apps | CI/CD, production integrations, shared automation | […] Rule of thumb: if the integration should keep working after you leave the team or change roles, use a service user. If it should do exactly what you can do, as you, use a PAT.”
    — Docs: Authentication, [address] undated page, read 22 December 2026.

[19] “Never share API keys in publicly accessible areas such as [Other company] repositories, client-side code, or logs. […] **Store keys securely**: Use environment variables or secret management systems”
    — Docs: Authentication, [address] undated page, read 22 December 2026.

[21] “PATs are also accepted by real-time endpoints such as the [ACP WebSocket API]([address] (`/acp/live`), so custom ACP clients, the [Product 2] CLI, and desktop clients can authenticate with a PAT.”
    — Docs: Personal Access Tokens, [address] no date shown; read 22 December 2026. Covers: other clients using a personal token.

[22] “* **Personal scripts and tooling** — automate your own workflows without a shared service user * **Local development** — test API integrations using your own account * **Short-lived automation** — one-off scripts that should be attributed to you”
    — Docs: Personal Access Tokens, [address] no date shown; read 22 December 2026. Covers: uses named for a personal token.

[23] “Print response and exit (non-interactive mode). Optionally accepts an inline prompt.”
    — Docs: CLI Commands & Flags, [address] no date shown; read 22 December 2026. Covers: the provider's program driven by other software (`--print`).

[24] “| **Service User** (non-human) | Service User API Key | For automated integrations and CI/CD pipelines |”
    — Docs: Authentication, [address] no date shown; read 22 December 2026. Covers: a program on a server.

[28] “A daily and weekly usage quota that covers [Product 2] sessions, [Product 2] CLI, and [Product 2] Desktop […] Every member gets the same access to [Product 2] cloud sessions, [Product 2] CLI, and [Product 2] Desktop.”
    — Docs: [Product 2] Self-Serve Plans, [address] undated page, read 22 December 2026.

[32] “Authorized User means your employees, consultants, and agents (i) who are expressly authorized by you to access and use the Services under and in accordance with the rights granted to you pursuant to this Agreement; and (ii) for whom access to the Services has been purchased.”
    — Platform Terms of Service, [address] last updated November 16, 2026; read 22 December 2026. Covers: who may use an account.

[33] “Subject to your compliance with the terms and conditions of this Agreement, [Provider] hereby grants you a non-exclusive, non-sublicensable, non-transferable right to access and use the Services and Documentation for your internal business purposes only, solely for use by you and your Authorized Users during the Term.”
    — Platform Terms of Service, [address] last updated November 16, 2026; read 22 December 2026. Covers: purpose and users.

[37] “The **Pro** and **Max** plans are individual plans. They cannot be shared across multiple users. If you want multiple people to use [Product 2] under a single subscription, you need the **Teams** plan.”
    — Docs: [Product 2] Self-Serve Plans, [address] no date shown; read 22 December 2026. Covers: one person or several, by plan.

[38] “Teams is a flat $80/month for up to 100 members, with no per-seat price.”
    — Pricing page, [address] undated page; read 22 December 2026. Covers: several people in one account.

[39] “Authorized User: means Customer's employees, consultants, and agents (i) who are expressly authorized by Customer to access and use the Services under and in accordance with the rights granted to Customer pursuant to this Agreement; and (ii) for whom access to the Services has been purchased.”
    — Enterprise Terms of Service (Master Services Agreement), [address] last updated June 8, 2026, read 22 December 2026.

[40] “2.1 Rights Granted: Subject to Customer's compliance with the terms and conditions of this Agreement, Licensor hereby grants Customer a non-exclusive, non-sublicensable, non-transferable right to access and use the Services for its internal business purposes only, solely for use by Customer and its Authorized Users during the Term.”
    — Enterprise Terms of Service (Master Services Agreement), [address] last updated June 8, 2026, read 22 December 2026.

[41] “This Section 13 applies only to individual users signing up directly to the Service in their personal capacity.”
    — Platform Terms of Service, [address] last updated November 16, 2026, read 22 December 2026.

[42] “You may not, at any time, directly or indirectly, and must ensure that your Authorized Users do not: […] (iv) make the Services or Documentation available to anyone other than Authorized Users (collectively, “Use Restrictions”).”
    — Platform Terms of Service, [address] last updated November 16, 2026; read 22 December 2026. Covers: third parties; listed among what the customer may not do.

[43] “Customer may not, at any time, directly or indirectly, and must ensure that Customer's Authorized Users do not: […] (iv) make the Services available to anyone other than Authorized Users;”
    — Enterprise Terms of Service (Master Services Agreement), [address] last updated June 8, 2026; read 22 December 2026. Covers: third parties; listed among what the customer may not do.

[54] “For production integrations, CI/CD pipelines, and shared automation, use [service user API keys]([address] instead.”
    — Docs: Personal Access Tokens, [address] no date shown; read 22 December 2026. Covers: which key for automation.

[55] “[Automations]([address] and [[Product 2] Review]([address] are available on self-serve plans.”
    — Docs: [Product 2] Self-Serve Plans, [address] no date shown; read 22 December 2026. Covers: automations by plan.

[57] “Non-interactive `--print` mode cannot show the workspace trust prompt, so it fails in an untrusted directory. Pass `--respect-workspace-trust false` to skip the check in scripts and CI.”
    — Docs: CLI Commands & Flags, [address] undated page, read 22 December 2026.

[58] “Service users are non-human accounts designed for API integrations. They can be assigned specific permissions via RBAC and added to organizations independently of human users.”
    — Docs: Authentication, [address] undated page, read 22 December 2026.

[66] “Users must not use our Services to collect, store, share or otherwise process personal data without consent. Users are prohibited from generating content that violates the privacy of any person or third party, such as by posting another person's personal information without consent. Users must not use our Services to facilitate spyware, communications surveillance, or unauthorized monitoring of individuals.”
    — Acceptable Use Policy, [address] last updated June 30, 2026; read 22 December 2026. Covers: personal data, privacy, surveillance.

[68] “You will not prompt the Service with, or otherwise upload data, that falls within the following categories (“Prohibited Data”): […] Contains restricted or sensitive personal data, such as biometric identifiers, government-issued identifiers (including SSN, TIN, or passport numbers), payment card data or credit card numbers, bank account numbers, or data constituting a special category under applicable privacy law.”
    — Acceptable Use Policy, [address] last updated June 30, 2026; read 22 December 2026. Covers: data that may not be uploaded.

[69] “Notwithstanding the above, certain categories of Prohibited Data may be permissible where [Provider] has entered into a separate written agreement with you expressly authorizing such use and establishing applicable safeguards.”
    — Acceptable Use Policy, [address] last updated June 30, 2026; read 22 December 2026. Covers: exemption by separate written agreement.

[70] “We do not allow users to: […] Impersonate others or misrepresent themselves, including to represent that the output from our Services is human-generated.”
    — Acceptable Use Policy, [address] last updated June 30, 2026; read 22 December 2026. Covers: labelling of the output; listed among what users may not do.

[73] “If you use the Services to process personal data, you must obtain necessary consents for processing of personal data by the Services and process such personal data in accordance with applicable data protection laws. If processing “personal data” or “personal information” as defined under applicable data protection laws, [Provider]'s Data Processing Addendum posted at [address] shall apply. You agree not to process any medical information or sensitive personal data such as social security numbers, birth dates, passport information, bank account, and credit card numbers in using the Services.”
    — Platform Terms of Service, [address] last updated November 16, 2026; read 22 December 2026. Covers: personal data.

[80] “Customer represents and warrants that all Customer Data has been collected and disclosed to Licensor in compliance with applicable law, including with respect to any obligation to provide notice to and/or obtain consent from Authorized Users and other individuals, and that Customer has and will continue to make any necessary filings with data protection authorities, and comply with any request made under laws applicable to Customer from Authorized Users or authorities to access, rectify, delete or otherwise in relation to Customer Data.”
    — Enterprise Terms of Service (Master Services Agreement), [address] last updated June 8, 2026, read 22 December 2026.

[81] “Customer further agrees not to share with Licensor or submit to the Services any other categories of sensitive personal data such as social security numbers, birth dates, passport information, bank account, and credit card numbers. […] Notwithstanding the above, certain categories of personal data processing may be permissible where Licensor has entered into a separate written agreement with Customer expressly authorizing such use and establishing applicable safeguards.”
    — Enterprise Terms of Service (Master Services Agreement), [address] last updated June 8, 2026, read 22 December 2026.

Not read, by the collector's notes:
Note: - EU Privacy Notice (static.[Provider].eu): blocked by our network settings. Documents in the Trust Center: given on request after a non-disclosure agreement, so not read. Code of Conduct (addressed to staff and vendors), Crawling Policy, the [Product 2] Marketplace policies named in the App Developer Terms, the Enterprise billing page and other documentation pages: not opened or not read in full. [address] and [address]: not opened; the legal pages are on [address].

## Packet P08

Kinds of account: [Product 7] Free Tier; [Product 7] individual; [Product 7] team and enterprise; [Provider] account ([Product 6])

[11] “For CI/CD pipelines and automation scripts, you can authenticate using an API key instead of interactive sign-in.”
    — [Product 7] docs, Authentication, <[address] no date recorded, read 22 December 2026.

[14] “API keys are long-lived credentials. Store them securely and rotate them according to your organization's credential policy. If a key is compromised, revoke it immediately in the [Product 7] web console.”
    — [Product 7] docs, Authentication, <[address] no date recorded, read 22 December 2026.

[15] “API keys are associated with your user account.”
    — [Product 7] docs, Headless mode, <[address] no date recorded, read 22 December 2026.

[19] “By default, the ability to generate API keys is turned off.”
    — [Product 7] docs, API key governance, <[address] page updated November 30, 2026, read 22 December 2026.

[20] “The key is the Crew's identity. The machine that runs the Crew uses it to run inference and to connect to [Product 7], while your teammates never handle it and sign in with their own [Product 7] logins.”
    — [Product 7] docs, Shared [Product 7] Crew, <[address] no date recorded, read 22 December 2026.

[21] “[Provider] log-in credentials and private keys generated by the Services are for your internal use only and you will not sell, transfer or sublicense them to any other entity or person, except that you may disclose your private key to your agents and subcontractors performing work on your behalf.”
    — [Provider] Customer Agreement, §2.4, <[address] last updated October 29, 2026, read 22 December 2026.

[22] “You are responsible for properly configuring and using the Services and otherwise taking appropriate action to secure, protect and backup your accounts and Your Content”
    — [Provider] Customer Agreement, §2.3, <[address] last updated October 29, 2026, read 22 December 2026.

[23] “[Product 2] API keys let you authenticate API requests using a bearer token instead of [Provider] credentials.”
    — [Product 2] User Guide, API keys, <[address] undated page, read 22 December 2026.

[24] “Short-term – Lasts up to 12 hours (or the duration of your session, whichever is shorter). Inherits permissions from the IAM principal used to generate it. Recommended for production use.”
    — [Product 2] User Guide, API keys, <[address] undated page, read 22 December 2026.

[25] “Long-term – Lasts until a configured expiration date. Creates an IAM user with attached policies. Recommended only for exploration.”
    — [Product 2] User Guide, API keys, <[address] undated page, read 22 December 2026.

[27] “For long-running applications, call the token generator before each request. It returns a cached token if still valid or generates a new one automatically:”
    — [Product 2] User Guide, API keys, <[address] undated page, read 22 December 2026.

[29] “Headless mode can use a stored login or an API key set as the [Provider]API_KEY environment variable. When a stored login is active, it takes precedence over [Provider]API_KEY, and [Product 5] reports that choice at startup. Run [Provider] logout to use the API key, or unset [Provider]API_KEY to keep the stored login.”
    — [Product 7] docs, Headless mode, [address] undated page, read 22 December 2026.

[32] “We strongly recommend restricting the use of [Product 2] API keys for exploration of [Product 2]. When you're ready to incorporate [Product 2] into applications with greater security requirements, you should switch to short-term credentials. […] As a best security practice, we strongly recommend that you attach IAM policies to the IAM user to restrict the use of [Product 2] API keys.”
    — [Product 2] User Guide, Generate an API key, [address] undated page, read 22 December 2026.

[34] “[Product 7] subscriptions can be used with [Product 7] IDE, [Product 5], [Product 7] Web, [Product 7] for iOS and Android apps, [Product 7] Crew, ACP compatible IDEs, and automation in software development (ex: reviews during CI/CD). Use through third-party automation harnesses (such as OpenClaw) that route requests outside of [Product 7]'s native interfaces is not permitted.”
    — [Product 7] FAQ, <[address] no effective date shown, read 22 December 2026.

[36] “Custom integrations | Purpose-built ACP clients | A client-owned interface around negotiated [Product 7] agent capabilities”
    — [Product 7] docs, ACP integrations, <[address] no date recorded, read 22 December 2026.

[38] “Headless mode lets you run [Product 5] as part of your CI/CD pipeline to automate code reviews, generate tests, or troubleshoot build failures without an interactive terminal. Authenticate with a stored login or an API key, pass a prompt, and [Product 7] executes it end-to-end.”
    — [Product 7] docs, Headless mode, <[address] no date recorded, read 22 December 2026.

[39] “Developers can use API keys for executing automation scripts with [Product 5] in their local machine or remote environment like CI/CD pipelines.”
    — [Product 7] docs, API key governance, <[address] page updated November 30, 2026, read 22 December 2026.

[40] “You need a machine to run the Crew, such as an [Provider] [Provider] instance, a server, or a cloud desktop.”
    — [Product 7] docs, Shared [Product 7] Crew, <[address] no date recorded, read 22 December 2026.

[44] “With the comprehensive capabilities of [Product 2], you can experiment with a variety of top FMs, customize them privately with your data […] and you can securely integrate and deploy generative AI capabilities into your applications using the [Provider] services you are already familiar with.”
    — [Product 2] FAQs, <[address] no effective date shown, read 22 December 2026.

[47] “When running [Product 5] on a remote machine (via SSH, SSM, containers, etc.), authentication works differently since the remote machine cannot open a browser. […] Builder ID, [Provider], [Other company], and [Other company] support device flow authentication in remote environments. In [Product 5] 3.11.0 or later, so does your organization's external identity provider, such as [Other company] Entra ID or Okta. The CLI displays a URL and a one-time code that you enter in any browser - no port forwarding required.”
    — [Product 7] docs, Authentication, [address] undated page, read 22 December 2026.

[53] “[Other company] grants Customer a non-exclusive right to access and use the Services during the Term through [Product 2]. This includes the right to integrate the Services into Customer Applications using [Product 2] and to make Customer Applications available to End Users, subject to this Agreement and the [Other company] Policies.”
    — Third-party model terms on [Product 2], [Other company] Services Agreement - [Product 2], §1.3, [address] version June 2026, read 22 December 2026.

[56] “API keys are associated with your user account.”
    — [Product 7] docs, Headless mode, <[address] no date recorded, read 22 December 2026.

[57] “Unless explicitly permitted by the Service Terms, you will only create one account per email address.”
    — [Provider] Customer Agreement, §2.1, <[address] last updated October 29, 2026, read 22 December 2026.

[58] “you are responsible for all activities that occur under your account, regardless of whether the activities are authorized by you or undertaken by you, your employees or a third party (including your contractors, agents or End Users)”
    — [Provider] Customer Agreement, §2.1, <[address] last updated October 29, 2026, read 22 December 2026.

[59] “For team and enterprise usage, the default pricing model now uses credit pooling. Admins can purchase seats and assign 2 or more seats to a credit pool. Each seat adds 500 included credits per month to the pool and all seat holders in a pool can share credits.”
    — [Product 7] FAQ, <[address] no effective date shown, read 22 December 2026.

[62] “You are responsible for End Users’ use of Your Content and the Services, and for their compliance with your obligations under this Agreement. If you become aware of any violation of your obligations under this Agreement caused by an End User, you will immediately suspend access to Your Content and the Services by such End User.”
    — [Provider] Customer Agreement, §2.5, <[address] last updated October 29, 2026, read 22 December 2026.

[63] ““End User” means any individual or entity that directly or indirectly through another user (a) accesses or uses Your Content, or (b) otherwise accesses or uses the Services under your account.”
    — [Provider] Customer Agreement, §12, <[address] last updated October 29, 2026, read 22 December 2026.

[72] “You are responsible for providing legally adequate privacy notices to End Users of your products or services that use any AI Service and obtaining any necessary consent from such End Users for the processing of AI Content”
    — [Provider] Service Terms, §50.4, <[address] last updated December 4, 2026, read 22 December 2026.

[78] “Unless otherwise approved in writing by [Other company] or [Provider], Customer will not integrate, or facilitate or allow End Users to integrate, the Service in any products or services, including Customer Applications, that: (a) provide third parties open-ended or automated coding capabilities; (b) resell models or operate as a marketplace, public model proxy, or a service that provides third parties general access to [Other company] models on a pass-through basis; (c) provide third parties cybersecurity products or services; or (d) provide biological or life sciences research and development, whether internally or for third parties. Internal coding, software development, and cybersecurity use is permitted. To request approval for restricted uses, contact your [Provider] account team.”
    — Third-party model terms on [Product 2], [Other company] Services Agreement - [Product 2], §2.3, [address] version June 2026, read 22 December 2026.

[80] “[Product 7] Crew is an open source workspace for development that runs on your own machine and keeps working across sessions. It remembers your projects and preferences, turns corrections into lasting lessons, runs scheduled and long-running tasks unattended, and coordinates multiple agents in parallel.”
    — [Product 7] FAQ, <[address] no effective date shown, read 22 December 2026.

[81] “Set up [scheduled tasks](/docs/web/automations/) to run recurring work on a schedule. Available for [Product 7] Pro, Pro+, Pro Max, and Power subscribers.”
    — [Product 7] FAQ, <[address] no effective date shown, read 22 December 2026.

[82] “Use through third-party automation harnesses (such as OpenClaw) that route requests outside of [Product 7]'s native interfaces is not permitted.”
    — [Product 7] FAQ, <[address] no effective date shown, read 22 December 2026.

[84] “create managed agents that execute complex business tasks”
    — [Product 2] FAQs, <[address] no effective date shown, read 22 December 2026.

[86] “[Scheduled tasks](/docs/web/automations/) are only available in [Product 7] Web today.”
    — [Product 7] FAQ, [address] undated page, read 22 December 2026.

[87] “The output that you generate using AI Services is Your Content. Due to the nature of machine learning, output may not be unique across customers and the Services may generate the same or similar results across customers.”
    — [Provider] Service Terms, §50.2, <[address] last updated December 4, 2026, read 22 December 2026.

[90] “to violate the privacy rights of others, including unlawful tracking, monitoring, and identification;”
    — [Provider] Responsible AI Policy, <[address] no effective date shown, read 22 December 2026.

[93] “If you use the AI/ML Services to make consequential decisions, you must evaluate the potential risks of your use case and implement appropriate human oversight, testing, and other use case-specific safeguards to mitigate such risks. Consequential decisions include those impacting a person’s fundamental rights, health, or safety (e.g., medical diagnosis, judicial proceedings, access to critical benefits like housing or government benefits, opportunities like education, decisions to hire or terminate employees, or access to lending/credit, and providing legal, financial, or medical advice). You agree to provide information about your intended uses of the AI/ML Services and compliance with this Policy upon request.”
    — [Provider] Responsible AI Policy, <[address] no effective date shown, read 22 December 2026.

[94] “You and your end users are responsible for all decisions made, advice given, actions taken, and failures to take action based on your use of AI/ML Services.”
    — [Provider] Responsible AI Policy, <[address] no effective date shown, read 22 December 2026.

[99] “If you process the personal data of End Users or other identifiable individuals in your use of a Service, you are responsible for providing legally adequate privacy notices and obtaining necessary consents for the processing of such data.”
    — [Provider] Service Terms, §1.11, <[address] last updated December 4, 2026, read 22 December 2026.

[104] “Customer will not, and will not permit any other Person, including any User, to: (a) access or use the Services or [Other company] Products, or develop any Customer Application in a manner that: (i) violates the Usage Policy; (ii) infringes, violates or misappropriates any third party’s Intellectual Property Rights or rights of publicity, personality or privacy, including by processing any Customer Data that infringes, violates or misappropriates any such rights or for which Customer does not have all necessary consents and licenses; (iii) adversely affects the reputation or goodwill of [Other company] or any of its trademarks, or the relationships between [Other company] and its customers and licensors; or (iv) otherwise violates any applicable law;”
    — Third-party model terms on [Product 2], [Other company] Channel Partner Marketplace Terms of Service, [address] last updated July 23, 2025, read 22 December 2026.

[163] “You do not need an [Provider] account to use [Product 7].”
    — [Product 7] FAQ, <[address] no effective date shown, read 22 December 2026.

Not read, by the collector's notes:
Note: - Standard contractual clauses, controller to processor and processor to processor, <[address] <[address] undated documents, opened 22 December 2026, not read to the end.
Note: - Third-party model terms: each supplier's own terms on that page were not read to the end and are not quoted, because they name other providers.
Note: - [Provider] Non-Payment and Service Continuity Terms, [Provider] Site Terms, [Provider] Trademark Guidelines and Service Level Agreements: not opened, or opened and not read for this form.
Note: - The first entry of section L of the form is settled for the [Provider] Data Processing Addendum, its Supplementary and Swiss addenda and the [Provider] CCPA Terms: read in full. The UK addendum was read in part, and the standard contractual clauses were opened and not read to the end. The remaining entries are unchanged.

## Packet P09

Kinds of account: API account, paid (production key); API account, free (trial key)

[2] “Our Enterprise Data Commitments apply to enterprise data of our commercial, paying customers. For the SaaS Platform, this means customers who have a credit card on file in their account. While we make certain features available for free for trial purposes, [Provider]’s AI solutions are not intended for personal, family, or household purposes. Our Terms of Use and Privacy Policy apply to data we receive from users using a trial API key to access our SaaS Platform.”
    — [Provider] Enterprise Data Commitments, [address] last update December 5, 2025; read 22 December 2026.

[13] “Secrets, tokens, and credentials must be tightly controlled and regularly monitored.”
    — [Provider] FAQ, [address] no effective date shown; read 22 December 2026.

[14] “In order to use the [Provider] API, Customer must first sign up to the [Provider] API SaaS Services and generate one or more API keys (each, an “API Key”). Customer acknowledges that such API Keys are [Provider]’s Confidential Information and will not share Customer’s API Keys with any third party without [Provider]’s prior written consent. In addition, [Provider] may revoke Customer’s API Keys at any time without Customer’s consent.”
    — [Provider] Commercial SaaS Agreement, [address] last updated November 30, 2026; read 22 December 2026.

[15] “Customer is responsible for ensuring any login credentials (“Customer Credentials”) are: (A) kept secure; (B) only provided to and used by authorized End Users; and (C) not shared between more than one unique End User; and”
    — [Provider] Commercial SaaS Agreement, [address] last updated November 30, 2026; read 22 December 2026.

[16] “If you select a User ID, you will keep your User ID secure and will not grant access to or otherwise share your User ID with any other person.”
    — [Provider] Terms of Use, [address] last updated September 7, 2022; read 22 December 2026.

[17] “When an account is created, we automatically create an Trial API key for you.”
    — [Provider] Pricing, [address] undated page; read 22 December 2026.

[18] “To get a Production key, you'll need to have Owner privileges (or ask your organization Owner to complete the following steps). Navigate to the Billing and Usage page in your [Provider] dashboard. Click on the Get Your Production key button and fill out the Go to Production workflow.”
    — [Provider] Pricing, [address] undated page; read 22 December 2026.

[19] “Recipient hereby agrees that during the Term and at all times thereafter it will only use or reproduce the Confidential Information of Discloser to exercise its rights or perform its obligations under this Agreement and will not: (i) disclose Confidential Information of the Discloser to any Person, except to its own personnel, subcontractors or affiliates that have a “need to know” and that have entered into written confidentiality agreements or who are otherwise legally bound to hold the Confidential Information in confidence, and to such other Persons as the Discloser may approve in writing; (ii) otherwise use Confidential Information of the Discloser; or (iii) alter or remove from any Confidential Information of the Discloser any proprietary legend of the Discloser. […] Each Party will take industry standard precautions and measures to safeguard the other Party’s Confidential Information as may be reasonable in the circumstances to prevent improper use or disclosure of the Discloser’s Confidential Information, which will in any event be at least as stringent as the precautions that the Recipient takes to protect its own Confidential Information of a similar type.”
    — [Provider] Commercial SaaS Agreement, [address] last updated November 30, 2026, read 22 December 2026.

[22] “If you are an agent making a request on behalf of a consumer, we reserve the right to take steps to verify that you are authorized to make that request, which may include requiring you to provide us with written proof such as a notarized authentication letter or a legally sufficient power of attorney signed by the data subject pursuant to California Probate Code sections 4121 to 4130, or other written authorization acceptable to us. […] For clarity, this is not permission for any user to disclose their login credentials to an agent or any third party. Such disclosure is prohibited and is not required for an agent to make requests under this Notice.”
    — [Provider] Privacy Policy, [address] last updated May 1, 2026, read 22 December 2026.

[26] “Production keys for all endpoints are rate-limited at 1,000 calls per minute, with unlimited monthly use and are intended for serving [Provider] in a public-facing application and testing purposes.”
    — [Provider] FAQ, [address] no effective date shown; read 22 December 2026.

[27] “Customer may use the [Provider] API to incorporate [Provider] Models and other models made available through the [Provider] API into Customer Applications, and may make those Customer Applications available to End Users, including third parties such as Customer's own customers. Third parties may use such models only through the features of the Customer Application.”
    — [Provider] Commercial SaaS Agreement, [address] last updated November 30, 2026; read 22 December 2026.

[28] “Likewise, we may allow you to access the [Provider] Solution from third party systems.”
    — [Provider] Terms of Use, [address] last updated September 7, 2022; read 22 December 2026.

[29] “Customer will not give third parties direct access to such models, including through a pass-through API, by sharing API Keys, or through an interface whose primary purpose is to provide access to the models.”
    — [Provider] Commercial SaaS Agreement, [address] last updated November 30, 2026; read 22 December 2026.

[36] “Third party content, websites, services, or systems are not under [Provider]’s control, and if you choose to access any such content, websites, or services, or to access the [Provider] Solution from such systems, you do so entirely at your own risk. […] You acknowledge that you may be required to accept terms of use applicable to third party content, websites, services, or systems and agree to accept and comply with any such terms of use.”
    — [Provider] Terms of Use, [address] last updated September 7, 2022, read 22 December 2026.

[37] “Production API keys are designed for production use at scale.”
    — [Provider] Pricing, [address] undated page, read 22 December 2026.

[39] “You must ensure your Customer Application complies with the Universal Requirements of this Usage Policy and that all users of your Customer Application, including third parties who access or use the [Provider] Services through your Customer Application, understand and are required to comply with substantially similar requirements.”
    — [Provider] Usage Policy (published at [address] [address] updated 12/09/2026; read 22 December 2026.

[41] “Developers wanting to test different applications or build proofs of concept can use all of [Provider]'s models and APIs can do so with a trial key by simply signing up for a [Provider] account.”
    — [Provider]: How Does Pricing Work, [address] updated May 30, 2024; read 22 December 2026.

[42] ““End User” means the end users of the Customer, including Customer’s employees and contractors, and any other third parties (only to the extent explicitly permitted in Section 3(a)(i), an Order Form or applicable product-specific terms).”
    — [Provider] Commercial SaaS Agreement, [address] last updated November 30, 2026; read 22 December 2026.

[45] “Every account begins as a personal account and only has access to Trial API keys. As a personal account, you will not be able to add other members until you become part of an organization.”
    — [Provider] Pricing, [address] undated page; read 22 December 2026.

[46] “At [Provider], an organization is a group of personal accounts that share a singular billing portal. Organizations are not automatically given Production API key access, and a member of the organization must still fill out our application form for production access.”
    — [Provider] Pricing, [address] undated page; read 22 December 2026.

[47] “not register for more than one account, register for an account on behalf of an individual other than yourself without such individual’s authorization, or register for an account on behalf of any group or entity;”
    — [Provider] Terms of Use, [address] last updated September 7, 2022; read 22 December 2026.

[48] “share, transfer or otherwise provide access to an account designated for you to another person;”
    — [Provider] Terms of Use, [address] last updated September 7, 2022; read 22 December 2026.

[51] “API calls made from a Trial API key are free. However, trial keys are rate limited and are not permitted to be used for production or commercial purposes.”
    — [Provider] Pricing, [address] undated page; read 22 December 2026.

[56] “The Usage Policy sets out universal requirements that apply to all users of the [Provider] Services, and specific additional requirements that apply to users who create, operate, or make available any applications that integrate, access, interface with, or otherwise leverage [Provider] Services, including automations, agents, or other solutions developed using [Product 5] or other [Provider] Services, whether for internal use or redistribution (each, a *“Customer Application”*).”
    — [Provider] Usage Policy (published at [address] [address] updated 12/09/2026; read 22 December 2026.

[66] “publish, market, advertise or in any way distribute the Content;”
    — [Provider] Terms of Use, [address] last updated September 7, 2022; read 22 December 2026.

[68] “Customer is solely responsible for Customer Applications, Customer Environments, and the [Provider] Product’s integration with any Customer Application, Customer Environment or Third-Party Product used by Customer that are developed, configured, or maintained by Customer, excluding integration functionality provided and operated by [Provider] as part of the [Provider] Products; […] Customer is responsible for implementing appropriate measures to ensure compliance with this Agreement, and in the event Customer becomes aware of any breach of this Agreement caused by an End User, Customer will immediately notify [Provider] of such breach;”
    — [Provider] Commercial SaaS Agreement, [address] last updated November 30, 2026, read 22 December 2026.

[69] “You are prohibited from modifying, copying, reproducing, publishing, posting, transmitting, distributing, creating derivative works from, decompiling, transferring or selling any of the [Provider] Solution, the Software or other materials provided by us hereunder, or sharing or granting access in any of the foregoing to any third party for any purpose.”
    — [Provider] Terms of Use, [address] last updated September 7, 2022, read 22 December 2026.

[73] “Misuse of AI Agents. Use the [Provider] Services to operate AI agents (including models, harnesses, or other components thereof) or automated systems: (1) in a manner or for a purpose that conceals an agent’s actions, objectives, or automated nature where disclosure is required or take action to evade detection or safeguards; (2) to delegate to, or coordinate with, other systems or persons to carry out actions that would be prohibited if performed directly by a person; (3) to use the [Provider] Services to autonomously interact with systems or services in a manner that violates the terms of services or acceptable use policies of those systems or services; or (4) to take consequential or irreversible actions through connected accounts, tools, or services, including entering into binding legal commitments or executing destructive operations in production environments without appropriate authorization, human oversight, review, and confirmation mechanisms.”
    — [Provider] Usage Policy (published at [address] [address] updated 12/09/2026; read 22 December 2026.

[75] ““Customer Application” means any application developed by Customer that integrates, accesses, interfaces with, or otherwise leverages [Provider] Products, including automations, agents, or other solutions.”
    — [Provider] Commercial SaaS Agreement, [address] last updated November 30, 2026; read 22 December 2026.

[76] “Unless otherwise set out in this Agreement, the number of calls Customer or Customer Application makes to the [Provider] API during any given period may be limited, at [Provider]’s sole discretion, based on various factors that include the manner in which Customer Application makes calls to the [Provider] API and the anticipated volume of use associated with Customer Application.”
    — [Provider] Commercial SaaS Agreement, [address] last updated November 30, 2026; read 22 December 2026.

[77] “run Maillist, Listserv, any form of auto-responder or “spam” on the [Provider] Solution, or any processes that run or are activated while you are not logged into the [Provider] Solution, or that otherwise interfere with the proper working of the [Provider] Solution (including by placing an unreasonable load on the [Provider] Solution’s infrastructure);”
    — [Provider] Terms of Use, [address] last updated September 7, 2022; read 22 December 2026.

[78] “Misinformation. Creation or promotion of harmful misinformation and disinformation, including defamatory or libelous content, facilitating misleading or deceptive information regarding issues such as health, safety, government policies, laws, or political campaigns or politicians; or deterring people from participating in or otherwise attempting to disrupt democratic processes, including misrepresenting voting processes or qualifications and discouraging voting.”
    — [Provider] Usage Policy (published at [address] [address] updated 12/09/2026; read 22 December 2026.

[80] “Compromising Privacy or Identity. Violation of a person’s privacy rights or applicable privacy regulations; unlawful access to or tracking of a person’s physical location, profiling or surveillance (including predictive systems assessing risk of a person committing a criminal offence based on personal characteristics), social scoring, real-time identification of a person or inference of emotions or protected characteristics of a person such as race or political opinions based on biometric data (including facial recognition), or untargeted scraping of facial images to create or expand a facial recognition database.”
    — [Provider] Usage Policy (published at [address] [address] updated 12/09/2026; read 22 December 2026.

[91] “(ix) contains information about an identifiable individual, other than as required by [Provider]: (A) to provide support services as further set out in the applicable Subscription Agreement; or (B) as part of its onboarding process as further set out in Section 2 (User Account);”
    — [Provider] Terms of Use, [address] last updated September 7, 2022; read 22 December 2026.

[93] “(i) access or use the Services or [Provider] Products, or develop any Customer Application in a manner or for a purpose that: (i) violates or is contrary to the Documentation, including the Usage Policy; (ii) infringes, violates or misappropriates any third party’s Intellectual Property Rights or rights of publicity, personality or privacy, including by processing any Customer Data that infringes, violates or misappropriates any such rights or for which Customer does not have all necessary consents and licenses; (iii) adversely affects the reputation or goodwill of [Provider] or any of its trademarks, or the relationships between [Provider] and its customers and licensors; or (iv) otherwise violates any applicable law;”
    — [Provider] Commercial SaaS Agreement, [address] last updated November 30, 2026; read 22 December 2026.

[95] “Subject to Section 9.1, Customer may include Sensitive Data in the Personal Information that is Processed; provided that, where Customer uses the [Provider] API SaaS Services or any other Products or Services hosted by or on behalf of [Provider], Customer shall not include Protected Health Information as defined in HIPAA in Personal Information Processed through such Products or Services.”
    — [Provider] Data Processing Addendum, [address] last updated November 30, 2026; read 22 December 2026.

[138] “You will be asked if your usage of [Provider] API involves any of the sensitive use cases outlined in our usage guidelines. Following your acknowledgment of our terms, you will be able to generate and use a production key immediately. However, if you indicate your usage involves a sensitive use case, your production key may be rate limited the same as a trial key until our safety team reaches out and manually approves your use case. Reviews on sensitive use cases will take no longer than 72 business hours.”
    — [Provider]: Going Live, [address] updated May 23, 2024; read 22 December 2026.

[142] “Please visit your API Keys > Dashboard, where the process should take less than three minutes and will generate a production key that you can use to serve [Provider] APIs in production.”
    — [Provider] FAQ, [address] undated page, read 22 December 2026.

[143] “If you are conducting a research project that involves personal information, contact [Provider] at [mail address] before initiating your project.”
    — [Provider] Privacy Policy, [address] last updated May 1, 2026, read 22 December 2026.

Not read, by the collector's notes:
Note: The list itself, on [address], was not read (see L).
Note: - Data statement, Service Level Objectives and model cards other than [Product 4] / R+: not read.

## Packet P10

Kinds of account: Account under the Community terms; Standard / Business; Enterprise

[3] “By accessing or using the Solution, or accepting this Agreement by checking an acceptance box (or similar) or executing an Order, Customer agrees that: (1) it has read, and it understands and agrees to be bound by this Agreement; (2) it is not barred from using the Solution under the laws of the United States or any other applicable jurisdiction; and (3) it has the authority to enter into this Agreement personally, or if Customer is accessing or using the Solution on behalf of an entity, it has authority to enter into this Agreement on behalf of such entity.”
    — Community Terms of Service v1.9, [address] last updated January 14, 2026; read 22 December 2026. Covers: how the agreement is made, by a person or for an entity; the Professional and Enterprise terms have the same sentence.

[5] “There are 2 ways to get the credentials: - Run `[Product 1] tokens print` - Copy the JSON after `TOKEN=` - Copy the credentials stored in your [Provider] cache directory, defaulting to `~/[Provider]/session.json`”
    — [Provider] repository README ([Other company] Action), [address] no date shown; read 22 December 2026. Covers: making the credential and where the program stores it.

[7] “Treat them as sensitive credentials: > > - Never commit them to version control > - Only store them in secure locations (like [Other company] secrets) > - Don't share them in plain text or expose them in logs > - If a token is compromised, immediately revoke it using `[Product 1] tokens revoke`”
    — [Provider] repository README ([Other company] Action), [address] no date shown; read 22 December 2026. Covers: keeping, sharing and revoking the token.

[8] “Company will provide to Customer the access codes and authentication keys necessary to enable Customer and its Authorized Users to access the Solution. The unique usernames and passwords cannot be shared or used by more than one individual Authorized User and Customer is responsible for all activities that occur under Authorized User accounts.”
    — Community Terms of Service v1.9, [address] last updated January 14, 2026; read 22 December 2026. Covers: who may hold the credential; the same words stand in the Professional and Enterprise terms.

[9] “Customer is responsible for maintaining the secrecy of any passwords or codes that provide access to the Solution as the Confidential Information of Company, and the Parties hereby acknowledge and agree that the Solution and underlying technology, the Usage Data and the Documentation are the Confidential Information of Company notwithstanding any failure to designate such materials as "Confidential."”
    — Community Terms of Service v1.9, [address] last updated January 14, 2026; read 22 December 2026. Covers: secrecy of passwords and codes; the same words stand in the other two terms.

[10] “[Provider] authentication tokens are secrets and should be protected with the same level of security you'd use for any sensitive credential. Tokens are tied to the user who logged in, not to your team or enterprise account, so each user has a unique [Provider] token.”
    — Docs: Login and authentication ([Product 1] 1.x), [address] undated page; read 22 December 2026. Covers: whose token it is and how to protect it.

[12] “Service accounts are available on team and Enterprise plans and can only be managed by a tenant administrator.”
    — Docs: Service Accounts ([Product 1] 1.x), [address] undated page; read 22 December 2026. Covers: which accounts have a service account token.

[13] “API tokens for service accounts don't have an expiration date and need to be manually deleted if they are no longer needed.”
    — Docs: Service Accounts ([Product 1] 1.x), [address] undated page; read 22 December 2026. Covers: lifetime of a service account token.

[15] “For automation or non-interactive environments, get your session JSON: […] Then set the `[Provider]` environment variable to the session JSON: […] The session JSON includes both your access token and tenant URL, so no separate URL variable is needed.”
    — Docs: [Product 1] SDK ([Product 1] 1.x), [address] undated page, read 22 December 2026.

[16] “In order to use a service account API token with [Product 1] CLI, you need to edit the `session.json` file stored under `~/[Provider]`. If you've downloaded a `session.json` file after creating the API token, you can simply replace the existing `session.json` file with the new one.”
    — Docs: Service Accounts ([Product 1] 1.x), [address] undated page, read 22 December 2026.

[18] “- **Exclusive Use:** The CLI may not be embed or integrate the into commercially sold or distributed software or services without explicit permission. Internal scripting and automation are permitted.”
    — [Product 1] repository LICENSE.md: Custom Proprietary License for [Provider] CLI, [address] copyright 2025; no effective date shown; read 22 December 2026. Covers: the CLI inside other software, and scripting.

[19] “Use `[Product 1] --print "your instruction"` to run once and print to stdout (great for CI)”
    — [Product 1] repository README, [address] no date shown; read 22 December 2026. Covers: the CLI driven by other software.

[22] “Customer shall not, and shall not permit its Authorized Users or any other third party to: […] (e) use the Solution, including associated APIs, in a manner inconsistent with Customer's legitimate software engineering and code-related applications purposes;”
    — Community Terms of Service v1.9, [address] last updated January 14, 2026; read 22 December 2026. Covers: purpose for which the service and its APIs may be used; the same words stand in the other two terms.

[23] “ACP mode uses JSON-RPC over standard input and output to communicate between the agent and the client.”
    — Docs: ACP Mode ([Product 1] 1.x), [address] undated page; read 22 December 2026. Covers: the provider's program driven by another program.

[25] “[Product 1] runs as a subprocess, so it can be used in any shell script. It can be used just like any command-line tool that follows the Unix philosophy.”
    — Docs: Using [Product 1] with Automation ([Product 1] 1.x), [address] undated page; read 22 December 2026. Covers: the provider's program run by scripts.

[26] “directly from npm anywhere you can run Node 20 or later including VMs, serverless functions, and containers.”
    — Docs: Using [Product 1] with Automation ([Product 1] 1.x), [address] undated page; read 22 December 2026. Covers: running on servers.

[27] “For production deployments and CI/CD, consider using [Service Accounts]([address] when they are available for your plan.”
    — Docs: [Product 1] SDK ([Product 1] 1.x), [address] undated page; read 22 December 2026. Covers: the software development kit on a server.

[28] “* **AI SDK Provider** - Use [Provider] as a language model provider with [Vercel's AI SDK]([address] * Compatible with `generateText`, `streamText`, and other AI SDK functions * Full support for tool calling (function calling) * Works with API credentials only (no local [Product 1] installation needed)”
    — Docs: [Product 1] SDK ([Product 1] 1.x), [address] undated page; read 22 December 2026. Covers: direct use with credentials and without the CLI.

[30] “You can login by running the following command and following the prompts. Use `--headless` on machines without a browser.”
    — Docs: Login and authentication ([Product 1] 1.x), [address] undated page, read 22 December 2026.

[33] “Build custom integrations and agents using the [Product 1] SDK.”
    — Docs: index of the documentation, [address] undated page, read 22 December 2026.

[36] “Subject to the terms and conditions of this Agreement and any applicable Order, Company will provide Customer, and employees, agents and independent contractors engaged by Customer who are authorized to access the Solution ("Authorized Users") on Customer's behalf, with access to the Solution during the Term. Customer's access is a non-exclusive, non-transferable, limited use of the Solution solely for Customer's internal business purposes, subject to Customer's payment of all Fees set forth in an Order and in accordance with this Agreement.”
    — Community Terms of Service v1.9, [address] last updated January 14, 2026; read 22 December 2026. Covers: who may use an account and for what purpose; the same words stand in the other two terms.

[37] “A seat is any team member with access to your [Provider] workspace. Standard and Business each include up to 50 seats at one flat monthly price, with no per-seat charge.”
    — Pricing page, [address] undated page; read 22 December 2026. Covers: several people in one account.

[45] “Internal scripting and automation are permitted.”
    — [Product 1] repository LICENSE.md: Custom Proprietary License for [Provider] CLI, [address] copyright 2025; no effective date shown; read 22 December 2026. Covers: automation; the whole sentence before it is quoted in C.

[47] “From using [Product 1] in your local development workflows to automatically running [Product 1] in your CI/CD pipelines, [Product 1] can help you build better software faster.”
    — Docs: Using [Product 1] with Automation ([Product 1] 1.x), [address] undated page; read 22 December 2026. Covers: automatic runs.

[48] “Non-interactive mode is an additional feature that may be disabled if it is not included in your agreement (enterprise).”
    — Docs: Using [Product 1] with Automation ([Product 1] 1.x), [address] undated page; read 22 December 2026. Covers: limit on non-interactive use.

[49] “Service Accounts provide non-human identities for automation use cases to make API requests to the [Provider] backend through [Product 1] CLI.”
    — Docs: Service Accounts ([Product 1] 1.x), [address] undated page; read 22 December 2026. Covers: an identity for automation.

[52] “All [Provider] Enterprise Platform Tiers include: * access to all IDE & automation features available in the platform”
    — Docs: Credit Based Pricing & Product Usage Policy, [address] undated page, read 22 December 2026.

[74] “- **Exclusive Use:** The CLI may not be embed or integrate the into commercially sold or distributed software or services without explicit permission.”
    — [Product 1] repository LICENSE.md: Custom Proprietary License for [Provider] CLI, [address] copyright 2025; no effective date shown; read 22 December 2026. Covers: permission is named for embedding the CLI in commercially sold or distributed software or services; the whole sentence is quoted in C.

Not read, by the collector's notes:
Note: - Trust Center ([address]): blocked by our network settings. Cookie Policy and other documentation pages in the index: not opened. [address] 404. The review-pr README after line 70, the describe-pr repository and the 1.x preview guide: not read.

## Packet P11

Kinds of account: Individual subscription (Free, Pro, Max, Ultra); Team subscription / Enterprise subscription; API account

[1] “Commercial Terms of Service - for Team, Enterprise, and [Product 8] API users […] Consumer Terms of Service - for Free, Pro, Max, and Ultra users”
    — [Product 4]: Legal and compliance, [address] undated page, read 22 December 2026. Which contract applies to [Product 4], by kind of account.

[9] “If you use [Product 8] on a Free, Pro, or [Product 7], the Consumer Terms of Service apply. These terms also apply to your use of [Product 4] through your [Product 8] Pro, or [Product 7]. If you use the API or our [Product 8] Team or Enterprise plans, the Commercial Terms of Service apply. These terms also apply to your use of [Product 4] through the API, or [Product 8] Team or Enterprise.”
    — Legal center, questions about our terms, [address] undated page, read 22 December 2026. Answer to "Which terms apply to me?"

[10] “[Product 4] authenticates with [Provider]'s servers using OAuth tokens or API keys. These authentication methods serve different purposes: […] **OAuth authentication** is intended exclusively for purchasers of [Product 8] Free, Pro, Max, Ultra, Team, and Enterprise subscription plans and is designed to support ordinary use of [Product 4] and other native [Provider] applications.”
    — [Product 4]: Legal and compliance, [address] undated page, read 22 December 2026. The two credentials and what each is for.

[11] “On macOS, credentials are stored in the encrypted macOS Keychain. […] On Linux, credentials are stored in `~/.[Product 8]/.credentials.json` with file mode `0600`.”
    — [Product 4]: Authentication, [address] undated page, read 22 December 2026. Where [Product 4] keeps the sign-in.

[13] “For CI pipelines, scripts, or other environments where interactive browser login isn't available, generate a one-year OAuth token with `[Product 8] setup-token`”
    — [Product 4]: Authentication, [address] undated page, read 22 December 2026. Long-lived subscription token: how it is made and how long it lasts.

[15] “This token authenticates with your [Product 8] subscription and requires a Pro, Max, Ultra, Team, or Enterprise plan.”
    — [Product 4]: Authentication, [address] undated page, read 22 December 2026. Long-lived subscription token: which plans.

[16] “Moreover, developers may not collect, store, or intermediate [address] credentials or session tokens — sign-in to a [Product 8] account must complete through [Provider]'s own flow.”
    — [Product 4]: Legal and compliance, [address] undated page, read 22 December 2026. Who may hold subscription credentials.

[17] “You may not share your Account login information, [Provider] API key, or Account credentials with anyone else.”
    — Consumer Terms of Service, [address] effective October 8, 2025, read 22 December 2026. Individual subscription.

[23] “[Product 4] keeps the OAuth token from that sign-in and stores it as an [Provider] profile. It creates no API key”
    — [Product 4]: Authentication, [address] undated page, read 22 December 2026. Console sign-in without a key.

[24] “Just as you wouldn't share your personal password, don't share your API key. If someone needs access to the [Product 8] API, they should obtain their own key.”
    — API key best practices, [address] "Updated this week", read 22 December 2026. Who may hold an API key.

[25] “Consider that when you upload your API key to third-party tools or platforms (such as an web-based IDE, Cloud Provider, or CI/CD platform), you are giving the developer of that tool access to your [Product 3] account. […] When using a third-party provider, always add your API key as an encrypted secret. Never include it directly in your code or configuration files.”
    — API key best practices, [address] "Updated this week", read 22 December 2026. Giving a key to other software.

[27] “This does not restrict how customers provision and manage their own API keys or third-party inference provider credentials — for example, configuring an API key in a development environment, secrets manager, or machine image for use by the customer's own authorized users — provided the resulting usage is billed to the key owner under their agreement with [Provider] (or the applicable provider) and is not resold or intermediated as described above.”
    — [Product 4]: Legal and compliance, [address] undated page, read 22 December 2026. Where a customer may keep its own keys.

[28] “In practice, the profile stores an OAuth login while an API key is a static credential. [Product 4] refreshes the profile's login automatically, and when refresh fails, requests fail with an expired profile login error until you sign in again.”
    — [Product 4]: Authentication, [address] undated page, read 22 December 2026. Console sign-in without a key: renewal.

[30] “[Product 4] opens a browser window for you to log in on first launch, except in cases such as these, where it can skip the login prompt: […] Earlier sign-in: you ran [Product 8] auth login in your shell before your first session, or you rebuilt a dev container that keeps your credentials in a volume.”
    — [Product 4]: Authentication, [address] undated page, read 22 December 2026.

[33] “Except when you are accessing our Services via an [Provider] API Key or where we otherwise explicitly permit it, to access the Services through automated or non-human means, whether through a bot, script, or otherwise.”
    — Consumer Terms of Service, [address] effective October 8, 2025, read 22 December 2026. Individual subscription; item in the list introduced by "You may not access or use, or help another person to access or use, our Services in the following ways:".

[34] “The preferred way to access [Provider] services using third-party software, tools, or services (“third-party tools”), including open-source projects, is through API key authentication through [Product 3] or a supported cloud provider, or through linked billing in apps that offer it. [Provider] may at its discretion allow paid subscribers who have enabled usage credits to use certain third-party tools to access [Provider] services included in paid subscription plans, but reserves the right to draw use of such third-party tools from usage credits rather than subscription limits.”
    — Log in to your [Product 8] account, [address] "Updated this week", read 22 December 2026. Subscriptions used in third-party tools.

[37] “[Provider] does not permit third-party developers to offer [address] login into their own applications, or to route requests through Free, Pro, Max, or Ultra plan credentials on behalf of their users.”
    — [Product 4]: Legal and compliance, [address] undated page, read 22 December 2026. Developers of other software.

[38] “Unless previously approved, [Provider] does not allow third party developers to offer [address] login or rate limits for their products, including agents built on the [Product 1].”
    — Agent SDK overview, [address] undated page, read 22 December 2026. Developers using the Agent SDK.

[39] “Yes, in apps that offer it. Signing in confirms who you are and doesn't let the app use your [Product 8] plan.”
    — Log in to your [Product 8] account, [address] "Updated this week", read 22 December 2026. Answer to "Can I use my [Product 8] account to sign in to other apps?".

[40] “Subject to these Terms, [Provider] gives Customer permission to use the Services, including to power products and services Customer makes available to its own customers and end users (“Users”).”
    — Commercial Terms of Service, [address] effective June 17, 2025, read 22 December 2026. API account.

[41] “With linked billing, you approve a connection instead. The app never receives your API key or your [Product 8] password. [Provider] bills your organization directly for [Product 8] usage in that app. […] [Product 8] subscription plans (Pro, Max, Ultra, Team, and Enterprise) can't be linked”
    — Use your [Product 2] account in a third-party app, [address] "Updated this week", read 22 December 2026. API account: linked billing, described on the page as beta.

[43] “**Developers** building products or services that interact with [Product 8]'s capabilities, including those using the Agent SDK, should use API key authentication through [Product 3] or a supported cloud provider.”
    — [Product 4]: Legal and compliance, [address] undated page, read 22 December 2026. Developers of other software; the two sentences that follow in the source are quoted above and in B.

[44] “A customer links its [Product 3] organization to your platform using OAuth instead of pasting in an API key. Your platform holds a connection ID, not a key. You run [Product 8] for the customer, and we bill the customer directly.”
    — Offer linked billing in your platform, [address] "Updated over a month ago", read 22 December 2026. API account: linked billing, for the developer of the other software.

[46] “To drive the same agent loop from a language other than Python or TypeScript, run the CLI as a subprocess with the `-p` flag and `--output-format json`.”
    — Agent SDK overview, [address] undated page, read 22 December 2026. [Product 4] run by other software.

[47] “when you’re signed in with your [Product 8] plan, the [Product 1] and [Product 8] -p still draw from your subscription limits.”
    — Use the [Product 1] with your [Product 8] plan, [address] October 30, 2026, read 22 December 2026. Subscriptions with the Agent SDK and non-interactive mode.

[48] “Advertised usage limits for Pro, Max, and Ultra plans assume ordinary, individual usage of [Product 4] and the Agent SDK.”
    — [Product 4]: Legal and compliance, [address] undated page, read 22 December 2026. Individual subscription.

[49] “Nor does it prevent an end user from signing in to the unmodified [Product 4] binary with their own [Product 8] subscription, including where a platform hosts [Product 4] as described under *Can customers offer [Product 4] in their products?* above.”
    — [Product 4]: Legal and compliance, [address] undated page, read 22 December 2026. End user's own subscription in the unmodified program.

[50] “[Product 4] must be installed and run as published by [Provider], and customers may not remove, disable, or restrict any authentication method built into it (including methods that permit signing in with a [Product 8] account or the user's own API key).”
    — [Product 4]: Legal and compliance, [address] undated page, read 22 December 2026. Condition for running [Product 4] in another product.

[51] “The Agent SDK gives you the same tools, agent loop, and context management that power [Product 4]. It's available as a CLI for scripts and CI/CD, or as Python and TypeScript packages for full programmatic control.”
    — [Product 4]: running programmatically, [address] undated page, read 22 December 2026. [Product 4] and the Agent SDK.

[53] “Unless we've mutually agreed otherwise, preinstalling or running [Product 4] in your products or services (e.g. in hosted sandboxes or other agent infrastructure) requires agreeing to our Commercial Terms of Service and complying with the conditions below: […] **Customers may not pay for, resell, or intermediate [Product 8] usage on their end users' behalf.** Each end user must authenticate with their own [Provider] API key, [Product 8] subscription plan credentials, or 3P inference provider credential […] That usage is billed directly to the end user under their own agreement with [Provider] or, for third-party inference providers, with the applicable provider.”
    — [Product 4]: Legal and compliance, [address] undated page, read 22 December 2026. [Product 4] in a hosted product.

[54] “For CI pipelines, scripts, or other environments where interactive browser login isn't available, generate a one-year OAuth token”
    — [Product 4]: Authentication, [address] undated page, read 22 December 2026. Subscription token on a machine without a browser.

[55] “When you deploy your application to a cloud environment, you can use their secret management solution to securely pass the API key to your application via an environment variable without inadvertently sharing your API key.”
    — API key best practices, [address] "Updated this week", read 22 December 2026. API account.

[57] “The [Product 4] binary must not be modified.”
    — [Product 4]: Legal and compliance, [address] undated page, read 22 December 2026.

[63] “You also may not make your Account available to anyone else. You are responsible for all activity occurring under your Account”
    — Consumer Terms of Service, [address] effective October 8, 2025, read 22 December 2026. Individual subscription.

[64] “Subscription plans can only be used by subscribers, and the usage included in these plans is designed to support ordinary use of native [Provider] applications, including the [Product 8] web, desktop, and mobile applications and [Product 4].”
    — Log in to your [Product 8] account, [address] "Updated this week", read 22 December 2026. All subscription plans.

[65] “These Commercial Terms of Service (“Terms”) are an agreement between [Provider] and you or the organization, company, or other entity that you represent (“Customer”). […] Services under these Terms are not for consumer use.”
    — Commercial Terms of Service, [address] effective June 17, 2025, read 22 December 2026. Team, enterprise and API accounts.

[67] “Customer must inform its Users that (i) they are accessing an administered service offering that enables Customer’s access to and control over data submitted to the Services by Customer and its Users, and (ii) use of the Services is subject to [Provider]’s policies, including the Privacy Policy and Usage Policy.”
    — Service Specific Terms, [address] effective August 31, 2026, read 22 December 2026. Team and Enterprise plans.

[75] “Yes. You can grant access to your employees, affiliates’ employees, contractors, and other authorized users acting on your behalf, and you can build products that are powered by the Services for distribution to your own customers and end users. You remain responsible for your users' compliance with the Commercial Terms, and for all activity under your account.”
    — Legal center, questions about our terms, [address] undated page, read 22 December 2026. Answer to "Are non-employees of my company permitted to be users under the Commercial Terms?"

[85] “Except when you are accessing our Services via an [Provider] API Key or where we otherwise explicitly permit it, to access the Services through automated or non-human means, whether through a bot, script, or otherwise.”
    — Consumer Terms of Service, [address] effective October 8, 2025, read 22 December 2026. Individual subscription; item in the "You may not access or use" list.

[86] “For CI pipelines, scripts, or other environments where interactive browser login isn't available, generate a one-year OAuth token”
    — [Product 4]: Authentication, [address] undated page, read 22 December 2026. Subscriptions in [Product 4].

[88] “API credits cover [Product 8] -p and the [Product 1] when you run them yourself with an API key from your linked [Product 3] organization, because that usage is billed as Agent SDK usage.”
    — Monthly API credits for Max, Ultra, and Team plans, [address] "Updated this week", read 22 December 2026. API account linked to a plan.

[92] “Pass `--permission-prompts none` when nobody is available to answer permission prompts, for example in a scheduled job.”
    — [Product 4]: running programmatically, [address] undated page, read 22 December 2026. [Product 4] run without a person present.

[96] “You can wrap a non-interactive call in a script to use [Product 8] as a project-specific linter or reviewer.”
    — [Product 4]: running programmatically, [address] undated page, read 22 December 2026.

[98] “Compile, aggregate, or enrich personal data from multiple sources to build profiles of individuals for sale, licensing, or disclosure to third parties without those individuals' awareness and agreement, in furtherance of use prohibited under this Usage Policy”
    — Usage Policy, [address] effective December 8, 2026, read 22 December 2026. All accounts; item under "Do Not Compromise Privacy or Identity Rights".

[99] “Misuse, collect, solicit, or gain access without permission to private information such as non-public contact details, health data, biometric or neural data (including facial recognition), or confidential or proprietary data”
    — Usage Policy, [address] effective December 8, 2026, read 22 December 2026. All accounts; item under the same heading.

[101] “Identify, unmask, or locate people from anonymous or pseudonymous activity, or compile dossiers or aggregate personal information on individuals, in order to harass, intimidate, surveil, or cause harm to the target (e.g., doxxing)”
    — Usage Policy, [address] effective December 8, 2026, read 22 December 2026. All accounts; item under the same heading.

[104] “Collect, compile, or analyze personal information to create profiles based on individuals’ protected attributes, sensitive characteristics, or personal circumstances”
    — Using Agents According to Our Usage Policy, [address] no date captured, read 22 December 2026. Agents; item under "Do Not Use Agents for Surveillance or Unauthorized Data Collection".

[105] “Violate privacy rights as defined by applicable privacy laws, such as sharing personal information without consent or accessing private data unlawfully”
    — Usage Policy, [address] effective December 8, 2026, read 22 December 2026. All accounts; item under "Do Not Compromise Privacy or Identity Rights".

[111] “This section does not prohibit analysis or tracking that individuals have agreed to, such as for fraud detection or anti-money laundering screening on a financial account, or consumer apps where a user has opted in. It also does not prohibit aggregated or anonymized analysis, content moderation, authorized security research, legal research and analysis by law enforcement agencies or courts, or journalism, provided these activities are not used for the purposes prohibited above.”
    — Usage Policy, [address] effective December 8, 2026, read 22 December 2026. All accounts: exemption within the surveillance section.

[115] “Generate automated calls or messages to voters or public officials at scale that conceal their artificial origin”
    — Usage Policy, [address] effective December 8, 2026, read 22 December 2026. All accounts; item under "Do Not Undermine Democratic Processes".

[122] “When our products are used for these high-risk use cases, we require that a qualified person remain accountable for what is delivered or decided, and that the impacted individual knows AI was involved in the advice or decision.”
    — Usage Policy, [address] effective December 8, 2026, read 22 December 2026. All accounts: high-risk uses.

[123] “Legal — advising an individual on their legal rights, obligations, or liability, or on what to do in a specific legal matter, or preparing legal documents for them to sign or file.”
    — Usage Policy, [address] effective December 8, 2026, read 22 December 2026. All accounts: one of the listed high-risk areas.

[127] “It is Customer’s responsibility to evaluate whether Outputs are appropriate for Customer’s use case, including where human review is appropriate, before using or sharing Outputs. Customer acknowledges, and must notify its Users, that factual assertions in Outputs should not be relied upon without independently checking their accuracy”
    — Commercial Terms of Service, [address] effective June 17, 2025, read 22 December 2026. Team, enterprise and API accounts.

[129] “Qualified human-in-the-loop for advice and decisions — A qualified person must meaningfully review a High-risk AI Recommendation, with the authority to change or modify it, before it is delivered as advice to an individual who might rely on it or before it is used to implement a decision. […] Disclosure for advice and decisions — An individual who receives advice or who is the subject of a decision based on a High-risk AI Recommendation must be clearly told that AI was used to produce it.”
    — Usage Policy, [address] effective December 8, 2026, read 22 December 2026. All accounts: the controls for high-risk uses.

[136] “Plagiarize or submit AI-assisted work without proper permission or attribution”
    — Usage Policy, [address] effective December 8, 2026, read 22 December 2026. All accounts; item under "Do Not Engage in Fraudulent, Abusive, or Predatory Practices".

[204] “Unless previously approved, [Provider] does not allow third party developers to offer [address] login or rate limits for their products, including agents built on the [Product 1].”
    — Agent SDK overview, [address] undated page, read 22 December 2026. Approval for offering subscription sign-in.

[205] “You can access the [Product 8] model family immediately via API by simply creating a [Product 3] account – you do not need to contact us first.”
    — External Researcher Access Program, [address] no date captured, read 22 December 2026. API account.

[209] “Create an OAuth app in the [Product 3]. […] Accept the Linked Billing Terms when prompted.”
    — Offer linked billing in your platform, [address] "Updated over a month ago", read 22 December 2026. Developers offering linked billing: registration.

[210] “A new app starts in testing. Only the test users you list (up to 10) can link it, each with a monthly limit of $50 or less. Unless your organization has invoiced billing, you verify your app's domain, and [Provider] reviews the app before it's live.”
    — Offer linked billing in your platform, [address] "Updated over a month ago", read 22 December 2026. Developers offering linked billing: approval.

Not read, by the collector's notes:
Note: - Linked Billing Terms, shown in the [Product 3] on acceptance: behind a sign-in, not read.
Note: - Privacy Center: "Updates to our Acceptable Use Policy (now "Usage Policy"), Consumer Terms of Service, and Privacy Policy" (article 9301722) came without its text. "Business Associate Agreements (BAA) for Commercial Customers", "Updates to our Privacy Policy", "Share and unshare chats", "How does Clio analyze usage patterns" and "Configure custom data retention controls for Enterprise plans" were fetched and not read in full. The remaining articles (cookies, dictation, computer use, location, account deletion, exports, copyright, web crawling, [Provider] Interviewer, [Product 8] for Education) were listed and not opened.
Note: - Non-User Privacy Policy, Consumer Health Data Privacy Policy, Trademark Guidelines, and the US K-12 terms and data agreement: listed in the legal index, not read.
Note: - "Using [Product 8] for legal work", Software Directory Policy, and guidelines for products serving minors: linked, not read.

## Packet P12

Kinds of account: Token Plan, Individual Edition; Token Plan, Team Edition; Pay-as-you-go API account

[1] “The [Provider]'s General Privacy Policy and the [Provider] Account User Agreement are an integral part of this Agreement and have the same legal effect as this Agreement.”
    — [Provider] [Product 2] Service Agreement, [address] updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

[9] “| Token Plan | Fixed subscription with quota-based access | After subscribing, go to Subscription Management to get your dedicated Base URL and API Key |”
    — Awesome [Product 2] Agent: LobeHub guide, [address] no effective date shown; read 22 December 2026.

[10] “[Provider] [Product 2] Platform — OAuth device flow (recommended). Pay-as-you-go API keys are stored under provider [Provider]; Token Plan keys are stored under their cluster's provider ([Provider]-token-plan-cn, [Provider]-token-plan-ams, [Provider]-token-plan-sgp), so both kinds of credential can be signed in at once. [Provider] providers whoami lists each signed-in entry, and the TUI /logout clears all of them.”
    — [Product 2]Code Models and Providers, [address] no effective date shown; read 22 December 2026.

[13] “API Key: In the team workspace, obtain your dedicated API Key (in the format of ttp-xxxxx).”
    — Token Plan: Team Subscription, [address] page update November 19, 2026; read 22 December 2026.

[18] “The API key you create through your [Provider] account is the essential credential required when you use the APIs of the [Provider] [Product 2] Open Platform. Please keep the API key you create properly to prevent any kind of leakage, do not share or disclose your API key with others, and do not expose it to browsers or other client code. You will be responsible for any unauthorized use or other security issues caused by the sharing or disclosure of API keys.”
    — [Provider] [Product 2] Service Agreement, [address] updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

[19] “Please keep your API Key properly and do not disclose it to others.”
    — Token Plan: Individual Subscription, [address] page update November 19, 2026; read 22 December 2026.

[20] “When using the model via API, please include your API Key in the request header:api-key: $[Provider]_API_KEY or Authorization: Bearer $[Provider]_API_KEY.”
    — [Product 2] FAQ: API Integration, [address] page update October 20, 2026, read 22 December 2026.

[21] “Because `apiKey` is stored as plaintext, keep the file readable only by your user and never commit it.”
    — [Product 1] README, [address] undated page, read 22 December 2026.

[24] “[Provider] run is a headless mode intended for automation, such as CI pipelines and scripts, and is not recommended for everyday personal use; use the interactive TUI instead.”
    — [Product 1] Security, [address] no effective date shown; read 22 December 2026.

[25] “If the TUI lags when run directly over SSH, render it locally and run only the [Product 2]Code server on the remote host.”
    — [Product 1] README, [address] no effective date shown; read 22 December 2026.

[26] “If you self-host LobeHub and want the server to provide [Product 2] credentials globally, refer to the LobeHub self-hosting documentation for the correct environment variable configuration.”
    — Awesome [Product 2] Agent: LobeHub guide, [address] no effective date shown; read 22 December 2026.

[30] “Find a compatible [Other company] protocol or [Other company] protocol, and support custom configuration Provider Replace or add as the Base URL for the corresponding protocol Enter API Key, select or add [Product 2] model”
    — Overview of AI Tools, [address] page update September 21, 2026; read 22 December 2026.

[31] “The quota of the Token Plan package is only available for use in programming tools (such as OpenClaw, [Other company], etc.), and it is prohibited to use it in the form of API calls for request behaviors in obvious non-coding scenarios such as automated scripts and custom application backends.”
    — Token Plan: Individual Subscription, [address] page update November 19, 2026; read 22 December 2026.

[32] “If calls beyond the permitted scope are made using the API Key corresponding to the package, such act will be deemed as a violation or abuse, and the platform reserves the right to take measures including but not limited to suspending services for the relevant subscription and blocking the API Key.”
    — Token Plan: Individual Subscription, [address] page update November 19, 2026; read 22 December 2026.

[33] “The quota of the Token Plan package can only be used in programming tools (such as OpenClaw, [Other company], etc.), and it is prohibited to use it in the form of API calls for request behaviors in obvious non-coding scenarios such as automated scripts and custom application backends.”
    — Token Plan: Team Subscription, [address] page update November 19, 2026; read 22 December 2026.

[34] “3.2.8 Accessing the Service and relevant systems via plug-ins, cheats, or any third-party tools/services not authorized by [Provider]. 3.2.9 Logging into or using this Service through any third-party software, plug-ins, cheats or systems not developed or authorized by [Provider], or creating, publishing or distributing the aforesaid tools.”
    — [Provider] [Product 2] Service Agreement, [address] updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

[35] “If you need isolation, run [Product 2]Code in a disposable container, virtual machine, or similarly restricted environment. Review project instructions and third-party tool or MCP server configuration before allowing them to execute.”
    — [Product 1] Security, [address] undated page, read 22 December 2026.

[36] “For trusted, disposable environments (containers, sandboxes, CI) you can auto-approve everything the agent does instead of confirming each action:”
    — [Product 1] README, [address] undated page, read 22 December 2026.

[39] “Your account is limited to your own use, and it is prohibited to give, borrow, rent, transfer, sell or otherwise license others in any form without our written consent.”
    — [Provider] [Product 2] Service Agreement, [address] updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

[40] “If you need to use relevant products or services on the [Provider] [Product 2] on behalf of a specific organization, you must provide relevant certificate materials and authorization materials as required by [Provider].”
    — [Provider] [Product 2] Service Agreement, [address] updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

[42] “Token Plan Individual Edition is an exclusive subscription solution launched for individual developers in AI programming scenarios, allowing you to use the cost-effective subscription resource package to call [Product 2]'s flagship large language model in various mainstream AI development tools.”
    — Token Plan: Individual Subscription, [address] page update November 19, 2026; read 22 December 2026.

[43] “Token Plan Team Edition is an AI programming subscription solution tailored for development teams and enterprises. In addition to inheriting all the benefits of the individual edition, it provides capabilities such as member management, seat allocation, team usage statistics, and centralized billing management. The team owner purchases packages and allocates seats in a unified manner, and members can call the [Product 2] model in mainstream AI programming and agent tools via their exclusive API Keys.”
    — Token Plan: Team Subscription, [address] page update November 19, 2026; read 22 December 2026.

[44] “Multiple members are not supported to share the same seat”
    — Token Plan: Team Subscription, [address] page update November 19, 2026; read 22 December 2026.

[46] “Members shall first register a [Provider] account, and provide the account owner with their full name, [Provider] account ID, as well as a mobile phone number or email address for receiving notifications.”
    — [Product 2] FAQ: Team Edition Benefits, [address] page update October 20, 2026; read 22 December 2026.

[53] “You have fulfilled the notification obligations towards data subjects as required by applicable personal information protection laws when collecting their information and have obtained authorization from the data subjects for the processing activities under the main agreement and this appendix, as well as for entrusting [Provider] to process the information;”
    — [Provider] [Product 2] Service Agreement, [address] updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

[54] “Other rights not expressly authorized are reserved by [Provider] and you must obtain written permission from [Provider] when exercising these rights.”
    — [Provider] [Product 2] Service Agreement, [address] updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

[57] “To use [Provider] [Product 2]Code in a manner that autonomously executes high-risk actions without appropriate human oversight or authorization.”
    — [Provider] [Product 2]Code Use Restrictions, [address] no effective date shown; read 22 December 2026.

[63] “Workflows are deterministic JavaScript scripts that orchestrate multiple agents in a sandboxed runtime. Unlike agent conversations, workflows encode fixed phase sequences with bounded retries and automatic parallelization — fire-and-forget execution with no user interaction required.”
    — [Product 1] README, [address] undated page, read 22 December 2026.

[71] “You shall ensure that the content developed, produced, used, uploaded, commented, published, disseminated, stored, and shared using this product/services complies with relevant laws, has obtained legal authorization from relevant rights holders, and shall be responsible for its legality, accuracy, completeness, and reliability. You may not use the website or services to create the following information: Opposing the basic social principles required by applicable law. Endangering national security, leaking state secrets, subverting state power, or undermining national unity of any country or jurisdiction. Harming national interests of any country or jurisdiction. Inciting racial discrimination or hate crimes. Undermining freedom of religion or inciting discrimination based on religious beliefs. Creating or disseminating false information that may mislead or harm the public or any person. Creating or disseminating obscene, pornographic, violent, murderous, terroristic, or criminal incitement content. Insulting or slandering others, infringing upon the lawful rights and interests of others. Including any other prohibited content by applicable laws or regulations.”
    — [Provider] [Product 2] Service Agreement, [address] updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

[73] “3.8.2 Users should not rely on large models for advice on problems in specialized fields (e.g. medical, legal, financial, etc.).”
    — [Provider] [Product 2] Service Agreement, [address] updated July 7, 2026 (page update September 20, 2026); read 22 December 2026.

[75] “You shall ensure that your instructions comply with all applicable personal information protection laws. You shall ensure that [Provider]'s processing of personal information under these Terms has a legal basis and complies with your agreements with the data subjects.”
    — [Provider] [Product 2] Service Agreement, [address] updated July 7, 2026, read 22 December 2026.

[76] “If you obtain personal information from a third party, you warrant that such third party has fulfilled the aforementioned notification and authorization requirements; and If you transmit personal information to [Provider] that was collected in violation of applicable personal information protection laws or without proper authorization from the data subjects, you shall provide written proof of such authorization upon [Provider]'s request.”
    — [Provider] [Product 2] Service Agreement, [address] updated July 7, 2026, read 22 December 2026.

Not read, by the collector's notes:
Note: - Named as part of the agreement: [Provider]'s General Privacy Policy, updated July 31, 2026, [address] [Provider] Account User Agreement: not read (see L).
Note: - Service terms for use inside the Chinese mainland: not read; the Service Agreement quoted here applies outside it.

## Packet P13

Kinds of account: Subscription ([Product 1]); API account

[6] “[Product 2] signs in with a [Product 1] account. This section also prepares the account and API Key that third-party tools need.”
    — [Product 1] Quick Start, [address] no effective date shown; read 22 December 2026.

[7] “| [Product 1] (CN, [address]) | Browser OAuth; credentials refresh automatically | Usage included with Mini / Plus / Pro / Max plans |”
    — [Product 2] README, [address] no effective date shown; read 22 December 2026.

[8] “Stored credentials live in ~/[Provider]/auth.json with mode 0600; /logout clears the [Provider] credential.”
    — [Product 2] README, [address] no effective date shown; read 22 December 2026.

[9] “It is recommended that you create a new API Key in the console and keep it safe. Do not write it directly into your code repository.”
    — [Product 1] Quick Start, [address] no effective date shown; read 22 December 2026.

[11] “You must safeguard your account credentials, passwords, API keys, and other authentication information.”
    — [Product 1] Paid Service Agreement, [address] effective 16/03/2026; read 22 December 2026.

[12] “Please do not share your account login information with anyone else. You understand that your account for our Services is limited solely to you.”
    — [Provider] Terms of Service, [address] effective August 7, 2026; read 22 December 2026.

[14] “Available across platforms: no platform restrictions. One subscription covers mainstream coding and agent toolchains.”
    — [Product 1] Overview, [address] no effective date shown; read 22 December 2026.

[15] “[Product 1] subscriptions work with [Product 2] and third-party tools.”
    — [Product 1] Tool Integration Overview, [address] no effective date shown; read 22 December 2026.

[16] “The paid services you subscribe to may only be used with access methods, operating environments, applications, tools, and plugins that we support or explicitly state as compatible (as specified on the platform pages). Without our explicit permission, you may not access, invoke, or use the subscribed paid services through unofficial, unauthorized, or unspecified tools, plugins, interfaces, or other methods.”
    — [Product 1] Paid Service Agreement, [address] effective 16/03/2026; read 22 December 2026.

[17] “For API-key access, set [Provider]=<your_[Provider]> or enter the key in /login; headless runs can also pass --api-key <your_[Provider]>.”
    — [Product 2] README, [address] no effective date shown; read 22 December 2026.

[18] “| Headless | step -p "..." | Scripts, CI, batch jobs |”
    — [Product 2] README, [address] no effective date shown; read 22 December 2026.

[19] “In an SSH, server, or container terminal, run [program] login --no-browser to get an authorization link, then complete sign-in in a browser on this or another device. The command still requires an interactive terminal and does not depend on a local callback port.”
    — [Product 2] FAQ, [address] no effective date shown; read 22 December 2026.

[20] “Eligible users can access and integrate our large-model application solutions via API calls to implement relevant AI applications.”
    — [Provider] Terms of Service, [address] effective August 7, 2026; read 22 December 2026.

[21] “[Product 1] quota can be used with [Product 2] and third-party AI coding tools.”
    — [Product 1] Quick Start, [address] undated page, read 22 December 2026.

[24] “Subscribed paid services are strictly for the personal use of the account that activated and subscribed to such services.”
    — [Product 1] Paid Service Agreement, [address] effective 16/03/2026; read 22 December 2026.

[27] “[Provider] platform is primarily designed for enterprise clients and individual developers.”
    — [Provider] Terms of Service, [address] effective August 7, 2026; read 22 December 2026.

[28] “Subject to these Terms, we grant the Customer permission to use the Services, including to support the products and services that the Customer provides to its own customers and end users ("Users").”
    — [Provider] Terms of Service, [address] effective August 7, 2026; read 22 December 2026.

[30] “Subject to these Terms, we grant the Customer permission to use the Services, including to support the products and services that the Customer provides to its own customers and end users ("Users").”
    — [Provider] Terms of Service, [address] effective August 7, 2026; read 22 December 2026.

[31] “The Customer is responsible for the operation of its own websites, applications, software, platforms, and any related products, services, or content, as well as for fulfilling all corresponding compliance obligations.”
    — [Provider] Terms of Service, [address] effective August 7, 2026; read 22 December 2026.

[32] “Unless expressly permitted by us, you may not sell, transfer, lend, lease, sublicense, reauthorize, or otherwise provide all or part of the subscribed paid services to any third party for use in any form. Otherwise, we reserve the right to take measures such as restricting, suspending, or terminating the service.”
    — [Product 1] Paid Service Agreement, [address] effective 16/03/2026; read 22 December 2026.

[33] “You may not circumvent the aforementioned restrictions through scripts, proxies, token rotation, bulk registration, reverse engineering of interfaces, abnormal concurrency, queue bypassing, or other improper means.”
    — [Product 1] Paid Service Agreement, [address] effective 16/03/2026; read 22 December 2026.

[34] “when the End Users' use an application that is powered by [Provider] on the back end — the commercial customer serves as the data controller. The commercial customer is responsible for providing its own privacy policy to explain how it handles your personal data.”
    — [Provider] Privacy Policy, [address] effective August 7, 2026; read 22 December 2026.

[36] “[Provider].5-flash-2603: a version optimized for high-frequency agent scenarios”
    — [Product 1] Overview, [address] no effective date shown; read 22 December 2026.

[38] “| Headless | step -p "..." | Scripts, CI, batch jobs |”
    — [Product 2] README, [address] no effective date shown; read 22 December 2026.

[39] “You acknowledge and agree that your subscribed paid services may impose one or more technical restrictions, including but not limited to: usage quotas within a specified period; limits on the number of messages, requests, tokens, computational resources, or calls per minute, hour, five hours, day, week, or month; limits on total billing amounts; restrictions on concurrent tasks, concurrent Agents, or concurrent tool calls; constraints on context length, input size, output length, attachment size, or file quantity; and additional limitations for specific models, features, integration methods, or regions.”
    — [Product 1] Paid Service Agreement, [address] effective 16/03/2026; read 22 December 2026.

[41] “you can delegate long\-running tasks to `/goal` and let [Product 2] drive them forward autonomously”
    — [Product 2] README, [address] undated page, read 22 December 2026.

[43] “When using the Services, you shall comply with the relevant provisions of the [Provider] Open Platform’s Terms of Services.”
    — [Product 1] Paid Service Agreement, [address] effective 16/03/2026; read 22 December 2026.

[44] “collecting, processing, disclosing, inferring or generating personal information without complying with applicable legal requirements;”
    — [Provider] Terms of Service, [address] effective August 7, 2026; read 22 December 2026.

[47] “input photographs, video/audio recordings, or any content of others taken without their consent for the processing of an individual's biometric identifiers, biometric information, or for any other purpose;”
    — [Provider] Terms of Service, [address] effective August 7, 2026; read 22 December 2026.

[49] “providing tailored legal, medical/health, or financial advice without review by a qualified professional and disclosure of the use of AI assistance and its potential limitations;”
    — [Provider] Terms of Service, [address] effective August 7, 2026; read 22 December 2026.

Not read, by the collector's notes:
Note: - mainland China platform terms ([address]): not read.

## Packet P14

Kinds of account: Subscription; API account

[2] “The refresh token at ~/.[Product 3]/auth.json is the only credential on disk, and [Product 3] mints short-lived JWTs from it per request — see Token handling below.”
    — [Product 1] docs: [Product 2], [address] no effective date shown; read 22 December 2026.

[5] “API keys always use your credits (pay-as-you-go), not included usage”
    — [Product 2] overview and plans, [address] no effective date shown; read 22 December 2026.

[6] “Login Credentials must not be used by multiple persons. If you have designated several Users, each User will be provided with separate Login Credentials. You and each of your Users are responsible for keeping confidential all Login Credentials associated with your Account.”
    — [Product 2] Terms of Service, [address] last update November 10, 2026; read 22 December 2026.

[8] “The standard method of authenticating with the API is via API keys. Register an account on [address] Add API credits or activate a subscription, then generate an API key. Set the API key as a bearer token in the Authorization header in your requests.”
    — [Provider] Inference API: API Docs, [address] undated page; read 22 December 2026.

[11] “The subscription proxy is a local HTTP server that lets external apps — OpenViking, Karakeep, Open WebUI, anything that speaks [Other company]-compatible chat completions — use your [Product 3]-managed provider subscription as their LLM endpoint.”
    — [Product 1] docs: Subscription Proxy, [address] no effective date shown; read 22 December 2026.

[12] “You or your Users may not, without [Provider]'s prior express written consent (e-mail, fax, Skype, etc.):”
    — [Product 2] Terms of Service, [address] last update November 10, 2026; read 22 December 2026.

[13] “use the [Provider] Services or any part or element thereof by means of programs that send them automatic enquiries or requests, unless such program has been made available by [Provider];”
    — [Product 2] Terms of Service, [address] last update November 10, 2026; read 22 December 2026.

[14] “The Portal subscription works for cron jobs and batch processing the same way it works for interactive chat — the OAuth refresh token is reused automatically.”
    — [Product 1] docs: Run [Product 1] with [Product 2], [address] no effective date shown; read 22 December 2026.

[15] “Option B: device-code login (works from Cloud Shell, Codespaces, [Other company] Instance Connect) [Product 3] auth add [Provider] --type oauth”
    — [Product 1] docs: Run [Product 1] with [Product 2], [address] no effective date shown; read 22 December 2026.

[16] “Long-running gateway and dashboard processes also run a background keepalive that refreshes the token before it expires, so idle agents don't pay a 401 round-trip on their first request of each credential lifetime.”
    — [Product 1] docs: [Product 2], [address] no effective date shown; read 22 December 2026.

[19] “You can use this URL with [Other company]-compatible clients and libraries.”
    — [Provider] Inference API: API Docs, [address] undated page; read 22 December 2026.

[20] “OAuth needs a browser, but the loopback callback runs on the machine where [Product 3] is running. For remote hosts, see OAuth over SSH / Remote Hosts — the same patterns work for the Portal as for any other OAuth-based provider (`ssh -L` port forwarding).”
    — [Product 1] docs: [Product 2], [address] undated page, read 22 December 2026.

[21] “The proxy attaches the right credentials (refreshing them automatically) so the app never needs a static API key.”
    — [Product 1] docs: Subscription Proxy, [address] undated page, read 22 December 2026.

[22] “By default the proxy binds `127.0.0.1` (localhost only). […] To let other machines on your network use it: ```bash [Product 3] proxy start --host 0.0.0.0 --port 8645 ``` ⚠ **Be aware:** anyone on your network who has the proxy token can now use your Portal subscription, and the token travels in plain HTTP. A wildcard bind skips the `Host` check (any name may reach it), so it refuses every request a web page makes (any `Origin`, or a `Sec-Fetch-Site` other than `none`): browsers cannot use a wildcard-bound proxy. Use a firewall, VPN, or reverse proxy with proper auth if you expose this beyond your trusted network.”
    — [Product 1] docs: Subscription Proxy, [address] undated page, read 22 December 2026.

[24] “Each Client may have only one Account. If several persons need to use an Account on your behalf, you must designate such persons as Users. Each such User shall be subject to the restrictions set forth in these Terms, and you will be responsible for each User's compliance with these Terms.”
    — [Product 2] Terms of Service, [address] last update November 10, 2026; read 22 December 2026.

[25] “If you have designated several Users, each User will be provided with separate Login Credentials.”
    — [Product 2] Terms of Service, [address] last update November 10, 2026; read 22 December 2026.

[27] “For team setups where multiple humans share a machine, each human has their own Portal account → each home directory holds its own ~/.[Product 3]/auth.json → no token sharing across users. This is the right boundary.”
    — [Product 1] docs: Run [Product 1] with [Product 2], [address] no effective date shown; read 22 December 2026.

[28] “Everyday personal use”
    — [Product 2] overview and plans, [address] no effective date shown; read 22 December 2026.

[30] “Client:a natural or legal person who has accepted these Terms with [Provider].”
    — [Product 2] Terms of Service, [address] last update November 10, 2026, read 22 December 2026.

[32] “sell, resell, lease, license, sublicense, distribute, provide, disclose, divulge, exploit or otherwise grant Access or make the [Provider] Services available in whole or in part to any third persons, unless such third person is another authorized User of yours;”
    — [Product 2] Terms of Service, [address] last update November 10, 2026; read 22 December 2026.

[35] “The cron job runs unattended, calls the model + web search + summarization all through your Portal subscription.”
    — [Product 1] docs: Run [Product 1] with [Product 2], [address] no effective date shown; read 22 December 2026.

[39] “create Accounts by automated means or using false or misleading information; create, control or use multiple Accounts to obtain additional Free Trials, credits or capacity, to circumvent any Plan, usage or rate limit or any suspension, or for any other purpose [Provider] determines to be abusive; or circumvent or attempt to circumvent any usage limit, rate limit or access control of the [Provider] Services.”
    — [Product 2] Terms of Service, [address] last update November 10, 2026; read 22 December 2026.

[40] “API KEY RATE LIMITS Ultra: 1,600 RPM, 16,000,000 TPM Free: 50 RPM, 500,000 TPM Super: 800 RPM, 8,000,000 TPM Plus: 400 RPM, 4,000,000 TPM Default paid users: 180 RPM, 720,000 TPM”
    — [Provider] Inference API: API Docs, [address] undated page; read 22 December 2026.

## Packet P15

Kinds of account: M Plan (individual subscription); Pay-as-you-go API account

[2] “No. After subscribing to M Plan, sign in to [Product 1] to get your subscription benefits. No separate subscription or M Plan API key is needed. For other AI tools, use your M Plan API key or sign in with [Provider] where supported.”
    — M Plan FAQ, [address] no effective date shown; read 22 December 2026.

[3] “After subscribing to M Plan, find your M Plan API key in Plan Details. Keep it secure; do not share it or commit it to a code repository.”
    — M Plan FAQ, [address] no effective date shown; read 22 December 2026.

[6] “Keep your M Plan API key secure. Do not share it with others or commit it to a code repository. Use an environment variable or configuration file to store it.”
    — M Plan Quickstart, [address] no effective date shown; read 22 December 2026.

[7] “Sign in yourself in the terminal; do not send your M Plan API key to the agent.”
    — [Provider] CLI page, [address] no effective date shown; read 22 December 2026.

[8] “Your API Key is an essential credential for all API calls. Do not share your API Key with others, or expose it in the browser or other client-side code. In order to protect the security of your account, we may also automatically disable any API Key that has leaked publicly.”
    — [Provider] FAQ: About APIs, [address] no effective date shown; read 22 December 2026.

[11] “Any AI tool that supports the [Other company]-compatible or [Other company]-compatible protocol, such as [Other company], [Other company], [Other company], [Other company], [Other company], and OpenClaw.”
    — M Plan FAQ, [address] no effective date shown; read 22 December 2026.

[12] “If your tool has no dedicated guide but accepts a custom Base URL and API Key, use the values below.”
    — M Plan Other tools, [address] no effective date shown; read 22 December 2026.

[13] “Yes. You can use the same subscription in all supported tools, but usage is shared.”
    — M Plan FAQ, [address] no effective date shown; read 22 December 2026.

[14] “M Plan is designed for individual, interactive developer use, with higher tiers offering higher usage limits. Pay-as-you-go is recommended for production use.”
    — M Plan FAQ, [address] no effective date shown; read 22 December 2026.

[15] “Use pay-as-you-go billing: For resources outside your plan or for production workloads, use a regular pay-as-you-go API Key.”
    — M Plan Usage, [address] no effective date shown; read 22 December 2026.

[16] “Use it with a [Provider] account / Token Plan or bring your own API key across [Other company], [Other company], and [Other company] [Other company] protocols—from an interactive terminal, CI pipelines, Node.js and Python applications, or Agent Client Protocol (ACP) editors.”
    — [Product 1] README, [address] v0.8.5, no effective date; read 22 December 2026.

[18] “Open Dify Cloud, sign in, and go to Settings → Workspace → Model Provider.”
    — M Plan Other tools, [address] no effective date shown; read 22 December 2026.

[19] “Click Add API Key, enter your M Plan API key, set API Base to [address] and leave Group ID blank.”
    — M Plan Other tools, [address] no effective date shown; read 22 December 2026.

[20] “You are solely responsible for your applications and content, ensuring that they comply with this Agreement (including the service rules). We reserve the right to review all applications to ensure your compliance with this Agreement. You acknowledge and agree that you are responsible for all use of the service by end-users, access by end-users to applications and your content, and activities under your account, and you must ensure that each end-user complies with applicable terms under this Agreement.”
    — [Provider] Open Platform Terms of Service, [address] effective December 20, 2026; read 22 December 2026.

[23] “Open WebUI is a self-hosted, open-source AI chat platform with offline support, RAG, and multi-model runners.”
    — M Plan: Other tools, [address] undated page, read 22 December 2026.

[24] “In the [Other company] row, click ➕ Add Connection, fill: URL: [address] Auth (Bearer mode): your M Plan API key (prefix sk-cp-…)”
    — M Plan: Other tools, [address] undated page, read 22 December 2026.

[26] “| **TypeScript SDK** | @[Provider]-ai/code-sdk | Embed `[Product 3]` in Node.js services, CI bots, or orchestrators with zero runtime dependencies. |”
    — [Product 1] README, [address] v0.8.5, undated page, read 22 December 2026.

[27] “| **Python SDK** | [Provider]-code-sdk | Drive multi-turn async (`[Provider]`) or blocking (`[Provider]`) threads from Python 3.10+ workflows. | […] | **ACP Server** | `[Product 3] acp` / @[Provider]-ai/code-acp | Connect editors and clients supporting Agent Client Protocol (Zed, [Other company], Neovim, and others). |”
    — [Product 1] README, [address] v0.8.5, undated page, read 22 December 2026.

[28] “M Plan is [Provider]’s subscription for individuals.”
    — M Plan Introduction, [address] no effective date shown; read 22 December 2026.

[29] “To protect your rights, the Account should be used solely by you. If, for operational needs or other reasons, you authorize employees or other individuals to manage the Account, you must implement proper permission controls and ensure that, in the event of personnel changes, the Account is securely transferred and protected (e.g., by changing the password, updating login methods, and enabling account protection).”
    — [Provider] Open Platform Terms of Service, [address] effective December 20, 2026; read 22 December 2026.

[31] “You acknowledge and agree that you are responsible for all use of the service by end-users, access by end-users to applications and your content, and activities under your account, and you must ensure that each end-user complies with applicable terms under this Agreement.”
    — [Provider] Open Platform Terms of Service, [address] effective December 20, 2026; read 22 December 2026.

[34] “You agree to use our Service exclusively for your own products or projects.”
    — [Provider] Open Platform Terms of Service, [address] effective December 20, 2026; read 22 December 2026.

[41] “| Headless CLI | [Product 3] exec [prompt] | CI pipelines, shell automation, structured --output-schema runs, and batch evaluations. |”
    — [Product 1] README, [address] v0.8.5, no effective date; read 22 December 2026.

[42] “Task complexity: Multi-step agent tasks send many requests in a row and call tools, so they use more of your quota than a single question and answer.”
    — M Plan FAQ, [address] no effective date shown; read 22 December 2026.

[43] “M Plan is designed for individual, interactive developer use, with higher tiers offering higher usage limits.”
    — M Plan FAQ, [address] no effective date shown; read 22 December 2026.

[45] “**Spaces & delegated Assignments**: Organizes parallel workstreams into Spaces, dispatches long-running implementation tasks in the background, and verifies deliverables with read-only helper subagents (`explore` and `verifier`).”
    — [Product 1] README, [address] v0.8.5, undated page, read 22 December 2026.

[46] “Creating or disseminating false information that may mislead or harm the public or any person.”
    — [Provider] Open Platform Terms of Service, [address] effective December 20, 2026; read 22 December 2026.

[48] “If Client Data includes personal information, you guarantee that you have obtained the consent of data subjects and have the right to transmit their personal information to us for data processing.”
    — [Provider] Open Platform Terms of Service, [address] effective December 20, 2026; read 22 December 2026.

[54] “You are required to adopt technical measures to add non-intrusive identifiers, maintain log information according to applicable laws and regulations, and place a prominent mark in reasonable positions or areas within generated or edited content to inform the public of the use of deep synthesis technology.”
    — [Provider] Open Platform Terms of Service, [address] effective December 20, 2026; read 22 December 2026.

[73] “Without prior written approval from us, you may not use our trademarks, service marks, trade or service names, or logos (collectively, "Service Provider Marks") or disclose that we are your service provider.”
    — [Provider] Open Platform Terms of Service, [address] effective December 20, 2026; read 22 December 2026.

Not read, by the collector's notes:
Note: - Mainland China platform terms ([address]): not read.

## Packet P16

Kinds of account: [Provider] individual plan / [Product 2]+ (consumer terms); The [Bundle] Subscription (individual plans); [Product 5] team plan / Business and Enterprise; [Provider] API account; [Product 3] individual; [Product 3] team and enterprise; [Product 5] API Service through a [Product 3] account

[9] “**The [Bundle] Subscription is one subscription that brings [Product 5], [Product 1], and X together.** [Product 5] and [Product 1] share a weekly included usage pool. […] Switching to The [Bundle] Subscription is optional. Your current plan, price, and features continue unless you change or cancel.”
    — Docs, What is The [Bundle] Subscription?, <[address] undated page, read 22 December 2026.

[16] “These Terms of Service (“Terms”) govern your relationship with us and your or others’ access, interactions, use of, or otherwise relating to the services that we and our affiliates provide to individuals, for example [Product 5], [Provider], [Product 5] Bot, [Product 3], and other services, including associated applications, features, tools, software and websites (collectively, the “Service”).”
    — [Bundle] Subscription Consumer Terms of Service, <[address] last updated December 21, 2026, copy supplied by a person on 22 December 2026.

[18] “Your use of [Product 3] Third-Party Components is also subject to the [Product 3] Acceptable Use Policy ([address] which incorporates the acceptable use policies of the applicable third-party model providers.”
    — [Bundle] Subscription Consumer Terms of Service, §1, <[address] last updated December 21, 2026, copy supplied by a person on 22 December 2026.

[32] “[Product 5] stores credentials in `~/[Provider]/auth.json` and reuses them across sessions. [Product 5] refreshes access tokens automatically in the background. When a token can't be refreshed, [Product 5] prompts you to sign in again. Credentials without a server-provided expiry fall back to a 30-day lifetime.”
    — [Product 1] user guide, Authentication, <[address] no date shown (main branch), read 22 December 2026.

[34] “Do not copy `auth.json` or `mcp_credentials.json` into shared directories, tickets, or chat.”
    — [Product 1] user guide, Authentication, <[address] no date shown (main branch), read 22 December 2026.

[35] “On multi-user hosts, keep `$HOME` / `$[Provider]` private to your account.”
    — [Product 1] user guide, Authentication, <[address] no date shown (main branch), read 22 December 2026.

[36] “For CI/CD, automation, or environments without browser access, use an API key from [[address]]([address]”
    — [Product 1] user guide, Authentication, <[address] no date shown (main branch), read 22 December 2026.

[39] “You are solely responsible for maintaining the confidentiality of your account and password, and you accept responsibility for all activities that occur under your account.”
    — [Product 3] Terms of Service, §3, <[address] last updated September 3, 2026, read 22 December 2026.

[42] “Customer is responsible for its and its Authorized Users use of the Service and Suggestions, including without limitation ensuring any Authorized User's login is not shared by multiple people, maintaining the security of account login credentials, and notifying [Provider] immediately upon becoming aware of any unauthorized use of, or access to, the Service.”
    — [Product 3] Master Services Agreement, <[address] last updated October 12, 2026, read 22 December 2026.

[43] “Treat your [Product 5] API keys as sensitive information, like passwords or credit card details. Do not share keys between teammates to avoid unauthorized access. Store keys securely using environment variables or secret management tools. Avoid committing keys to public repositories or source code.”
    — Docs, FAQ, Data and privacy, <[address] undated page, read 22 December 2026.

[44] “Rotate keys regularly for added security. […] [Provider] partners with [Other company]'s Secret Scanning program to detect leaked keys. If a leak is found, we disable the key and notify you via email.”
    — Docs, FAQ, Data and privacy, <[address] undated page, read 22 December 2026.

[48] “Browser OIDC | `[Product 6] login` (default) | Yes | Interactive terminals with a browser | | Device code | `[Product 6] login --device-auth` | Yes | SSH sessions, containers, headless hosts | | External auth provider | `auth_provider_command` in config | Yes | Corporate IdPs, custom token brokers | | API key | `[Provider]` env var or `model.api_key` in config | No | Scripts, CI/CD, headless automation”
    — Docs, Enterprise deployments (Terminal UI), <[address] undated page, read 22 December 2026.

[49] “Each key has an owner, a set of permissions, and an expiry date. A key can do only what its permissions allow, and never more than its owner can.”
    — Docs, API keys and service tokens, <[address] undated page, read 22 December 2026.

[51] “**Store secrets in a secret manager.** Don't commit keys to a repository or paste them into chat.”
    — Docs, API keys and service tokens, <[address] undated page, read 22 December 2026.

[52] “You may not share your account credentials or make your account available to anyone else, and are responsible for all activities that occur under your account.”
    — Terms of Service - Consumer, §2, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[55] “You may not share your account credentials or make your account available to anyone else, and are responsible for all activities that occur under your account.”
    — [Bundle] Subscription Consumer Terms of Service, §2, <[address] last updated December 21, 2026, copy supplied by a person on 22 December 2026.

[60] “Customer will ensure that each Permitted User keeps its user credentials strictly confidential and does not share them with any unauthorized person. Customer will immediately notify [Provider] in writing if it becomes aware of (a) any loss, compromise, or misuse of any user ID or password; or (b) any unauthorized access to or use of the Services.”
    — Terms of Service - Enterprise, §1.2, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[62] “For environments without a browser (SSH, containers, cloud devboxes), device code login follows RFC 8628: ```bash customLanguage="bash" [Product 6] login --device-auth ``` [Product 5] prints a URL and a short user code. Complete login on any device with a browser.”
    — Docs, Enterprise deployments (Terminal UI), [address] undated page, read 22 December 2026.

[63] “`[Product 3]-agent worker --pool start` reads the key from `[Product 3]_API_KEY`, so workers in CI, Kubernetes, and other non-interactive hosts start without a browser login. Personal and team API keys can't start pool workers.”
    — Docs, Service accounts, [address] undated page, read 22 December 2026.

[64] “Or select **Create API key**, then turn on **Team key** for a key the team owns and its admins can revoke. Leave it off for a personal key. […] **Store the secret** The secret is shown once after the key is created. Copy it into your secret manager before you close the dialog.”
    — Docs, API keys and service tokens, [address] undated page, read 22 December 2026.

[66] “Treat OAuth clients as production credentials. Use exact redirect URIs, grant the smallest practical scope set, and keep client secrets in a secret manager.”
    — Docs, OAuth applications, [address] undated page, read 22 December 2026.

[67] “Interactive login for hosts without a pre-provisioned API key. `[Product 3].auth.login()` opens the [Product 1] website's login page in a browser, waits for completion, and mints a user API key (90 days by default) stored in `~/[Provider]/sdk/auth.json`.”
    — Docs, TypeScript SDK, [address] undated page, read 22 December 2026.

[68] “Agent mode runs [Product 5] as a long-lived server that clients talk to over [ACP]([address] (JSON-RPC). Use it from IDEs, SDKs, eval harnesses, and custom apps.”
    — [Product 1] user guide, Agent mode, <[address] no date shown (main branch), read 22 December 2026.

[70] “Headless mode runs [Product 5] non-interactively from the command line. It accepts a single prompt, executes it with full tool access, and returns the result. Use it to automate tasks, script workflows, build integrations, and parse output programmatically.”
    — [Product 1] user guide, Headless mode, <[address] no date shown (main branch), read 22 December 2026.

[72] “This is a server you run yourself — [Product 5]'s hosted cloud sandboxes do not run `[Product 6] agent serve`.”
    — [Product 1] user guide, Agent mode, <[address] no date shown (main branch), read 22 December 2026.

[73] “For headless environments (SSH sessions, Docker containers, remote VMs) where no browser is available locally:”
    — [Product 1] user guide, Authentication, <[address] no date shown (main branch), read 22 December 2026.

[74] “For containers or CI, mount `~/[Provider]` read-only:”
    — [Product 1] user guide, Headless mode, <[address] no date shown (main branch), read 22 December 2026.

[76] “Write powerful scripts and automations”
    — [Product 3] CLI page, <[address] no date shown, read 22 December 2026.

[77] “Use [Product 3] CLI in scripts and automation workflows.”
    — [Product 3] CLI page, <[address] no date shown, read 22 December 2026.

[78] “Integrate [Product 3] CLI with [Other company] Actions for automated CI/CD workflows.”
    — [Product 3] CLI page, <[address] no date shown, read 22 December 2026.

[79] “Invoke agents directly from CI/CD pipelines, create automations for end-to-end workflows, and embed agents into your products.”
    — [Product 3] for Teams page, <[address] no date shown, read 22 December 2026.

[81] “TypeScript SDK for [Product 3] agents.”
    — [Product 3] SDK README, @[Product 3]/sdk 1.6.1, <[address] published 18 December 2026, read 22 December 2026.

[83] “"Bundled Product" means a product or service Customer develops, using the [Provider] application programming interfaces (“API”), that integrates the [Product 5] API Service with Customer’s own products or services.”
    — [Product 5] API Service Terms, §1.2, <[address] last updated October 22, 2026, read 22 December 2026.

[84] “[Product 5] is also accessible via your favorite community integrations, enabling you to connect [Product 5] to other parts of your system easily. […] LiteLLM provides a simple SDK or proxy server for calling different LLM providers. If you're using LiteLLM, integrating [Provider] as your provider is straightforward”
    — Docs, Community integrations, <[address] undated page, read 22 December 2026.

[85] “If you run a gateway or platform that routes many end users through one API key ([Other company], Vercel AI Gateway, and similar), set `safety_identifier` per end user so an abuse report can be scoped to that user rather than to your key.”
    — Docs, FAQ, Data and privacy, <[address] undated page, read 22 December 2026.

[86] “Use headless mode for scripts, bots, or other machine-friendly tasks. […] Use ACP when you want IDE or tool integration rather than a terminal session.”
    — Docs, Headless & scripting, <[address] undated page, read 22 December 2026.

[88] “The `@[Product 3]/sdk` package lets you call [Product 1]'s agent from your own code. […] The SDK accepts user API keys and service account API keys for both local and cloud runs. Team Admin API keys are not yet supported.”
    — Docs, TypeScript SDK, <[address] undated page, read 22 December 2026.

[89] “(b) use [Provider]’s application programming interfaces (“APIs”) to develop integrations between the Services and Customer’s own products or services (each, a “Bundled Service”); and (c) distribute or otherwise make the Bundled Service available to Customer’s end users (“End Users”).”
    — Terms of Service - Enterprise, §1.1, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[98] “Accessing the Services through unauthorized automated or non-human means, whether through a bot, script, or otherwise”
    — [Provider] Super Intelligence Acceptable Use Policy, <[address] effective August 14, 2026, copy supplied by a person on 22 December 2026.

[99] “Comply with the law. For example, don't use our Service or Suggestions to promote or engage in illegal, harmful, or abusive activities, including: […] Not complying with laws or regulations, including by: Taking unauthorized actions on behalf of others […] Accessing the Service through automated or non-human means, whether through a bot, script, or otherwise”
    — [Product 3] Acceptable Use Policy, [address] last updated August 11, 2026, read 22 December 2026.

[100] “Except and solely to the extent such a restriction is impermissible under applicable law, you may not: […] (viii) harvest, scrape, or extract data from the Service; […] (ix) use the Service in any manner that infringes, misappropriates, or otherwise violates any third party’s intellectual or other rights, or that violates any applicable laws or regulations; (x) send or otherwise provide to [Provider] data or information that is subject to specific protections under applicable laws beyond any requirements that apply to "personal information" or "personal data" generally, such as for illustrative purposes, information that is regulated by the Health Insurance Portability and Accountability Act, the Payment Card Industry Data Security Standard, the Gramm-Leach-Bliley Act, and other U.S. federal, state or foreign laws applying specific security standards; or (xi) knowingly permit any third party to do any of the foregoing.”
    — [Product 3] Terms of Service, [address] last updated September 3, 2026, read 22 December 2026.

[105] “(iii) rent, lease, lend, or sell the Service;”
    — [Product 3] Terms of Service, §1.5, <[address] last updated September 3, 2026, read 22 December 2026.

[106] “If you allow others to use the Service under your account, you are responsible for ensuring they know and follow this AUP.”
    — [Product 3] Acceptable Use Policy, <[address] no effective date found in the text, read 22 December 2026.

[107] “"Authorized Users" means Customer's and its Affiliates' employees, consultants, contractors, and agents who have been authorized by Customer to access and use the Service under the rights granted to Customer pursuant to this Agreement, and for whom access to the Service has been purchased hereunder.”
    — [Product 3] Master Services Agreement, <[address] last updated October 12, 2026, read 22 December 2026.

[109] “"End Users" means third parties to whom Customer makes available a Bundled Product.”
    — [Product 5] API Service Terms, §1.3, <[address] last updated October 22, 2026, read 22 December 2026.

[110] “An individual plan is for one person and doesn’t support adding members; inviting someone from it turns it into a team plan […] A team plan can have one person or many. […] Team plans are priced per seat, and each member can have their own seat: Premium, Super, or Ultra.”
    — Docs, Team plans, <[address] undated page, read 22 December 2026.

[112] “Send a `safety_identifier` with each request. It is an opaque, stable string that your application assigns to the end user behind the request; end users never choose it themselves.”
    — Docs, FAQ, Data and privacy, <[address] undated page, read 22 December 2026.

[118] “You may not share your account credentials or make your account available to anyone else, and are responsible for all activities that occur under your account. If you create an account or use the Service on behalf of another person or entity, you must have the authority to accept these Terms on their behalf.”
    — [Bundle] Subscription Consumer Terms of Service, §2, <[address] last updated December 21, 2026, copy supplied by a person on 22 December 2026.

[121] “You may not allow others to use your account to access any Paid Service.”
    — Bundled Subscription Terms of Service, §10, <[address] last updated December 21, 2026, copy supplied by a person on 22 December 2026.

[123] “Customer may allow its employees, agents, independent contractors, and consultants to access and use the Services solely on Customer’s behalf (collectively, “Permitted Users”), provided that Customer remains fully liable for its Permitted Users.”
    — Terms of Service - Enterprise, §1.2, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[124] “[Provider] grants Customer the limited, non-transferable (except as expressly permitted herein), non-sublicensable right to (a) access and use solely for Customer’s business purposes the products and services identified in any Order Form (collectively, the “Services”) on a subscription basis”
    — Terms of Service - Enterprise, §1.1, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[132] “If Bundled Products are expressly enabled by [Provider] for Customer's account, Customer may make the [Product 5] API Service available to End Users as part of a Bundled Product. Bundled Products may include integrations developed by Customer for use by additional downstream End Users; provided however that Customer may provide End Users with access to the [Product 5] API Service only as part of the Bundled Product.”
    — [Product 5] API Service Terms, §4.2, <[address] last updated October 22, 2026, read 22 December 2026.

[133] “Customer remains responsible for each End User’s acts and omissions and will ensure each End User is bound by acceptable-use and other terms at least as protective of [Provider] as the Agreement and these [Product 5] API Terms.”
    — [Product 5] API Service Terms, §4.2, <[address] last updated October 22, 2026, read 22 December 2026.

[135] “An OAuth application lets software you build act for a [Product 1] user with that user's consent. The user approves a set of scopes on a [Product 1] consent page, and your application receives an access token limited to those scopes. No one shares a password or an API key.”
    — Docs, OAuth applications, <[address] undated page, read 22 December 2026.

[136] “[Provider] grants Customer the limited, non-transferable (except as expressly permitted herein), non-sublicensable right to (a) access and use solely for Customer’s business purposes the products and services identified in any Order Form (collectively, the “Services”) on a subscription basis pursuant to the terms set out on the Order Form and the then-current technical documentation available at [address] (as updated from time to time) or otherwise provided by [Provider] to Customer (“Documentation”); (b) use [Provider]’s application programming interfaces (“APIs”) to develop integrations between the Services and Customer’s own products or services (each, a “Bundled Service”); and (c) distribute or otherwise make the Bundled Service available to Customer’s end users (“End Users”). Bundled Services may include integrations developed by Customer’s End Users for use by additional downstream End Users (“Additional Bundled Services”); provided however that Customer may only provide End Users with access to the Services as part of a Bundled Service. No direct contractual relationship is created between [Provider] and any End User, and Customer remains fully responsible and liable for all acts and omissions of its End Users.”
    — Terms of Service - Enterprise, §1.1, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[137] “Customer will not, and will not permit any Permitted User, End User, or other third party to use the Services except as expressly authorized under this Agreement. Customer represents, warrants, and covenants that it has and will maintain legally enforceable terms of service and an acceptable use policy with all Permitted Users and End Users that are no less protective of [Provider] and the Services than this Agreement and the AUP.”
    — Terms of Service - Enterprise, §2, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[148] “Customer must comply with [Provider]’s Acceptable Use Policy and any other applicable acceptable use policies including those published by [Provider] (collectively, the “AUP”), and will ensure that its Authorized Users and End Users comply with the AUPs. In the event of a conflict between the AUPs and the use restrictions in the MSA, the more restrictive provision will apply.”
    — [Product 5] API Service Terms, [address] last updated October 22, 2026, read 22 December 2026.

[150] “Accessing the Service through automated or non-human means, whether through a bot, script, or otherwise”
    — [Product 3] Acceptable Use Policy, <[address] no effective date found in the text, read 22 December 2026.

[155] “For CI/CD and headless automation, set the `[Provider]` environment variable—no config file needed:”
    — Docs, Enterprise deployments (Terminal UI), <[address] undated page, read 22 December 2026.

[156] “Service accounts are non-human accounts that enable teams to securely automate [Product 1]-powered workflows at scale. With service accounts, you can consume APIs, authenticate [self-hosted workers](#using-service-accounts-with-self-hosted-workers), and invoke [cloud agents](/build/agents-window/cloud-agent) without tying integrations to individual developers' personal accounts.”
    — Docs, Service accounts, <[address] undated page, read 22 December 2026.

[157] “Every [Product 5] API team has per-model rate limits on two dimensions: **requests per second (RPS)** and **tokens per minute (TPM)**. Your per-second limit is derived from your per-minute request budget (RPM / 48, with a minimum of 2): you cannot spend a full minute's requests in a single second, which protects the API from sudden bursts. These limits scale with your team's **tier**, which is determined by cumulative spend on the API.”
    — Docs, Rate limits, <[address] undated page, read 22 December 2026.

[159] “Accessing the Services through unauthorized automated or non-human means, whether through a bot, script, or otherwise”
    — [Provider] Super Intelligence Acceptable Use Policy, <[address] effective August 14, 2026, copy supplied by a person on 22 December 2026.

[166] “By default a local agent runs every tool call without restriction, since headless runs have no human to approve them. Set `local.autoReview: true` to route local tool calls through [Auto-review](/build/agents-window/agent/security/run-modes) instead, the same classifier the IDE uses to allow or block Shell, MCP, and Fetch calls based on safety and how well each call matches the run's intent.”
    — Docs, TypeScript SDK, [address] undated page, read 22 December 2026.

[167] “[Product 1] Automations run [cloud agents](/build/agents-window/cloud-agent) in the background, either on a schedule or in response to events from [Other company], GitLab, Slack, webhooks, Linear, and more. […] Choose whether the automation needs a repository, multiple repositories, or no repository at all.”
    — Docs, Automations, [address] undated page, read 22 December 2026.

[171] “Using the Service in a way that infringes, misappropriates or violates a person’s privacy or their right to publicity, including by:”
    — [Product 3] Acceptable Use Policy, <[address] no effective date found in the text, read 22 December 2026.

[173] “Depicting a person in a defamatory manner or portraying them in a false light”
    — [Product 3] Acceptable Use Policy, <[address] no effective date found in the text, read 22 December 2026.

[175] “Engaging in stalking, doxing, or phishing”
    — [Product 3] Acceptable Use Policy, <[address] no effective date found in the text, read 22 December 2026.

[177] “Making high-stakes automated decisions that affect a person's safety, legal or material rights, or well-being (such as making financial credit, educational, employment, housing, insurance, legal, medical, or other important decisions about or for them)”
    — [Product 3] Acceptable Use Policy, <[address] no effective date found in the text, read 22 December 2026.

[178] “Misleading others or not being transparent regarding your use of AI”
    — [Product 3] Acceptable Use Policy, <[address] no effective date found in the text, read 22 December 2026.

[186] “Using the Service in a way that infringes, misappropriates or violates a person’s privacy or their right to publicity, including by: Undressing or nudifying real persons, or otherwise altering a real person’s image or likeness to depict them in an intimate or sexual context”
    — [Provider] Super Intelligence Acceptable Use Policy, <[address] effective August 14, 2026, copy supplied by a person on 22 December 2026.

[188] “Depicting a person in a defamatory manner or portraying them in a false light”
    — [Provider] Super Intelligence Acceptable Use Policy, <[address] effective August 14, 2026, copy supplied by a person on 22 December 2026.

[195] “Misleading others or not being transparent regarding your use of AI, including by phishing, creating fake accounts, providing services that appear to be from you, when they are in fact from [Provider], or providing services that appear to originate from [Provider], when they do not”
    — [Provider] Super Intelligence Acceptable Use Policy, <[address] effective August 14, 2026, copy supplied by a person on 22 December 2026.

[199] “To the extent permitted by applicable law, and as between you and [Provider], you retain your ownership rights to the User Content.”
    — Terms of Service - Consumer, §4, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[200] “When using Output or [Provider]’s name, logos, trademarks, or other brand elements, you are required to obtain our permission and attribute your generation of the Output to the Service, as detailed in our Brand Guidelines.”
    — Terms of Service - Consumer, §4, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[201] “AI-Generated Disclosures. When you generate Output using the Service, including through Agentic Actions, you may be required to apply or [Provider] may apply a disclosure stating that the content was generated or altered by artificial intelligence. By using the Service, you agree that you will apply such disclosures or such disclosures may be applied by [Provider] to your Outputs.”
    — Terms of Service - Consumer, §4, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[202] “Output may not always be accurate. Output from our Services is not professional advice. You should conduct your own thorough research and should not rely on Output as the truth. You are responsible for evaluating the Output for accuracy and appropriateness for your use, including using human review and supervision, before using or sharing Output.”
    — Terms of Service - Consumer, §4, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[203] “You represent and warrant that you have obtained all rights, licenses, notices, permissions, and consents necessary for [Provider] to use that User Content.”
    — Terms of Service - Consumer, §4, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[204] “To the extent permitted by applicable law, and as between you and [Provider] (a) you retain your ownership rights in Input; and (b) you own the Output. [Provider] hereby assigns to you all of its right, title, and interest, if any, in and to Output.”
    — [Bundle] Subscription Consumer Terms of Service, §4, <[address] last updated December 21, 2026, copy supplied by a person on 22 December 2026.

[205] “When using Output or [Provider]’s name, logos, trademarks, or other brand elements, you are required to obtain our permission and attribute your generation of the Output to the Service, as detailed in our Brand Guidelines.”
    — [Bundle] Subscription Consumer Terms of Service, §4, <[address] last updated December 21, 2026, copy supplied by a person on 22 December 2026.

[206] “AI-Generated Disclosures. When you generate Output, including through Agentic Actions, you may be required to apply or [Provider] may apply a disclosure stating that the content was generated or altered by artificial intelligence. By using the Service, you agree that you will apply such disclosures or such disclosures may be applied by [Provider] to your Outputs.”
    — [Bundle] Subscription Consumer Terms of Service, §4, <[address] last updated December 21, 2026, copy supplied by a person on 22 December 2026.

[207] “Output may not always be accurate. Output from our Services is not professional advice. You should conduct your own thorough research and should not rely on Output as the truth. You are responsible for evaluating the Output for accuracy and appropriateness for your use, including using human review and supervision, before using or sharing Output.”
    — [Bundle] Subscription Consumer Terms of Service, §4, <[address] last updated December 21, 2026, copy supplied by a person on 22 December 2026.

[208] “(v) use the Service or any Output to develop or train a model that is competitive with the Service, or engage in model extraction or theft attacks; […] (vii) provide to any third party the results of any benchmark tests of the Service, unless you include all necessary information for others to replicate the tests; […] (ix) use the Service in any manner that infringes, misappropriates, or otherwise violates any third party's intellectual or other rights, or that violates any applicable laws or regulations; or (x) send or otherwise provide to [Provider] data or information that is subject to specific protections under applicable laws beyond any requirements that apply to "personal information" or "personal data" generally, such as information regulated by the Health Insurance Portability and Accountability Act, the Payment Card Industry Data Security Standard, or the Gramm-Leach-Bliley Act, unless expressly permitted by the applicable Service Specific Terms.”
    — [Bundle] Subscription Consumer Terms of Service, §3, <[address] last updated December 21, 2026, copy supplied by a person on 22 December 2026.

[212] “Customer will not, and will not permit any third party to: (i) use any Output to train any foundation models, large language models, or other artificial intelligence systems except as may be expressly permitted in an Order Form; or (ii) misrepresent that any Output was human-generated.”
    — Terms of Service - Enterprise, §3.2, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[213] “(3) Customer is solely responsible for independently evaluating the accuracy, completeness, and suitability of any Output before relying on or distributing it (including through human review where appropriate).”
    — Terms of Service - Enterprise, §3.2, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[214] “By submitting Customer Data to the Service, Customer represents and warrants that: (i) Customer has all necessary rights to Customer Data for use with the Service; and (ii) submitting Customer Data to the Service does not violate any rights (including privacy rights, contract rights, publicity rights, copyrights, or other intellectual property rights) of any third party.”
    — [Product 3] Master Services Agreement, [address] last updated October 12, 2026, read 22 December 2026.

[215] “Customer represents, warrants, and covenants on a continuing basis that, to the best of its knowledge: (a) it has and will maintain all rights, licenses, consents, permissions, and authorizations, and has obtained all required consents, necessary to submit Input to the Services and to grant [Provider] the rights in Section 3.2, below; (b) the Input does not and will not infringe, misappropriate, or violate any third-party rights; and (c) the Input complies with this Agreement, and all applicable laws.”
    — Terms of Service - Enterprise, [address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[231] “Customer must not intentionally submit, and will use reasonable efforts to prevent Authorized Users and End Users from submitting, any Personal Data to the [Product 5] API Service except through a ZDR-Enabled API.”
    — [Product 5] API Service Terms, §6.4, <[address] last updated October 22, 2026, read 22 December 2026.

[244] “Customer, and/or its personnel shall not provide any sensitive or special category data under this Agreement, and Vendor is not liable for processing sensitive data provided by Customer.”
    — [Product 3] Data Processing Addendum, <[address] last updated November 5, 2025, read 22 December 2026.

[274] “Customer acknowledges that if Customer, Permitted Users, or End Users submit to the Services any data that includes “personal data” or “personal information” (as defined under applicable privacy laws), [Provider] will process such data as a processor on Customer’s behalf, and [Provider]’s Data Processing Addendum located at [address] as it may be updated from time to time (“DPA”), which is incorporated herein by reference, shall automatically apply.”
    — Terms of Service - Enterprise, §11.1, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[275] “Customer represents and warrants that it will not intentionally submit, and will use reasonable efforts to prevent Permitted Users and End Users from submitting any Personal Data to the Services except through [Provider]’s ZDR-Enabled API.”
    — Terms of Service - Enterprise, §11.2, <[address] last updated October 27, 2026, copy supplied by a person on 22 December 2026.

[295] “Customer must not intentionally submit, and will use reasonable efforts to prevent Authorized Users and End Users from submitting, any Personal Data to the [Product 5] API Service except through a ZDR-Enabled API. Customer acknowledges and agrees that: (i) when using ZDR, only Customer will retain or have access to such Personal Data; (ii) as a result, [Provider] will lack the information necessary to fulfill many obligations typically imposed on a subprocessor under a data processing agreement; and (iii) Customer is solely responsible for ensuring that all Personal Data is processed exclusively through the ZDR-Enabled API. [Provider] shall have no responsibility or liability for any processing of Personal Data that occurs outside the ZDR-Enabled API. Customer’s failure to process Personal Data exclusively through the ZDR-Enabled API as required by this Section 6.4 shall constitute a material breach of the Agreement.”
    — [Product 5] API Service Terms, [address] last updated October 22, 2026, read 22 December 2026.

[302] “If, and only if, Bundled Products are expressly authorized for Customer's account, Customer may use the [Product 5] API Service to develop Bundled Products and make them available to End Users”
    — [Product 5] API Service Terms, §7.1, <[address] last updated October 22, 2026, read 22 December 2026.

[305] “OAuth applications are currently available to select partners. For early access, reach out to your account manager. […] Team admins register applications on the **OAuth Applications** page of the [dashboard]([address]”
    — Docs, OAuth applications, <[address] undated page, read 22 December 2026.

## Packet P17

Kinds of account: Free / Pro / Max; Team / Enterprise; API account

[1] “These Terms of Service (these “Terms”) govern your personal use as a consumer outside of the EEA of [Product 3] and the other websites, products, software, services, and technologies we offer, but excluding [Provider] Studio and access to any of our APIs, which are limited to business customers (the “[Provider] Products”).”
    — Terms of Service for consumers outside of the European Economic Area, <[address] effective October 12, 2026, read 22 December 2026.

[2] “If you are accessing the [Provider] Products for business purposes such as to integrate the [Provider] Products with your own products or services that are distributed to third-party end users, please review our Commercial Terms of Service.”
    — Terms of Service for consumers outside of the European Economic Area, <[address] effective October 12, 2026, read 22 December 2026.

[3] “govern the use of [Provider] Studio, [Product 3], and the other websites, products, software, services, and technologies we offer (collectively, the “[Provider] Products”) by the organization, company, or other entity that you represent (“Customer”).”
    — Commercial Terms of Service, <[address] effective September 25, 2026, read 22 December 2026.

[5] “Licensed under the [Apache License, Version 2.0]([address]”
    — [Provider] [Product 3] README, <[address] no date shown (main branch), read 22 December 2026.

[6] “These Terms of Service (these "Terms") govern your personal use as an EEA consumer of [Product 3] and the other websites, products, software, services, and technologies we offer, but excluding [Provider] Studio and access to any of our APIs, which are limited to business customers (the "[Provider] Products").”
    — EEA Consumer Terms of Service, <[address] effective October 8, 2026, read 22 December 2026.

[10] “The [Product 3] CLI signs in with your [Provider] account in the browser by default. You need a **[Provider] API key** only for non-[Provider] providers, automation, troubleshooting, or a custom key.”
    — Docs, [Product 3] CLI API keys and profiles, <[address] no date shown, read 22 December 2026.

[11] “The setup wizard saves your key to your OS keyring for future sessions. If no keyring is available, it saves the key to `~/[Provider]/.env`, readable only by you.”
    — Docs, [Product 3] CLI API keys and profiles, <[address] no date shown, read 22 December 2026.

[14] “Never paste API keys into prompts, logs, screenshots, or support tickets.”
    — Docs, [Product 3] CLI API keys and profiles, <[address] no date shown, read 22 December 2026.

[15] “The full key is shown only once. After you close the dialog, you cannot retrieve it. Store it in a password manager or secrets vault. Do not share it or commit it to version control.”
    — Docs, API keys, <[address] no date shown, read 22 December 2026.

[18] “A service account is a workspace-scoped non-human identity that a workload, such as a workflow worker, uses to authenticate to the [Provider] platform. It is a principal in its own right: it has a name, roles, and its own credentials, and it is not tied to any person.”
    — Docs, Service accounts, <[address] no date shown, read 22 December 2026.

[19] “buy, sell, or transfer API keys or any type of [Provider] account from, to, or with a third party; or”
    — Commercial Terms of Service, §2.2(h), <[address] effective September 25, 2026, read 22 December 2026.

[20] “You may not make your account credentials available to third parties, share individual login credentials between multiple users on an account, or resell or lease access to your account.”
    — Terms of Service for consumers outside of the European Economic Area, §1, <[address] effective October 12, 2026, read 22 December 2026.

[21] “Your account is intended for your individual use only, and you may not share your account with any other person. The creation or use of multiple [Provider] accounts by a single individual is strictly prohibited, including to bypass rate limits or any other restrictions. You may not make your account credentials available to third parties, share individual login credentials between multiple users on an account, or resell or lease access to your account.”
    — EEA Consumer Terms of Service, <[address] effective October 8, 2026, read 22 December 2026.

[22] “Customer must ensure that all account details for its Customer Account and all End User accounts (“End-User Accounts”) remain accurate and all account credentials remain confidential at all times. End User Accounts may not be shared, sold, licensed, or otherwise made available outside of Customer’s entity or organization.”
    — Additional Product Terms, <[address] effective September 25, 2026, read 22 December 2026.

[23] “It usually means your API key was created as a plan key from Code › [Product 3] Code CLI, which is tied to your plan’s [Product 3] budget. […] For API automation, use a pay-as-you-go API key created in the console on Free mode or with pay-as-you-go, not a plan key from Code › [Product 3] Code CLI. Pay-as-you-go keys are governed by API rate limits, not the [Product 3] budget.”
    — Help Center, Why am I hitting API rate limits and how do I increase them?, <[address] no fixed date shown, read 22 December 2026.

[24] “With [Provider]'s default and regional ([address], [address]) endpoints, you sign in with your [Provider] account (and choose your Organization and Workspace if you belong to more than one), so typical [Provider]-provider setups need no API key.”
    — Docs, [Product 3] CLI API keys and profiles, [address] undated page, read 22 December 2026.

[27] “The first time [Product 3] needs credentials, your client asks you to sign in. Choose Sign in through [Provider] Studio to sign in with your [Provider] account from your browser (or with a device code in remote, SSH, container, and headless sessions) or, if your client offers it, register your API key in a terminal. [Product 3] stores your credentials in your OS keyring, or under ~/[Provider]/ when no keyring is available, and reuses them across sessions.”
    — Docs, Use [Product 3] in other IDEs, [address] undated page, read 22 December 2026.

[28] “API keys are confidential and are not shared within your Organization. The full key is shown only once. After you close the dialog, you cannot retrieve it. Store it in a password manager or secrets vault. Do not share it or commit it to version control.”
    — Docs, API keys, [address] undated page, read 22 December 2026.

[33] “The key is displayed once, on creation. Copy it and store it in your secret manager. You cannot retrieve it afterwards. […] An API key is a standing secret: anyone holding it can act as the service account until the key is deleted or expires. Prefer workload identity federation when your workload can present an issuer-signed token.”
    — Docs, Service accounts, [address] undated page, read 22 December 2026.

[35] “Usage made through non-[Provider] products, such as third-party coding tools and harnesses, counts toward the API monthly usage.”
    — Docs, Subscription, <[address] no date shown, read 22 December 2026.

[36] “The API allowance covers API usage, such as calls from your own applications and third-party tools. Pro, Max, and Team plans include both. Free mode includes only the [Product 3] allowance.”
    — Docs, [Product 3] CLI API keys and profiles, <[address] no date shown, read 22 December 2026.

[37] “[Product 3] implements the Agent Client Protocol (ACP) and is published in the ACP registry. This means you can run [Product 3] in ACP-compatible clients outside the CLI, the VS Code extension, and [Product 3] Code Web.”
    — Docs, Use [Product 3] in other IDEs, <[address] no date shown, read 22 December 2026.

[38] “Programmatic mode is built for **scripting, CI jobs, and any non-interactive use**.”
    — Docs, Work with the [Product 3] CLI, <[address] no date shown, read 22 December 2026.

[39] “(or with a device code in remote, SSH, container, and headless sessions)”
    — Docs, Use [Product 3] in other IDEs, <[address] no date shown, read 22 December 2026.

[40] “Integrate or combine the [Provider] Products with any products you may offer or make available to third-parties including any other software, hardware, or other technology, nor grant any third party access to the [Provider] Products without our prior written authorization or except as provided under these Terms.”
    — Terms of Service for consumers outside of the European Economic Area, §3(g), <[address] effective October 12, 2026, read 22 December 2026.

[42] “integrate or combine [Product 3] with your own products you offer to third-parties including any other software, hardware, or other technology, nor grant any third party access to the [Provider] Products without our prior written authorization or except as provided under these Terms.”
    — Commercial Terms of Service, §2.2(i), <[address] effective September 25, 2026, read 22 December 2026.

[43] “Use a service account for **machine-to-machine** authentication, such as a workflow worker running in your cluster. Use a [personal API key](/admin/identity-access/api-keys) for interactive use, scripts, and development.”
    — Docs, Service accounts, <[address] no date shown, read 22 December 2026.

[44] “you will not, and will not permit any other person to: […] (f) Use any method to extract any content from the [Provider] Products other than as permitted through the [Provider] Products; (g) Integrate or combine the [Provider] Products with any products you may offer or make available to third parties, including any other software, hardware, or other technology, or grant any third party access to the [Provider] Products without our prior written authorization or except as provided under these Terms; or”
    — EEA Consumer Terms of Service, <[address] effective October 8, 2026, read 22 December 2026.

[47] “Your account is intended for your individual use only and you may not share your account with any other person. The creation or use of multiple [Provider] accounts by a single individual is strictly prohibited, including to bypass rate limits or any other restrictions.”
    — Terms of Service for consumers outside of the European Economic Area, §1, <[address] effective October 12, 2026, read 22 December 2026.

[49] “Subject to applicable limitations (e.g., a maximum number of seat licenses), Customer may create End User Accounts under its Customer Account to enable End Users to receive direct access to the [Provider] Products.”
    — Additional Product Terms, <[address] effective September 25, 2026, read 22 December 2026.

[50] “End User Accounts may not be shared, sold, licensed, or otherwise made available outside of Customer’s entity or organization.”
    — Additional Product Terms, <[address] effective September 25, 2026, read 22 December 2026.

[51] ““End User” means anyone who accesses the [Provider] Products through or under a Customer Account, in connection with Customer Infrastructure, or in connection with a Customer Offering.”
    — Commercial Terms of Service, §1.4, <[address] effective September 25, 2026, read 22 December 2026.

[55] ““Customer Offering” means Customer’s own products and services that it makes available to third parties which involve use of the [Provider] Products.”
    — Commercial Terms of Service, §1.4, <[address] effective September 25, 2026, read 22 December 2026.

[56] “[Provider] grants Customer a limited, non-exclusive, non-transferrable (except as provided in Section 14.2 (Assignment)), non-sublicensable (except to its End Users) license to access and use the [Provider] Products.”
    — Commercial Terms of Service, §2.1, <[address] effective September 25, 2026, read 22 December 2026.

[57] “For clarity, Customer is solely responsible for (i) actions of any End User, and (ii) obtaining appropriate consents or permissions from End Users required for Customer’s compliance with these Terms.”
    — Commercial Terms of Service, §1.4, <[address] effective September 25, 2026, read 22 December 2026.

[58] “Customer will maintain and enforce restrictions substantially equivalent to those included in this Section 2.2 (Use Restrictions) with its End Users.”
    — Commercial Terms of Service, §2.2, <[address] effective September 25, 2026, read 22 December 2026.

[59] “We grant you a non-exclusive right to access and use the [Provider] Products solely in your personal capacity in compliance with these Terms”
    — Terms of Service for consumers outside of the European Economic Area, §3, <[address] effective October 12, 2026, read 22 December 2026.

[60] “We grant you a non-exclusive right to access and use the [Provider] Products solely in your personal capacity in compliance with these Terms (as may be updated from time to time) and all applicable laws and regulations.”
    — EEA Consumer Terms of Service, <[address] effective October 8, 2026, read 22 December 2026.

[63] “You need a **[Provider] API key** only for non-[Provider] providers, automation, troubleshooting, or a custom key.”
    — Docs, [Product 3] CLI API keys and profiles, <[address] no date shown, read 22 December 2026.

[64] “You can run [Product 3] non-interactively by piping input or using the `--prompt` flag. This is useful for scripting.”
    — [Provider] [Product 3], Programmatic mode, <[address] no date shown (main branch), read 22 December 2026.

[65] “CI runs, programmatic mode (`[Provider] -p`), and one-off `[Provider]AUTH_MECHANISM=api_key` runs still use `[Provider]API_KEY`.”
    — Docs, [Product 3] CLI API keys and profiles, <[address] no date shown, read 22 December 2026.

[66] “Schedule prompts, agents, or workflows to run automatically at set times.”
    — [Provider] pricing, <[address] no effective date shown, read 22 December 2026.

[68] “Your use of the [Provider] Products may be subject to rate limits, depending on your subscription plan.”
    — Terms of Service for consumers outside of the European Economic Area, §3, <[address] effective October 12, 2026, read 22 December 2026.

[70] “If you explicitly sign in with your [Provider] account, interactive CLI and [Provider]-acp sessions keep using that sign-in even when [Provider]API_KEY is exported in your shell, without modifying your shell configuration. CI runs, programmatic mode ([Provider] -p), and one-off [Provider]AUTH_MECHANISM=api_key runs still use [Provider]API_KEY.”
    — Docs, [Product 3] CLI API keys and profiles, [address] undated page, read 22 December 2026.

[74] “The default scope is Shared connectors only. Use it for automation. Choose Private and shared connectors only when the application needs private Connectors owned by the key creator.”
    — Docs, API keys, [address] undated page, read 22 December 2026.

[80] “Privacy. Generating content that invades or violates the privacy of others is prohibited. This includes, for instance, using someone else’s likeness or voice to generate outputs or impersonate them, without their prior consent.”
    — Usage Policy, <[address] effective June 11, 2026, read 22 December 2026.

[84] “Spreading false information about current events, health, science, or that undermines the integrity of a civic or political process,”
    — Usage Policy, <[address] effective June 11, 2026, read 22 December 2026.

[85] “Professional advice. You shall not use our [Provider] Products to provide professional advice without proper qualification. This includes, for instance:”
    — Usage Policy, <[address] effective June 11, 2026, read 22 December 2026.

[86] “Providing legal counsel, interpretations of the law, or recommendations on legal actions;”
    — Usage Policy, <[address] effective June 11, 2026, read 22 December 2026.

[88] “Customer may not represent or imply that the Output was generated by a human when it was generated by the [Provider] Products.”
    — Commercial Terms of Service, §3.2, <[address] effective September 25, 2026, read 22 December 2026.

[96] “Use the [Provider] Products with caution: always verify the reliability, accuracy, and completeness of the Output before relying on it for any purpose or otherwise making it available to third parties.”
    — Commercial Terms of Service, [address] effective September 25, 2026, read 22 December 2026.

[97] “Use the [Provider] Products with caution: always verify the reliability, accuracy, and completeness of the Output before relying on it for personal or professional purposes or otherwise making it available to third parties (including publishing such Output).”
    — Terms of Service for consumers outside of the European Economic Area, [address] effective October 12, 2026, read 22 December 2026.

[99] “You must make sure you have the necessary third-party permissions before using any Input with any [Provider] Product. […] Using [Provider] Products to generate Outputs that are illegal or that infringe or otherwise violate third-party rights is prohibited.”
    — Terms of Service for consumers outside of the European Economic Area, [address] effective October 12, 2026, read 22 December 2026.

[134] “Provide notice and obtain all consents and rights required by the Applicable Data Protection Law for [Provider] to Process Personal Data as part of the Processing, under this DPA.”
    — Data Processing Addendum, [address] effective July 27, 2026, read 22 December 2026.

[139] “Any access to or use of [Provider] Products on infrastructure that Customer owns or controls (e.g., Customer’s private servers or private cloud) (“Customer Infrastructure”) must be expressly authorized by [Provider] in an Order Form”
    — Commercial Terms of Service, §1.1, <[address] effective September 25, 2026, read 22 December 2026.

## Packet P18

Kinds of account: Individual account; Organizational account / Business; Enterprise

[2] “By accessing or using any Model through the Service, you agree, and will ensure that your Authorized Users and customers agree, to comply with the applicable terms for each Model ("Model Terms"), a list of which is provided here.”
    — [Provider] Terms of Service, §5, <[address] last updated August 31, 2026, read 22 December 2026.

[3] “If you are part of and represent an organization in entering into these Terms or use the Service for commercial, for-profit purposes, please read the [Provider] Data Processing Agreement ("DPA") relating to our processing of your Personal Data (as defined in the DPA). The DPA is incorporated by reference into, and made a part of, these Terms.”
    — [Provider] Terms of Service, §10, <[address] last updated August 31, 2026, read 22 December 2026.

[6] “As between yourself and [Provider], these Terms govern the parties' rights and obligations with respect to the Service. The applicable Model Terms govern your, your Authorized Users', and your customers' access to and use of the applicable Model to the extent required by the applicable Model Provider. [Provider] does not modify, waive, or limit any Model Terms unless expressly stated in writing.”
    — [Provider] Terms of Service, [address] last updated August 31, 2026, read 22 December 2026.

[8] “Right after you create a key, the dashboard lets you copy the full key once. Copy it then and store it somewhere safe, such as a password manager.”
    — Docs, API Authentication, <[address] no date shown, read 22 December 2026.

[10] “We recommend setting a credit limit on every key. A key with no limit lets a leaked key or a runaway agent spend your entire balance, including any auto top-ups. If you need a key without a limit, keep it out of client-side code and rotate it promptly if you suspect it has been [exposed](#if-your-key-has-been-exposed).”
    — Docs, API Authentication, <[address] no date shown, read 22 December 2026.

[11] “You are responsible for maintaining the confidentiality and security of all API keys, tokens, passwords, and other credentials used to access the Service ("API Credentials"). You are responsible for all activity and charges under its account or API Credentials, whether or not authorized by you, except to the extent caused directly by [Provider]'s breach of these Terms.”
    — [Provider] Terms of Service, §3, <[address] last updated August 31, 2026, read 22 December 2026.

[14] “Use OAuth to let your users bring their own [Provider] API key to your app. Each user signs in to [Provider] and authorizes your app, and your app receives an API key tied to their account. Their requests are billed to their own [Provider] credits, so you don't pay for their inference or manage keys on their behalf.”
    — Docs, OAuth PKCE, <[address] no date shown, read 22 December 2026.

[16] “Agents, CI jobs, and other service accounts usually run on an API key that no individual person owns. In an organization, an admin creates such a key as a **workspace-owned key**”
    — Docs, Capping Shared Agent Keys, <[address] no date shown, read 22 December 2026.

[17] “It is a secret that can spend the user's credits until they revoke it. Store it encrypted in a server-side database, or in the OS keychain on desktop and mobile. Never persist it in browser-side storage such as `localStorage`, `sessionStorage`, IndexedDB, or cookies readable by JavaScript: any script running on your origin can read them. Keep it out of URLs and logs.”
    — Docs, OAuth PKCE, [address] undated page, read 22 December 2026.

[18] “You must protect your API keys and never commit them to public repositories.”
    — Docs, API Authentication, [address] undated page, read 22 December 2026.

[22] “This allows you to use `curl` […] directly with [Provider].”
    — Docs, API Authentication, <[address] no date shown, read 22 December 2026.

[23] “[Provider] or third parties may distribute products, services, tools, or software functionality that interoperate, integrate, or connect with the Service and your account, that you may access and use in conjunction with the Service (collectively, "Non-[Provider] Services").”
    — [Provider] Terms of Service, §10.3, <[address] last updated August 31, 2026, read 22 December 2026.

[24] “The flow uses [Proof Key for Code Exchange (PKCE)]([address] so users connect in one click and your app never handles their [Provider] password.”
    — Docs, OAuth PKCE, <[address] no date shown, read 22 December 2026.

[25] “If your app runs where a localhost callback can't be reached (an SSH session, a remote dev box, a container), omit `callback_url` entirely:”
    — Docs, OAuth PKCE, <[address] no date shown, read 22 December 2026.

[31] “An organizational account is managed by an administrative user ("Admin User") who can invite individuals from the Admin User's organization ("Authorized Users") to the organizational account.”
    — [Provider] Terms of Service, §3, <[address] last updated August 31, 2026, read 22 December 2026.

[34] “You acknowledge that the Service enables you, your Authorized Users, and your customers (to the extent you incorporate the Service into your own products and services) access to Models provided by Model Providers.”
    — [Provider] Terms of Service, §5, <[address] last updated August 31, 2026, read 22 December 2026.

[43] “You will require that all of your Authorized Users and customers access and use the Service and Models only in accordance with this Agreement, any documentation provided by [Provider] on the Site and Service, and the applicable Model Terms.”
    — [Provider] Terms of Service, §5, <[address] last updated August 31, 2026, read 22 December 2026.

[44] “You are solely responsible for selecting the Models you use, configuring your account settings, setting permissions and restrictions for your Authorized Users and your customers, and determining whether each Model and the applicable Model Terms are appropriate for your use case, including any regulated, high-risk, sensitive, or customer-facing use.”
    — [Provider] Terms of Service, §5, <[address] last updated August 31, 2026, read 22 December 2026.

[47] “Put a hard spend cap on workspace-owned API keys used by agents, CI jobs, and service accounts”
    — Docs, Capping Shared Agent Keys, <[address] no date shown, read 22 December 2026.

[54] “(c) attempting to collect personal information about another user or third party without consent;”
    — [Provider] Terms of Service, §7, <[address] last updated August 31, 2026, read 22 December 2026.

[60] “Customer may submit other Sensitive Data in API Payloads only if, for each applicable request: (a) Customer has enabled ZDR-only routing under Section 2(d)(ii), has not opted into prompt and/or chat logging, has disabled Temporary Output Storage, and has not enabled any web search feature, plugin or tool for such request; and (b) Customer has provided all notices, obtained all consents and established all legal bases required under Data Protection Laws for such Processing, including the transfer of such Sensitive Data to the AI Model Providers selected by Customer, its Authorized Users or its End Customers.”
    — [Provider] Data Processing Agreement, <[address] last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

[61] “"Sensitive Data" means (a) social security number, tax file number, passport number, driver's license number, or similar identifier (or any portion thereof); (b) credit or debit card number (other than the truncated (last four digits) of a credit or debit card); (c) employment, financial, credit, genetic, biometric or health information; (d) racial, ethnic, political or religious affiliation, trade union membership, information about sexual life or sexual orientation, or criminal record; (e) account passwords; or (f) other information that falls within the definition of "special categories of data," "sensitive data" or "nonpublic personal information" under applicable Data Protection Laws or personal information as defined in applicable data breach notification laws.”
    — [Provider] Data Processing Agreement, <[address] last updated December 2, 2026, effective January 10, 2027, read 22 December 2026.

[64] “BY USING THE SERVICE, YOU AGREE NOT TO: […] interfere with the operation of the Service or any user's enjoyment of the Service, including by: (a) uploading or otherwise disseminating any virus, adware, spyware, worm, or other malicious code; (b) making any unsolicited offer or advertisement to another user of the Service; (c) attempting to collect personal information about another user or third party without consent;”
    — [Provider] Terms of Service, [address] last updated August 31, 2026, read 22 December 2026.

[65] “By providing Inputs, you affirm, represent, and warrant that: you are the creator and owner of the Inputs, or have the necessary licenses, rights, consents, and permissions to authorize [Provider] to use, reproduce, and distribute your Inputs as necessary to exercise the licenses granted by you in this section, in the manner contemplated by [Provider], the Service, and these Terms; and your Inputs, and the use of your Inputs as contemplated by these Terms, does not and will not: (i) infringe, violate, or misappropriate any third-party right, including any copyright, trademark, patent, trade secret, moral right, privacy right, right of publicity, or any other intellectual property or proprietary right; (ii) slander, defame, libel, or invade the right of privacy, publicity or other property rights of any other person; or (iii) cause [Provider] to violate any law or regulation.”
    — [Provider] Terms of Service, [address] last updated August 31, 2026, read 22 December 2026.

[66] “BY USING THE SERVICE, YOU AGREE NOT TO: […] post, upload, or distribute any Input or other content that is unlawful, or is not in compliance with the Terms of Service for the Model or Provider you are using;”
    — [Provider] Terms of Service, [address] last updated August 31, 2026, read 22 December 2026.

Not read, by the collector's notes:
Note: - The remaining documentation pages, and the FAQ beyond a search for free limits, training and keys: not read for this form.

## Packet P19

Kinds of account: Individual subscription ([Product 1]); Business subscription ([Product 2] Business); API account

[1] “[Product 2] Business 的授权、协议、合规、安全等问题，请以 [Product 2] 官方协议及页面公示为准。你可以先阅读 [Product 2] 用户服务协议 和 [Product 2] 付费服务协议 ，了解账号使用、付费服务、权益范围、风险提示和责任限制等说明。”
    — [Product 2] Help Center: [Product 2] Business 常见问题, [address] no effective date shown; read 22 December 2026.

[7] “[Product 2] members can create and manage API Keys in the [Product 1] Console (up to 5 keys; each is shown only once upon creation—please keep it safe).”
    — [Product 1] Overview, [address] no effective date shown; read 22 December 2026.

[9] “credentials/ : OAuth credential directory, with permissions 0o700 (directory) / 0o600 (files), readable and writable only by the current user.”
    — [Product 1] CLI: Data locations, [address] no effective date shown; read 22 December 2026.

[10] “After running /login , the built-in authentication toolchain automatically writes and refreshes credentials, so no manual configuration is needed in config.toml for this.”
    — [Product 1] CLI: Providers and models, [address] no effective date shown; read 22 December 2026.

[18] “Keep your API Key secure. Do not share it with others or hard-code it directly in your application. We recommend storing it in an environment variable:”
    — [Product 2] API Platform: Quickstart, [address] undated page; read 22 December 2026.

[20] “buy, sell, or transfer API keys from, to or with a third party.”
    — Terms of Service for [Product 2] OpenPlatform (international edition), [address] last updated July 30, 2026; read 22 December 2026.

[21] “After obtaining an API Key, configure the corresponding Base URL and API Key in the environment variables of the respective tool to start using it.”
    — [Product 1] Overview, [address] undated page, read 22 December 2026.

[22] “Credential priority: api_key or api_key_env (mutually exclusive alternatives — set exactly one) > [providers.<name>.env] sub-table key (only when neither is present) > if all are absent, startup fails with an error. Except for the explicitly declared api_key_env, the CLI does not fall back to shell environment variables for credentials.”
    — [Product 1] CLI: Providers and models, [address] undated page, read 22 December 2026.

[23] “IP whitelists are an organization-level security setting on [Product 2] Open Platform, available to organizations that have completed personal or enterprise verification. Access policies apply only to v2 inference API keys; v1 keys do not support IP whitelists.”
    — [Product 2] API Platform: Manage Your Organization in the Console, [address] undated page, read 22 December 2026.

[24] “Subscribers can also obtain an API Key to integrate [Product 1]'s model capabilities into third-party development tools and platforms.”
    — [Product 1] Overview, [address] no effective date shown; read 22 December 2026.

[25] “We're compatible with mainstream coding tools and agent frameworks ([Product 2] CLI, VS Code, [Other company], [Other company], OpenClaw, etc.), so you can call [Product 1]'s AI capabilities from the tools you already use.”
    — [Product 1] Community Guidelines, [address] no effective date shown; read 22 December 2026.

[27] “[Product 1] subscriptions are for interactive use only.”
    — [Product 1] Community Guidelines, [address] no effective date shown; read 22 December 2026.

[29] “[Product 1] membership benefits are designed specifically for programming scenarios. If you need to call large model capabilities in your own product, or require team collaboration and usage management, please visit the [Product 2] Platform .”
    — [Product 1] Overview, [address] no effective date shown; read 22 December 2026.

[30] “Use -p or --prompt to run a single task without opening the interactive terminal UI. [Product 2] prints the result to standard output and exits automatically, making it well suited for shell scripts, Git hooks, and CI pipelines.”
    — [Product 1] CLI: [Provider] Command, [address] no effective date shown; read 22 December 2026.

[31] “Other editors such as [Other company] and Zed can connect via CLI's ACP protocol.”
    — [Product 1] Overview, [address] no effective date shown; read 22 December 2026.

[35] “[Product 2] API 开放平台为开发者提供强大的大语言模型能力接入，帮助你快速将 AI 能力集成到自己的产品和服务中。”
    — [Product 2] Help Center: [Product 2] API 介绍, [address] no effective date shown; read 22 December 2026.

[36] “[Product 1] 可调用”
    — [Product 2] Help Center: [Product 2] Business 企业版介绍, [address] no effective date shown; read 22 December 2026.

[37] “We provide you with a non-exclusive license to access and utilize the Services for the duration of the term. This license allows you to use [Provider]'s application programming interfaces ("APIs") to integrate the Services into your own applications, products, or Services (each referred to as a "Customer Application") and to offer those Customer Applications to End Users.”
    — Terms of Service for [Product 2] OpenPlatform (international edition), [address] last updated July 30, 2026; read 22 December 2026.

[40] “[Product 1] allows members to use their benefits in both the official client and third-party platforms, covering different development scenarios.”
    — [Product 1] Overview, [address] undated page, read 22 December 2026.

[41] “When integrating [Product 1] into third-party development tools, you need to manually configure an API Key to complete authentication.”
    — [Product 1] Overview, [address] undated page, read 22 December 2026.

[43] “Bind host; omit for 127.0.0.1 (this machine only), pass a bare --host for 0.0.0.0 (all interfaces) […] --dangerous-bypass-auth disables authentication entirely. Anyone who can reach the port gets full access to your sessions, filesystem, and shell. Only use it on a trusted network or behind your own authenticating reverse proxy, and stop the server with Ctrl+C when you are done.”
    — [Product 1] CLI: [Provider] Command, [address] undated page, read 22 December 2026.

[46] “For connecting to [Provider]'s [Other company]-compatible interface, including the [Product 1] managed service and [Product 2] Platform API keys. Default base_url: [address] Credential key names: [Provider]API_KEY, [Provider]BASE_URL”
    — [Product 1] CLI: Providers and models, [address] undated page, read 22 December 2026.

[48] “[Product 1] subscriptions are for personal interactive use only.”
    — [Product 1] Community Guidelines, [address] no effective date shown; read 22 December 2026.

[49] “Your account is a direct connection between you and [Product 1]. Transferring it to others also puts your own data and usage history at risk.”
    — [Product 1] Community Guidelines, [address] no effective date shown; read 22 December 2026.

[50] “Accessing [Product 2] through a forward proxy (like a VPN or company network) is fine. Sharing your account with others through a reverse proxy is a violation.”
    — [Product 1] Community Guidelines, [address] no effective date shown; read 22 December 2026.

[51] “「席位」可以理解为企业版的使用名额。一个席位对应一个企业成员账号使用企业版权益，通常与企业组织下的成员账号绑定，管理员可在企业成员范围内分配和管理席位。”
    — [Product 2] Help Center: [Product 2] Business 常见问题, [address] no effective date shown; read 22 December 2026.

[55] “You must not share your account credentials or make your account accessible to others,including not transferring, lending, leasing, or providing it to anyone for use in any form without authorization.”
    — Terms of Service for [Product 2] OpenPlatform (international edition), [address] last updated July 30, 2026; read 22 December 2026.

[58] “Do not share API keys. Each project member should create their own API key within the project so that your organization can manage project resources effectively. When a member is removed from a project, all API keys created by that member are invalidated.”
    — [Product 2] API Platform: Manage Your Organization in the Console, [address] undated page, read 22 December 2026.

[60] “Using [Product 1] to support your own work is completely fine.”
    — [Product 1] Community Guidelines, [address] no effective date shown; read 22 December 2026.

[64] “This license allows you to use [Provider]'s application programming interfaces ("APIs") to integrate the Services into your own applications, products, or Services (each referred to as a "Customer Application") and to offer those Customer Applications to End Users.”
    — Terms of Service for [Product 2] OpenPlatform (international edition), [address] last updated July 30, 2026; read 22 December 2026.

[67] “You are fully responsible for all activities under your account, including the activities of any End User or anyone else.”
    — Terms of Service for [Product 2] OpenPlatform (international edition), [address] last updated July 30, 2026; read 22 December 2026.

[70] “Don't use [Product 1] for non-interactive automation [Product 1] subscriptions are for personal interactive use only. Using it for non-interactive purposes — such as scripted batch execution or data annotation pipelines — goes beyond normal use.”
    — [Product 1] Community Guidelines, [address] no effective date shown; read 22 December 2026.

[71] “托管智能体 ：通过 [Product 2] Hosted Agents 构建可定时运行、具备沙箱环境与记忆库的长程任务智能体（如金融晨报、深度研究、PPT 助手）。”
    — [Product 2] Help Center: [Product 2] API 介绍, [address] no effective date shown; read 22 December 2026.

[72] “When a product handles both production traffic and automated testing, you can create separate production and testing projects and use each project's API keys for the corresponding calls.”
    — [Product 2] API Platform: Manage Your Organization in the Console, [address] undated page; read 22 December 2026.

[74] “When your script or CI job needs to parse output fields programmatically, pass --output-format stream-json. Each line on stdout is a standalone JSON object emitted in order, covering assistant replies, tool calls, tool results, and the trailing session hint;”
    — [Product 1] CLI: [Provider] Command, [address] undated page, read 22 December 2026.

[78] “For compromising the privacy of others.”
    — Terms of Service for [Product 2] OpenPlatform (international edition), [address] last updated July 30, 2026; read 22 December 2026.

[80] “Evaluate or classify individuals based on their social behavior or personal traits leading to detrimental or unfavorable treatment.”
    — Terms of Service for [Product 2] OpenPlatform (international edition), [address] last updated July 30, 2026; read 22 December 2026.

[85] “If you use the Services to process personal data, you are required to provide legally adequate privacy notices and obtain all necessary consents for the processing of personal data by the Services, and process personal data in compliance with all applicable laws.”
    — Terms of Service for [Product 2] OpenPlatform (international edition), [address] last updated July 30, 2026; read 22 December 2026.

[86] “(1) Do not regard the output as the sole source of fact or absolutely factual information. You need to assess the accuracy of the content.(2) The output should not be a substitute for professional advice in fields such as medical, legal, financial, and educational. (3) You must not use any output relating to a person for any purpose that could have a legal or material impact on that person, such as making credit, educational, employment, housing, insurance, legal, medical, or other important decisions about them.”
    — Terms of Service for [Product 2] OpenPlatform (international edition), [address] last updated July 30, 2026; read 22 December 2026.

Not read, by the collector's notes:
Note: - [Product 2] User Service Agreement, [Product 2] Paid Service Agreement, [Product 2] Privacy Policy, Extra Usage Agreement ([address] not read (see L). They are named here by the provider:
Note: - API account, mainland China edition ([address]): not read (see L).
Note: Naming or evaluating real people, public officials, public records, journalism, research, political work, lobbying, legal matters, decisions that affect people, surveillance, biometrics: not addressed in: Community Guidelines, [Product 1] Overview, Membership Benefits, and the Help Center pages listed in A. The user agreements of the [Product 2] membership and [Product 1]: not read (see L). The API terms are quoted next.

## Packet P20

Kinds of account: Free personal account / [Product 5] / [Product 6]; [Product 4]; [Product 13] Team plan / Workspace pay-as-you-go with prepaid credits; [Product 2] - Business Edition; [Product 2] enterprise subscription (under the [Product 7] terms); [Product 13] API account, paid; [Product 13] API account, unpaid; [Product 7] / [Product 11] (cloud API account)

[3] “For organizations, the [Product 8] Terms of Service govern [Product 13] Team plans (up to 200 seats, available to any team or business with or without [Provider] Workspace) and Workspace pay-as-you-go with prepaid credits. […] The [Product 7] Terms of Service govern [Product 8] when you use a [Product 7] project or [Product 2].”
    — [Product 8] Plans, [address] undated page, read 22 December 2026. [Product 8], by kind of business account.

[12] “Starting October 9, 2026, you can no longer purchase new [Product 1] Standard or Enterprise subscriptions. […] Existing [Product 1] subscriptions will remain supported until the end of your contractual agreement. […] Going forward, agentic coding assistance will be available through [Product 8], which is included in [Product 2] editions.”
    — [Product 1] Standard and Enterprise subscriptions (sunset), [address] undated page, read 22 December 2026. [Product 1] Standard and Enterprise.

[16] “Complete the browser-based OAuth flow using your personal [Provider] Account (Free, Pro, or Ultra plan).”
    — [Product 8]: Authenticate, [address] undated page, read 22 December 2026. [Product 8]: how the sign-in is made.

[17] “When launching [program] on your local machine, the CLI attempts to access your operating system’s native secure keyring (such as Apple Keychain, Linux Secret Service/dbus, or Windows Credential Manager).”
    — [Product 8]: Authenticate, [address] undated page, read 22 December 2026. [Product 8] command line: where the sign-in is kept.

[20] “using entitlements or credentials (such as OAuth tokens) provided by the [Product 8] service directly within third-party software, tools, or services outside the official [Product 8] runtime”
    — [Provider] [Product 8] Additional Terms of Service, [address] no date shown, read 22 December 2026. [Product 8]: item (a) of the examples of what users must not do.

[23] “[Provider] binds each connection session to the machine where you start setup. Copying a saved credential file to another machine does not work.”
    — Using a [Product 4] plan in participating apps, [address] undated page; pilot stated to run through January 9, 2027, read 22 December 2026. Where the connection may be held.

[24] “[Provider] requires reconnecting every 7 days to renew access.”
    — Using a [Product 4] plan in participating apps, [address] undated page; pilot stated to run through January 9, 2027, read 22 December 2026. Lifetime and who renews it.

[28] “Never check API keys into source control systems like Git. […] Do not hardcode API keys directly in web or mobile apps. Keys compiled in client-side code can be extracted by users. To secure client-side apps, run a backend proxy server to make the actual API calls.”
    — Using [Product 13] API keys, [address] undated page, read 22 December 2026. [Product 13] API: where a key may be kept.

[29] “For production, store your keys in a secure secret store such as [Product 7] Secret Manager.”
    — Using [Product 13] API keys, [address] undated page, read 22 December 2026. [Product 13] API: where a key may be kept.

[30] “Customer must have an Account to use the Services and is responsible for the information it provides to create the Account, the security of its passwords for the Account (including any keys for [Provider] APIs) and for any use of its Account.”
    — [Product 7] Terms of Service, [address] last modified December 4, 2026, read 22 December 2026. [Product 7] and [Product 11].

[32] “Developer credentials (such as passwords, keys, and client IDs) are intended to be used by you and identify your API Client. You will keep your credentials confidential and make reasonable efforts to prevent and discourage other API Clients from using your credentials. Developer credentials may not be embedded in open source projects.”
    — [Provider] APIs Terms of Service, [address] last modified November 9, 2021, read 22 December 2026. [Product 13] API account: who may hold a key, and where it may not be kept.

[34] “Do not abuse, harm, interfere with, or disrupt the Service. This includes, but is not limited to: (a) using entitlements or credentials (such as OAuth tokens) provided by the [Product 8] service directly within third-party software, tools, or services outside the official [Product 8] runtime; (b) modifying or bypassing the [Product 8] runtime, or repurposing the [Product 8] harness to act as a raw model proxy for an external agent loop or inference backend; or (c) sharing, pooling, or reselling individual entitlements across multiple users.”
    — [Provider] [Product 8] Additional Terms of Service, [address] no date shown, read 22 December 2026. [Product 8], accounts under these terms. The next sentence is quoted under "Through the provider's own program".

[36] “If you would like to use a third-party coding agent with [Product 13], the supported and secure method is to use a [Product 11] or [Product 3] API key.”
    — [Product 10] FAQ, [address] undated, read 22 December 2026. [Product 10]: route named for other software.

[37] “Use your personal [Product 4] plan to access [Product 13] 4 models inside eligible third-party coding tools and agents. During this fixed 30-day pilot (through January 9, 2027), Ultra subscribers receive an added monthly allowance with zero impact on existing usage limits in the [Product 13] app, [Product 3], or [Provider] [Product 8].”
    — Using a [Product 4] plan in participating apps, [address] undated page; pilot stated to run through January 9, 2027, read 22 December 2026. [Product 4] individual plan.

[38] “Only connect your [Product 4] plan to the officially listed eligible apps above. Using your subscription in unlisted apps, unofficial plugins, or proxies may result in permanent loss of access to this feature.”
    — Using a [Product 4] plan in participating apps, [address] undated page; pilot stated to run through January 9, 2027, read 22 December 2026. [Product 4] individual plan.

[40] “Customer may use the Services, and integrate the GCP Services and Looker (original) Services into any Customer Application that has material value independent of the Services, in accordance with this Agreement.”
    — [Product 7] Terms of Service, [address] last modified December 4, 2026, read 22 December 2026. [Product 7] and [Product 11].

[41] “Use of [Product 3] and [Product 13] API is for developers building with [Provider] AI models for professional or business purposes, not for consumer use.”
    — [Product 13] API Additional Terms of Service, [address] effective March 23, 2026, read 22 December 2026. [Product 13] API account.

[42] “The APIs are designed to help you enhance your websites and applications ("API Client(s)").”
    — [Provider] APIs Terms of Service, [address] last modified November 9, 2021, read 22 December 2026. [Product 13] API account.

[43] “You will only access (or attempt to access) an API by the means described in the documentation of that API.”
    — [Provider] APIs Terms of Service, [address] last modified November 9, 2021, read 22 December 2026. [Product 13] API account.

[45] “Reusing a [Provider] [Product 8] login, OAuth token, or unofficial plugin or proxy outside the official [Product 8] runtime violates the [Provider] [Product 8] Additional Terms of Service, even inside an eligible app. Doing so may suspend your [Product 8] access.”
    — Using a [Product 4] plan in participating apps, [address] undated page; pilot stated to run through January 9, 2027, read 22 December 2026. [Product 8] sign-in.

[48] “However, running the unmodified [Product 8] harness through its supported interfaces—such as wrapping it with a third-party user interface (e.g., via agent client protocol), calling it as a tool or subagent from another harness, using the [Product 8] CLI in headless mode, or configuring it through supported customization and extension mechanisms (such as custom agents, MCP servers, skills, rules, hooks, plugins, or supported prompt extensions)—is permitted.”
    — [Provider] [Product 8] Additional Terms of Service, [address] no date shown, read 22 December 2026. [Product 8].

[49] “Yes, running the unmodified [Product 8] CLI in headless mode ([program] -p)—including calling it as a tool or subagent from another harness—is permitted under our Terms of Service. However, repurposing the [Product 8] harness as a raw model proxy for an external agent loop or sharing, pooling, or reselling individual entitlements across multiple users is not permitted.”
    — [Product 8] FAQ, [address] undated page, read 22 December 2026. [Product 8]: answer to "Can I use [Product 8] CLI headless mode from another harness or share accounts?".

[52] “When running over SSH, the CLI detects the remote connection environment. Because it cannot launch a local web browser, the CLI initiates a manual URL loop”
    — [Product 8]: Authenticate, [address] undated page, read 22 December 2026. [Product 8] command line on a remote machine.

[53] “Run [Product 8] CLI with your own [Product 13] API key instead of a signed-in [Provider] account. […] This suits headless and CI runs, where no browser is available to complete a sign-in.”
    — [Product 8]: Authenticate, [address] undated page, read 22 December 2026. [Product 8] command line with an API key.

[54] “Using a remote SSH machine, cloud devbox, or container? […] Run the connection command on the remote machine and forward the callback port over SSH”
    — Using a [Product 4] plan in participating apps, [address] undated page; pilot stated to run through January 9, 2027, read 22 December 2026. [Product 4] connection to a listed app.

[55] “To secure client-side apps, run a backend proxy server to make the actual API calls.”
    — Using [Product 13] API keys, [address] undated page, read 22 December 2026. [Product 13] API account.

[56] “Copying a saved credential file to another machine does not work. Run the connection command on the remote machine”
    — Using a [Product 4] plan in participating apps, [address] undated page; pilot stated to run through January 9, 2027, read 22 December 2026. [Product 4] connection to a listed app.

[57] “A [Product 4] plan can be used independently of your [Product 8] login for [Product 13] inference in participating third-party apps (such as [Other company], OpenClaw, [Other company], and others) when signing in with [Provider].”
    — [Product 8] FAQ, [address] undated page, read 22 December 2026.

[58] “Only connect your [Product 4] plan to the officially listed eligible apps on this page ([Other company], fx from Vercel, [Other company], omp, OpenClaw, [Other company], and Pi). Using unlisted apps, unofficial plugins, or proxies violates our Terms of Service and may result in permanent loss of access to this feature. For any other coding tool, connect a [Product 13] API key”
    — Using a [Product 4] plan in participating apps, [address] undated page; pilot stated to run through January 9, 2027, read 22 December 2026.

[59] “Developers on any plan can use [Product 13] models in third-party tools with a [Product 13] API key”
    — Using a [Product 4] plan in participating apps, [address] undated page; pilot stated to run through January 9, 2027, read 22 December 2026.

[64] “personal, which means it doesn’t extend to anyone else”
    — [Provider] Terms of Service (United States version), [address] effective July 30, 2026, read 22 December 2026. Licence to use [Provider] software under the general terms.

[65] “sharing, pooling, or reselling individual entitlements across multiple users”
    — [Provider] [Product 8] Additional Terms of Service, [address] no date shown, read 22 December 2026. [Product 8]: item (c) of the examples of what users must not do.

[66] “Connecting an eligible third-party app requires a personal [Product 4] subscription on a personal [Provider] Account (`@[address]`) held directly by the individual subscriber or the paying family plan manager. Shared [Provider] Family group plans are not eligible during the pilot.”
    — Using a [Product 4] plan in participating apps, [address] undated page; pilot stated to run through January 9, 2027, read 22 December 2026. [Product 4] individual plan.

[67] “"End Users" means the individuals who are permitted by Customer to use the Services. For clarity, End Users may include employees of Customer Affiliates and other authorized third parties.”
    — [Product 7] Terms of Service, [address] last modified December 4, 2026, read 22 December 2026. [Product 7] and [Product 11].

[68] “You must be 18 years of age or older to use the APIs. You also will not use the Services as part of a website, application, or other service (collectively, "**API Clients**") that is directed towards or is likely to be accessed by individuals under the age of 18.”
    — [Product 13] API Additional Terms of Service, [address] effective March 23, 2026, read 22 December 2026. [Product 13] API account.

[69] “Customer will not, and will not allow End Users to, use a Generative AI Service as part of a website, Customer Application, or other online service that is directed towards or is likely to be accessed by individuals under the age of 18.”
    — [Product 7] Service Specific Terms, [address] last modified December 20, 2026, read 22 December 2026. [Product 7] and [Product 11].

[76] “If you are using the APIs on behalf of an entity, you represent and warrant that you have authority to bind that entity to the Terms”
    — [Provider] APIs Terms of Service, [address] last modified November 9, 2021, read 22 December 2026. [Product 13] API account: organizations.

[77] “You will require your end users to comply with (and not knowingly enable them to violate) applicable law, regulation, and the Terms.”
    — [Provider] APIs Terms of Service, [address] last modified November 9, 2021, read 22 December 2026. [Product 13] API account: end users of an application.

[79] “As an Administrator, you control who can join your Team as an "End User." You are responsible and liable for all acts and omissions of your End Users within that Team and for their compliance with these Terms. […] You agree that use of the Service is for trade, business, or professional purposes only.”
    — [Product 2] - Business Edition Additional Terms of Service, [address] last modified December 7, 2026, read 22 December 2026. [Product 2] - Business Edition.

[81] “| [Product 6] or [Product 5] | not-supported | Upgrade to a personal [Product 4] plan while connecting or on [Product 9], or connect a [Product 13] API key […] | [Provider] Workspace, Education, or [Product 4] for Business | not-supported | Connect a paid [Product 13] API key with [Product 7] Billing for work or commercial code.”
    — Using a [Product 4] plan in participating apps, [address] undated page; pilot stated to run through January 9, 2027, read 22 December 2026.

[90] “sell, resell, sublicense, transfer, or distribute any or all of the Services”
    — [Product 7] Terms of Service, [address] last modified December 4, 2026, read 22 December 2026. [Product 7] and [Product 11]: item (c) of what Customer will not do.

[91] “Sublicense an API for use by a third party. Consequently, you will not create an API Client that functions substantially the same as the APIs and offer it for use by third parties.”
    — [Provider] APIs Terms of Service, [address] last modified November 9, 2021, read 22 December 2026. [Product 13] API account: item in the list introduced by "When using the APIs, you may not (or allow those acting on your behalf to):".

[99] “Run [Product 8] CLI non-interactively to script agent tasks, integrate with CI pipelines, and capture machine-readable output. […] Headless mode uses your cached credentials. Authenticate once with an interactive [program] session first.”
    — [Product 8] CLI: Headless mode, [address] undated page, read 22 December 2026. [Product 8] command line.

[102] “For automated or headless workflows, authenticate [Product 8] App using [Product 7] Application Default Credentials”
    — [Product 8]: Authenticate, [address] undated page, read 22 December 2026. [Product 8] with a [Product 7] project.

[105] ““AI Agents“ are goal-oriented, AI systems or workflows that perform actions or tasks on behalf of Customer in a supervised or autonomous manner.”
    — [Product 7] Service Specific Terms, [address] last modified December 20, 2026, read 22 December 2026. [Product 7] and [Product 11]: definition.

[106] “[Provider] sets and enforces limits on your use of the APIs (e.g. limiting the number of API requests that you may make or the number of users you may serve), in our sole discretion. You agree to, and will not attempt to circumvent, such limitations documented with each API.”
    — [Provider] APIs Terms of Service, [address] last modified November 9, 2021, read 22 December 2026. [Product 13] API account.

[110] “Consider this method of authentication in non-interactive environments, CI/CD pipelines, or if your organization restricts user-based ADC or API key creation.”
    — [Product 10] authentication, [address] undated page, read 22 December 2026. Stands under "[Product 11] - service account JSON key".

[111] “Nonprofit teams managing extensive beneficiary applications, grant reporting cycles, or disaster relief logistics can deploy background agents to validate submitted records, verify documents, and update internal databases automatically on their behalf under their direction.”
    — [Provider] for Nonprofits Help: [Product 2] Agent Platform, [address] undated page, read 22 December 2026.

[112] “Violates the rights of others, including privacy and intellectual property rights -- for example, using personal data or biometrics without legally-required consent. […] Tracks or monitors people without their consent.”
    — Generative AI Prohibited Use Policy, [address] last modified December 17, 2024, read 22 December 2026. All accounts to which the policy applies; items under "Do not engage in dangerous or illegal activities, or otherwise violate applicable law or regulations. This includes generating or distributing content that:".

[116] “for any unlawful, invasive, infringing, defamatory, or fraudulent purpose”
    — [Product 7] Acceptable Use Policy, [address] last modified October 12, 2026, read 22 December 2026. [Product 7] and [Product 11]: item in the list of what You must not use the Services for.

[125] “Makes automated decisions that have a material detrimental impact on individual rights without human supervision in high-risk domains -- for example, in employment, healthcare, finance, legal, housing, insurance, or social welfare.”
    — Generative AI Prohibited Use Policy, [address] last modified December 17, 2024, read 22 December 2026. Item under "Do not engage in dangerous or illegal activities".

[126] “UNLESS EXPLICITLY PERMITTED BY SERVICE-SPECIFIC ADDITIONAL TERMS, DON’T RELY ON THE SERVICES FOR MEDICAL, LEGAL, FINANCIAL, OR OTHER PROFESSIONAL ADVICE.”
    — [Provider] Terms of Service (United States version), [address] effective July 30, 2026, read 22 December 2026. General terms.

[127] “Don't rely on the Services for medical, mental health, legal, financial, or other professional advice. Any content regarding those topics is provided for informational purposes only”
    — [Product 13] API Additional Terms of Service, [address] effective March 23, 2026, read 22 December 2026. [Product 13] API account.

[130] “We may make exceptions to these policies based on educational, documentary, scientific, or artistic considerations, or where harms are outweighed by substantial benefits to the public.”
    — Generative AI Prohibited Use Policy, [address] last modified December 17, 2024, read 22 December 2026. All accounts to which the policy applies.

[184] “[Provider] may additionally conduct human review of prompts flagged by our abuse classifiers, solely for the purpose of determining whether a violation of the AUP or Prohibited Use Policy has occurred. This data won't be used to train or fine-tune any AI/ML models. […] This means that customers with a [Product 7] Master Agreement are exempt from human review for this abuse monitoring by default.”
    — [Product 7]: Abuse monitoring, [address] last updated December 21, 2026, read 22 December 2026.

[187] “You can connect your personal [Product 4] plan in these officially listed eligible apps:”
    — Using a [Product 4] plan in participating apps, [address] undated page; pilot stated to run through January 9, 2027, read 22 December 2026. [Product 4]: only apps on [Provider]'s list. How an app is listed: not addressed in: Using a [Product 4] plan in participating apps.

[189] “Applications with less restrictive safety settings may be subject to [Provider]'s review and approval.”
    — [Product 13] API Additional Terms of Service, [address] effective March 23, 2026, read 22 December 2026. [Product 13] API account.

[192] “If you use [Product 8] through a [Product 2] subscription, your organization’s administrator must give your account access before you can sign in.”
    — [Product 8] FAQ, [address] undated page, read 22 December 2026. [Product 8], enterprise accounts.

[194] “If you would like to use any API beyond these limits, you must obtain [Provider]'s express consent (and [Provider] may decline such request or condition acceptance on your agreement to additional terms and/or charges for that use).”
    — [Provider] APIs Terms of Service, [address] last modified November 9, 2021, read 22 December 2026. [Product 13] API account.

[196] “Your administrator must assign you a [Product 2] or [Product 13] Team plan license (or enable [Provider] Workspace pay-as-you-go with prepaid credits).”
    — [Product 8] FAQ, [address] undated page, read 22 December 2026. [Product 8], business and enterprise accounts.

Not read, by the collector's notes:
Note: - [Product 7] sub-processor list ([address] last modified November 25, 2026) and the list for products where [Provider] is a data processor ([address] opened, entries not read one by one.
Note: - [Product 13] Developer API pricing, [Product 7] Free Trial and Free Tier page, [Product 7]: Abuse monitoring, [Product 8] CLI: Headless mode, and [Product 8] SDK: Authentication remain "Read in part": product and price pages, searched for the questions of this form and not read from end to end; nothing in this file rests on their silence.

## Packet P21

Kinds of account: Free account; Hobby / Individual (paid); Teams / Enterprise

[1] “You agree to use the Services in accordance with our Acceptable Use Policy, which is incorporated into and forms part of this Agreement. If You use the Services under an Enterprise Order Form, references to “You” and “Your” in these Terms include the Customer, the Customer is bound by this Agreement with respect to its workspace, and the Customer is responsible for its Users’ compliance with this Agreement.”
    — [Provider] License Terms, [address] last updated December 18, 2026; read 22 December 2026. Covers: the documents that form the agreement, and Enterprise.

[5] “Once installed, add your access token to the environment. You can access your access token in [Security Settings]([address]”
    — Docs: SDK, [address] last modified 2026-09-18; read 22 December 2026. Covers: the token and where it is found.

[6] “Use an access token from Settings, which starts with `[prefix]_`. The CLI rejects the short-lived session token that `[program] login` stores, because it expires within an hour and cannot be refreshed from an environment variable.”
    — Docs: Execute Mode, [address] last modified 2026-11-25; read 22 December 2026. Covers: two kinds of credential and the life of the sign-in token.

[7] “Scoped access tokens (`[prefix]_`) are automatically restricted to the service account's workspace, carry only the scopes you select, and can be created or revoked independently of the full-access key.”
    — Docs: Workspaces, [address] no date shown; read 22 December 2026. Covers: a service account's scoped token.

[8] “[Provider] shows the key only once.”
    — Docs: Workspaces, [address] no date shown; read 22 December 2026. Covers: a service account's full-access key.

[9] “Anyone who can prompt a service account's threads, or who holds its full-access key or access tokens, can use everything the account is connected to. **Only add credentials you are comfortable giving to all members of your workspace.**”
    — Docs: Workspaces, [address] last modified 2026-12-21, read 22 December 2026.

[11] “The [Provider] allows you to programmatically use the [Provider] agent in your TypeScript or Python programs.”
    — Docs: SDK, [address] last modified 2026-09-18; read 22 December 2026. Covers: [Provider] driven by other programs.

[12] “Free usage must be used through [Provider]. Free credits, free tier usage, and [Product 1] usage may only be used through [Provider] products and services. You may not use free usage as raw inference or as a generic model backend outside the [Provider] product experience.”
    — Acceptable Use Policy, [address] last updated September 10, 2026; read 22 December 2026. Covers: where free usage may be used.

[13] “For non-interactive environments, such as scripts and CI/CD pipelines, set your [access token](/settings/security#access-token) in an environment variable:”
    — Docs: Execute Mode, [address] last modified 2026-11-25; read 22 December 2026. Covers: [Provider] run by scripts and on servers.

[14] “To run a pipeline as the workspace instead of as yourself, use the API key of a [service account](/docs/collaborate/workspaces#service-accounts).”
    — Docs: Execute Mode, [address] last modified 2026-11-25; read 22 December 2026. Covers: a pipeline under a service account.

[17] “For integrations that only need narrow access, such as starting or reading threads over the HTTP API or cloning [Provider]-hosted Git repositories, choose **Create Access Token…** in the account's **⋮** menu instead of a full-access key.”
    — Docs: Workspaces, [address] last modified 2026-12-21, read 22 December 2026.

[18] “**Programmatic Settings**: Configure working directories, settings, and tools without user prompts — ideal for automation”
    — Docs: SDK, [address] last modified 2026-09-18, read 22 December 2026.

[19] “Self-hosted orbs, which run on your own infrastructure, are free on Hobby, Individual, and Teams and don't use orb minutes. Enterprise pays for [Provider]-hosted and self-hosted orbs by the minute at custom rates.”
    — Pricing, [address] undated page, read 22 December 2026.

[22] “One account per human. Each person or legal entity may maintain no more than one free account (which is an account with usage of free credits, free tier usage, or [Product 1] usage). Each account may be used by at most one human.”
    — Acceptable Use Policy, [address] last updated September 10, 2026; read 22 December 2026. Covers: one person for each account.

[23] “Individual Subscriptions (such as “Megawatt,” “Gigawatt,” or similar designations), which provide access to the Services for a single User on a monthly billing cycle and include a monthly allotment of agent usage and Orb hours (“Included Usage”), with available features and modes varying by tier; (ii) Pay-as-you-go, which provides access to all product features at usage-based API pricing without a recurring subscription fee; and (iii) Enterprise Subscriptions, which provide access to the Services for multiple Users within a workspace under an Order Form entered into between [Provider] and the customer entity named in that Order Form (the “Customer,” and such Order Form, an “Enterprise Order Form”) and may include usage-based pricing, Platform Fees, bring-your-own-key inference, enterprise SSO and directory sync, Zero Data Retention and Minimal Data Retention as described in Section 2(b), enterprise controls, analytics, and dedicated support.”
    — [Provider] License Terms, [address] last updated December 18, 2026; read 22 December 2026. Covers: who an individual subscription covers.

[24] “Enterprise Subscriptions, which provide access to the Services for multiple Users within a workspace under an Order Form entered into between [Provider] and the customer entity named in that Order Form (the “Customer,” and such Order Form, an “Enterprise Order Form”) and may include usage-based pricing, Platform Fees, bring-your-own-key inference, enterprise SSO and directory sync, Zero Data Retention and Minimal Data Retention as described in Section 2(b), enterprise controls, analytics, and dedicated support.”
    — [Provider] License Terms, [address] last updated December 18, 2026; read 22 December 2026. Covers: several users.

[25] “You may not directly resell resource quotas from Your Subscription, and each individual may hold a maximum of two active Subscriptions.”
    — [Provider] License Terms, [address] last updated December 18, 2026; read 22 December 2026. Covers: number of subscriptions.

[26] “Only humans may create accounts. You must be a human to create an account. Accounts registered by bots or by other automated methods are not allowed.”
    — Acceptable Use Policy, [address] last updated September 10, 2026; read 22 December 2026. Covers: who may open an account.

[28] “[Provider] grants you a limited, revocable, non-exclusive, non-transferable, non-sublicensable license to access and use [Provider] (alternatively, the “Services”) as a User (“User”).”
    — [Provider] License Terms, [address] last updated December 18, 2026; read 22 December 2026. Covers: the extent of the licence.

[29] “You may not directly resell resource quotas from Your Subscription, and each individual may hold a maximum of two active Subscriptions.”
    — [Provider] License Terms, [address] last updated December 18, 2026; read 22 December 2026. Covers: resale.

[31] “You may not use [Provider] to engage in automatic or excessive bulk activity or coordinated inauthentic activity, including but not limited to spamming, fake accounts (including, but not limited to, creating multiple free accounts as an individual), or rank abuse.”
    — Acceptable Use Policy, [address] last updated September 10, 2026; read 22 December 2026. Covers: bulk and automatic activity.

[32] “Automations Agents wake on schedules, webhooks, CI, Linear, and Slack.”
    — Pricing, [address] no date shown; read 22 December 2026. Covers: unattended runs; listed under "Included in Every Plan".

[33] “A service account is a workspace-owned account that is not tied to a single user. Use one for work that belongs to the team, such as reviewing every pull request or running [Provider] in CI. Its usage is billed to the workspace.”
    — Docs: Workspaces, [address] no date shown; read 22 December 2026. Covers: an account for automated work.

[37] ““Sensitive Data” means: (i) special categories of data enumerated in European Union Regulation 2016/679, Article 9(1) or any successor legislation; (ii) protected health information as defined in HIPAA; (iii) payment cardholder information or financial account information, including bank account numbers or other personally identifiable financial information; (iv) social security numbers, driver’s license numbers, or other government identification numbers; (v) private encryption keys, passwords, or other credentials; (vi) other information subject to regulation or protection under specific laws such as the Children’s Online Privacy Protection Act or Gramm-Leach-Bliley Act (“GLBA”) or related rules or regulations; or (vii) any data similar to the above protected under applicable laws.”
    — [Provider] License Terms, [address] last updated December 18, 2026; read 22 December 2026. Covers: data the user agrees not to store; Article 9(1) is the special-categories article of the GDPR.

[40] “Customer will not submit Sensitive Data (as defined in the Agreement) to the Services.”
    — Data Processing Addendum, [address] last updated December 21, 2026; read 22 December 2026. Covers: sensitive data in what the customer sends.

[42] “You acknowledge and agree that, (i) the Services are not designed to store Sensitive Data (as defined below), and (ii) you will not use the Services to store Sensitive Data.”
    — [Provider] License Terms, [address] last updated December 18, 2026, read 22 December 2026.

## Packet P22

Kinds of account: Individual plans: Free / Pro / Plus / Max; Teams; Business / Enterprise

[2] “the organization that the individual accepting this Agreement represents; or an individual accepting this Agreement who plans to access or use the Service(s) in a personal capacity (rather than in connection with such person’s affiliation with an organization).”
    — Terms and Conditions (Individual Plans), [address] last update July 14, 2026; read 22 December 2026. Covers: who the customer can be under these terms.

[3] “Business and Enterprise use custom limits and contract terms rather than the Individual rolling Rate Limit model.”
    — Docs: Organization Plans, [address] undated page; read 22 December 2026. Covers: contract for Business and Enterprise.

[6] “Create API keys in the [Provider] App before you call the API. Keys are shown once, so copy the value immediately and store it in your secret manager or shell environment.”
    — Docs: [Provider] API, [address] undated page; read 22 December 2026. Covers: making and keeping the key.

[7] “A [Provider] API key or user access token, sent as `Authorization: Bearer <credential>`.”
    — Docs: [Provider] API, [address] undated page; read 22 December 2026. Covers: two kinds of credential.

[8] “Set expiration dates for keys used in temporary automation to limit blast radius if a key is exposed. Organizations can also set a maximum lifetime for new keys, including service account keys.”
    — Docs: Identity & Access, [address] undated page; read 22 December 2026. Covers: lifetime of keys.

[9] “Customer shall also be responsible for maintaining the security of the Equipment, the Account, passwords (including but not limited to administrative and user passwords) and files, and for all uses of the Account or the Equipment with or without Customer’s knowledge or consent.”
    — Terms and Conditions (Individual Plans), [address] last update July 14, 2026; read 22 December 2026. Covers: keeping credentials.

[14] “Your app calls the SDK, the SDK drives `[Product 1]`, and `[Product 1]` runs the session on this machine, a [Product 2] Computer, or another machine through Remote Control.”
    — Docs: [Product 2] SDK, [address] undated page; read 22 December 2026. Covers: the provider's program driven by the user's own program.

[15] “Non-interactive execution mode for CI/CD pipelines and automation scripts.”
    — Docs: [Product 2] Exec (Headless), [address] undated page; read 22 December 2026. Covers: running without a person at the screen.

[17] “- A [Provider] API key, stored in your CI system's secret store.”
    — Docs: Run [Product 2] Exec and the [Product 2] SDK in CI and locked-down environments, [address] undated page; read 22 December 2026. Covers: the key on a CI server; listed under what is needed.

[21] “Because [Product 2] is a CLI, it can run on developer laptops, remote dev servers, CI runners, and hardened VMs or devcontainers.”
    — Docs: Identity & Access, [address] undated page, read 22 December 2026.

[22] “Install a pinned [Product 2] CLI and SDK without public registry access, then run headless jobs with a [Provider] API key and no interactive login. This page shows how to run `[Product 1] exec` and the [Product 2] SDKs on a CI runner, or on any machine that can't reach public package registries. You install exact versions from a registry you control, keep them at those versions, authenticate with an API key, and keep the job away from the runner user's own [Product 2] settings.”
    — Docs: Run [Product 2] Exec and the [Product 2] SDK in CI and locked-down environments, [address] undated page, read 22 December 2026.

[23] “For custom integrations, you can run [Product 2] as a long-lived subprocess and drive the full JSON-RPC control surface over stdin/stdout”
    — Docs: [Product 2] Exec (Headless), [address] undated page, read 22 December 2026.

[25] “[Provider] hereby grants to Customer, for the term of this Agreement, a non-exclusive, non-sublicensable, non-transferable, non-assignable, royalty free license to use, reproduce and distribute internally within Customer’s business, and for Customer’s internal use only, and only in accordance with any applicable user documentation provided by [Provider] (the “Documentation”), the product(s) and service(s) specified in each Order (the “Service” or “Services”).”
    — Terms and Conditions (Individual Plans), [address] last update July 14, 2026; read 22 December 2026. Covers: who may use the service and for what purpose.

[28] “Teams includes everything in Pro for your whole team, with up to 10 seats and centralized billing.”
    — Docs: Organization Plans, [address] undated page; read 22 December 2026. Covers: several people in one account.

[32] “Customer will not (and will not allow any third party to), directly or indirectly: […] or copy (except for archival purposes), rent, lease, distribute, pledge, assign, or otherwise transfer or encumber rights to the Services or any underlying software; use the Services or any underlying software for timesharing or service bureau purposes or otherwise for the benefit of a third party;”
    — Terms and Conditions (Individual Plans), [address] last update July 14, 2026; read 22 December 2026. Covers: resale and use for third parties.

[34] “Products and pipelines”
    — Docs: [Product 2] SDK, [address] undated page; read 22 December 2026. Covers: what the SDK is described as best for, in a table of three ways to run the program.

[36] “- To run on a schedule, invoke the action from a cron-triggered workflow with `security_scan_schedule: true`.”
    — [Product 1]-action repository README, [address] no date shown; read 22 December 2026. Covers: scheduled runs.

[37] “| **Scheduled** | A cron-style schedule comes due. | Triage queues, daily digests, maintenance sweeps. |”
    — Docs: Automations, [address] undated page; read 22 December 2026. Covers: scheduled runs; a line of the table of triggers.

[38] “Customer acknowledges that all Commands proposed by the Service require explicit Customer approval before execution.”
    — Terms and Conditions (Individual Plans), [address] last update July 14, 2026; read 22 December 2026. Covers: approval of commands.

[39] “Business and Enterprise plans can create service accounts for any workload. Individual plans and the Teams plan cannot create standalone service accounts.”
    — Docs: Identity & Access, [address] undated page; read 22 December 2026. Covers: an identity for automation, by plan.

[40] “- **Rate Limits:** three rolling windows, 5-hour, 7-day, and 30-day. Each runs independently.”
    — Docs: Individual Plans, [address] undated page; read 22 December 2026. Covers: usage limits.

[42] “[Product 2] Exec is [Provider]'s headless execution mode designed for automation workflows. Unlike the interactive CLI, `[Product 1] exec` runs as a one-shot command that completes a task and exits, making it ideal for CI/CD pipelines, shell scripts, and batch processing.”
    — Docs: [Product 2] Exec (Headless), [address] undated page, read 22 December 2026.

[44] “Automations start a [Product 2] session every time a trigger fires, so recurring engineering work runs without someone kicking it off.”
    — Docs: Automations, [address] undated page, read 22 December 2026.

[49] “Customer shall not intentionally submit or transmit Special Category Personal Data (or sensitive personal data as defined under U.S. Privacy Laws) to the Services unless otherwise expressly agreed in writing.”
    — Data Processing Agreement, [address] last update November 2, 2026; read 22 December 2026. Covers: sensitive personal data, and the exemption.

[50] “We do not intentionally collect sensitive personal information (such as government IDs, health records, or biometric data) from standard accounts. […] If your organization intends to use the Services to process sensitive or regulated personal information (such as Protected Health Information), you must contact us to execute an enterprise agreement and appropriate contractual addenda (such as a Business Associate Agreement) prior to doing so.”
    — Privacy Policy, [address] last update October 26, 2026, read 22 December 2026.

## Packet P23

Kinds of account: [Product 1] subscription; API account (individual); API account (managed account for a business or enterprise)

[1] “Your subscription is subject to the [Provider] Subscription Terms of Service(opens in new tab), and your use of [Product 1] and the [Provider] Model API is governed by the [Provider] Model API Terms of Service and the [Provider] Model API Acceptable Use Policy.”
    — [Product 1] docs, Subscriptions, <[address] no date shown, read 22 December 2026.

[2] “These Terms govern your access to and use of the Services and, to the extent of any conflict, prevail with respect to that access and use.”
    — [Provider] Model API Terms of Service, §3.2, <[address] last updated December 2, 2026, read 22 December 2026.

[6] “Your Managed Account is governed by the Supplemental Managed Accounts Terms and associated Privacy Disclosure. These Terms shall govern your use of the Services through your [Provider] Account, and with regard to the Services, shall supersede any other terms governing your [Provider] Account.”
    — [Provider] Model API Terms of Service, <[address] last updated December 2, 2026, read 22 December 2026.

[9] “The subscription applies to the [Product 1] API key that is automatically connected in the [Product 1] CLI onboarding process. This credential is for use with [Product 1] only. Any additional API keys you create under your [Provider] Model API account will be billed through pay-as-you-go.”
    — [Product 1] docs, Subscriptions, <[address] no date shown, read 22 December 2026.

[10] “That key or credential is for use only with the coding harness under your Coding Harness Subscription, is subject to the restrictions on [Provider] Model API keys in Section 3.1, and may not be used to access the Services outside the coding harness or to circumvent your subscription's usage limits or billing.”
    — [Provider] Model API Terms of Service, §3.2, <[address] last updated December 2, 2026, read 22 December 2026.

[11] “On first run it prompts you to choose how to authenticate: a browser sign-in or an API key. For scripts and CI, use an API key.”
    — [Product 1] docs, Authentication and billing, <[address] no date shown, read 22 December 2026.

[12] “[Product 1] stores the credential for you and resumes where you stopped.”
    — [Product 1] docs, Authentication and billing, <[address] no date shown, read 22 December 2026.

[15] “You may not share, sell, or transfer your [Provider] Model API key with any third party without our prior written permission. Upon termination of your Account or right to use the Services, you must immediately delete all [Provider] Model API keys provided to you.”
    — [Provider] Model API Terms of Service, §3.1, <[address] last updated December 2, 2026, read 22 December 2026.

[17] “Keep keys out of client code: mobile and browser code is visible to users. Proxy requests through a server you control.”
    — [Provider] Model API docs, Authentication, <[address] no date shown, read 22 December 2026.

[19] “[Provider] Managed Account (MMA) users, who sign up through Business & Enterprise on the Model API sign-in screen, must authenticate with an API key: MMA accounts can't use the browser sign-in flow.”
    — [Product 1] docs, Authentication and billing, <[address] no date shown, read 22 December 2026.

[21] “Never commit keys to version control: load them from environment variables or a secrets manager, and add credential files to .gitignore. - Use environment variables or a key manager: centralize secrets so rotation stays simple and keys stay out of source files.”
    — [Provider] Model API docs, Authentication, [address] undated page, read 22 December 2026.

[22] “You may not proxy, request, or collect Product usernames or passwords, or misappropriate access tokens.”
    — [Provider] Terms of Service, [address] effective January 1, 2025, read 22 December 2026.

[23] “It works only through the [Product 1] CLI while signed in with your [Provider] Model API account.”
    — [Product 1] docs, Subscriptions, <[address] no date shown, read 22 December 2026.

[24] “Beyond the CLI, you can drive a [Product 1] session from your own program over a stable, versioned session protocol.”
    — [Product 1] docs, Overview, <[address] no date shown, read 22 December 2026.

[25] “If you are building an editor, a desktop app, an automation or an agent that drives [Product 1], start with Integrate.”
    — [Product 1] Developer Docs 1.5, front page, <[address] version 1.5, read as the file in the project's gh-pages branch, read 22 December 2026.

[31] “[Provider] Model API works with the coding agents you already use.”
    — [Provider] Model API docs, Coding agents, <[address] no date shown, read 22 December 2026.

[32] “you define the prompt, the tools, and the control flow, and drive the model loop from your own code.”
    — [Provider] Model API docs, Agent frameworks, <[address] no date shown, read 22 December 2026.

[33] “A pipeline has no browser, so provide [PROVIDER]_API_KEY in the environment (from your CI secret store):”
    — [Product 1] docs, Authentication and billing, <[address] no date shown, read 22 December 2026.

[35] “[Provider] may make certain [Provider] Materials available for you to install on your device or systems (“Downloadable Materials”). Subject to the terms, conditions and restrictions in these Terms, [Provider] grants you a limited, royalty-free, non-exclusive, personal, non-transferable, non-sublicensable (except as otherwise set forth in these Terms), revocable license during the Term to install and use those Downloadable Materials, in each case solely as contemplated by these Terms and the applicable documentation accompanying those Downloadable Materials.”
    — [Provider] Model API Terms of Service, §1, [address] last updated December 2, 2026, read 22 December 2026.

[36] “You agree that you will not do any of the following in connection with use of the Services, unless applicable laws or regulations prohibit these restrictions (and then only after advance notice to [Provider]) or unless expressly permitted by [Provider]: […] (xiv) copy or create any derivative works of any Downloadable Materials, sell, lease, publicly display, publicly perform, redistribute, sublicense, or otherwise make available any Downloadable Materials to any third party, or modify any Downloadable Materials, including any modification enabling any Downloadable Materials to operate with any model or service not provided by [Provider];”
    — [Provider] Model API Terms of Service, §10.1(xiv), [address] last updated December 2, 2026, read 22 December 2026.

[41] “The Services are intended for your commercial use, except where [Provider] expressly makes the Services available for personal or consumer use, including through a consumer subscription.”
    — [Provider] Model API Terms of Service, §1, <[address] last updated December 2, 2026, read 22 December 2026.

[42] “You must be 18 or the age of majority in your country to subscribe.”
    — [Product 1] docs, Subscriptions, <[address] no date shown, read 22 December 2026.

[44] “[Provider] Subscription paid benefits are not currently intended for use by government or political entities, including politicians. Failure to comply may result in subscription revocation”
    — [Provider] Subscription Terms of Service, <[address] undated page, read 22 December 2026.

[45] “Not share your password, give access to your [Product 3] account to others, or transfer your account to anyone else (without our permission).”
    — [Provider] Terms of Service, <[address] effective January 1, 2025, read 22 December 2026.

[47] “develop other software applications, tools or products, and integrations that allow end users of your products or services (“End Users”) to interface with the Services”
    — [Provider] Model API Terms of Service, §1, <[address] last updated December 2, 2026, read 22 December 2026.

[48] “A managed account is the way a business or enterprise accesses [Provider] Model API. […] Choose it instead of an individual account when your business wants shared, work-email–based access.”
    — [Product 5] developer help, How do I sign up or log in with a managed account?, <[address] undated page, read 22 December 2026.

[50] “Your use of the Services, Outputs, and Integrated Products, including all labeling, disclosure, provenance-preservation, and AI-system classification obligations, is subject to the Model API AUP (defined below), and you are responsible for your End Users’ compliance with these Terms, and any obligations under these Terms that apply to you shall also apply to your End Users.”
    — [Provider] Model API Terms of Service, §1, [address] last updated December 2, 2026, read 22 December 2026.

[51] “access or use the Services on behalf of any third party, or grant access to the Services (including any related [Provider] Model API key) to any third party other than allowing End Users to interface with the [Provider] Materials through use of your Integrated Products. For the avoidance of doubt, you may not resell, or otherwise provide access to the Services (including the [Provider] Models or any [Provider] Model API key) to any third party on a standalone basis, or through any model aggregator, API gateway, proxy, or similar offering, in each case except as expressly authorized by [Provider] in writing;”
    — [Provider] Model API Terms of Service, §10.1(i), <[address] last updated December 2, 2026, read 22 December 2026.

[52] “you must require your End Users to comply with applicable laws, regulations, and these Terms, and you will not knowingly enable them to violate any of the foregoing”
    — [Provider] Model API Terms of Service, §1, <[address] last updated December 2, 2026, read 22 December 2026.

[58] “Run [Product 1] without a terminal UI. muse exec takes one prompt, runs it to completion, and exits, so you can drive the agent from a script, a job, or a CI pipeline:”
    — [Product 1] docs, Extending and automating, <[address] no date shown, read 22 December 2026.

[59] “For scripts and CI, use an API key.”
    — [Product 1] docs, Authentication and billing, <[address] no date shown, read 22 December 2026.

[60] “Headless runs (muse exec) use the same saved setting.”
    — [Product 1] docs, Subscriptions, <[address] no date shown, read 22 December 2026.

[61] “Use the Services to operate AI agents (including models, harnesses, or other components thereof) or automated systems, or otherwise take Actions in ways that evade human oversight or accountability, including to:”
    — [Provider] Model API Acceptable Use Policy, <[address] last updated December 16, 2026, read 22 December 2026.

[63] “Take consequential or irreversible actions through connected accounts, tools, or services, including entering binding legal commitments or executing destructive operations in production environments, without appropriate authorization, human oversight, review, and confirmation mechanisms”
    — [Provider] Model API Acceptable Use Policy, <[address] last updated December 16, 2026, read 22 December 2026.

[65] “Creating background responses (background: true) is limited to 600 submissions per minute, per team, in addition to the limits above.”
    — [Provider] Model API docs, Pricing and rate limits, <[address] no date shown, read 22 December 2026.

[67] “A non-interactive run has no one to answer an approval prompt, so choose a posture in advance: - --disable-approval: skip approval prompts, but keep the sandbox on to contain what runs. - --yolo: disable approval and the sandbox for a fully unattended run. It also trusts the workspace, so use it only on trusted code in a disposable, isolated container.”
    — [Product 1] docs, Extending and automating, [address] undated page, read 22 December 2026.

[68] “permissionMode: bypassPermissions runs unattended without prompting for approval. Only safe inside a sandbox — see Production patterns. […] Sandbox unattended agents. Removing the approval step (permissionMode: "bypassPermissions" for the [Other company] SDK, approvalPolicy: "never" for [Other company]) lets the agent act on its own. Run it inside an OS sandbox with a dedicated per-run working directory and a scrubbed, allowlisted environment.”
    — [Provider] Model API docs, Agent frameworks, [address] undated page, read 22 December 2026.

[70] “Collect, process, disclose, generate, or infer private or sensitive information about individuals, including information about individuals’ identity, health, biometric, or demographic information, unless you have obtained the right to do so in accordance with applicable law”
    — [Provider] Model API Acceptable Use Policy, <[address] last updated December 16, 2026, read 22 December 2026.

[71] “Evaluate or classify individuals based on social behavior or personal traits in a manner that leads to detrimental or unfavorable treatment, either in a context unrelated to the original data or that is unjustified or disproportionate”
    — [Provider] Model API Acceptable Use Policy, <[address] last updated December 16, 2026, read 22 December 2026.

[76] “Representing that Outputs are human-generated”
    — [Provider] Model API Acceptable Use Policy, <[address] last updated December 16, 2026, read 22 December 2026.

[79] “Engage in the unauthorized or unlicensed practice of any profession including, but not limited to, financial, insurance, legal, medical/health, tax, or other professional practices”
    — [Provider] Model API Acceptable Use Policy, <[address] last updated December 16, 2026, read 22 December 2026.

[80] “Rely on Outputs to make decisions affecting an individual’s fundamental rights, health, or safety without a qualified person reviewing the Outputs”
    — [Provider] Model API Acceptable Use Policy, <[address] last updated December 16, 2026, read 22 December 2026.

[87] “You may not access, use, or allow others to access or use AIs in any manner that would: […] Solicit professional advice (including but not limited to medical, psychological, financial, or legal advice) or content to be used for the purpose of engaging in other regulated activities (including but not limited to political campaigning or lobbying).”
    — [Provider] AIs Terms of Service, <[address] effective May 13, 2026, read 22 December 2026.

[96] “In addition, you may not send to us, or use [Provider] Products to collect from people, information that: (i) you know or reasonably should know is from or about children under the age of 13; or (ii) includes health, financial, biometrics, or other categories of similarly sensitive information (including any information defined as sensitive under applicable law); except in cases where (a) the terms for that [Provider] Product specifically allow it or (b) you are sending financial information for the express purpose of effecting a financial transaction either with us or as enabled by a [Provider] Product.”
    — [Provider] Commercial Terms, [address] effective March 6, 2024, read 22 December 2026.

Not read, by the collector's notes:
Note: - An amendment to Exhibit C of the [Provider] Model API Terms of Service, for access through one third party's cloud platform: opened, not read for this form.

## Packet P24

Kinds of account: Non-Business plans (AI Free / AI Pro / individual All Products Pack); Business Customer plans (Basic / Business / Enterprise / organization All Products Pack)

[4] “Under no circumstances shall Business Customers use Access Plans intended for Non-Business Customers.”
    — [Provider] Air Platform Terms of Service, [address] version 3.1, effective December 15, 2026; read 22 December 2026. Covers: which plan for which customer.

[10] “You are responsible for: […] (ii) Confidentiality and security – keeping usernames, passwords, access tokens, and any other credentials associated with Your [Provider] Account and/or [Provider] Console as applicable both confidential and secure, and ensuring that Your Users do the same;”
    — [Provider] Air Platform Terms of Service, [address] version 3.1, effective December 15, 2026; read 22 December 2026. Covers: care of credentials.

[12] “We expect You to prevent unauthorized access to the Products and keep passwords and other authentication credentials secure.”
    — [Provider] Products Acceptable Use Policy, [address] version 2.2, effective December 2, 2025; read 22 December 2026. Covers: care of credentials.

[14] “Use [Product 1] CLI as part of your subscription plan with [Provider]. When selecting this option, you'll be redirected to the [Provider] [Product 1] login page in your browser.”
    — [Product 1] documentation: Quickstart, [address] last modified 21 December 2026; read 22 December 2026. Covers: sign-in with the account.

[15] “Run [Product 1] CLI with usage-based billing. When selecting this option, you'll be prompted to provide an access token. To generate your [Provider]API_KEY access token, go to [address]”
    — [Product 1] documentation: Quickstart, [address] last modified 21 December 2026; read 22 December 2026. Covers: the API key and how it is made.

[16] “For organizations using AI Seats in [Provider] Console, you can authenticate headlessly with a [Provider] Console Service Account that has been granted AI access. […] Service account credentials are used in memory for the current run only and are never persisted to disk or the system keychain.”
    — [Product 1] documentation: Headless mode, [address] last modified 21 December 2026; read 22 December 2026. Covers: credentials of a service account.

[17] “Add [Provider]API_KEY to the repository's secrets in Settings → Secrets and variables → Actions. To generate the key, go to [address]”
    — [Product 1] documentation: [Product 1] [Other company] Action, [address] last modified 21 December 2026; read 22 December 2026. Covers: where the key is kept for [Other company].

[18] “Add the following environment variables in the project's Settings → CI/CD → Variables: […] [Provider]API_KEY with your API token for [Product 1]. To generate the token, go to [address]”
    — [Product 1] documentation: [Product 1] GitLab CI/CD, [address] last modified 21 December 2026; read 22 December 2026. Covers: where the key is kept for GitLab.

[21] “[Provider] Air Platform and AI Credits purchased or otherwise obtained by You under these Terms may be used across the Products that support such use in accordance with the relevant Access Plan.”
    — [Provider] Air Platform Terms of Service, [address] version 3.1, effective December 15, 2026; read 22 December 2026. Covers: where credits may be used.

[22] “This restriction does not prohibit: (i) the development of tools or services designed to integrate with, extend, or interoperate with [Provider] Services;”
    — [Provider] Air Platform Terms of Service, [address] version 3.1, effective December 15, 2026; read 22 December 2026. Covers: integrating tools, stated within the restriction on competing products.

[23] “This means accessing and/or using the Products in any way that is contrary to what is described in the Terms and the Products’ documentation. This also includes unintended use, such as unauthorized scraping; the use of any automated or programmatic method to extract data or, where applicable, outputs from the Products; web harvesting or web data extraction (except as permitted through the API); bulk account creation; or any similar use of the Products not authorized by [Provider].”
    — [Provider] Products Acceptable Use Policy, [address] version 2.2, effective December 2, 2025; read 22 December 2026. Covers: use outside the documentation, automated extraction, and the exception for the API.

[27] “Use [Product 1] CLI with editors and IDEs that support the Agent Client Protocol (ACP). […] You are building an editor/IDE integration that expects an ACP-capable agent. You want [Product 1] to serve requests initiated from an ACP client (instead of direct human interaction in the terminal).”
    — [Product 1] documentation: [Product 1] for ACP clients, [address] last modified 21 December 2026; read 22 December 2026. Covers: editors and IDEs of other makers.

[28] “You can run [Product 1] CLI in headless mode without interactive UI in CI/CD environments and build pipelines. Such integration will automatically trigger AI code reviews or other prompts as part of your CI or build pipeline.”
    — [Product 1] documentation: Headless mode, [address] last modified 21 December 2026; read 22 December 2026. Covers: run without a person at the screen, on a build server.

[29] “The action executes entirely on your [Other company] runners, so your code always stays on your infrastructure.”
    — [Product 1] documentation: [Product 1] [Other company] Action, [address] last modified 21 December 2026; read 22 December 2026. Covers: run on [Other company] runners.

[32] ““Machine” means a computing device used by You for running the Product.”
    — [Provider] User Agreement, [address] version 2.0, effective April 16, 2025, read 22 December 2026.

[36] ““User” means an employee, independent contractor, other individual, authorized by You or otherwise permitted by You to access and use [Provider] Services.”
    — [Provider] Air Platform Terms of Service, [address] version 3.1, effective December 15, 2026; read 22 December 2026. Covers: who a user may be.

[37] “A Seat is assigned to a specific User at a given time and may be reassigned by the Business Customer at any time, in accordance with the Documentation.”
    — [Provider] Air Platform Terms of Service, [address] version 3.1, effective December 15, 2026; read 22 December 2026. Covers: one user for each seat.

[38] ““Business Customer” means a Customer that is a legal entity or any other organization.”
    — [Provider] Air Platform Terms of Service, [address] version 3.1, effective December 15, 2026; read 22 December 2026. Covers: organizations.

[39] ““Non-Business Customer” means a Customer that is a natural person, including a natural person acting as a sole proprietor.”
    — [Provider] Air Platform Terms of Service, [address] version 3.1, effective December 15, 2026; read 22 December 2026. Covers: individuals.

[49] “You must not, and You must make sure Your Users do not: […] (iv) Resell or distribute – resell or otherwise provide [Provider] Services or access to [Provider] Services to any third party, except if We give You express permission;”
    — [Provider] Air Platform Terms of Service, [address] version 3.1, effective December 15, 2026; read 22 December 2026. Covers: resale and third parties; listed among what the customer must not do.

[55] “You are responsible for: […] (viii) Agentic Behavior – supervising all Agentic Behavior, including permissions, credentials, API keys and tokens You provide to AI Agents. You acknowledge that Agentic Behavior may result in modifications to Your code, files, and/or configurations, as well as other consequences, including, without limitation, changes to infrastructure or environments, and that You are solely responsible for reviewing and authorizing such actions before and/or during execution.”
    — [Provider] Air Platform Terms of Service, [address] version 3.1, effective December 15, 2026; read 22 December 2026. Covers: agents and who supervises them.

[57] “This means imposing an unreasonable load on our infrastructure by exceeding the parameters described in the Products’ documentation, using an unreasonable amount of [Provider] resources, or using any [Provider]-related automated systems in an unreasonable way. This includes mining cryptocurrency and other automated processes relating to cryptocurrency.”
    — [Provider] Products Acceptable Use Policy, [address] version 2.2, effective December 2, 2025; read 22 December 2026. Covers: load and automated systems.

[58] “Such integration will automatically trigger AI code reviews or other prompts as part of your CI or build pipeline.”
    — [Product 1] documentation: Headless mode, [address] last modified 21 December 2026; read 22 December 2026. Covers: the [Product 1] command in a pipeline.

[62] “Due to the restrictions imposed by AI Service Providers, the Products cannot be used for certain industry-specific activities, namely: […] (f) Politics. This means using the Products for political campaigning or lobbying by generating high volumes of campaign materials, building conversational or interactive systems such as chatbots that provide information about campaigns or engage in political advocacy or lobbying, or building products for political campaigning or lobbying purposes.”
    — [Provider] Products Acceptable Use Policy, [address] version 2.2, effective December 2, 2025; read 22 December 2026. Covers: political work and lobbying; listed among activities the products cannot be used for.

[64] “Due to the restrictions imposed by AI Service Providers, the Products cannot be used for certain industry-specific activities, namely: […] (d) Unauthorized practice of profession. This means using the Products for engaging in the unauthorized or unlicensed practice of any profession, such as offering tailored legal, medical, accounting, or financial advice, and misleading claims of expertise or capability made particularly in sensitive areas (e.g. health, finance, government services, or law).”
    — [Provider] Products Acceptable Use Policy, [address] version 2.2, effective December 2, 2025; read 22 December 2026. Covers: legal and other professional advice; same list.

[66] “In addition to what was described in Section 1 above, the following uses of AI models and the Products powered by AI models are also unacceptable: […] (a) Violating privacy. This means using the Products for the purpose of any activity that violates any individual’s privacy, such as tracking or monitoring an individual without their consent, facial recognition of private individuals, classifying individuals based on protected characteristics, using biometrics for identification or assessment, the unlawful collection or disclosure of personally identifiable information or educational, financial, or other protected records, generating personally identifying information for distribution or other harms, as well as generating content that may have unfair or adverse impacts on people, particularly impacts related to sensitive or protected characteristics. Additionally, you should refrain from submitting ‘protected health information’, as defined under the HIPAA Privacy Rule (45 C.F.R. § 160.103), to the Products.”
    — [Provider] Products Acceptable Use Policy, [address] version 2.2, effective December 2, 2025; read 22 December 2026. Covers: monitoring, biometrics, personal information; listed as unacceptable use.

[69] “In addition to what was described in Section 1 above, the following uses of AI models and the Products powered by AI models are also unacceptable: […] (e) Misrepresenting AI output as human work. This means representing that the output generated by or within the Product was a human-generated or original work when it was not.”
    — [Provider] Products Acceptable Use Policy, [address] version 2.2, effective December 2, 2025; read 22 December 2026. Covers: labelling of the output.

## Packet P25

Kinds of account: [Product 1] Plan, individual; [Product 1] Team Plan; API account

[4] “The Team Plan Key is the dedicated access credential for the Team Plan. After each team member receives a seat assignment invitation, joins the team, and enters the Team Plan page in the console, they can obtain their own Key.”
    — [Product 1] Team Plan Benefits, [address] no effective date shown; read 22 December 2026.

[7] “Please keep your created key(s) securely, prevent any form of leakage, do not share or publicly disclose your key(s) with others, and do not expose your key(s) in browser or other client-side code. You will be solely responsible for any fees incurred and losses caused by sharing or leaking your key(s).”
    — [address] Terms of Use (with Additional Terms for API Services), [address] last update December 5, 2026; read 22 December 2026.

[10] “Your account is set up and managed by you, and you are responsible for safeguarding your account credentials. All activities conducted through your account shall be deemed your actions, and you shall bear responsibility for all such activities.”
    — [Product 2] Terms of Service, [address] effective June 15, 2026; read 22 December 2026.

[11] “Your [Product 2] account is associated with your personal information and is for your exclusive use only. Without the consent of [Product 2], any direct or indirect authorization of a third party to use your account or access the information under your account shall be invalid.”
    — [Product 2] Terms of Service, [address] effective June 15, 2026; read 22 December 2026.

[12] “Properly secure API Keys, do not hard-code them in your code Use environment variables or configuration files to store sensitive information Regularly rotate API Keys”
    — [address] HTTP API Calls, [address] undated page, read 22 December 2026.

[13] “It is recommended to use HTTPS protocol in production environments and implement appropriate security measures to protect your API keys and data transmission.”
    — [address] HTTP API Calls, [address] undated page, read 22 December 2026.

[14] “The plan can be applied to agent tools such as [Product 2], [Other company], [Other company], [Other company], AutoClaw, and OpenClaw, covering both coding and office scenarios:”
    — [Product 1] Plan Overview, [address] no effective date shown; read 22 December 2026.

[15] “The [Product 1] Plan is limited to use within the following officially supported tools and product environments; users may not use their subscription benefits for tools or scenarios outside of this scope.”
    — [Product 1] Plan Tool Integration, [address] no effective date shown; read 22 December 2026.

[17] “You understand and agree that the usage quota under [Product 1] Plan is only used within officially supported tools. If the system detects usage through unauthorized or unsupported tools (such as SDK-based access or other third-party integrations), some subscription benefits may be restricted to ensure fairness and service stability.”
    — [address] Subscriptions, Fees, and Payment, [address] no effective date shown; read 22 December 2026.

[18] “You shall not use the [Product 1] Plan quota for general-purpose API access or any scenarios outside such tools, including but not limited to directly invoking model APIs from your own applications, bots, websites, SaaS products or other systems, unless you have entered into a separate written agreement with [address].”
    — [address] Subscriptions, Fees, and Payment, [address] no effective date shown; read 22 December 2026.

[19] “To protect subscriber rights, ensure system fairness, and maintain service stability, [Product 1] Plan must be used in officially supported tools and products, and must comply with the Subscriptions, Fees, and Payment and related usage rules.”
    — [Product 1] Team Plan Benefits, [address] no effective date shown; read 22 December 2026.

[20] “a) We grant you a non-exclusive right to access and use the API Services during the valid term, which includes the right to use [address]’s API to integrate the Services into your applications or to develop downstream systems, applications or functions to your end users (“End Users”).”
    — [address] Terms of Use (with Additional Terms for API Services), [address] last update December 5, 2026; read 22 December 2026.

[21] “Any access to or use of our software and services through unauthorized third-party software, plugins, add-ons, or systems, or any development/publication/distribution of such tools;”
    — [address] Terms of Use (with Additional Terms for API Services), [address] last update December 5, 2026; read 22 December 2026.

[25] “we recommend that you use this product in a virtual machine, sandbox, or other isolated environment and, as much as possible, avoid associating important data files, core disk directories, or production environments with this product.”
    — [Product 2] Terms of Service, [address] effective June 15, 2026; read 22 December 2026.

[28] “Can be integrated into any existing applications and systems Real-time Calls Supports synchronous and asynchronous calls to meet different scenario requirements”
    — [address] HTTP API Calls, [address] undated page, read 22 December 2026.

[30] “The [Product 1] Plan is strictly limited to use within officially supported tools and products. The subscriber shall not use the subscription benefits in any unsupported tools or scenarios.”
    — [Product 1] Plan FAQ, [address] undated page, read 22 December 2026.

[34] “Such operations may affect files in your local workspace, paths outside the workspace, and files in remote workspaces or container environments such as SSH, WSL, or Docker, and carry the risk of mistaken deletion, overwriting, moving, corruption, or irrecoverable loss.”
    — [Product 2] Terms of Service, [address] effective June 15, 2026, read 22 December 2026.

[35] “The [Product 1] Plan subscription is tied to a single account and is licensed only to the individual natural person associated with such account.”
    — [address] Subscriptions, Fees, and Payment, [address] no effective date shown; read 22 December 2026.

[36] “You shall not share your account or subscription, or allow any other person (including but not limited to your colleagues, friends, customers or any organization) to use your [Product 1] Plan quota, whether by sharing credentials, renting, lending, transferring, sublicensing or by any other means.”
    — [address] Subscriptions, Fees, and Payment, [address] no effective date shown; read 22 December 2026.

[37] “Members and seats follow a 1:1 relationship; multiple members cannot share the same seat”
    — [Product 1] Team Plan Benefits, [address] no effective date shown; read 22 December 2026.

[38] “A minimum of 2 seats is required, with no upper limit on the number of seats”
    — [Product 1] Team Plan Benefits, [address] no effective date shown; read 22 December 2026.

[40] “b) You are solely responsible for the systems, applications, or functions developed by using API Services. You must assume the corresponding legal responsibilities and obligations and establish agreements with your End Users regarding their rights and obligations. It is also your duty to regulate and manage the usage behavior of End Users.”
    — [address] Terms of Use (with Additional Terms for API Services), [address] last update December 5, 2026; read 22 December 2026.

[41] “They govern your access to and use of [address]'s products and services, including the [address] chat interface and API services (collectively, the "Services"), for your own purposes, internal organizational use, or for the benefit of end users.”
    — [address] Terms of Use (with Additional Terms for API Services), [address] last update December 5, 2026; read 22 December 2026.

[42] “You shall properly manage your account and shall not gift, lend, rent, transfer, sell, or otherwise authorize anyone other than the original registrant to use your [Product 2] account. Non-original registrants shall not access or use a [Product 2] account through gifting, inheritance, lease, assignment, or any other means.”
    — [Product 2] Terms of Service, [address] effective June 15, 2026; read 22 December 2026.

[45] “Each user can have both an Individual Plan and a Team Plan at the same time, and can also be invited to join different teams and use the plan benefits assigned by those teams. However, within the same team, each member can only have one active Team Plan seat at a time.”
    — [Product 1] Team Plan Benefits, [address] undated page, read 22 December 2026.

[47] “Unless otherwise agreed in writing, you may not resell, sub-resell, repackage, aggregate, proxy or otherwise provide the [Product 1] Plan to any third party, whether on a paid or free basis, nor may you use the [Product 1] Plan to provide model capabilities as a service to third parties.”
    — [address] Subscriptions, Fees, and Payment, [address] no effective date shown; read 22 December 2026.

[59] “Autonomously run complex workflows end to end, from instruction to delivery — cutting repetitive work and freeing up time for what matters.”
    — [Product 1] Plan Overview, [address] no effective date shown; read 22 December 2026.

[61] “If [address] reasonably suspects that you are engaging in account sharing, bulk or automated usage on behalf of others, resale of access, or any other conduct that may harm the platform’s fair-use order or the legitimate rights and interests of third parties, [address] is entitled to take measures including, without limitation, restricting certain features, reducing or limiting your usage quota, suspending or terminating the service, reclaiming any remaining quota, and pursuing further liability in accordance with this Agreement and applicable laws.”
    — [address] Subscriptions, Fees, and Payment, [address] no effective date shown; read 22 December 2026.

[62] “Improper behavior such as multiple people sharing the same seat, use in unsupported tools, or abnormally high-frequency calls may trigger platform risk control rules, resulting in corresponding restrictions on subscription benefits. In serious cases, it may affect normal account usage.”
    — [Product 1] Team Plan Benefits, [address] no effective date shown; read 22 December 2026.

[67] “When [Product 2] intends to perform high-risk operations—including but not limited to file deletion or modification, sending external messages, connecting to public networks, shutting down or restarting systems, or running unknown code—you must conduct careful manual review and confirmation.”
    — [Product 2] Terms of Service, [address] effective June 15, 2026; read 22 December 2026.

[68] “During [Product 2]'s operation, you should maintain appropriate oversight and intervene manually or terminate the operation when necessary.”
    — [Product 2] Terms of Service, [address] effective June 15, 2026; read 22 December 2026.

[70] “i) Without proper authorization, you may not provide to [address] or collect, process, disclose, infer, or generate the personal information of others through [address]. You are strictly prohibited from using the Service in any manner that may infringe upon the personal information protection rights and privacy of any third party, including but not limited to the unauthorized collection, storage, or dissemination of any individual’s personal data, home address, phone number, email address, identification details (such as national identification number, social security number, passport number), or credit card information.”
    — [address] Terms of Use (with Additional Terms for API Services), [address] last update December 5, 2026; read 22 December 2026.

[73] “d) You shall adopt technical measures to add identifiers and maintain logs in compliance with applicable laws. AI-generated Outputs shall be prominently marked at reasonable locations to indicate that it is generated by AI.”
    — [address] Terms of Use (with Additional Terms for API Services), [address] last update December 5, 2026; read 22 December 2026.

[74] “b) You may not use [address] for any services that require subject qualification or professional review, or as a substitute for professional services, including but not limited to professional fields such as medical care, legal services, news reporting, education, and investment and financial management.”
    — [address] Terms of Use (with Additional Terms for API Services), [address] last update December 5, 2026; read 22 December 2026.

[77] “Any use of the [address] for any services requiring specific qualifications, including but not limited to healthcare, finance, investments, insurance, credit, education, employment, housing, legal affairs, medical decisions, or other significant decisions;”
    — [address] Terms of Use (with Additional Terms for API Services), [address] last update December 5, 2026; read 22 December 2026.

[82] “Using [Product 2] in any service that requires professional qualifications or regulatory review, or as a substitute for professional advice, including but not limited to the fields of medicine, law, journalism, education, investment, and finance.”
    — [Product 2] Terms of Service, [address] effective June 15, 2026; read 22 December 2026.

[83] “Without proper authorization, providing to [Product 2] or collecting, processing, disclosing, inferring, or generating the personal information of others through [Product 2]. You are strictly prohibited from using the Service in any manner that infringes upon the personal information protection rights or privacy of any third party, including but not limited to the unauthorized collection, storage, or dissemination of any individual's personal data, home address, phone number, email address, identification details (such as national identification number, social security number, or passport number), or credit card information.”
    — [Product 2] Terms of Service, [address] effective June 15, 2026; read 22 December 2026.

[86] “When using, publishing, or disseminating content generated by artificial intelligence technology, you shall prominently label or indicate that such content is AI-generated synthetic content.”
    — [Product 2] Terms of Service, [address] effective June 15, 2026; read 22 December 2026.

[119] “You shall not use the [Product 1] Plan quota for general-purpose API access or any scenarios outside such tools, including but not limited to directly invoking model APIs from your own applications, bots, websites, SaaS products or other systems, unless you have entered into a separate written agreement with [address].”
    — [address] Subscriptions, Fees, and Payment, [address] no effective date shown; read 22 December 2026.

Not read, by the collector's notes:
Note: - [address] plan and console pages ([address] [address] not read; sign-in pages.
Note: - [Product 2] documentation ([address] Pricing, Rate Limits, Plan Update Announcement and Legacy Plan Migration Notice: not read for this form.

## Packet P26

Kinds of account: Regular user account; Service account; Enterprise (SaaS)

[1] “By downloading and installing product offered by [Provider], including the [Provider] product, and/or by clicking on the "I Agree" or such similar button provided by [Provider] prior to accessing any of [Provider]′s (i) services and/or (ii) website and/or (iii) any application which runs on your device and suggests Suggested Codes (as defined below), and/or (iv) additional components to code development environment provided by [Provider] (collectively, the "Services) you agree that you have read, understood, accept and agree to be bound by these Terms. […] Please note that the term "you" also includes the company or other entity/organization that is our customer and on whose behalf (as applicable) you are accepting these Terms.”
    — Terms of Use, [address] last update July 25, 2024; read 22 December 2026. Covers: who is bound; organizations.

[3] “[Provider] supports Personal Access Tokens (PATs) for non-interactive authentication for APIs, scripts and integrations that call [Provider] services.”
    — Docs: Personal Access Tokens, [address] no date shown; read 22 December 2026. Covers: personal token.

[6] “***Copy the token value*** and store it securely. [Provider] will not display it again.”
    — Docs: Personal Access Tokens, [address] no date shown; read 22 December 2026. Covers: keeping the token.

[7] “* **Org-scoped:** Each key is tied to a specific organization and account and cannot be used across orgs. * **Rotatable:** Admins can rotate keys at any time without deleting the Service Account * **Revocable:** Keys can be revoked immediately if compromised. * **Audited:** All key lifecycle events (creation, rotation, and revocation) are captured in the audit log.”
    — Docs: Service Accounts and Token Limits, [address] no date shown; read 22 December 2026. Covers: properties of a service account key.

[9] “Credentials are stored in [Other company]'s native `auth.json` under the provider id `[Provider]`”
    — Docs: Sign-in and Models, [address] no date shown; read 22 December 2026. Covers: where a sign-in is stored; the program is the [Provider] Plugin for [Other company].

[11] “You shall not share your Account or Login Information, nor let anyone else access your Account or do anything else that might jeopardize the security of your Account.”
    — Terms of Use, [address] last update July 25, 2024; read 22 December 2026. Covers: who may hold the sign-in.

[12] “You are solely responsible for maintaining the confidentiality of the Login Information, and you will be responsible for all uses of your Login Information, including purchases, whether or not authorized by you;”
    — Terms of Use, [address] last update July 25, 2024; read 22 December 2026. Covers: care of the sign-in.

[14] “Use the same pattern for any internal [Provider] API endpoint (admin automation, reporting, or integration scripts).”
    — Docs: Personal Access Tokens, [address] no date shown; read 22 December 2026. Covers: scripts and integrations calling the service.

[15] “Run `[Provider]` non-interactively in scripts, pipelines, and CI jobs.”
    — Docs: Scripts and CI, [address] no date shown; read 22 December 2026. Covers: the provider's program driven by other software and on servers.

[16] “Create a [Provider] Personal Access Token (PAT), store it in your CI secret store, then expose it as the `[Provider]TOKEN` environment variable.”
    — Docs: Scripts and CI, [address] no date shown; read 22 December 2026. Covers: a token on a CI server.

[17] “Everything your organization governs in interactive sessions also governs `run` mode: agent guidelines, tool approvals, MCP governance, code-attribution checks, and quota and license limits all still apply.”
    — Docs: Scripts and CI, [address] no date shown; read 22 December 2026. Covers: the organization's rules in such runs.

[18] “you agree that you shall not: […] Attempt to use the Services on or through any service that is not authorized by [Provider]. Any such use is at your own risk and may subject you to additional or different terms. [Provider] takes no responsibility for your use of the Services through any service that is not authorized by it;”
    — Terms of Use, [address] last update July 25, 2024; read 22 December 2026. Covers: use on or through another service; an item in a list of what the user "shall not" do.

[19] “Authenticate with a Personal Access Token in the `Authorization: Bearer <token>` header. Any user can create a Personal Access Token. […] When you create a Personal Access Token, you choose what it can access and at what level. The token carries only the permissions you grant it — give it the minimum it needs.”
    — Docs: [Provider] APIs, [address] undated page, read 22 December 2026.

[22] “You can sign in from the command line or from inside a running TUI session. Both routes lead to the same two [Provider] login methods. […] The browser flow times out after 5 minutes with the message "[Provider] authentication timed out after 5 minutes. Please try again, or set [Provider]\_TOKEN for non-interactive auth." […] If a browser isn't convenient, paste a [Provider] personal access token (PAT) instead.”
    — Docs: Sign-in and Models, [address] undated page, read 22 December 2026.

[26] “Regular licensed user accounts are intended for human developer activity. To prevent account abuse, token sharing, and the use of personal accounts for large-scale automation, [Provider] applies a monthly fair-use limit of 1 billion tokens to each regular user.”
    — Docs: Service Accounts and Token Limits, [address] no date shown; read 22 December 2026. Covers: who a user account is for; token sharing; monthly limit.

[27] “**Regular Users** are human developers who interact with [Provider] through an IDE (VS Code, [Other company], Eclipse, etc.).”
    — Docs: Service Accounts and Token Limits, [address] no date shown; read 22 December 2026. Covers: definition of a regular user.

[29] “Subject to your agreement and compliance with these Terms, [Provider] grants you a personal, non-exclusive, non-transferable, non-sublicensable, revocable, limited scope license to use the Services for your own internal purposes.”
    — Terms of Use, [address] last update July 25, 2024; read 22 December 2026. Covers: the licence and whose purposes it serves.

[39] “Use a Service Account when you want [Provider] to power automated workflows such as: * CI/CD pipeline code reviews or test generation * Automated code refactoring or migration scripts * Background agent tasks that run outside of an IDE session * Any programmatic integration where a human is not directly interacting with [Provider]”
    — Docs: Service Accounts and Token Limits, [address] no date shown; read 22 December 2026. Covers: uses of a service account.

[40] “For automated workflows, use a Service Account rather than a regular user account. Service Accounts are dedicated non-human accounts designed for CI/CD, pull-request automation, bots, and other agent-based workflows. They have their own licenses and capacity tiers, allowing organizations to select the appropriate level of usage without consuming or blocking an individual developer’s account.”
    — Docs: Service Accounts and Token Limits, [address] no date shown; read 22 December 2026. Covers: automation under a user account and a service account.

[41] “| **Business** | 5 billion tokens/month per Service Account | | **Enterprise** | 50 billion tokens/month per Service Account |”
    — Docs: Service Accounts and Token Limits, [address] no date shown; read 22 December 2026. Covers: limits by tier.

[42] “When there's no UI, [Other company] automatically **rejects** any permission prompt. So if your organization sets a tool class, such as running commands or editing files, to ask-first, that tool can't complete in a script or CI run. This includes service accounts.”
    — Docs: Scripts and CI, [address] no date shown; read 22 December 2026. Covers: permissions in unattended runs.

[45] “* **Service Accounts** are programmatic, non-human entities designed to run [Provider] in CI/CD pipelines, automated workflows, and background jobs. Each Service Account is a distinct billable entity with its own identity, API key, and token budget.”
    — Docs: Service Accounts and Token Limits, [address] undated page, read 22 December 2026.

[68] “After purchasing the required Service Account license, an administrator can create and manage the account from the User Management page.”
    — Docs: Service Accounts and Token Limits, [address] no date shown; read 22 December 2026. Covers: a licence is needed for a service account.

Not read, by the collector's notes:
Note: - [Provider] Cookie Policy: not opened. Other documentation pages in the index: not opened. The four documentation pages marked "part" in A: not read in full; they are instructions for programs, not terms of an account.

## Packet P27

Kinds of account: Free user account / PRO user account; Team organization / Enterprise organization

[1] “Whenever you want to use or purchase the Services that we provide at [address] and related sites (the "Website"), these Terms of Service, together with our Supplemental Terms, notices and policies available at [address] and/or any other binding document that we provide and/or that you sign (the “Terms” or the “Agreement”) will apply to you.”
    — [Provider] Terms of Service, <[address] effective September 15, 2022, read 22 December 2026.

[2] “(i) the applicable Order Form if any; (ii) the applicable Scope of Work if any; (iii) any other binding document signed between us; (iv) the Supplemental Terms; (v) these Terms of Service; (vi) all other documents or policies incorporated by reference in the Agreement.”
    — [Provider] Terms of Service, Order of Precedence, <[address] effective September 15, 2022, read 22 December 2026.

[4] “User Access Tokens are the preferred way to authenticate an application or notebook to [Provider] services.”
    — Docs, User access tokens, <[address] no date shown, read 22 December 2026.

[7] “We also recommend using only fine-grained tokens for production usage. The impact, if leaked, will be reduced, and they can be shared among your organization without impacting your account.”
    — Docs, User access tokens, <[address] no date shown, read 22 December 2026.

[8] “Try not to leak your token! Though you can always rotate it, anyone will be able to read or write your private repos in the meantime”
    — Docs, User access tokens, <[address] no date shown, read 22 December 2026.

[13] “We recommend you create one access token per app or usage. For instance, you could have a separate token for: A local machine. A Colab notebook. An awesome custom inference server. This way, you can invalidate one token without impacting your other usages.”
    — Docs, User access tokens, [address] undated page, read 22 December 2026.

[14] “For example, if your production application needs read access to a gated model, a member of your organization can request access to the model and then create a fine-grained token with read access to that model. This token can then be used in your production application without giving it access to all your private models.”
    — Docs, User access tokens, [address] undated page, read 22 December 2026.

[15] “Bring your own [Provider] token and run state-of-the-art open models across dozens of providers, without changing your workflow.”
    — Docs, Inference Providers integrations, <[address] no date shown, read 22 December 2026.

[18] “`inference-api`: Make inference requests to [Inference Providers]([address] on behalf of the user.”
    — Docs, Sign in with [Provider] (OAuth), <[address] no date shown, read 22 December 2026.

[19] “This will allow users to sign in to your website or app using their [Provider] account”
    — Docs, Sign in with [Provider] (OAuth), <[address] no date shown, read 22 December 2026.

[22] “"Inference Providers" refers to hosted services available on [address] that let you, individuals, companies or organizations, run inference via application programming interface on machine learning models publicly or privately hosted on [Provider]'s model hub.”
    — [Provider] Terms of Service, [address] effective September 15, 2022, read 22 December 2026.

[23] “This section demonstrates how to perform chat completions using [Other company] V4.1 Flash, showcasing the different ways you can integrate Inference Providers into your applications.”
    — Docs, Inference Providers, [address] undated page, read 22 December 2026.

[24] “This endpoint can also be requested through direct HTTP access, making it suitable for integration with various HTTP clients and applications that need to interact with the chat completion service directly.”
    — Docs, Inference Providers, [address] undated page, read 22 December 2026.

[25] “You can use the [Provider] OAuth / OpenID connect flow to create a “Sign in with [Provider]” flow in any website or App.”
    — Docs, Sign in with [Provider] (OAuth), [address] undated page, read 22 December 2026.

[26] “In order to create an Account for yourself or for your Organization on our Website, you must be a natural person of at least age 13, or a legal entity duly registered.”
    — [Provider] Terms of Service, Your Account, <[address] effective September 15, 2022, read 22 December 2026.

[27] “"Organization" refers to a workspace representing a legal entity and/or several Users. A User can be part of multiple organizations.”
    — [Provider] Terms of Service, Definitions, <[address] effective September 15, 2022, read 22 December 2026.

[28] “for any other action or omission that results from your use of the Services (including our Content or other user's Content), or the use by a person or an entity that you have authorized under your Account.”
    — [Provider] Terms of Service, Your Content, <[address] effective September 15, 2022, read 22 December 2026.

[29] “For Team or Enterprise organizations, credits are shared among all members.”
    — Docs, Inference Providers pricing and billing, <[address] no date shown, read 22 December 2026.

[30] “Each user still uses their own User Access Token but the requests are billed to your organization.”
    — Docs, Inference Providers pricing and billing, <[address] no date shown, read 22 December 2026.

[31] “Upon renewal, the number of seats in your subscription will be updated to match the number of members of your organization.”
    — Docs, Billing, <[address] no date shown, read 22 December 2026.

[34] “This is particularly useful for building internal tools, automation pipelines, and enterprise integrations that need to access [Provider] resources on behalf of organization members.”
    — Docs, Sign in with [Provider] (OAuth), <[address] no date shown, read 22 December 2026.

[38] “Build internal platforms: Create dashboards or portals that access [Provider] resources on behalf of your team members, without requiring each user to manually authenticate. […] Your backend service authenticates with this OAuth app using client credentials. Your service requests an access token for a specific organization member (identified by email). [Provider] verifies the user is a member of your organization and issues a scoped token.”
    — Docs, Sign in with [Provider] (OAuth), [address] undated page, read 22 December 2026.

[39] “If you only need access from a CI/CD workflow ([Other company] Actions, GitLab CI, CircleCI, …), you can avoid storing an access token as a CI secret entirely.”
    — Docs, User access tokens, <[address] no date shown, read 22 December 2026.

[40] “To protect our platform's integrity and ensure availability to as many AI community members as possible, we enforce rate limits on all requests made to the [Provider] Hub.”
    — Docs, Hub rate limits, <[address] no date shown, read 22 December 2026.

[42] “Spam (e.g., advertising products/services, excessive bulk activity, or disrupting user experience).”
    — [Provider] Content Policy, <[address] effective April 10, 2025, read 22 December 2026.

[45] “"Content" refers to any material posted, displayed, or accessed on our Website or Hub, including but not limited to code, data, text, graphics, images, applications, or software you, we, or any third party provide or make available.”
    — [Provider] Terms of Service, Definitions, <[address] effective September 15, 2022, read 22 December 2026.

[48] “Content that violates the privacy of a third party, including but not limited to publishing others' private information, such as a physical or email address, without their explicit permission.”
    — [Provider] Content Policy, <[address] effective April 10, 2025, read 22 December 2026.

[50] “Content that performs illegal or unlicensed professional practices (medical, legal, financial, etc.).”
    — [Provider] Content Policy, <[address] effective April 10, 2025, read 22 December 2026.

[74] “You can create your application in your [settings]([address]”
    — Docs, Sign in with [Provider] (OAuth), <[address] no date shown, read 22 December 2026.

[76] “[Provider] supports CIMD aka [Client ID Metadata Documents]([address] which allows you to create an oauth app for your website in an automated manner:”
    — Docs, Sign in with [Provider] (OAuth), <[address] no date shown, read 22 December 2026.

[78] “You can create or use OAuth apps without a client secret. This is useful for native apps, CLIs, or other contexts where keeping a secret is impractical. At app creation: When creating a new OAuth app, you can choose to create it without a secret.”
    — Docs, Sign in with [Provider] (OAuth), [address] undated page, read 22 December 2026.

## Packet P28

Kinds of account: Agent Plan personal edition / Coding Plan personal edition; Agent Plan enterprise edition / Coding Plan enterprise edition; API account

[8] “登录后 [Product 1] 会自动完成身份、profile 和 API Key 配置。你通常不需要手动复制密钥。”
    — [Product 1] README, [address] repository state of 15 December 2026, no effective date shown; read 22 December 2026.

[10] “[…] agent-plan-team | 企业席位 | 当前 Running 席位的 Key；用 plans team rotate-apikey 管理 […]”
    — [Product 1]: [Product 2]-plans skill, [address] repository state of 15 December 2026, no effective date shown; read 22 December 2026.

[12] “请勿在群内发送 API Key、AK/SK、Token 等敏感信息。”
    — [Product 1] README, [address] repository state of 15 December 2026, no effective date shown; read 22 December 2026.

[14] “2.9 您理解并确认，您就本服务项下所获取的每一项 API Key 及其他访问凭证，均与[Provider]向您分配的具体席位及该席位使用人对应，仅供该席位使用人本人在本协议授权范围内使用。您不得，亦应确保席位使用人不得，以转借、共享、转让、出租、出售、再许可或其他任何方式，将 API Key、访问凭证或本服务的访问权限提供给任何第三方使用，包括但不限于您组织内部未获分配相应席位的其他人员、您的关联方以及任何外部主体。”
    — [Provider]大模型订阅套餐服务专用条款 ([Provider] [Provider] Subscription Plan Special Terms, mainland China edition), [address] no effective date shown, page last updated 19 November 2026; read 22 December 2026.

[15] “如果您使用 API 和/或在线 SDK 的访问密钥，您应参照使用说明使用服务，您应对密钥的完整性和保密性负责，并应采取妥善的安全措施（包括但不限于进行访问权限管理、密钥加密）。”
    — [Provider]大模型订阅套餐服务专用条款 ([Provider] [Provider] Subscription Plan Special Terms, mainland China edition), [address] no effective date shown, page last updated 19 November 2026; read 22 December 2026.

[16] “每个席位对应一个API Key，席位分配给指定用户后即可生成 API Key。 套餐席位过期后，API Key 不可用，需要套餐重新生效后才能激活继续使用。 席位解绑后，重新绑定用户后 API Key 会更新。”
    — Agent Plan 企业版 套餐概览 (Agent Plan enterprise edition overview, mainland China edition), [address] no effective date shown, page last updated 22 December 2026; read 22 December 2026.

[19] “请勿以任何方式公开 API Key，避免被他人使用造成安全风险或资金损失。”
    — 管理 API Key (Manage API keys, mainland China edition), [address] no effective date shown, page last updated 21 December 2026; read 22 December 2026.

[23] “[Provider]模型、生成、多模态理解、Plan、精调、部署、用量、账单和诊断能力，都可以通过 [Product 1] + Skills 交给 [Other company]、[Other company]、[Other company] 等本地 Agent 调用。”
    — [Product 1] README, [address] repository state of 15 December 2026, no effective date shown; read 22 December 2026.

[24] “无浏览器环境，例如远程开发机、CI 或 Agent 沙箱：”
    — [Product 1] README, [address] repository state of 15 December 2026, no effective date shown; read 22 December 2026.

[28] “2.8 您理解并确认，本服务仅限于您在本服务支持和兼容的 AI 编程工具、AI 智能体工具或其他经[Provider]明确认可的工具中，以最终用户交互式调用的方式使用。除非[Provider]另有明确书面许可，您不得自行实施，亦不得协助、授权或诱导任何第三方实施以下行为：”
    — [Provider]大模型订阅套餐服务专用条款 ([Provider] [Provider] Subscription Plan Special Terms, mainland China edition), [address] no effective date shown, page last updated 19 November 2026; read 22 December 2026.

[29] “2.11 您理解并确认，本服务仅供您在本服务支持和兼容的 AI 编程及 AI 智能体等工具内使用。如您在未经[Provider]同意的情况下，在非 AI 编程及智能体工具中使用本服务对应的 base URL 和/或 API Key，那么您的行为将可能被识别为滥用/违规行为。由此导致订阅服务停用或账号封禁，[Provider]免责。”
    — [Provider]大模型订阅套餐服务专用条款 ([Provider] [Provider] Subscription Plan Special Terms, mainland China edition), [address] no effective date shown, page last updated 19 November 2026; read 22 December 2026.

[30] “套餐额度仅在 AI 编程或 AI 智能体等工具中生效，不可用于 API 调用。在非本服务支持的工具或场景中使用[Product 5] Coding Plan 权益对应的 Base URL 和 API Key 有可能被识别为滥用/违规，会导致订阅停用或账号封禁。”
    — [Product 5] Coding Plan 个人版 套餐概览 (Coding Plan personal edition overview, mainland China edition), [address] no effective date shown, page last updated 22 December 2026; read 22 December 2026.

[31] “（二）用于非最终用户交互式调用场景。 将本服务用于应用程序后端、服务器端服务、批量处理、自动化任务、定时任务、爬虫、数据处理等非最终用户直接交互的程序化调用场景，或者以其他方式将本服务变相用作 API 接口服务、后台计算服务、基础模型服务或算力资源，但[Provider]明确支持或另行授权的场景除外。”
    — [Provider]大模型订阅套餐服务专用条款 ([Provider] [Provider] Subscription Plan Special Terms, mainland China edition), [address] no effective date shown, page last updated 19 November 2026; read 22 December 2026.

[32] “3.1 [Provider]服务仅限于您和（或）您的产品（“客户产品”）自行使用。[Provider]特此授予您一项非排他的、不可转让或再许可的、有时间限制的、可撤销的、仅在中国大陆地区使用本服务的授权。”
    — [Provider]大模型服务平台专用条款 ([Provider] [Provider] Platform Special Terms, mainland China edition), [address] effective 11 August 2026; read 22 December 2026.

[34] “当您通过代码调用大模型或应用时，需要 API Key 作为鉴权凭证。”
    — 管理 API Key (Manage API keys, mainland China edition), [address] page last updated 21 December 2026, read 22 December 2026.

[36] “1.3[Provider]是中立的技术服务提供者，仅向您提供各类技术产品和服务。您的网站、客户端、应用、小程序及其他智能终端应用程序（“客户产品”）等所支持的任何产品、服务及相关内容，由您自行运营并承担全部责任。”
    — 产品和服务协议 ([Provider] Products and Services Agreement, mainland China edition), [address] effective 3 December 2026, read 22 December 2026.

[37] “您有权通过[Provider]平台对您产品的运行环境进行配置，控制部署您的产品，并自行对操作系统之上部分（包括系统安装软件及程序）负责。”
    — [Provider]大模型服务平台专用条款 ([Provider] [Provider] Platform Special Terms, mainland China edition), [address] effective 11 August 2026, read 22 December 2026.

[39] “文本生成模型及向量化模型不可用于 API 调用，在非 AI 工具中使用 Agent Plan 企业版权益对应的 Base URL 和 API Key 有可能被识别为滥用/违规，会导致订阅停用或账号封禁。”
    — Agent Plan 企业版 套餐概览 (Agent Plan enterprise edition overview, mainland China edition), [address] page last updated 22 December 2026, read 22 December 2026.

[45] “1.2 服务授权范围。受限于本协议其他条款和条件，[Provider]授予您享有根据1.1条订购的服务的非排他的、不可转让、不可分许可、不可转许可、有期限限制，在中国大陆地区范围内的普通使用许可权。”
    — [Provider]大模型服务协议 ([Provider] Model Service Agreement, mainland China edition), [address] effective 3 December 2026, read 22 December 2026.

[46] “3.4 您将[Provider]产品和服务用于中国大陆以外地区或采购[Provider]非中国大陆地区服务资源的，应当确保您的一切经营活动、产品符合中国大陆法律法规、政策等要求的，同时也应当确保您的资质、能力以及使用行为等均符合当地法律法规、政策等的要求。”
    — [Provider]服务条款 ([Provider] Terms of Service, mainland China edition), [address] effective 3 December 2026, read 22 December 2026.

[48] “personal 一个账号下一份订阅；team 是按席位（SeatID）粒度管理，每个席位绑一个子用户。”
    — [Product 1]: [Product 2]-plans skill, [address] repository state of 15 December 2026, no effective date shown; read 22 December 2026.

[49] “把 Agent Plan / Coding Plan 企业版席位绑定到 IAM 子用户。”
    — [Product 1]: plans team seat-assign, [address] repository state of 15 December 2026, no effective date shown; read 22 December 2026.

[50] “1.2.2您的账号仅限于您本人使用，未经我们书面同意，禁止以任何形式赠与、借用、出租、转让、售卖或以其他方式许可他人使用。”
    — [Provider]服务条款 ([Provider] Terms of Service, mainland China edition), [address] effective 3 December 2026; read 22 December 2026.

[51] “1.2.3[Provider]的某些服务可能具备账号授权管理功能，即您可将您对服务的全部或部分操作权限授权给您指定的一个或多个被授权账号，此种情况下，任一被授权账号下进行的所有操作行为，均将被视为您通过本人账号所进行的行为；”
    — [Provider]服务条款 ([Provider] Terms of Service, mainland China edition), [address] effective 3 December 2026; read 22 December 2026.

[52] “（一）违规提供或共享访问能力。 将本服务对应的 Base URL、API Key、账号、访问凭证或其他访问权限提供、披露、出借、共享、转让或以其他方式交由未经授权的第三方使用；或者通过中转、代理、池化、聚合、路由分发、负载均衡等技术或业务方式，将本服务能力向未经授权的第三方提供，或搭建供多个未经授权用户共同使用的统一访问、转发或调用服务。”
    — [Provider]大模型订阅套餐服务专用条款 ([Provider] [Provider] Subscription Plan Special Terms, mainland China edition), [address] no effective date shown, page last updated 19 November 2026; read 22 December 2026.

[54] “高配额多席位支持：支持企业账号按席位购买 Agent Plan 企业版，并分配员工子账号使用，2个席位起售满足团队大规模使用需求。”
    — Agent Plan 企业版 套餐概览 (Agent Plan enterprise edition overview, mainland China edition), [address] no effective date shown, page last updated 22 December 2026; read 22 December 2026.

[56] “[Provider]特此授予您一项非排他的、不可转让或再许可的、有时间限制的、可撤销的、仅在中国大陆地区使用本服务的授权。”
    — [Provider]大模型订阅套餐服务专用条款 ([Provider] [Provider] Subscription Plan Special Terms, mainland China edition), [address] no effective date shown, page last updated 19 November 2026; read 22 December 2026.

[58] “默认情况下，项目成员（子账号）可查看并管理当前项目下的所有 API Key；如对权限有更严格的管控要求，项目管理员（主账号）可开启 限制成员权限。开启后，项目成员仅可查看、编辑、禁用/启用、删除自己创建的 API Key，无权操作他人创建的 API Key。”
    — 管理 API Key (Manage API keys, mainland China edition), [address] page last updated 21 December 2026, read 22 December 2026.

[66] “您确认并承诺，您发布您的应用或将您的应用提供给您的终端用户使用时，您需要按相关法律法规规定，完成应用发布的法律合规评估，包括但不限于可能涉及申请相应资质牌照或履行备案义务后才可对外提供服，根据《网络安全法》、《个人信息保护法》、《未成年人保护法》、《生成式人工智能管理暂行办法》等法律规定落实相应合规义务，为您的用户提供用户协议及隐私政策等。”
    — [Provider]大模型服务平台专用条款 ([Provider] [Provider] Platform Special Terms, mainland China edition), [address] effective 11 August 2026; read 22 December 2026.

[72] “如您基于本服务向终端用户提供 AI 功能、AI 生成内容或人机交互能力，您应根据应用场景采取合理措施，包括但不限于在上线前进行必要测试与风险评估、设置适当的人工复核或人工干预机制、建立投诉举报或反馈渠道，并以清晰方式告知用户其正在与 AI 系统交互或相关内容系由 AI 生成。”
    — [Provider]AI服务规则及免责声明 ([Provider] AI Service Rules and Disclaimer, mainland China edition), [address] page last updated 26 June 2026, read 22 December 2026.

[77] “在本服务支持和兼容的 AI 编程工具、AI 智能体工具或其他经[Provider]明确认可的工具中，以最终用户交互式调用的方式使用。”
    — [Provider]大模型订阅套餐服务专用条款 ([Provider] [Provider] Subscription Plan Special Terms, mainland China edition), [address] no effective date shown, page last updated 19 November 2026; read 22 December 2026.

[78] “（二）用于非最终用户交互式调用场景。 将本服务用于应用程序后端、服务器端服务、批量处理、自动化任务、定时任务、爬虫、数据处理等非最终用户直接交互的程序化调用场景，或者以其他方式将本服务变相用作 API 接口服务、后台计算服务、基础模型服务或算力资源，但[Provider]明确支持或另行授权的场景除外。”
    — [Provider]大模型订阅套餐服务专用条款 ([Provider] [Provider] Subscription Plan Special Terms, mainland China edition), [address] no effective date shown, page last updated 19 November 2026; read 22 December 2026.

[81] “3.4 除非双方另行书面同意，您不应大量占用，亦不得导致程序或进程大量占用[Provider]的云计算资源中服务器内存、CPU 或者网络带宽资源”
    — [Provider]大模型服务平台专用条款 ([Provider] [Provider] Platform Special Terms, mainland China edition), [address] effective 11 August 2026; read 22 December 2026.

[86] “未经合法授权、充分同意或其他适当法律基础，您不得利用本服务收集、处理、识别、比对、推断或验证任何个人的身份信息、生物识别信息或其他敏感个人信息，不得基于种族、宗教、性别、年龄、健康状况、经济状况等敏感特征对个人进行画像、分类、歧视性决策或其他可能造成不公平对待的处理。”
    — [Provider]AI服务规则及免责声明 ([Provider] AI Service Rules and Disclaimer, mainland China edition), [address] no effective date shown, page last updated 26 June 2026; read 22 December 2026.

[89] “将本服务使用于任何对主体资格有要求的服务中，包括但不限于医疗服务、法律服务等；”
    — [Provider]AI服务规则及免责声明 ([Provider] AI Service Rules and Disclaimer, mainland China edition), [address] no effective date shown, page last updated 26 June 2026; read 22 December 2026.

[92] “3.8 根据《生成式人工智能服务管理暂行办法》、《人工智能生成合成内容标识办法》等法律法规及配套国家标准的相关规定，您需要对您利用本服务生成合成的内容履行添加显示标识和隐式标识的合规义务。”
    — [Provider]大模型服务协议 ([Provider] Model Service Agreement, mainland China edition), [address] effective 3 December 2026; read 22 December 2026.

[98] “您使用本服务，应当在生成内容（包括但不限于在生成内容界面、标题等）中显著标识相关成果由"AI 生成"。”
    — [Provider]AI服务规则及免责声明 ([Provider] AI Service Rules and Disclaimer, mainland China edition), [address] page last updated 26 June 2026, read 22 December 2026.

[104] “6.3如您的客户数据中包含了个人信息的，您应保证已经获得了个人信息主体的同意，并有权将其个人信息传输给[Provider]进行数据处理。若因您未能取得个人信息主体的充分、完整授权而导致我们不当收集或处理了相关数据，我们有权基于单方的合理判断立即采取措施，包括但不限于删除相关信息及数据、暂停服务、冻结或注销您的账号，且不承担任何责任。”
    — 产品和服务协议 ([Provider] Products and Services Agreement, mainland China edition), [address] effective 3 December 2026, read 22 December 2026.

[105] “对于客户数据中的个人信息，您应当依法提前向相关个人信息主体履行告知义务，并取得相关个人信息主体的单独同意，并保证： […] 除非满足上述条件及法律要求的其他义务，您不得向我们提供包含个人信息的客户数据。”
    — [Provider]隐私政策 ([Provider] Privacy Policy, mainland China edition), [address] effective 3 December 2026, read 22 December 2026.

[106] “如果您提交给[Provider]的 AI Coding/Agent 数据中不可避免地含有个人信息的，您应当保证（i）该等个人信息的来源符合所适用的法律法规的规定，尤其是中国大陆地区法律法规的相关规定，并且（ii）您已获得了相关个人信息主体和/或实体的同意（包括必要情形下的单独同意、书面同意）和/或授权，且该等个人信息主体和/或实体授权同意的范围足以确保您能够根据本协议向[Provider]提供该等个人信息，并确保[Provider]有权在本协议第2.2及2.3条所述授权范围及授权期限内处理该等个人信息。”
    — [Provider]数据授权使用协议 ([Provider] Data Authorization and Use Agreement, mainland China edition), [address] page last updated 21 December 2026, read 22 December 2026.

[136] “[…] 直接说明该能力仅对白名单客户开放、请联系销售开白 […]”
    — [Product 1]: [Product 2]-plans skill, [address] repository state of 15 December 2026, no effective date shown; read 22 December 2026.

[138] “3.4 您理解并确认，如需通过本服务操作终端执行或完成跨应用操作，您应谨慎评估风险，并需事先取得[Provider]的书面确认。”
    — [Provider]大模型服务协议 ([Provider] Model Service Agreement, mainland China edition), [address] effective 3 December 2026; read 22 December 2026.

Not read, by the collector's notes:
Note: - API: [Provider] Platform Special Terms, effective 11 August 2026; [Provider] Model Service Agreement, effective 3 December 2026; other model makers' agreements on the platform: not read.
Note: **[Product 3] product**: Terms of Service and Privacy Policy not read (see L).
Note: [Product 3] sign-in: not read.
Note: [Product 3]'s rules: not read (see L).

## Packet P29

Kinds of account: Free account / Subscription; Shared subscription; API use

[1] “The [Provider] Platform Terms of Service also apply to your use of [Product 1]. If there is a conflict between the [Provider] Platform Terms of Service and the [Product 1] Terms of Service, the [Product 1] Terms of Service will apply.”
    — [Product 1] Terms of Service, <[address] last updated Nov 16, 2026, read 22 December 2026.

[8] “You are responsible for maintaining the confidentiality and security of your account credentials and for activity occurring through your account. You may not share your password or permit another person to access your account in violation of these Terms.”
    — [Product 1] Terms of Service, §3.2, <[address] last updated Nov 16, 2026, read 22 December 2026.

[10] “[Product 1] Code uses your [[Product 1] API key]([address] for authentication. On first run, you'll be prompted to log in via your browser (OAuth).”
    — [Product 1] Code README, <[address] no date shown (main branch), read 22 December 2026.

[11] “Credentials are stored locally in `~/.[Provider]/`. Use `[Provider] auth status` to check your login state.”
    — [Product 1] Code README, <[address] no date shown (main branch), read 22 December 2026.

[12] “will maintain the confidentiality of any developer credentials or API keys we issue to you.”
    — [Product 1] API Terms, §3, <[address] last updated October 3, 2023, read 22 December 2026.

[15] “All [Product 1] API keys are associated with a user account. As a creator, you can use your own API key, meaning points will be charged to your own [Product 1] account, or you can ask users of your product to provide their [Product 1] API key, meaning points will be charged to their [Product 1] account, or use Sign in with [Product 1] to obtain a key on their behalf via OAuth.”
    — [Product 1] Creator Platform: External Application Guide, <[address] undated page, read 22 December 2026.

[16] “Your API key provides access to your [Product 1] account and point balance. Never share it publicly, commit it to version control, or expose it in client-side code.”
    — [Product 1] API: Overview, <[address] undated page, read 22 December 2026.

[17] “Store in environment variables, not in code Use different keys for development and production Rotate keys periodically Revoke compromised keys immediately from [address]”
    — [Product 1] API: Overview, <[address] undated page, read 22 December 2026.

[19] “with your [Product 1] subscription—**no need to handle multiple providers/accounts.** [Product 1] Code routes everything through the [[Product 1] API]([address] .”
    — [Product 1] Code README, <[address] no date shown (main branch), read 22 December 2026.

[20] “Configure an agent once and use its normal CLI or desktop app, or spawn one-off prompts through [Product 1].”
    — [Product 1] Code README, <[address] no date shown (main branch), read 22 December 2026.

[21] “Utilities are especially useful for scripting and CI/CD.”
    — [Product 1] Code README, <[address] no date shown (main branch), read 22 December 2026.

[22] “use [Product 1] in an automated manner except as expressly permitted by us, including by exceeding rate limits or using unauthorized bots, scripts, scraping, web harvesting, or data extraction;”
    — [Product 1] Terms of Service, §3.5, <[address] last updated Nov 16, 2026, read 22 December 2026.

[23] “we grant you a limited, non-exclusive non-transferable, non-sublicensable, revocable license to access the APIs and Documentation solely as needed to develop, integrate, and operate Your Bot on the [Product 1] platform. We reserve all rights not expressly granted and you may only access APIs and Documentation as stated herein.”
    — [Product 1] API Terms, §4, <[address] last updated October 3, 2023, read 22 December 2026.

[24] “use the Bot Query API and any data received through it solely in connection with Your Bot on [Product 1].”
    — [Product 1] API Terms, §4, <[address] last updated October 3, 2023, read 22 December 2026.

[25] “(a) use the APIs other than permitted by these Terms, the Documentation or our policies,”
    — [Product 1] API Terms, §4, <[address] last updated October 3, 2023, read 22 December 2026.

[28] “External applications exist outside the [Product 1] client UI. They connect to [Product 1] via a [Product 1] user's API key, and use the [Product 1] API to query [Product 1] bots and models on behalf of that user, spending the user's points in the process.”
    — [Product 1] Creator Platform: External Application Guide, <[address] undated page, read 22 December 2026.

[29] “Examples of possible external applications: Browser toolbars Shell scripts Alternative chat interfaces Specialized client applications like IDEs”
    — [Product 1] Creator Platform: External Application Guide, <[address] undated page, read 22 December 2026.

[33] “3. Do you have an API that I can query without having to make a bot or use the [Product 1] UI? See External Application Guide.”
    — [Product 1] Creator Platform: Frequently Asked Questions, [address] undated page, read 22 December 2026.

[34] “You can access them through the [Product 1] API, build your own applications, and create and share bots with millions of users.”
    — [Product 1] Creator Platform documentation: welcome page, [address] undated page, read 22 December 2026.

[38] “we grant you a personal, limited, revocable, non-exclusive, non-transferable, and non-sublicensable right to access and use [Product 1]”
    — [Product 1] Terms of Service, §3.1, <[address] last updated Nov 16, 2026, read 22 December 2026.

[39] “In these Terms, "you" refers both to you as an individual and to any entity you represent.”
    — [Product 1] Terms of Service, <[address] last updated Nov 16, 2026, read 22 December 2026.

[40] “Some subscriptions may be eligible to support a shared family, friend, or team account (a "shared subscription"). The shared subscription will enable a subscriber to invite a limited number of registered [Product 1] account holders (each a “group member”) to use the subscriber’s points. These Terms apply to each group member’s use of [Product 1].”
    — [Product 1] Terms of Service, §3.4, <[address] last updated Nov 16, 2026, read 22 December 2026.

[42] “Group members must be registered [Product 1] account holders”
    — Terms of Sale, §1, <[address] last updated Mar 19, 2026, read 22 December 2026.

[43] “A shared subscription enables subscribers to invite a limited number of group members to use their points, subject to [Provider]’s Terms of Service. Each group member’s point usage is unlimited (i.e. once a group member is added they can individually use up to 100% of the subscriber’s points). Group members must be registered [Product 1] account holders and won’t be eligible to purchase additional points through the subscriber’s account if the subscriber’s points run out. Only the subscriber will be able to purchase additional points. The subscriber will have access to group members’ aggregate usage behavior and may remove a group member at any time.”
    — Terms of Sale, <[address] last updated Mar 19, 2026, read 22 December 2026.

[47] “Except as permitted by the Terms of Service and Participating Creators, you may not sell, rent, sub-license, or lend Purchases or Subscriptions.”
    — Terms of Sale, §1, <[address] last updated Mar 19, 2026, read 22 December 2026.

[50] “modify, create derivative works, copy, reproduce, redistribute, rent, lease, sell, syndicate or otherwise provide access to the APIs;”
    — [Product 1] API Terms, §4, <[address] last updated October 3, 2023, read 22 December 2026.

[53] “As a creator, you can use your own API key, meaning points will be charged to your own [Product 1] account, or you can ask users of your product to provide their [Product 1] API key, meaning points will be charged to their [Product 1] account, or use Sign in with [Product 1] to obtain a key on their behalf via OAuth.”
    — [Product 1] Creator Platform: External Application Guide, <[address] undated page, read 22 December 2026.

[60] “exceed any API rate, call, or other usage limits we set in our sole discretion (including as set forth in the Documentation) or that we believe constitutes excessive or abusive usage.”
    — [Product 1] API Terms, §4, <[address] last updated October 3, 2023, read 22 December 2026.

[61] “Requests are rate-limited to 500 requests per minute per user.”
    — [Product 1] Creator Platform: External Application Guide, <[address] undated page, read 22 December 2026.

[66] “You may use [Product 1] for a variety of purposes, including learning, writing, translation, programming, entertainment, communication, and play.”
    — [Product 1] Terms of Service, §1, <[address] last updated Nov 16, 2026, read 22 December 2026.

[68] “Do not share, solicit, or expose another person’s private or sensitive information without authorization, including contact information, precise location, financial information, account credentials, or other information that could facilitate harassment, fraud, or physical harm.”
    — [Product 1] and Joiner Acceptable Use Policy, §3, <[address] effective Nov 16, 2026, read 22 December 2026.

[71] “Do not post or share content that infringes or misappropriates another person’s intellectual-property, privacy, publicity, or other legal rights.”
    — [Product 1] and Joiner Acceptable Use Policy, §7, <[address] effective Nov 16, 2026, read 22 December 2026.

[75] “misrepresent AI-generated content as human-generated where doing so would be deceptive, or impersonate another person or entity in a misleading or harmful manner; or”
    — [Product 1] Terms of Service, §3.5, <[address] last updated Nov 16, 2026, read 22 December 2026.

[77] “Do not misrepresent AI-generated content as human generated content, impersonate a human, conceal the automated nature of the interaction, or otherwise use [Product 1] in a manner that deceives a user into believing they are communicating with a natural person.”
    — [Product 1] and Joiner Acceptable Use Policy, [address] effective Nov 16, 2026, read 22 December 2026.

## Packet P30

Kinds of account: Free / Build / Max; Business / Enterprise

[3] “Licensee will, and will cause its Authorized Users to, comply with the applicable acceptable use policy from each third-party large language model or artificial intelligence provider (“LLM Provider”) it uses in connection with the Services, as made available by [Provider] or such LLM Provider to Licensee.”
    — [Provider] product and services license agreement, [address] last modified December 1, 2026; read 22 December 2026. Covers: model providers' policies.

[6] “Licensee shall require Authorized Users to maintain proper password security, and to keep their accounts confidential.”
    — [Provider] product and services license agreement, [address] last modified December 1, 2026; read 22 December 2026. Covers: care of the account.

[8] “- **Personal API key** - authenticates as you, with your visibility and access controls. Use a short expiration for ad hoc requests. - **Agent API key** - authenticates as a selected cloud agent rather than as the person who created it. Use one for unattended systems, for example an integration that submits work to a factory's foreman agent.”
    — [Provider] Platform API authentication, [address] undated page; read 22 December 2026. Covers: the kinds of key.

[9] “In the “Expiration” dropdown, choose when it expires. The default is **90 days**; for ad hoc personal keys, change it to **1 day**. […] Copy the raw API key and store it securely. **You won’t be able to see it again after closing the dialog.**”
    — Docs: Creating and managing API keys, [address] undated page; read 22 December 2026. Covers: making a key and its life.

[11] “Store keys in an environment variable or secret manager, not in source code.”
    — [Provider] Platform API authentication, [address] undated page; read 22 December 2026. Covers: where a key may be kept.

[13] “Authenticates with a [Provider] API key instead of the interactive browser login. Use it on machines that can’t open a browser, such as CI runners and remote servers. […] Prefer the `[Provider]API_KEY` environment variable, ideally populated from a secret manager.”
    — Docs: [Provider] Agent CLI (text file), [address] undated page, read 22 December 2026.

[16] “Licensee agrees that it (and its Authorized Users) will not without express written permission of [Provider]: […] (vi) use any robot, spider, scraper, data mining tool, data gathering or extraction tool, or any other automated means, to access, collect, copy or record the Services;”
    — [Provider] product and services license agreement, [address] last modified December 1, 2026; read 22 December 2026. Covers: automated means of access; listed among what the licensee will not do without written permission.

[19] “Run [Provider] cloud agents on your own infrastructure, including Docker, Kubernetes, or custom internal compute environments.”
    — Pricing and its questions, [address] no date shown; read 22 December 2026. Covers: running on the customer's servers.

[20] “Individual users can run cloud agents via the CLI or API without being part of a team. […] Run cloud agents from CI/CD pipelines * Trigger agents programmatically via API * Use personal secrets for authentication”
    — Docs: Access and identity permissions, [address] undated page; read 22 December 2026. Covers: use by command line or interface from other programs and pipelines.

[21] “* **API and SDK** — Programmatic runs from your own backend, scripts, or webhooks via the [[Provider] Platform API](/factories/api-and-sdk/).”
    — Docs: Cloud agent accounts, [address] undated page; read 22 December 2026. Covers: programs of the user's own.

[24] “In addition, to the extent that [Provider] makes the Services available via a compatible mobile or desktop device (“[Provider] Applications”), [Provider] grants to the Licensee and its Authorized Users, solely during the applicable term purchased, a non-exclusive, non-transferable, revocable license to use a compiled code copy of the [Provider] Applications on one or more mobile or desktop devices owned or leased solely by an Authorized User to exercise the rights granted in this Section, and solely in accordance with this Agreement.”
    — [Provider] product and services license agreement, [address] last modified December 1, 2026, read 22 December 2026.

[26] “The [Provider] Platform API lets you run and manage cloud agents from CI/CD pipelines, backend services, scripts, or custom tooling without the [Provider] desktop app.”
    — Docs: full text (text of the page /factories/api-and-sdk/quickstart/), [address] undated page, read 22 December 2026.

[27] “The API lets scripts, CI jobs, and internal services submit work and inspect its results without the desktop app.”
    — Docs: Automation Platform (text file), [address] undated page, read 22 December 2026.

[30] “Use an API key when the environment must authenticate on its own, such as CI pipelines, headless servers, VMs, Codespaces, or containers. API keys let the CLI authenticate non-interactively.”
    — Docs: [Provider] Agent CLI (text file), [address] undated page, read 22 December 2026.

[31] “Your credentials will be stored securely for future CLI use. Interactive login works on both **local** and **remote** machines, and does not require API keys.”
    — Docs: [Provider] Agent CLI (text file), [address] undated page, read 22 December 2026.

[32] “On a remote or browser-less machine, the CLI can’t launch a browser, but the sign-in screen still shows the verification URL and code. 1. Open the displayed URL in a browser on any device, including another machine. 2. Enter the code shown in the CLI. 3. Return to the CLI. It proceeds automatically once the sign-in is approved.”
    — Docs: [Provider] Agent CLI (text file), [address] undated page, read 22 December 2026.

[33] “With unmanaged execution, **you orchestrate agent runs** by invoking `oz agent run` directly from your existing CI pipelines, Kubernetes pods, VMs, or dev boxes. The agent runs on whatever host the command is executed from; [Provider] tracks the session for you but does not start or stop agents. […] Unmanaged works on any platform [Provider] supports (Linux, macOS, Windows) with no dependency on Docker or any other sandboxing platform.”
    — Docs: full text (text of the page /platform/unmanaged-execution/), [address] undated page, read 22 December 2026.

[34] “Agents run on [Provider]-hosted infrastructure Cannot use integrations (Slack, Linear, Jira, [Other company]) or self-hosted agents”
    — Docs: Access and identity permissions, [address] undated page, read 22 December 2026.

[36] “Self-hosted execution is available exclusively on [Provider]’s **Enterprise** plan.”
    — Docs: full text (text of the page /enterprise/enterprise-features/architecture-and-deployment/), [address] undated page, read 22 December 2026.

[41] ““Authorized User” means any individual (in each case to the extent that Licensee’s license includes, and Licensee pays for, such individual) who is authorized to access the Product, Documentation or Services and exercise the rights licensed by Licensee. Each Authorized User must use a unique identity to access and use the Product unless otherwise licensed, and may access the Services only to the extent licensed by Licensee.”
    — [Provider] product and services license agreement, [address] last modified December 1, 2026; read 22 December 2026. Covers: who may use an account; one identity for each user.

[48] “Subject to and in consideration of timely payment by the Licensee of the license fees hereunder, and of Licensee’s compliance with the other terms and conditions of this Agreement, [Provider] hereby grants to the Licensee and its Authorized Users, solely during the applicable term purchased, a royalty free, limited, personal, non-exclusive, non-transferable (except as otherwise expressly allowed by this Agreement) license to: (i) access (via the Internet address provided to Licensee by [Provider]), download and use the Product solely from [address] for the number of Authorized Users for which Licensee has a current Subscription, and subject to (a) Section 1.3 of this Agreement and (b) any limitations provided for on [Provider]’s product pricing page located at [address] initially effective as of the Effective Date of this Agreement and subsequently as in effect on each renewal date; and (ii) use the Documentation, training materials or other materials supplied by [Provider] to enable such licensed rights.”
    — [Provider] product and services license agreement, [address] last modified December 1, 2026, read 22 December 2026.

[50] “Licensee agrees that it (and its Authorized Users) will not without express written permission of [Provider]: […] (ii) make the Services or Documentation available to, or use the Services or Documentation for the benefit of, anyone other than Licensee; (iii) assign, transfer, sell, resell, license, sublicense, distribute, rent or lease the Services or Documentation, or include any Services or Documentation in a service bureau or outsourcing offering;”
    — [Provider] product and services license agreement, [address] last modified December 1, 2026; read 22 December 2026. Covers: others, resale and service bureau; listed among what the licensee will not do without written permission.

[52] “Limited cloud agents accessCloud connected, background agents that run automatically from schedules, CI, webhooks, or integration events.”
    — Pricing and its questions, [address] no date shown; read 22 December 2026. Covers: unattended agents.

[53] “In addition, Licensee and its Authorized Users will not […] (ii) take any action that imposes, or may impose at [Provider]’s reasonable discretion, an unreasonable or disproportionately large load on the Cloud Infrastructure;”
    — [Provider] product and services license agreement, [address] last modified December 1, 2026; read 22 December 2026. Covers: load.

[54] “**Other unattended runs** - Use an agent key for a [cloud agent](/platform/agents/) on your team when requests must act as that agent rather than as you.”
    — Docs: Creating and managing API keys, [address] undated page; read 22 December 2026. Covers: which key for unattended work.

[55] “[Provider]’s Scheduled Agents let you run cloud agents automatically on a **recurring schedule**. They are designed for routine, repeatable tasks that should happen without manual intervention, such as dead code cleanup, dependency maintenance, issue triage, or periodic refactors.”
    — Docs: Scheduled Agents, [address] undated page; read 22 December 2026. Covers: scheduled runs.

[57] “[Provider] cloud agents can run unattended from schedules, team tools, CI, the [Product 1] CLI, or the API. Use them when you want an agent to keep working after you leave your terminal, react to external events, or run recurring maintenance without a human starting each run.”
    — Docs: full text (text of the page /guides/agent-workflows/how-to-run-unattended-agents/), [address] undated page, read 22 December 2026.

[63] “Licensee shall not, and shall ensure that its Authorized Users do not, transmit to [Provider] or through the Services any data subject to heightened security requirements by law, regulation or contract (for example, data subject to GLBA, FERPA, COPPA, PCI-DSS or HIPAA and their international equivalents), biometric data, or racial, ethnic, political-opinion or sexual-orientation data (“Licensee Excluded Data”).”
    — [Provider] product and services license agreement, [address] last modified December 1, 2026; read 22 December 2026. Covers: data that may not be sent, biometric and political-opinion data among it.

## Packet P31

Kinds of account: API account; Consumer account (free / Pro / Max); Enterprise Pro; [Provider] account (Computer MCP Server)

[4] “API credits are purchased separately from [Provider] Pro and Max subscriptions. A subscription does not include API credits and is not required to use the API.”
    — Docs: Projects & Billing, [address] undated page; read 22 December 2026. Covers: the subscription and the API are separate purchases.

[5] “These Terms do not govern use of the Company’s APIs (which are governed by the [Provider] API Terms of Service located here: [address] or [Provider] Enterprise (which is governed by the [Provider] Enterprise Terms and Conditions located here: [address] The [Provider] Acceptable Use Policy forms part of these Terms.”
    — [Provider] Terms of Service, opening, [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: which terms govern the consumer services, the API and Enterprise.

[6] “If you use the Services on behalf of a company or other entity then “you” includes you and that entity, and you represent and warrant that (a) you are an authorized representative of the entity with the authority to bind the entity to these Terms, and (b) you agree to these Terms on the entity’s behalf.”
    — [Provider] Terms of Service, opening, [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: use on behalf of an organization.

[19] “API keys should be treated as sensitive credentials. Store them securely and never expose them in client-side code or public repositories. […] Never hardcode API keys in your source code. Store them in environment variables or secure secret management systems.”
    — Docs: API Key Management, [address] undated page; read 22 December 2026. Covers: where a key may be kept.

[20] “**Never expose API keys in:** * Client-side JavaScript code * Mobile applications * Public repositories * Log files or error messages * URLs or query parameters”
    — Docs: API Key Management, [address] undated page; read 22 December 2026. Covers: places the page says a key must not be shown.

[23] “The Computer MCP Server authenticates with your [Provider] account over OAuth 2.1 using Authorization Code with `S256` PKCE, Dynamic Client Registration, and scope `asi:query`. No API key is needed, and [Provider] API key bearer tokens are rejected.”
    — Docs: [Provider] Computer MCP Server, [address] undated page; read 22 December 2026. Covers: sign-in token instead of a key.

[24] ““API Key” means each unique identifier or credential issued by [Provider] to Customer through the API Platform that enables Customer to use the Services. For avoidance of doubt, each API Key is [Provider]’s Confidential Information. […] “API Platform” means [Provider]’s proprietary API integration platform, intended to facilitate Customer’s connection of the Services to the Customer Applications by providing access to API Documentation, generation of API Keys, and a mechanism for the automatic payment of Fees (as defined in Section 4.1).”
    — [Provider] API Terms of Service, §1.2 and §1.3, [address] last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: the key, and that it is confidential information of the provider.

[25] “The Receiving Party agrees: (i) to protect the confidentiality of the Disclosing Party’s Confidential Information with at least the same degree of care that it utilizes with respect to its own similar confidential information but in no event less than a reasonable level of care; (ii) not to disclose or otherwise permit any other person or entity access to, in any manner, the Confidential Information, or any part thereof in any form whatsoever, except that such disclosure or access shall be permitted to employees of the Receiving Party (and, where the Receiving Party is [Provider], subcontractors and service providers as necessary for the provision of the Services) bound by confidentiality requirements obligating them to maintain the confidentiality of the confidential information of third parties in the Receiving Party’s possession with obligations of confidentiality at least as restrictive as those in this Agreement; (iii) to notify the Disclosing Party promptly and in writing of the circumstances surrounding any suspected possession, use or knowledge of the Confidential Information or any part thereof at any location or by any person or entity other than those authorized by this Agreement; and (iv) not to use the Confidential Information for any purpose other than as explicitly set forth herein.”
    — [Provider] API Terms of Service, §5.2, [address] last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: how confidential information, which includes a key (§1.2), is to be kept and who may have it.

[32] “The [Provider] Python library provides convenient access to the [Provider] REST API from any Python 3.10+ application.”
    — [Provider]-py repository README, [address] no date shown; read 22 December 2026. Covers: use from the user's own applications.

[33] “The [Provider] Computer MCP Server connects AI assistants to [[Provider] Computer]([address] a general-purpose AI agent that can complete virtually any task on your behalf. Through the Model Context Protocol, your MCP client can delegate complex, multi-step work to Computer and receive structured results. […] Computer usage is billed against your [Provider] account credits. If your balance is insufficient, Computer returns `insufficient_credits` with a link to manage billing.”
    — Docs: [Provider] Computer MCP Server, [address] undated page; read 22 December 2026. Covers: a [Provider] account used through other assistants.

[34] “Any client that supports remote MCP servers over Streamable HTTP can connect […] Redirect URIs must be `[address] or `[address] callbacks, or a callback on the server's allowlist. The server rejects other redirect URIs.”
    — Docs: [Provider] Computer MCP Server, [address] undated page; read 22 December 2026. Covers: which clients may connect.

[36] ““Customer Applications” means each software application that Customer integrates with the Services pursuant to Section 2.1. […] Subject to the terms and conditions of this Agreement and Customer’s compliance herewith, Customer may, on a non-exclusive, non-sublicensable and non-transferable basis during the term of this Agreement, (i) internally use the API Documentation solely for purposes of enabling and maintaining the integration between the Customer Applications and the Services, (ii) use the Services and the API Keys solely to submit Input (as defined in Section 2.3 below) to the Service, receive Output (as defined in Section 2.3 below) from the Service, and display such Output, in each case, solely within the Customer Applications in accordance with the API Documentation, and (iii) access and use the API Platform solely as necessary to accomplish (i) and (ii) and manage the payment of the Fees.”
    — [Provider] API Terms of Service, §1.4 and §2.1, [address] last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: use through the customer’s own applications, and its bounds.

[38] “We hereby permit you to use the Services for purposes that comply with these Terms and our Acceptable Use Policy located at [address] If any software, content or other materials owned or controlled by us are distributed to you as part of your use of the Services, we hereby grant you a personal, non-assignable, non-sublicensable, non-transferrable, and non-exclusive right and license to access and display such software, content and materials provided to you as part of the Services (and right to download a single copy of the App onto your applicable equipment or device), in each case for the sole purpose of enabling you to use the Services as permitted by these Terms.”
    — [Provider] Terms of Service, §5.1, [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: the right to use the consumer services.

[40] “In addition to our Acceptable Use Policy located at [address] you may not do any of the following in connection with your use of the Services (including Agentic Actions), unless applicable laws or regulations prohibit these restrictions or you have our written permission to do so: […] use any robot, spider, crawler, scraper, or other automatic device, process, software or query that intercepts, “mines,” scrapes, extracts, or otherwise accesses the Services to monitor, extract, copy or collect information or data from or through the Services, or engage in any manual process to do the same; […] access or use the Services in any way not expressly permitted by these Terms.”
    — [Provider] Terms of Service, §5.2(l) and (q), [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: automatic devices, processes and software, and ways not expressly permitted.

[41] “There are two ways to authenticate: * **Sign in with [Provider] (OAuth):** add the server without credentials and start sign-in from your client. In your browser, sign in to [Provider], choose the API organization to bill, and approve the connection. See the client tabs below for where to start sign-in. * **API key:** send your key as a bearer token. Use this for clients that do not support OAuth, or for server-side setups such as the [Other company] API MCP connector.”
    — Docs: [Provider] MCP Server, [address] undated page, read 22 December 2026.

[42] “Signing in uses your regular [Provider] account. During sign-in you choose which API organization the connection bills to. * **API usage only.** The connection can call the [Provider] API on behalf of that organization. It cannot create API keys, view balances, or manage the organization. * **Needs an API organization.** You must be an admin of an API organization that can pay for usage. If you do not have one, the sign-in page links you to create one in the console.”
    — Docs: [Provider] MCP Server, [address] undated page, read 22 December 2026.

[43] “Using the Model Context Protocol (MCP), you can integrate real-time web search, conversational AI, and advanced reasoning into any MCP-compatible client.”
    — Docs: [Provider] MCP Server, [address] undated page, read 22 December 2026.

[45] “If your application serves many end users through one API organization, send the `[Provider]-Safety-Identifier` header with each request. Use a stable ID that your application assigns to the end user who triggered the request.”
    — Docs: Safety Identifiers, [address] undated page; read 22 December 2026. Covers: an application with many end users.

[46] “[Provider] shall enable Customer to create one or more accounts through which personnel of Customer that Customer designates may access the API Platform (“Authorized Users”). Customer shall ensure its Authorized Users comply with all obligations and restrictions applicable to Customer set forth in this Agreement, and any violation of any obligations or restrictions by any Authorized User shall be treated as a violation by Customer hereunder. […] References to “Customer” herein shall be deemed to include Customer, Customer’s Authorized Users and end users of the Customer Applications, where applicable.”
    — [Provider] API Terms of Service, §2.2, [address] last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: personnel of a customer, and end users of its applications.

[47] “Please carefully read these Terms and Conditions (“Agreement”), which form a binding contract between the organization on whose behalf you are accessing or using the Services (“Customer”) and [Provider] AI, Inc. (“[Provider]”), before using the Services. By accessing or using the Services you agree, on behalf of Customer, that Customer is bound by this Agreement.”
    — [Provider] API Terms of Service, opening, [address] last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: the API contract is with an organization.

[48] “You must be at least 18 years old and legally an adult under the laws where you live to use the Services. If the age of adulthood where you live is higher than 18, you must meet that higher age requirement. By using the Services, you represent and warrant that you meet these requirements.”
    — [Provider] Terms of Service, §1.1, [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: age.

[49] “If any software, content or other materials owned or controlled by us are distributed to you as part of your use of the Services, we hereby grant you a personal, non-assignable, non-sublicensable, non-transferrable, and non-exclusive right and license to access and display such software, content and materials provided to you as part of the Services (and right to download a single copy of the App onto your applicable equipment or device), in each case for the sole purpose of enabling you to use the Services as permitted by these Terms.”
    — [Provider] Terms of Service, §5.1, [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: a personal licence to the software and content supplied with the consumer services.

[54] “Without this header, [Provider] and its model providers can attribute a request only to your API organization. If one of your end users violates the [[Provider] API Terms of Service]([address] or a [model provider's terms]([address] we may have to restrict your whole organization. With the header, we can block just that end user, and the rest of your traffic continues to work.”
    — Docs: Safety Identifiers, [address] undated page; read 22 December 2026. Covers: an application serving end users, and what is done on a violation.

[59] “In addition to our Acceptable Use Policy located at [address] you may not do any of the following in connection with your use of the Services (including Agentic Actions), unless applicable laws or regulations prohibit these restrictions or you have our written permission to do so: […] download, modify, copy, distribute, transmit, display, perform, reproduce, duplicate, publish, license, create derivative works from, or offer for sale any information contained on, or obtained from or through, the Services, except for temporary files that are automatically cached by your web browser for display purposes, or as otherwise expressly permitted in these Terms; […] access or use the Services to develop any products or services that compete with the Services (including to develop or train any artificial intelligence or machine learning technologies or models);”
    — [Provider] Terms of Service, §5.2(a) and (i), [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: copying, publishing or selling what is obtained from the services, and competing products.

[62] “Monitor API checks the web on a schedule. It saves the results for you to read through the API. […] The next runs follow the schedule while the monitor is active.”
    — Docs: Monitors, Overview, [address] undated page; read 22 December 2026. Covers: scheduled runs.

[63] “Set up automated rotation scripts to ensure zero downtime during the rotation process. […] Examples: "Production-Main", "Development-Testing", "CI/CD-Pipeline"”
    — Docs: API Key Management, [address] undated page; read 22 December 2026. Covers: keys for automated workflows.

[65] “[Provider] may impose request-, token- or bandwidth-based limits on the Services as set out in the API Documentation (“Rate Limits”), and may throttle, queue, or temporarily suspend Customer’s API calls to the Services if (i) Customer exceeds an applicable Rate Limit, (ii) [Provider] believes the traffic threatens the security, integrity or availability of the Service, or (iii) required to comply with applicable law. If necessary to protect the security, integrity or availability of the Services, [Provider] may impose temporarily lower Rate Limits than are reflected in the API Documentation.”
    — [Provider] API Terms of Service, §2.7, [address] last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: limits on calls.

[66] “In addition to our Acceptable Use Policy located at [address] you may not do any of the following in connection with your use of the Services (including Agentic Actions), unless applicable laws or regulations prohibit these restrictions or you have our written permission to do so: […] use automation software (bots), scripts, hacks, modifications (mods) or any other unauthorized third-party software to modify the Services, or bypass or evade usage limits or access restrictions; […] access or use the Services (including through automation) in any manner that could disable, damage, overburden, degrade or impair the Services in any way; […] use any robot, spider, crawler, scraper, or other automatic device, process, software or query that intercepts, “mines,” scrapes, extracts, or otherwise accesses the Services to monitor, extract, copy or collect information or data from or through the Services, or engage in any manual process to do the same;”
    — [Provider] Terms of Service, §5.2(d), (g) and (l), [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: automated use of the consumer services.

[67] “The Services may carry out tasks on your behalf, including but not limited to sending messages, submitting forms, making purchases, scheduling events, booking travel, or creating, changing or deleting files (“Agentic Actions”). Agentic Actions are part of the Services. When you request an Agentic Action, you authorize the Services to act on your behalf. You represent that you have the rights and authority needed to request the action and to allow access to any accounts, information, systems or payment methods involved. You are responsible for the instructions, permissions and information you provide, and for any results or consequences of Agentic Actions. […] You must provide clear instructions and use care appropriate to the task and its risks. This includes setting appropriate limits using any available controls, reviewing requests for your approval, and checking Agentic Actions and results before relying on them.”
    — [Provider] Terms of Service, §1.3, [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: agents: what is allowed, and the user’s duties.

[69] “You must not access, deploy or use the Services to conduct or facilitate any activity that poses a significant threat to individuals or society (whether or not it is expressly illegal in your jurisdiction). For example, you may not access, deploy or use the Services to: […] Make high-risk or consequential automated decisions or use Outputs to make high-risk or consequential decisions about individuals that materially impact them without human oversight.”
    — [Provider] Acceptable Use Policy, §2, item 5, [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: automated decisions about individuals.

[72] “Before using or sharing Output, you must take reasonable steps to check its accuracy and suitability for your permitted purpose, using appropriate human review and reliable sources. Take particular care with factual statements about a person. You must not knowingly present materially inaccurate Output about a person as fact. If you identify a material factual error in Output you have used or shared, you must take reasonable steps to correct it and limit further harm.”
    — [Provider] Terms of Service, §1.2(c), [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: statements about real people, checking and correction.

[73] “You may not misrepresent the source of any Output or the fact that it was generated by artificial intelligence.”
    — [Provider] Terms of Service, §1.2(b), [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: saying that output came from AI.

[74] “You must not access, deploy or use the Services to conduct or facilitate any activity that is unlawful, fraudulent, or that violates the rights of others. For example, you may not access, deploy or use the Services to: […] Compromise the privacy of others (e.g., collecting, disclosing or otherwise processing personal data without complying with applicable legal requirements); […] Discriminate unlawfully against an individual or group, including by using protected characteristics, or other information as a substitute for those characteristics, in a way that violates applicable law.”
    — [Provider] Acceptable Use Policy, §1, items 2 and 5, [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: personal data and discrimination.

[75] “You must not access, deploy or use the Services to conduct or facilitate any activity that poses a significant threat to individuals or society (whether or not it is expressly illegal in your jurisdiction). For example, you may not access, deploy or use the Services to: […] Submit, create, compile, store or distribute disinformation or manipulative content; harassing, hateful, threatening, abusive or defamatory content; pornographic, exploitative or excessively violent content; content promoting self-harm or disordered eating; unsolicited advertising or promotional materials; or unauthorized collections of personal data. […] Create content that you subsequently claim was created solely by humans, or otherwise misrepresent the provenance of information or content;”
    — [Provider] Acceptable Use Policy, §2, items 1 and 2, [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: defamation, collections of personal data, and provenance.

[76] “You must not access, deploy or use the Services to conduct or facilitate any activity that poses a significant threat to individuals or society (whether or not it is expressly illegal in your jurisdiction). For example, you may not access, deploy or use the Services to: […] Facilitate or engage in real-money gambling, payday lending, political campaigning, lobbying, academic dishonesty or self-harm;”
    — [Provider] Acceptable Use Policy, §2, item 3, [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: political campaigning and lobbying.

[77] “You must not access, deploy or use the Services to conduct or facilitate any activity that poses a significant threat to individuals or society (whether or not it is expressly illegal in your jurisdiction). For example, you may not access, deploy or use the Services to: […] or medical, financial, tax, legal or other services that would typically require specialized credentials or licensing without appropriate professional oversight; […] Make high-risk or consequential automated decisions or use Outputs to make high-risk or consequential decisions about individuals that materially impact them without human oversight. High-risk or consequential decisions include those regarding education, employment, medicine, healthcare, law, finances or credit, housing, insurance, essential government services or public benefits, or where errors could be dangerous (e.g., decisions related to the management of critical infrastructure or safety components of products);”
    — [Provider] Acceptable Use Policy, §2, items 4 and 5, [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: legal and other professional services, and decisions about individuals.

[79] “[Provider], in its sole discretion, may grant exceptions to this Policy for educational, documentary, scientific, or artistic purposes, or where harms are outweighed by substantial benefits to the public.”
    — [Provider] Acceptable Use Policy, §5, [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: exceptions to the policy.

[80] “In addition to our Acceptable Use Policy located at [address] you may not do any of the following in connection with your use of the Services (including Agentic Actions), unless applicable laws or regulations prohibit these restrictions or you have our written permission to do so: […] submit, transmit, display, perform, post or store any content that is unlawful, defamatory, obscene, excessively violent, pornographic, invasive of privacy or publicity rights, harassing, abusive, hateful, or cruel, or otherwise use the Services in a manner that is obscene, excessively violent, harassing, hateful, cruel, abusive, pornographic, inciting, organizing, promoting or facilitating violence or criminal activities;”
    — [Provider] Terms of Service, §5.2(n), [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: defamatory content, privacy and publicity rights.

[81] “As between [Provider] and Customer, and to the extent permitted by applicable law, Customer (i) retains all ownership rights in Input and (ii) owns all Output. [Provider] asserts no ownership rights in any Output and, to the extent it obtains any such rights by operation of law or otherwise, hereby assigns such rights to Customer.”
    — [Provider] API Terms of Service, §2.3.1, [address] last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: who owns input and output.

[82] “CUSTOMER IS RESPONSIBLE FOR VERIFYING THE ACCURACY OF OUTPUTS, INCLUDING BY REVIEWING SOURCES CITED IN OR IN CONNECTION WITH OUTPUTS, AND SHOULD NOT RELY ON THE SERVICES OR ANY OUTPUT FOR ADVICE OF ANY KIND, INCLUDING MEDICAL, LEGAL, INVESTMENT, FINANCIAL OR OTHER PROFESSIONAL ADVICE. ANY OUTPUT IS NOT A SUBSTITUTE FOR ADVICE FROM A QUALIFIED PROFESSIONAL.”
    — [Provider] API Terms of Service, §8.2 (in capitals in the document), [address] last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: checking output, and legal advice.

[85] “Customer may not use the Services to create, receive, maintain, transmit, or otherwise process any information that includes or constitutes “Protected Health Information”, as defined under the HIPAA Privacy Rule (45 C.F.R. Section 160.103), unless Customer and [Provider] have executed a Business Associate Agreement.”
    — [Provider] API Terms of Service, §6.2, [address] last updated January 23, 2026; copy supplied by a person on 22 December 2026. Covers: protected health information.

[119] “Compatible MCP clients read that metadata document to register a client and open your browser to sign in.”
    — Docs: [Provider] Computer MCP Server, [address] undated page; read 22 December 2026. Covers: a client registers itself; no key is needed.

[125] “In addition to our Acceptable Use Policy located at [address] you may not do any of the following in connection with your use of the Services (including Agentic Actions), unless applicable laws or regulations prohibit these restrictions or you have our written permission to do so:”
    — [Provider] Terms of Service, §5.2, [address] effective January 1, 2027 (not yet in effect on 22 December 2026; see A); copy supplied by a person on 22 December 2026. Covers: written permission lifts the restrictions listed in §5.2.

Not read, by the collector's notes:
Note: - Documents located by address and not read: [address] and the others listed in L. Effective dates: not read.
Note: - Enterprise Pro: not read: [Provider] Enterprise Terms and Conditions and the enterprise product terms were not supplied (see L).
Note: - Enterprise Pro: not read: [Provider] Enterprise Terms and Conditions and the enterprise product terms were not supplied (see L).
Note: - Enterprise Pro: not read: [Provider] Enterprise Terms and Conditions and the enterprise product terms were not supplied (see L).

## Packet P32

Kinds of account: Individual subscription; Business subscription / Enterprise; API account

[9] “Sign in with [Product 1] for subscription access […] Sign in with an API key for usage-based access […] The [Product 1] desktop app, [Product 4] CLI, and IDE extension support both sign-in methods for local work. [Product 4] cloud requires signing in with [Product 1].”
    — Authentication ([Product 4] and [Product 1] clients), [address] undated page, read 22 December 2026. The two sign-in methods.

[12] “[Product 4] caches login details locally in a plaintext file at ~/.[Product 5]/auth.json or in your OS-specific credential store.”
    — Authentication ([Product 4] and [Product 1] clients), [address] undated page, read 22 December 2026. Where the credential is kept.

[13] “If you use file-based storage, treat ~/.[Product 5]/auth.json like a password: it contains access tokens. Don’t commit it, paste it into tickets, or share it in chat.”
    — Authentication ([Product 4] and [Product 1] clients), [address] undated page, read 22 December 2026. Limits on where the file may go.

[14] “If you can complete the login flow on a machine with a browser, you can copy your cached credentials to the headless machine.”
    — Authentication ([Product 4] and [Product 1] clients), [address] undated page, read 22 December 2026. Moving the credential to another machine.

[19] “Choose a finite validity window, such as 7, 30, 60, or 90 days. Scoped personal access tokens must expire. An earlier [Product 4]-only dialog can offer **No expiration**; avoid that option unless your organization approves it and rotates the token on a defined schedule.”
    — Access tokens, [address] undated page, read 22 December 2026. Lifetime.

[20] “Treat the token like any other automation secret: store it in a secret manager, keep it out of logs, and rotate it according to your organization's policy.”
    — Access tokens, [address] undated page, read 22 December 2026. Where it may be kept.

[22] “Keep account information and Authentication Tokens secure. Any persistent storage of Authentication Tokens must be local and under the user’s control, not in a remote or managed environment.”
    — Sign in with [Product 1] Terms, [address] effective November 4, 2026, read 22 December 2026. Where an application may keep tokens.

[23] “Keep access, refresh, and retained ID tokens in protected local or self-hosted runtime storage. Keep tokens out of browser storage, source control, logs, analytics, and support transcripts.”
    — Sign in with [Product 1] developer documentation (combined file), [address] undated, read 22 December 2026. Storage guidance for the same tokens.

[26] “A user-owned key acts with its owner's access. Don't share one developer's key across a team or use that person's identity as the permanent identity of a production application.”
    — API keys and service accounts, [address] undated page, read 22 December 2026. User-owned keys.

[27] “The API returns the full value of a service-account key only when you create the key. Store it in your secret manager and provide it to the workload on the server. Keep secret keys out of browser code, mobile apps, source control, logs, and customer-facing responses.”
    — API keys and service accounts, [address] undated page, read 22 December 2026. Service-account keys: storage.

[29] “Use one auth.json per runner or per serialized workflow stream. Do not share the same file across concurrent jobs or multiple machines. Do not overwrite a persistent runner’s refreshed file from the original seed on every run. Do not store auth.json in the repository, logs, or public artifact storage.”
    — Maintain [Product 4] account auth in CI/CD (advanced), [address] undated page, read 22 December 2026.

[30] “[Product 5] login --with-access-token stores an agent identity credential in [Product 4] CLI auth storage. If you prefer not to persist credentials on the machine, use the [Provider]ACCESS_TOKEN environment variable instead.”
    — Access tokens, [address] undated page, read 22 December 2026.

[32] “Use a service account for an application or automation that should have its own permissions and lifecycle.”
    — API keys and service accounts, [address] undated page, read 22 December 2026.

[33] “There are a variety of products available for safely managing secret API keys. These tools allow you to control access to your keys and improve your overall data security. In the event of a data breach to your application, your key(s) would not be compromised, as they would be encrypted and managed in a completely separate location. For teams deploying their applications into production, we recommend you consider one of these services.”
    — Best practices for API key safety, [address] "Updated: 7 days ago", read 22 December 2026.

[35] “Do not share passwords, API keys, access or refresh tokens, or local files containing sign-in credentials.”
    — Using your [Product 1] plan in other apps and sites, [address] "Updated: 3 days ago", read 22 December 2026.

[36] “Automatically or programmatically extract data or Output (defined below).”
    — Terms of Use, [address] effective January 1, 2026, read 22 December 2026. Individual subscriptions; item in the list introduced by "For example, you may not:".

[40] “Supported open-source tools remain available to all [Product 1] users.”
    — Using your [Product 1] plan in other apps and sites, [address] "Updated: 3 days ago", read 22 December 2026. Open-source tools.

[41] “Requests must originate from the user’s local runtime or a remote runtime only that user controls.”
    — Sign in with [Product 1] Terms, [address] effective November 4, 2026, read 22 December 2026. Requirement on an application using the [Product 1] plan scope.

[42] “Use the user’s plan only for the application they connected. Do not provide general-purpose API access for other tools or unrelated requests.”
    — Sign in with [Product 1] Terms, [address] effective November 4, 2026, read 22 December 2026. Requirement on an application using the [Product 1] plan scope.

[43] “Users must be able to use their [Product 1] plan through [Provider] without paying you or upgrading to a paid version of your application.”
    — Sign in with [Product 1] Terms, [address] effective November 4, 2026, read 22 December 2026. Requirement on an application using the [Product 1] plan scope.

[46] “These docs explain [Product 1] plan usage for open-source and locally hosted apps. If you’re interested in offering it in a paid or remotely hosted app, complete the [interest form]([address]”
    — Sign in with [Product 1] developer documentation (combined file), [address] undated, read 22 December 2026. Which apps the documented route covers.

[47] “This includes the right to use [Provider]’s API to integrate the Services into Customer Applications and to make Customer Applications available to End Users.”
    — [Provider] Services Agreement, [address] effective January 1, 2026, read 22 December 2026. API account.

[51] “Create your own agent that can engage with [Product 4] to perform complex engineering tasks […] Build [Product 4] into your own internal tools and workflows […] Integrate [Product 4] within your own application”
    — [Product 4] SDK, [address] undated page, read 22 December 2026. [Product 4] SDK; items under "Use the SDK when you need to:".

[55] “Any persistent storage of Authentication Tokens must be local and under the user’s control, not in a remote or managed environment.”
    — Sign in with [Product 1] Terms, [address] effective November 4, 2026, read 22 December 2026. Subscription tokens held by an application.

[56] “Use this guide when you run an open-source app on a remote virtual machine (VM). […] Transfer the selected registration's protected credential file to the tool's documented VM path over a secure channel such as SSH.”
    — Sign in with [Product 1] developer documentation (combined file), [address] undated, read 22 December 2026. Self-hosted virtual machines.

[57] “This is an advanced workflow for enterprise and other trusted private automation. API keys are still the recommended option for most CI/CD jobs.”
    — Maintain [Product 4] account auth in CI/CD (advanced), [address] undated page, read 22 December 2026. [Product 1]-managed [Product 4] sign-in on a private runner.

[59] “only one machine or serialized job stream will use a given `auth.json` copy”
    — Maintain [Product 4] account auth in CI/CD (advanced), [address] undated page, read 22 December 2026. Condition for the same workflow.

[60] “Requests should always be routed through your own backend server where you can keep your API key secure.”
    — Best practices for API key safety, [address] "Updated: 7 days ago", read 22 December 2026. API account.

[61] “Don’t expose [Product 4] execution in untrusted or public environments.”
    — Authentication ([Product 4] and [Product 1] clients), [address] undated page, read 22 December 2026. API-key sign-in in [Product 4].

[62] “If you’ve built a local or open-source application using [Product 4] app-server authentication, you can continue using it, though we recommend migrating to Sign in with [Product 1] so users have greater control over and visibility into their usage. […] App-server authentication has never been permitted for commercial or hosted services. […] We launched Sign in with [Product 1] to support these use cases, and we’re excited to see what you build. Join our partner waitlist here.”
    — [Product 4] App Server, [address] undated page, read 22 December 2026.

[65] “**For open-source developers:** Let users run AI workloads in your tools with their [Product 1] plan, without requiring them to provide an API key.”
    — Sign in with [Product 1] developer documentation (combined file), [address] undated page, read 22 December 2026.

[66] “An agent host is the environment where an instance of your tool runs, such as a laptop installation or a self-hosted VM. […] For example, the same user’s laptop and self-hosted VM can use one issued `client_id` for that workspace to share [Product 1] plan usage settings and limits, while each has its own host ID.”
    — Sign in with [Product 1] developer documentation (combined file), [address] undated page, read 22 December 2026.

[69] “If you are signing in to [Product 1] with the [Product 4] CLI, there are some situations where the browser-based login UI may not work: You’re running the CLI in a remote or headless environment. […] In these situations, prefer device code authentication (beta). In the interactive login UI, choose Sign in with Device Code, or run [Product 5] login --device-auth directly.”
    — Authentication ([Product 4] and [Product 1] clients), [address] undated page, read 22 December 2026.

[70] “The right way to authenticate automation is with an API key. Use this guide only if you specifically need to run the workflow as your [Product 4] account.”
    — Maintain [Product 4] account auth in CI/CD (advanced), [address] undated page, read 22 December 2026.

[72] “Some [Provider] Services may involve Customer downloading and installing software, packages, code, containers, or other modules that are delivered as source code, object code, data, and/or other works (“Licensed Materials”) on local machines, private cloud infrastructure, or other customer-managed systems (“Customer Systems”). […] [Provider] hereby grants to Customer during the Term a limited non-exclusive license to copy, install, and use the Licensed Materials solely on Customer Systems and in accordance with the Agreement. […] You may not modify, redistribute, or sublicense the Licensed Materials.”
    — Service terms, [address] updated December 14, 2026, read 22 December 2026.

[73] “Customer will only, and will ensure that its End Users only, use APIs in accordance with the applicable documentation at [address]”
    — Service terms, [address] updated December 14, 2026, read 22 December 2026.

[75] “Signing in successfully does not mean the app has permission to use your plan. Ask your administrator to check the app’s Use [Product 1] plan permission, the saved workspace Usage in other services limit, and your workspace credit permission and available balance.”
    — Using your [Product 1] plan in other apps and sites, [address] "Updated: 3 days ago", read 22 December 2026.

[76] “You may not share your account credentials or make your account available to anyone else and are responsible for all activities that occur under your account.”
    — Terms of Use, [address] effective January 1, 2026, read 22 December 2026. Individual subscription.

[78] “Using one user’s subscription to fulfill another user’s requests.”
    — Sign in with [Product 1] Terms, [address] effective November 4, 2026, read 22 December 2026. Sign in with [Product 1]; item in the list introduced by "You must not enable or encourage:".

[79] “Another user’s activity must not trigger requests to the authenticated user’s account.”
    — Sign in with [Product 1] Terms, [address] effective November 4, 2026, read 22 December 2026. Sign in with [Product 1] plan scope.

[80] “Customer will not share Account access credentials or individual login credentials between multiple users.”
    — [Provider] Services Agreement, [address] effective January 1, 2026, read 22 December 2026. Business, enterprise and API accounts.

[81] “End User Accounts may only be provisioned to, registered for, and used by, a single End User.”
    — [Provider] Services Agreement, [address] effective January 1, 2026, read 22 December 2026. Business and enterprise seats.

[82] “End Users may include Customer’s and its Affiliate’s employees, consultants, customers, agents, representatives, students or any other person authorized by Customer to use the Services through Customer’s Account.”
    — [Provider] Services Agreement, [address] effective January 1, 2026, read 22 December 2026. Business, enterprise and API accounts: definition of End User.

[85] “Runner trust: public CI, forked pull requests, or shared machines can expose tokens to people outside your workspace. Use access tokens only on trusted runners. Shared identities: one person’s token reused across unrelated teams makes ownership and audit trails less clear. Create tokens for a specific workflow owner.”
    — Access tokens, [address] undated page, read 22 December 2026.

[87] “Customer is responsible for all activities that occur under its Account, including the activities of End Users with an End User Account or who access the Services through a Customer Application. […] “Customer Application” means Customer’s applications, products, or services that integrate with an [Provider] API.”
    — [Provider] Services Agreement, [address] effective January 1, 2026, read 22 December 2026.

[91] “This includes the right to use [Provider]’s API to integrate the Services into Customer Applications and to make Customer Applications available to End Users.”
    — [Provider] Services Agreement, [address] effective January 1, 2026, read 22 December 2026. API account.

[94] “If you operate a model-access intermediary platform or other service that enables third parties to directly access [Provider] models, you must obtain our prior review and approval. This requirement does not apply solely because an application integrates [Provider] models to power its features or functionality.”
    — Usage policies, [address] effective December 17, 2026, read 22 December 2026. All accounts.

[99] “Run as part of a pipeline (CI, pre-merge checks, scheduled jobs).”
    — Non-interactive mode, [address] undated page, read 22 December 2026. [Product 4] command line; item under "Use `[Product 5] exec` when you want [Product 4] to:".

[100] “Read this if you need to run CI/CD jobs with a [Product 4] user account instead of an API key, such as enterprise teams using [Product 1]-managed [Product 4] access on trusted runners or users who need [Product 1]/[Product 4] rate limits instead of API key usage. […] API keys are the right default for automation because they are simpler to provision and rotate.”
    — Non-interactive mode, [address] undated page, read 22 December 2026. [Product 4] command line: which credential in automation.

[101] “Requests must be for the authenticated user and arise from their activity or expressly authorized automations or background processes. Obtain express consent before background use.”
    — Sign in with [Product 1] Terms, [address] effective November 4, 2026, read 22 December 2026. Sign in with [Product 1] plan scope.

[104] “automation of high-stakes actions in sensitive areas without human review. This includes actions, decisions, transactions, submissions, and other steps that materially affect a person’s rights, safety, access to essential services, or other consequential interests in areas such as:”
    — Usage policies, [address] effective December 17, 2026, read 22 December 2026. All accounts; item in a list of uses the policy says it does not allow. The areas follow under G.

[107] “In [Product 1] Enterprise workspaces, admins can grant the access token permission so permitted members can create [Product 4] access tokens for trusted, non-interactive [Product 4] local workflows. Use an access token when automation needs [Product 1] workspace access, [Product 1]-managed [Product 4] entitlements, or enterprise workspace controls without a browser sign-in. […] Access tokens are intended for trusted scripts, schedulers, and private CI runners. For general [Provider] API calls, continue to use Platform API keys.”
    — Authentication ([Product 4] and [Product 1] clients), [address] undated page, read 22 December 2026.

[108] “They authenticate trusted non-interactive local workflows, including [Product 4] CLI and app-server-based automation, with a [Product 1] workspace identity. Use them when a script, scheduled job, or CI runner needs repeatable local access.”
    — Access tokens, [address] undated page, read 22 December 2026.

[111] “[Product 4] SDK, [Product 5] exec, and scriptable workflows | [Product 1] Plus · Available | [Product 1] Pro · Available | [Product 1] Business · Available | Enterprise / Education · Available | API Key · Available |”
    — [Product 4] pricing, [address] undated page, read 22 December 2026.

[112] “| Scheduled tasks | [Product 1] Plus · Available | [Product 1] Pro · Available | [Product 1] Business · Available | Enterprise / Education · Available | API Key · Available |”
    — [Product 4] pricing, [address] undated page, read 22 December 2026.

[113] “People are entitled to privacy. So, we don’t allow attempts to compromise the privacy of others, including to aggregate, monitor, profile, or distribute individuals’ private or sensitive information without their authorization.”
    — Usage policies, [address] effective December 17, 2026, read 22 December 2026. All accounts.

[114] “evaluation or classification of individuals based on their social behavior, personal traits, or biometric data (including social scoring, profiling, or inferring sensitive attributes)”
    — Usage policies, [address] effective December 17, 2026, read 22 December 2026. All accounts; item in the list introduced by "you may never use our services for:".

[121] “People should be able to make decisions about their lives and their communities. So we don’t allow our services to be used to manipulate or deceive people, to interfere with their exercise of human rights, to exploit people’s vulnerabilities, or to interfere with their ability to get an education or access critical services, including any use for: […] political campaigning⁠(opens in a new window), lobbying, foreign or domestic election interference, or demobilization activities”
    — Usage policies, [address] effective December 17, 2026, read 22 December 2026. All accounts.

[124] “Political campaigns, election-related entities, and advocates may use our services for responsible, human-directed work. […] Summarizing research, public records, polling, survey results, and other information for internal use […] Helping a person draft or edit remarks that will be delivered by a person, such as speeches, scripts, or talking points […] Organizing or analyzing data, such as data used for campaign operations, budgeting, policy development, and trend analysis”
    — Political campaigning restrictions, [address] "Updated: 10 days ago", read 22 December 2026. All accounts: three of the six examples under "What we allow".

[127] “You must not use any Output relating to a person for any purpose that could have a legal or material impact on that person, such as making credit, educational, employment, housing, insurance, legal, medical, or other important decisions about them.”
    — Terms of Use, [address] effective January 1, 2026, read 22 December 2026. Individual subscription.

[135] “Creators who wish to publish their first-party written content (e.g., a book, compendium of short stories) created in part with the [Provider] API are permitted to do so under the following conditions: […] The role of AI in formulating the content is clearly disclosed in a way that no reader could possibly miss, and that a typical reader would find sufficiently easy to understand.”
    — Sharing & publication policy, [address] updated November 14, 2022, read 22 December 2026. Publishing writing made in part with the API.

[136] “Represent that Output was human-generated when it was not.”
    — Terms of Use, [address] effective January 1, 2026, read 22 December 2026. Individual subscription; item in the list introduced by "For example, you may not:".

[194] “The open-source sign-in flow registers your client and issues OAuth credentials for eligible Responses API requests, without a client secret or partner API key.”
    — Sign in with [Product 1] developer documentation (combined file), [address] undated, read 22 December 2026. Open-source or locally hosted app: registration is part of the sign-in flow.

[196] “Sign in with [Product 1] is currently available to selected commercial partners through a limited trial. [Product 1] plan usage is available to all open-source partners and selected private clients.”
    — Sign in with [Product 1] developer documentation (combined file), [address] undated, read 22 December 2026. Availability by kind of application.

[201] “2022-11-09: We no longer require you to register your applications with [Provider]. Instead, we’ll be using a combination of automated and manual methods to monitor for policy violations.”
    — Usage policies, [address] effective December 17, 2026, read 22 December 2026. Changelog entry on application registration.

Not read, by the collector's notes:
Note: - Financial Services Terms: opened; they apply to [Provider]'s financial plugins and [Product 1] for Financial Services, and were not read to the end.
Note: - Advertising Terms, [Product 1] Wallet Terms, Business agents policy and Teacher Access Terms: opened, not read for this form; they cover advertisers, payments, business agents and teachers. Businesses in [Product 1] Terms, Credit Score Terms and the Health Privacy Notice: not opened.
Note: - Product documentation pages marked "Read in part" in section A (service accounts, non-interactive mode, [Product 4] SDK, [Product 4] App Server, Sign in with [Product 1] developer documentation, [Product 4] pricing) were searched for the questions of this form and not read from end to end; nothing in this file rests on their silence.

## Packet P33

Kinds of account: API account

[6] “The account service of [Provider]-[Provider]-account signs the user in through the system browser, stores the resulting grant as a credential record of the credential seam, and releases per-request account credentials to Host consumers.”
    — [Product 1]: [Provider] Account, [address] repository state of 17 December 2026, no effective date shown; read 22 December 2026.

[7] “Consumers name the destination of one request and receive the headers that request carries; they never read the stored token, choose its header, or decide which origin may receive it.”
    — [Product 1]: [Provider] Account, [address] repository state of 17 December 2026, no effective date shown; read 22 December 2026.

[9] “The API key you create through your account is a necessary credential for calling the open platform API interface. Please keep your created API key securely, prevent any form of leakage, do not share or publicly disclose your API key with others, and do not expose it in browser or other client-side code. You will be solely responsible for any fees incurred and losses caused by sharing or leaking the API key.”
    — [Provider] Open Platform Terms of Service, [address] released April 22, 2026, effective April 29, 2026; read 22 December 2026.

[11] “Safely keep your account and password and take legal responsibility for all activities under that account.”
    — [Provider] Terms of Use, [address] last update March 27, 2026; read 22 December 2026.

[12] “Integrate the [Provider] API into popular softwares.”
    — Awesome [Provider] Integrations README, [address] no effective date shown; read 22 December 2026.

[13] “Answer one task and exit; the answer goes to stdout and diagnostics to stderr.”
    — [Product 1]: CLI help, [address] repository state of 17 December 2026, no effective date shown; read 22 December 2026.

[15] “A reverse proxy in front of it owns that external leg — the public host name, TLS, and the path prefix it strips before forwarding to the listener — and --public-url tells DSH which address browsers use:”
    — [Product 1]: Publish the Web UI behind a reverse proxy, [address] repository state of 17 December 2026, no effective date shown; read 22 December 2026.

[17] “The [Provider] API is supported by many popular AI agent and coding assistant tools.”
    — [Provider] API Docs: Your First API Call, [address] undated page; read 22 December 2026.

[18] “You can integrate the capabilities of the [Provider] models into various downstream systems, applications, or functionalities for intended purposes and specific scenarios, providing services to both internal and external end users.”
    — [Provider] Open Platform Terms of Service, [address] released April 22, 2026, effective April 29, 2026; read 22 December 2026.

[19] “The API key you create through your account is a necessary credential for calling the open platform API interface. Please keep your created API key securely, prevent any form of leakage, do not share or publicly disclose your API key with others, and do not expose it in browser or other client-side code.”
    — [Provider] Open Platform Terms of Service, [address] released April 22, 2026, effective April 29, 2026; read 22 December 2026.

[23] “Once you have obtained an API key, you can access the [Provider] model using the following example scripts in the [Other company] API format.”
    — [Provider] API Docs: Your First API Call, [address] undated page, read 22 December 2026.

[24] “Serve [Product 1] SDK clients over stdio JSON-RPC.”
    — [Product 1]: CLI help, [address] undated page (repository state of 17 December 2026), read 22 December 2026.

[25] “A browser that reaches the deployment under any other authority gets 403 for every API call, however correct the proxy is, so name the browser-visible authority with `--trusted-host`; advertising it with `--public-url` is display only and does not admit it. […] Neither the advertised URL nor the fence protects the listening port itself, so restrict the port to the trusted proxy or network.”
    — [Product 1]: Publish the Web UI behind a reverse proxy, [address] undated page (repository state of 17 December 2026), read 22 December 2026.

[27] “specifically applies to your use of the application programming interface or other developer tools provided by this platform as an individual developer or on behalf of an enterprise developer (hereinafter referred to as "developer" or "you") for developing applications, services, or tools for internal organizational use or end users.”
    — [Provider] Open Platform Terms of Service, [address] released April 22, 2026, effective April 29, 2026; read 22 December 2026.

[29] “You must assume the corresponding legal responsibilities and obligations, and establish agreements with your end users regarding their rights and obligations. It is also your duty to regulate and manage the usage behavior of end users.”
    — [Provider] Open Platform Terms of Service, [address] released April 22, 2026, effective April 29, 2026; read 22 December 2026.

[34] “Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:”
    — [Product 1] LICENSE, [address] repository state of 17 December 2026, no effective date shown; read 22 December 2026.

[41] “you should procure that both of you and your end users comply with the requirements of the "[Provider] Terms of Use" (especially regarding user conduct norms)”
    — [Provider] Open Platform Terms of Service, [address] released April 22, 2026, effective April 29, 2026; read 22 December 2026.

[43] “You shall clearly disclose to your end users that the Output content is generated by AI, and may contain errors or omissions and are for reference only.”
    — [Provider] Open Platform Terms of Service, [address] released April 22, 2026, effective April 29, 2026; read 22 December 2026.

[46] “You acknowledge and agree that you (a) shall procure and guarantee that you and your end users shall adhere to principles of voluntariness, equality, fairness, and good faith, without violating any applicable law, not using this service to infringe upon the legitimate rights and interests of others or to seek improper gains, and not disrupting the normal order of the internet platform; (b) shall be jointly and severally liable for any losses and damaged caused to us arising out of or relating to end users' breach of the Section 7.1 (a). (c) to the extent permitted by applicanble law, in the event any disputes arises between you and any end users, such disputes shall be solely resolved between you and such end users, and you shall release [Provider] from any and all such disputes.”
    — [Provider] Open Platform Terms of Service, [address] released April 22, 2026, effective April 29, 2026, read 22 December 2026.

[47] “Each reminder repeats by its rule and delivers its instruction to an existing conversation, to one new conversation, or to a new conversation at every occurrence.”
    — [Product 1]: Schedule reminders, [address] repository state of 17 December 2026, no effective date shown; read 22 December 2026.

[54] “--approval-policy <policy> set approval behavior after selecting the permission preset (choices: "ask", "never")”
    — [Product 1]: CLI help, [address] undated page (repository state of 17 December 2026), read 22 December 2026.

[55] “While the Host runs, it restores or creates the target Session when a reminder becomes due and queues a follow-up without interrupting current work. Restarting checks stored tasks and sends an overdue one-shot or only the latest missed occurrence of each recurring task. Closing the Host stops scheduling until it starts again.”
    — [Product 1]: Schedule reminders, [address] undated page (repository state of 17 December 2026), read 22 December 2026.

[56] “You may apply the Inputs and Outputs of the Services to a wide range of use cases, including personal use, academic research, derivative product development, training other models (such as model distillation), etc.”
    — [Provider] Open Platform Terms of Service, [address] released April 22, 2026, effective April 29, 2026; read 22 December 2026.

[57] “You will not use the Services to generate, express or promote content or a chatbot that: (1) is hateful, defamatory, offensive, abusive, tortious or vulgar; (2) is deliberately designed to provoke or antagonize another or is bullying or trolling another; (3) may harass, intimidate, threaten, harm, hurt, scare, distress, embarrass or upset another;”
    — [Provider] Terms of Use, [address] last update March 27, 2026; read 22 December 2026.

[59] “Given that the Outputs may contain incorrect, incomplete or inaccurate content, if you use the Outputs for any purpose that could have a legal or material impact on natural persons, such as making credit, educational, employment, housing, insurance, legal, medical, or other important decisions about them, such Outputs shall undergo human reviews; and you shall be solely and independently liable for the corresponding liabilities.”
    — [Provider] Terms of Use, [address] last update March 27, 2026; read 22 December 2026.

[61] “In particular, when using this Service to consult on medical, legal, financial, and other professional issues, the Output does not constitute any advice or commitment, nor does it represent opinions in any professional field. The Output of our Services shall not form the basis for further actions or omissions.”
    — [Provider] Open Platform Terms of Service, [address] released April 22, 2026, effective April 29, 2026; read 22 December 2026.

[62] “If you publish or disseminate outputs generated by the Services, you must: (1) proactively verify the authenticity and accuracy of the output content to avoid spreading false information; (2) clearly indicate that the output content is generated by artificial intelligence, to alert the public to the synthetic nature of the content; (3) avoid publishing and disseminating any output content that violates the usage specifications of these Terms.”
    — [Provider] Terms of Use, [address] last update March 27, 2026; read 22 December 2026.

[63] “The Services are not designed or intended to process sensitive Personal Data (e.g., personal data revealing racial or ethnic origin, religious beliefs, health, sexuality, citizenship, immigration status, genetic or biometric data, personal data of children, precise geolocation or criminal membership). We do not ask for, and you should not provide sensitive Personal Data to the Services, whether about yourself or other individuals.”
    — [Provider] Privacy Policy, [address] last update Feb 10, 2026; read 22 December 2026.

## Packet P34

Kinds of account: [Product 7] individual plans: Free / Pro / Pro+ / Max; [Product 7] Business / [Product 7] Enterprise; API account ([Product 6] / Foundry)

[1] “For [Product 3] Business and [Product 7] Enterprise license holders who purchase directly from [Product 8], your use of [Product 3] is governed by the [Product 8] Generative AI Services Terms. […] If you purchase through [Provider], your use of [Product 3] is governed by [Provider]'s Product Terms. […] For all other [Product 3] users, your use of [Product 3] is governed by Section J (AI Features) of the [Product 8] Terms of Service.”
    — [Product 8] Terms for Additional Products and Features, [address] effective August 27, 2026, read 22 December 2026. [Product 7], by kind of account.

[9] “Recommended for CI/CD pipelines, containers, and non-interactive environments. You set a supported token as an environment variable ([Product 7]_[Product 8]_TOKEN, GH_TOKEN, or [Product 8]_TOKEN), and the CLI uses it automatically without prompting.”
    — Authenticating [Product 3] CLI, [address] undated page, read 22 December 2026. Token set in the environment.

[10] “Must be owned by your personal account (not an organization) with the [Product 7] Requests account permission”
    — Authenticating [Product 3] CLI, [address] undated page, read 22 December 2026. Fine-grained personal access token.

[12] “By default, the CLI stores your OAuth token in your operating system's keychain under the service name [Product 7]-cli […] the CLI prompts you to store the token in a plaintext configuration file, by default at ~/.[Product 7]/config.json.”
    — Authenticating [Product 3] CLI, [address] undated page, read 22 December 2026. Where the credential is kept. The second passage applies "if the system keychain is unavailable".

[14] “Your application is responsible for token storage, refresh, and expiration handling. The SDK uses whatever token you provide—it doesn't manage the OAuth lifecycle.”
    — [Product 7] SDK: [Product 8] OAuth setup, [address] undated page, read 22 December 2026. [Product 7] SDK: who stores and renews a user's token.

[16] “You are responsible for maintaining the security of your Account and password.”
    — [Product 8] Terms of Service, [address] effective April 27, 2026, read 22 December 2026. [Product 8] account.

[18] “Foundry supports two authentication methods: [Provider] [Provider] ID and API keys. […] Use [Provider] [Provider] ID for production workloads to enable conditional access, managed identities, and least privilege RBAC. API keys are convenient for quick evaluation but provide coarse-grained access.”
    — Authentication and authorization in [Product 1], [address] undated page, read 22 December 2026. The two credentials.

[19] “API keys are static secrets scoped to a Foundry resource. […] Can't express user identity, is difficult to scope granularly, and is harder to audit. Generally not accepted by enterprise production workloads and not recommended by [Provider].”
    — Authentication and authorization in [Product 1], [address] undated page, read 22 December 2026. API key: nature and limitations stated.

[20] “Implement robust security and access control measures, including protecting the [Provider] AI Service resource permissions and having strong user authentication mechanisms.”
    — [Provider] Enterprise AI Services Code of Conduct, [address] version 4.0, May 1, 2026, read 22 December 2026. Requirement on customers' applications.

[21] “You are responsible for maintaining the confidentiality of any non-public authentication credentials associated with your use of the Online Services. You must promptly notify our customer support team about any possible misuse of your accounts or authentication credentials or any security incident related to the Online Services.”
    — [Provider] Online Subscription Agreement, [address] last updated March 2019, read 22 December 2026. [Product 9] account: credentials.

[23] “The recommended option is listed first, and depends on your environment: the browser flow on a local terminal, or the device code flow in a remote or headless environment.”
    — Authenticating [Product 3] CLI, [address] undated page, read 22 December 2026.

[24] “If the system keychain is unavailable—for example, on a headless Linux server without an accessible Secret Service keyring—the CLI prompts you to store the token in a plaintext configuration file, by default at ~/.[Product 7]/config.json.”
    — Authenticating [Product 3] CLI, [address] undated page, read 22 December 2026.

[25] “For multi-user server mode, configure SDK clients with mode: "empty", pass user credentials per session, and explicitly allow tools for each session.”
    — [Product 7] SDK: Backend services setup, [address] undated page, read 22 December 2026.

[26] “Prefer a rotating provider for short-lived credentials; use a static gitHubToken only when rotation is unnecessary.”
    — [Product 7] SDK: Multi-tenancy and server deployments, [address] undated page, read 22 December 2026.

[28] “Use an OAuth [Product 8] App to authenticate users through your application and pass their credentials to the SDK. This enables your application to make [Product 7] API requests on behalf of users who authorize your app.”
    — [Product 7] SDK: Authentication, [address] undated page, read 22 December 2026. [Product 7], any plan, through an application using the [Product 7] SDK.

[29] “[Product 7] requests are made on behalf of each authenticated user, using their [Product 7] subscription. […] [Product 7] usage is billed to each user's subscription”
    — [Product 7] SDK: [Product 8] OAuth setup, [address] undated page, read 22 December 2026. [Product 7] subscriptions in another application.

[32] “Customer may create and maintain a Customer Solution. Despite anything to the contrary in Customer’s licensing agreement, Customer may permit third parties to access and use the [Product 2] Services solely in connection with the use of that Customer Solution.”
    — [Provider] Product Terms: [Product 2], [address] no effective date captured, read 22 December 2026. [Product 9], including [Product 6] / Foundry.

[37] “Customer is responsible for the design, development and use of any application or AI agent it creates using or for use with [Provider] AI Services, including complying with any legal, regulatory, or licensing requirements applicable to the resulting application or AI agent or its use.”
    — [Provider] Product Terms: Universal License Terms for Online Services, [address] no effective date captured, read 22 December 2026. Applications and agents a customer builds with [Provider] AI Services.

[41] “[Product 3] CLI has two user interfaces: interactive and programmatic.”
    — About [Product 3] CLI, [address] undated page, read 22 December 2026. [Product 7] CLI.

[43] “Run the [Product 7] SDK in server-side applications—APIs, web backends, microservices, and background workers. The CLI runs as a headless server that your backend code connects to over the network.”
    — [Product 7] SDK: Backend services setup, [address] undated page, read 22 December 2026. [Product 7] SDK on a server.

[44] “Multi-user server mode means running the [Product 7] SDK from backend code that serves more than one human, tenant, workspace, or integration account. […] A multi-user SaaS product that embeds [Product 7]-powered agents […] Any server that handles concurrent users, workspaces, tenants, or requests”
    — [Product 7] SDK: Multi-tenancy and server deployments, [address] undated page, read 22 December 2026. [Product 7] SDK on a server for several users; the later passages are items under "Use this guide when you are building:".

[45] “Do not use the default mode: "[Product 7]-cli" for shared servers.”
    — [Product 7] SDK: Multi-tenancy and server deployments, [address] undated page, read 22 December 2026. [Product 7] SDK on a server for several users.

[46] “Use a short-lived installation access token when a service needs to make [Product 7] requests on behalf of an organization without a user's credentials.”
    — [Product 7] SDK: Server-to-server authentication, [address] undated page, read 22 December 2026. Organization account on a server.

[49] “ACP (the Agent Client Protocol) is an open standard for interacting with AI agents. It allows you to use [Product 7] CLI as an agent in any third-party tools, IDEs, or automation systems that support this protocol.”
    — About [Product 3] CLI, [address] undated page, read 22 December 2026.

[50] “You can mitigate the risks associated with using the automatic approval options by running [Product 7] CLI in a sandboxed environment. […] Alternatively, you can run [Product 7] CLI in a virtual machine, container, or dedicated system with tightly controlled permissions and network access.”
    — About [Product 3] CLI, [address] undated page, read 22 December 2026.

[51] “You need the strongest isolation boundary or separate process credentials per user.”
    — [Product 7] SDK: Multi-tenancy and server deployments; row "Pattern 1: isolated CLI per user", column "Use when", [address] undated page, read 22 December 2026.

[52] “Your login may only be used by one person — i.e., a single login may not be shared by multiple people. A paid Organization may only provide access to as many Personal Accounts as your subscription allows.”
    — [Product 8] Terms of Service, [address] effective April 27, 2026, read 22 December 2026. [Product 8] accounts.

[56] “Made for organizations and enterprises, this plan offers centralized management and [Product 7] policy control for organization members.”
    — Plans for [Product 3], [address] undated page, read 22 December 2026. [Product 7] Business.

[57] “Each user needs an active [Product 7] subscription”
    — [Product 7] SDK: [Product 8] OAuth setup, [address] undated page, read 22 December 2026. End users of an application built on the [Product 7] SDK with [Product 8] sign-in; row "[Product 7] subscription required" under "Limitations".

[63] “Customer will control access to, and use of, the Products by End Users and is responsible for any use of the Products that does not comply with this Agreement.”
    — [Provider] Customer Agreement (published sample, United States), [address] March 2023, read 22 December 2026. [Product 9] account under the [Provider] Customer Agreement.

[67] “Use per-session tokens for content exclusion, model routing, quota checks, and user-specific [Product 7] access. Avoid sharing one service token across users unless your product intentionally uses service-account semantics.”
    — [Product 7] SDK: Multi-tenancy and server deployments, [address] undated page, read 22 December 2026.

[69] “You control access by End Users, and you are responsible for their use of the Product in accordance with this agreement. For example, you will ensure End Users comply with the Acceptable Use Policy.”
    — [Provider] Online Subscription Agreement, section 1.c, [address] last updated March 2019, read 22 December 2026.

[73] “Web applications where users sign in via [Product 8] […] SaaS applications building on top of [Product 7] […] Any multi-user application where you need to make requests on behalf of different users”
    — [Product 7] SDK: Authentication, [address] undated page, read 22 December 2026. [Product 7] SDK with [Product 8] sign-in: items under "When to use:".

[76] “Customer may permit third parties to access and use the [Product 2] Services solely in connection with the use of that Customer Solution. […] Customer is responsible for: (1) ensuring that third parties who access, use or distribute the Customer Solution comply with these terms, the terms and conditions of Customer's licensing agreement, and all applicable laws”
    — [Provider] Product Terms: [Product 2], [address] no effective date captured, read 22 December 2026. [Product 9], including [Product 6] / Foundry.

[86] “You can run [Product 3] CLI in a [Product 8] Actions workflow to automate AI-powered tasks as part of your CI/CD process. […] Start the workflow on a schedule, in response to repository events, or manually.”
    — Automating tasks with [Product 7] CLI and [Product 8] Actions, [address] undated page, read 22 December 2026. [Product 7] CLI, all plans; the page says an organization's [Product 7] CLI policy must be enabled where [Product 7] comes from an organization.

[89] “For automation, CI/CD pipelines, and server-to-server scenarios, you can authenticate using environment variables.”
    — [Product 7] SDK: Authentication, [address] undated page, read 22 December 2026. [Product 7] SDK.

[92] “using our servers for any form of excessive automated bulk activity, to place undue burden on our servers through automated means”
    — [Product 8] Acceptable Use Policies, [address] no date shown, read 22 December 2026. [Product 8], all accounts: part of an item in the list of what is not allowed.

[94] “Ensure adequate human user controls to monitor such system’s decisions and actions, detect anomalies, and intervene when appropriate, especially for decisions and actions that are sensitive or irreversible and may result in harm.”
    — [Provider] Enterprise AI Services Code of Conduct, [address] version 4.0, May 1, 2026, read 22 December 2026. [Provider] AI Services: requirement for autonomous systems.

[97] “Excessive use of a [Provider] Generative AI Service may result in temporary throttling of Customer’s access to the [Provider] Generative AI Service.”
    — [Provider] Product Terms: Universal License Terms for Online Services, [address] no effective date captured, read 22 December 2026. [Provider] Generative AI Services: volume.

[100] “violates the privacy of any third party, such as by posting another person's personal information without consent.”
    — [Product 8] Acceptable Use Policies, [address] no date shown, read 22 December 2026. [Product 8]: item in the list of content or activity not allowed.

[103] “For social scoring or predictive profiling that would lead to discriminatory, unfair, biased, detrimental, unfavorable, or harmful treatment of certain persons or groups of persons.”
    — [Provider] Enterprise AI Services Code of Conduct, [address] version 4.0, May 1, 2026, read 22 December 2026. [Provider] AI Services: item in the list of uses that are not permitted.

[104] “To infer people’s sensitive attributes (e.g., gender, race, nationality, religion, or specific age), which does not include age range, position of mouth (e.g., smile or frown), and hair color; or infer sensitive information about people without their explicit consent unless used in a lawful manner by a law enforcement, government entity, court, or government official subject to judicial oversight in a jurisdiction that maintains a fair and independent judiciary.”
    — [Provider] Enterprise AI Services Code of Conduct, [address] version 4.0, May 1, 2026, read 22 December 2026. [Provider] AI Services: item in the same list.

[105] “For unlawful tracking, surveillance, stalking, or harassment of a person. […] For ongoing surveillance or real-time or near real-time identification or persistent tracking of the individual using any of their personal data, including biometric data, without the individual’s valid consent.”
    — [Provider] Enterprise AI Services Code of Conduct, [address] version 4.0, May 1, 2026, read 22 December 2026. [Provider] AI Services: items in the same list.

[109] “is false, inaccurate, or intentionally deceptive information and likely to adversely affect the public interest (including health, safety, election integrity, and civic participation)”
    — [Product 8] Acceptable Use Policies, [address] no date shown, read 22 December 2026. [Product 8]: item in the list of content or activity not allowed.

[111] “To make decisions or take actions without appropriate human oversight as part of an application that may have a consequential impact on any individual’s legal position, financial position, life opportunities, employment opportunities, or human rights, or may result in physical or psychological harm to an individual.”
    — [Provider] Enterprise AI Services Code of Conduct, [address] version 4.0, May 1, 2026, read 22 December 2026. [Provider] AI Services: item in the list of uses that are not permitted.

[112] “Output Content is not intended as a substitute for legal, medical, financial, or other professional services or advice. Customer is solely responsible for evaluating the accuracy, completeness, and suitability of Output Content for Customer’s intended use.”
    — [Provider] Product Terms: Universal License Terms for Online Services, [address] no effective date captured, read 22 December 2026. [Provider] AI Services.

[113] “You are responsible for reviewing, testing, and validating any Output before use. […] You are responsible for your use of Output, including ensuring it complies with applicable law and does not infringe third-party rights.”
    — [Product 8] Terms of Service, [address] effective April 27, 2026, read 22 December 2026. [Product 7] under the [Product 8] Terms of Service.

[119] “Disclose when the output, decisions, or actions are generated by AI, including the synthetic nature of generated voices, images, and/or videos, such that users are not likely to be deceived or duped”
    — [Provider] Enterprise AI Services Code of Conduct, [address] version 4.0, May 1, 2026, read 22 December 2026. [Provider] AI Services: requirement on customers' applications.

[124] “Provide all necessary notices and obtain all necessary consents as required by applicable law for both the customer and [Provider] to process data, including third-party data, as part of a customer’s use of the [Provider] AI Service”
    — [Provider] Enterprise AI Services Code of Conduct, [address] version 4.0, May 1, 2026, read 22 December 2026.

[127] “Before providing Personal Data to [Provider], Customer will obtain all required consents from third parties (including Customer’s contacts, Partners, distributors, administrators, and employees) under applicable privacy and data protection laws.”
    — [Provider] Customer Agreement (published sample, United States), [address] March 2023, read 22 December 2026.

[169] “You create a [Product 8] OAuth App (or [Product 8] App), users authorize it, and you pass their access token to the SDK. […] Note your Client ID and generate a Client Secret”
    — [Product 7] SDK: [Product 8] OAuth setup, [address] undated page, read 22 December 2026. [Product 7] SDK in an application where users sign in with [Product 8].

[170] “Create a [Product 8] App with the [Product 7] Requests organization permission set to Read-only. […] The organization must be enabled for [Product 7] requests from [Product 8] App installations.”
    — [Product 7] SDK: Server-to-server authentication, [address] undated page, read 22 December 2026. [Product 7] SDK, organization credential.

[172] “Unless otherwise indicated in the service, all [Product 9] customers are eligible for access to Models sold by [Product 9], and all uses consistent with the Product Terms and Code of Conduct are permitted, so customers are not required to submit a registration form unless they are: (a) accessing a model sold by [Product 9] designated as a Limited Access Service, or (b) requesting approval to modify Guardrails (previously content filters) and/or abuse monitoring for a model sold by [Product 9].”
    — Limited access to Foundry Models sold by [Product 9], [address] last updated December 15, 2026, read 22 December 2026. [Product 6] / Foundry.

Not read, by the collector's notes:
Note: - [Provider] Product Terms: [Product 2]. [address] — no effective date captured. Read in full: availability, purchasing and payment, General Service Terms, and the [Provider] AI Services, Foundry Models, Foundry Tools, containers and [Product 9] Machine Learning sections. The service-specific sections for other [Product 9] products were not read.
Note: - [Provider] Product Terms, Privacy & Security Terms: searched, not read from end to end.
Note: - [Product 7] SDK pages on bringing one's own key and on scaling: not read.
Note: - Documents marked "Read in part" in section A were searched for the questions of this form and not read from end to end; nothing in this file rests on their silence.

## Packet P35

Kinds of account: Token Plan Personal Edition; Token Plan Team Edition; Coding Plan; [Product 3] account with subscription; API (pay-as-you-go)

[10] “Token Plan API key: Starts with sk-sp-, is used only for Token Plan model calls, and is displayed in full only once when generated.”
    — Token Plan Permissions and usage policy, [address] no effective date shown; read 22 December 2026.

[12] “After an administrator assigns a seat to a member in team management, the system automatically generates an individual API Key for that member. Each seat is bound to one member and corresponds to one API Key, and cannot be shared.”
    — Token Plan Team Edition overview, [address] no effective date shown; read 22 December 2026.

[15] “To call model services from untrusted environments such as browsers and mobile apps, use a secure backend service to generate temporary API keys.”
    — Generate a temporary API key, [address] no effective date shown; read 22 December 2026.

[16] “Do not configure or use long-lived API Keys in client-side code (such as browsers or mobile apps) or untrusted environments.”
    — Obtain and configure an API Key, [address] no effective date shown; read 22 December 2026.

[17] “How it works: select [Product 3] Account with Subscription and follow the browser sign-in flow to authorize [Product 2] with your [Product 3] account.”
    — [Product 2] docs: Authentication, [address] no effective date shown; read 22 December 2026.

[18] “Device usage: You can configure the same API Key on multiple devices you own (such as your home and office computers), but the Personal Edition is for your exclusive use. Sharing the API Key with others may be considered a violation and result in suspension.”
    — Token Plan Personal Edition overview, [address] no effective date shown; read 22 December 2026.

[19] “You must log in using a secure and active [Product 3] account.”
    — [Product 3] Use Policy (international edition), [address] effective September 08, 2026; read 22 December 2026.

[22] “3.2 You shall be solely responsible for (i) maintaining the confidentiality of your Account credentials (such as your user name and password) and (ii) for all activities that occur under your Account.”
    — [Provider] Website Terms of Use, [address] last updated Sep 04, 2026; read 22 December 2026.

[24] “The whitelist is validated against the request connection IP, not header IPs such as X-Forwarded-For; when accessing through a proxy or gateway, add the proxy node's egress IP.”
    — Obtain and configure an API Key, [address] undated page, read 22 December 2026.

[25] “If your application is started by a service manager (such as systemd or supervisord), you may need to add environment variables to the service manager's configuration file.”
    — Obtain and configure an API Key, [address] undated page, read 22 December 2026.

[29] “Token Plan is compatible with the [Other company] and [Other company] protocols. Any tool that supports a custom Base URL and API key can connect.”
    — Token Plan FAQ, [address] no effective date shown; read 22 December 2026.

[30] “Models are accessed through the tools' extension mechanisms (Skill, Slash Command, or Agent); calls initiated interactively within a tool are considered normal use.”
    — Token Plan Personal Edition overview, [address] no effective date shown; read 22 December 2026.

[31] “Usage scope: This plan is intended for interactive use only within coding tools and agent tools such as [Other company], [Other company], [Product 2], [Provider] and OpenClaw. It must not be used for automation scripts, custom application backends, or any non-interactive batch call scenarios.”
    — Token Plan Personal Edition overview, [address] no effective date shown; read 22 December 2026.

[32] “Scope of use: For interactive use only within compatible AI coding and agent tools. Not permitted for automated scripts or application backends. Violations may result in subscription suspension or API Key revocation.”
    — Token Plan Team Edition overview, [address] no effective date shown; read 22 December 2026.

[33] “API calls are strictly prohibited: The plan can only be used in coding tools (such as [Other company], [Provider], OpenClaw, and more). Using API calls for automated scripts, custom application backends, or any non-interactive batch call scenarios is prohibited.”
    — Coding Plan overview, [address] no effective date shown; read 22 December 2026.

[34] “Headless mode allows you to run [Product 2] programmatically from command line scripts and automation tools without any interactive UI. This is ideal for scripting, automation, CI/CD pipelines, and building AI-powered tools.”
    — [Product 2] docs: Headless Mode, [address] no effective date shown; read 22 December 2026.

[35] “For non-interactive environments where you cannot complete the browser sign-in flow, such as CI or unattended containers, use an API-key-based authentication method instead.”
    — [Product 2] docs: Authentication, [address] no effective date shown; read 22 December 2026.

[36] “For CI, containers, or scripts, configure the platform with environment variables instead of the interactive /auth flow.”
    — [Product 2] docs: Authentication, [address] no effective date shown; read 22 December 2026.

[37] “To be specific, you and your end users may provide input to [Product 1] (“ Input ”), and receive generated content from the AI models and applications based on the Input (“ Output ”).”
    — [Provider] Website Product Terms of Service, [address] last updated Dec 16, 2026; read 22 December 2026.

[38] “(iii) you shall be responsible for the availability, security, and compliance of any plug-ins, tools, application or software components owned or added by you when using [Product 1]; and”
    — [Provider] Website Product Terms of Service, [address] last updated Dec 16, 2026; read 22 December 2026.

[40] “Modifying, copying, leasing, selling, distributing, or manipulating our Service; using bots to access the Service.”
    — [Product 3] Service Agreement (international edition), [address] effective September 10, 2026; read 22 December 2026.

[41] “Extracting data or outputting content through automated or programmatic means.”
    — [Product 3] Service Agreement (international edition), [address] effective September 10, 2026; read 22 December 2026.

[43] “The Coding Plan is exclusively for use within programming tools, such as [Other company] and [Product 2], and is not supported in tools like curl, Postman, or Dify.”
    — Coding Plan FAQ, [address] no effective date shown, page last updated Dec 10, 2026; read 22 December 2026.

[44] “2.4 You understand and agree that [Provider] only provides the APIs, and you shall compile the programs to call [Provider] services as per your needs.”
    — [Provider] API Terms of Use (international website), [address] last updated Sep 04, 2026; read 22 December 2026.

[45] “2.3 The number of your visits to [Provider] APIs and the size of data generated therefrom shall not exceed the limits specified by [Provider]. In the event that [Provider] discovers you attempt to exceed or bypass the limits, your APIs will be blocked temporarily or permanently.”
    — [Provider] API Terms of Use (international website), [address] last updated Sep 04, 2026; read 22 December 2026.

[46] “You shall comply with applicable laws, including in each jurisdiction in which you purchase and/or use [Product 1] and bear all responsibility, liability and risk in relation to your use of [Product 1], including without limitation any Input, Output and any of your products or services which incorporate or rely on any aspect of [Product 1];”
    — [Provider] Website Product Terms of Service, [address] last updated Dec 16, 2026, read 22 December 2026.

[47] “Applicable scenarios Interactive AI programming API calls and application development”
    — Coding Plan FAQ, [address] page last updated Dec 10, 2026, read 22 December 2026.

[48] “Using the Coding Plan in Dify is not recommended. The Coding Plan is intended only for AI coding tools, such as [Other company] and [Product 2]. Do not use the plan's API key for automated scripts, custom application backends, or any non-interactive, batch-calling scenarios. Such use violates the terms of service and may result in the suspension of your subscription or the disabling of your API key.”
    — Coding Plan FAQ, [address] page last updated Dec 10, 2026, read 22 December 2026.

[49] “Open-source personal AI assistant that supports both local and cloud deployment”
    — Coding Plan overview, [address] undated page, read 22 December 2026.

[50] “Token Plan, Coding Plan, and pay-as-you-go API keys and Base URLs are isolated and must be used in matching pairs: Token Plan: API key starting with sk-sp- + Token Plan Base URL. Coding Plan: Coding Plan API key + [address] Pay-as-you-go: [Product 1] API key (starting with sk-) + [address]”
    — Token Plan FAQ, [address] undated page, read 22 December 2026.

[53] “No. Token Plan Personal Edition is limited to a single user; sharing the same account or API key among multiple people is not allowed. For multi-user collaboration, use Token Plan Team Edition.”
    — Token Plan FAQ, [address] no effective date shown; read 22 December 2026.

[55] “Account policy: API Keys are restricted to the assigned seat holder and must not be shared or publicly disclosed.”
    — Token Plan Team Edition overview, [address] no effective date shown; read 22 December 2026.

[57] “To create an API Key with independent responsibilities for a team member or application and combine it with workspaces for fine-grained model access control, you can select a RAM user (account format [mail address]”
    — Obtain and configure an API Key, [address] no effective date shown; read 22 December 2026.

[58] “For the purpose of this Agreement, an "End User" is any individual or business entity that accesses or uses the Member Content or uses the Services directly or indirectly through you.”
    — [Provider] Website Membership Agreement, [address] last updated Sep 10, 2026; read 22 December 2026.

[61] “The plan is for the exclusive use of the subscriber, and sharing is prohibited. Sharing your account may restrict your subscription benefits.”
    — Coding Plan overview, [address] no effective date shown, page last updated Dec 04, 2026; read 22 December 2026.

[62] “The Coding Plan API key is for personal use only and must not be shared. If the system detects that your API key has been publicly exposed, it may be automatically disabled.”
    — Coding Plan FAQ, [address] no effective date shown, page last updated Dec 10, 2026; read 22 December 2026.

[63] “You shall not share your account credentials or make your account available to others, and you shall be responsible for all activities that occur under your account.”
    — [Product 3] Service Agreement (international edition), [address] effective September 10, 2026; read 22 December 2026.

[64] “The Services are for private and non-commercial use only.”
    — [Product 3] Service Agreement (international edition), [address] effective September 10, 2026; read 22 December 2026.

[68] “Personal Edition devices: The same API key can be configured on multiple devices you own (such as your home and office computers), but only for your own use. No sharing: API keys are for the subscriber's own use only and must not be shared or publicly disclosed. Sharing an API key with others may be considered a violation and may result in a ban.”
    — Token Plan Permissions and usage policy, [address] undated page, read 22 December 2026.

[69] “g) be responsible for your End Users (as hereafter defined) use of the Member Content and the Services directly or indirectly through your use of the Services and ensure that such End Users act in ways that comply with the Terms.”
    — [Provider] Website Membership Agreement, [address] last updated Sep 10, 2026; read 22 December 2026.

[73] “Token Plan is for interactive use only in coding tools and agent tools (such as [Other company], [Other company], [Product 2], [Provider], and OpenClaw), and must not be used for automation scripts, custom application backends, or any non-interactive batch call scenarios.”
    — Token Plan Permissions and usage policy, [address] no effective date shown; read 22 December 2026.

[78] “Token Plan is for interactive use only in coding tools and agent tools (such as [Other company], [Other company], [Product 2], [Provider], and OpenClaw), and must not be used for automation scripts, custom application backends, or any non-interactive batch call scenarios.”
    — Token Plan Permissions and usage policy, [address] no effective date shown; read 22 December 2026.

[79] “Using the plan API Key for calls outside the allowed scope will be considered a violation or abuse, and may result in subscription suspension or API Key banning.”
    — Token Plan Personal Edition overview, [address] no effective date shown; read 22 December 2026.

[80] “Using API calls for automated scripts, custom application backends, or any non-interactive batch call scenarios is prohibited.”
    — Coding Plan overview, [address] no effective date shown; read 22 December 2026.

[81] “| Batch inference and Asynchronous task management API | Task input/output files must be stored until task completion and result delivery |”
    — [Product 1] Data Retention Policy, [address] no effective date shown; read 22 December 2026.

[87] “[Product 2] can abort an unattended run when it crosses one of the following thresholds. Each is `-1` (unlimited) by default; setting any one is enough to bound runaway behavior.”
    — [Product 2] docs: Headless Mode, [address] undated page, read 22 December 2026.

[91] “You represent and warrant that you have obtained the necessary consents from relevant individuals or third parties in relation to Member Content for the purposes of using [Product 1] or disclosing and transferring Member Content to [Provider].”
    — [Provider] Website Product Terms of Service, [address] last updated Dec 16, 2026; read 22 December 2026.

[92] “(vi) all information, data or other material provided on or through [Product 1]: (i) shall not constitute (nor be treated as), nor be a substitute for, any professional, medical, legal, reliable, or accurate advice or information; (ii) shall not be used as a basis for making any professional, medical, legal, business, or financial decisions; and (iii) are not intended for use in, or in association with, any regulated uses, including without limitation in any dangerous environments or in relation to any critical systems that may lead to serious bodily injury or death or cause environmental, property, or other damage.”
    — [Provider] Website Product Terms of Service, [address] last updated Dec 16, 2026; read 22 December 2026.

[93] “v. is otherwise objectionable on the grounds of public interest, public morality, public order, public security, national harmony or is prohibited by applicable laws;”
    — [Provider] Website Membership Agreement, [address] last updated Sep 10, 2026; read 22 December 2026.

[95] “Using our Service in a manner that infringes upon, misappropriates, or violates the rights of any person, such as violating copyright, trademark, or other intellectual property laws; infringing upon others' rights to privacy or portrait/reputation; or engaging in sexualization or exploitation involving children.”
    — [Product 3] Service Agreement (international edition), [address] effective September 10, 2026; read 22 December 2026.

[97] “Using the Service to provide advice that shall be rendered by professionals (such as lawyers or doctors) without the corresponding professional qualifications or service credentials.”
    — [Product 3] Service Agreement (international edition), [address] effective September 10, 2026; read 22 December 2026.

[100] “Misleading others or lacking transparency in the use of AI, such as falsely representing AI-generated output as human-generated.”
    — [Product 3] Service Agreement (international edition), [address] effective September 10, 2026; read 22 December 2026.

[101] “5. When publishing AI-generated or synthetic content, proactively disclose its AI-generated nature and use the labeling functions provided by online platforms to label it.”
    — [Product 3] Use Policy (international edition), [address] effective September 08, 2026; read 22 December 2026.

[102] “While using the services, please do not enter or share any sensitive personal information about yourself or others, or any unauthorized trade secrets or internal data.”
    — [Product 3] Use Policy (international edition), [address] effective September 08, 2026; read 22 December 2026.

[104] “You should not treat the output of the Service as the sole source of truth or factual information, nor should you treat such output as a substitute for professional advice. You are responsible for evaluating the accuracy and suitability of the output, including conducting human review and oversight, before using or sharing it.”
    — [Product 3] Service Agreement (international edition), [address] effective September 10, 2026; read 22 December 2026.

[106] “You shall ensure you and your end users’ provision and use of the Input and Output, and the processing of the Member Content for your purposes and on your behalf by [Provider] does not infringe any rights or interests of others, and you shall remain solely responsible for any disputes (including intellectual property disputes) arising from you and your end users’ use of the Input or Output.”
    — [Provider] Website Product Terms of Service, [address] last updated Dec 16, 2026, read 22 December 2026.

[108] “where You disclose personal data to [Provider], you shall have: (i) obtained or procured all necessary consents where required under applicable law from the relevant data subject(s) for the disclosure of such data subject(s)’s personal data to [Provider] for [Provider]'s collection, use and/or disclosure for the Permitted Purpose (without prejudice to any other lawful basis for such handling of personal data by [Provider]), and that such consents have not been withdrawn; or (ii) to the extent consent is not required under applicable law, you have secured all necessary legal bases under Data Protection Legislation for disclosing personal data to [Provider] for [Provider]’s handling of the personal data for the Permitted Purpose as contemplated under this Addendum.”
    — [Provider] Data Processing Addendum (international website), [address] page last updated 2023-11-20, read 22 December 2026.

Not read, by the collector's notes:
Note: - Model Inference Service Level Agreement, Payment and Tax Terms, Preview Product Terms, Open Source Model License Terms: not read.