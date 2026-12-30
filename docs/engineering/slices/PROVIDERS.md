# AI providers for Civicsmith: reference

22 December 2026, for harvest map §6 item 336. The same text as the document "AI providers for Civicsmith: reference" on claude.ai. It replaces the findings on terms in `survey/h-provider-programs.md` and `survey/i-openai.md`; what those say of technique stands.

## Findings at a glance

Of the 35 providers, 31 can be connected by API key and 25 through a plan in the provider's own program, in each case for some or all of their accounts. A sign-in held by the keyholder works at five.

"Yes" means that the published terms and documents allow the connection, on conditions Civicsmith already meets. It covers the connection alone; what the work may be is in the next table. "–" means that the provider offers no such way.

| Provider | API key | A plan, in the provider's own program | A sign-in, through the keyholder | What decides it |
|---|---|---|---|---|
| Alibaba | Yes. Plan keys: no | Qwen subscription: yes | – | Token and Coding plan keys are for interactive use, never scripts or application back ends |
| Amazon | Bedrock: yes | Kiro: no | – | Kiro's plans cover automation "in software development" |
| Amp | Yes. Free account: no | Yes. Free account: unclear | – | Free usage may not be a "generic model backend" |
| Anthropic | Yes | Team and Enterprise: yes. Personal: after a step | Plans: no. API accounts: after its review | A team hosting Claude Code for personal plans must accept the Commercial Terms |
| Augment | No | No | – | Every account is for software engineering only |
| ByteDance | No | No | – | Licensed for use in mainland China; plans also need written permission |
| Cerebras | Pay as you go: unclear. Trial: yes | – | – | The price page calls the paid tier "not intended for production use" |
| Cognition (Devin) | Yes | Yes | – | |
| Cohere | Yes. Trial key: no | – | – | Trial keys may not be used for production |
| DeepSeek | Yes | Yes | – | |
| Factory | Yes | Yes. Business: not read | – | |
| Fireworks | Yes. Fire Pass: no | Not addressed | – | Fire Pass is for non-production coding |
| GitHub and Microsoft | Azure: yes | Copilot: yes | Copilot: after a setting | The sign-in route needs GitHub's kit in its server mode |
| Google | Yes | Yes | Ultra: listed applications only. Others: no | Its FAQ permits the unmodified Antigravity program, driven by other software |
| Hugging Face | Yes | – | Yes, except that terms on keeping the token weren't read | |
| JetBrains | – | Yes | – | Its key serves only its own program |
| Kilo | Yes | Yes | Yes | |
| Meta | Yes. Muse Code key: no | Yes | – | Muse Code's plan works only through its own program |
| MiniMax | Yes | Yes | After it lists the application | |
| Mistral | Yes. Personal plans: unclear | Yes. With nobody present: unclear | – | Its page points scripted runs to an API key, but forbids nothing |
| Moonshot (Kimi) | Yes | Yes. With nobody present: unclear | – | Kimi Code is for "interactive use only", yet its membership includes scheduled tasks. The Business terms weren't read |
| Nous Research | Yes | Yes | – | |
| Ollama | Yes | Yes | – | |
| OpenAI | Yes | Yes, by Codex's scripted mode. The weakest "yes" here | No | See "OpenAI" below |
| OpenCode | Yes. Go Teams key, with nobody present: unclear | Yes | – | |
| OpenRouter | Yes | – | Yes | |
| Perplexity | Yes | – | API accounts: yes. Computer service: after it lists the address | No way was found for its consumer plans. Enterprise terms weren't read |
| Poe | Yes | Yes | Yes | |
| StepFun | Yes. Plan key: with written permission | Yes | – | |
| Tabnine | Yes | Yes. With nobody present: unclear | – | Its pages point automated work to a separate service account, but also explain how to do it with a personal token |
| Tencent (CodeBuddy) | – | Yes | Enterprise: after buying its premium edition | Mainland China edition; the international terms weren't read |
| Warp | Yes | Yes | – | |
| xAI and Cursor | Yes. Grok API bought through Cursor: unclear | Yes | Partners only | |
| Xiaomi (MiMo) | Yes. Token Plan key: no | Yes | – | The Token Plan's key is for programming tools |
| Z.ai | Yes. Plan key: with written agreement | Unclear | – | The plan is limited to listed tools; whether driving one counts is unsaid |

### OpenAI
- **By API key: yes.** This is the founding route.
- **A ChatGPT plan through Codex: yes, with a doubt.** OpenAI lists "Codex SDK, codex exec, and scriptable workflows" as available on Plus, Pro, Business and Enterprise. It also says: "App-server authentication has never been permitted for commercial or hosted services." The scripted mode doesn't use that authentication. But OpenAI may mean the ban more widely, and it doesn't define "hosted services".
- **Sign in with ChatGPT through the keyholder: no.** Its terms require stored tokens to be "local and under the user's control, not in a remote or managed environment".

### Anthropic
- **By API key: yes.** Its help page names a key as the preferred way to use open-source software.
- **A Claude plan through Claude Code: yes** (canon `j5fgvq`, item 1308). Its page says a person may sign in to the unmodified program with their own plan "including where a platform hosts" it. Whoever hosts it must agree to the Commercial Terms. Team and Enterprise plans already carry them; a team hosting it for personal plans must accept them.
- **A Claude sign-in through the keyholder: no.** Developers "may not collect, store, or intermediate" its credentials.

### What was decided from this
Bob ruled on 22 December 2026 (harvest map §6 item 361): the plans of Amazon's Kiro, Augment and ByteDance are not offered. Z.ai's plan, and ChatGPT plans through Codex's scripted mode, are offered, with the provider's own words shown to the member first.

## What the terms ask of the work

Four providers set no limit on findings that name people that this survey could find: Cerebras, Nous Research, Ollama and Tabnine (its Enterprise agreement wasn't read). Twelve others ask that sensitive details be kept out, which Civicsmith could build. Seven ask, for some account, the consent of the people named, which this work can't have.

| Provider | Findings that name people | Letters and filings | Rules to pass on to members |
|---|---|---|---|
| Alibaba | Personal, team and API: conditions met. Qwen account: keep sensitive details out | Personal, team and API: unclear. Qwen account: mark them as AI-drafted | Yes |
| Amazon | Conditions met | Conditions met | Yes |
| Amp | Keep sensitive details out | No limit found | None found |
| Anthropic | Unclear | Qualified reviewer for filings | Yes |
| Augment | Barred | Barred | None found |
| ByteDance | Asks consent of the people named | Mark them as AI-drafted | Yes |
| Cerebras | No limit found | No limit found | None found |
| Cognition (Devin) | Asks consent of the people named | No limit found | Yes |
| Cohere | API: keep sensitive details out. Trial key: barred | No limit found | Yes |
| DeepSeek | Unclear | Unclear | Yes |
| Factory | Keep sensitive details out | Personal and team: no limit found. Business: not read | None found |
| Fireworks | API: asks consent of the people named. Nexus plans: keep sensitive details out. Nexus Enterprise: not read. Fire Pass: barred | API: no limit found. Nexus plans and Nexus Enterprise: not read. Fire Pass: barred | Yes |
| GitHub and Microsoft | Personal: asks consent of the people named. Team: not read. API: unclear | Personal: no limit found. Team: not read. API: conditions met | Yes |
| Google | Unclear | Personal, Ultra in outside apps, team plan, Business Edition, API and Unpaid API: conditions met. Cloud and enterprise: no limit found | Yes |
| Hugging Face | Not read | Not read | None found |
| JetBrains | Unclear | Conditions met | None found |
| Kilo | Personal, team and API: keep sensitive details out. Enterprise: not read | Personal, team and API: no limit found. Enterprise: not read | Yes |
| Meta | Conditions met | Conditions met | Yes |
| MiniMax | Asks consent of the people named | Mark them as AI-drafted | Yes |
| Mistral | Conditions met | Unclear | Yes |
| Moonshot (Kimi) | Personal and team: not read. API: unclear | Personal and team: not read. API: unclear | None found |
| Nous Research | No limit found | No limit found | None found |
| Ollama | No limit found | No limit found | None found |
| OpenAI | Keep sensitive details out | Unclear | Yes |
| OpenCode | Not read | Not read | None found |
| OpenRouter | Personal: unclear. Team and enterprise: keep sensitive details out | Personal and team: no limit found. Enterprise: not read | Yes |
| Perplexity | API: keep sensitive details out. Enterprise: not read. Computer service: condition not met (see note) | API and computer service: unclear. Enterprise: not read | Yes |
| Poe | Unclear | Conditions met | None found |
| StepFun | Keep sensitive details out | Unclear | Yes |
| Tabnine | Personal and service account: no limit found. Enterprise: not read | Personal and service account: no limit found. Enterprise: not read | None found |
| Tencent (CodeBuddy) | Asks consent of the people named | Personal: no limit found. Enterprise: not read | None found |
| Warp | Keep sensitive details out | No limit found | Yes |
| xAI and Cursor | Grok plans, Grok team plans, API and Grok API through Cursor: condition not met (see note). Cursor plans and Cursor team plans: keep sensitive details out | Mark them as AI-drafted | Yes |
| Xiaomi (MiMo) | Asks consent of the people named | Not read | None found |
| Z.ai | Unclear | Mark them as AI-drafted | Yes |

**What the cells mean**
- **Keep sensitive details out.** The terms bar or restrict health, political or other sensitive details about a person. Public acts in public records aren't limited.
- **Asks consent of the people named.** Read literally, the terms require consent from each person whose details are sent. No investigation of officials can meet that.
- **Unclear.** The words have two ordinary meanings, and only one of them limits this work.
- **Rules to pass on.** Accounts that serve several people must have those people follow the provider's rules.

**Two notes**
- **xAI:** its terms ask permission and attribution when "using Output". That may be meant for its brand alone; the words are wider. Its business and API terms also let personal data be sent only through its zero-retention API.
- **Perplexity's Computer service:** publishing what comes from it needs written permission.

### What Civicsmith could build to meet them
1. **Show members the provider's rules** when they start using an account, and record it. This meets the condition at 21 providers.
2. **Mark letters and filings as drafted with AI.** Five providers require it: Alibaba (Qwen account), ByteDance, MiniMax, xAI and Cursor, and Z.ai.
3. **Keep sensitive personal details out of what is sent,** or warn first. This meets the condition at 12 providers, OpenAI among them.
4. **Ask who has reviewed a legal filing,** where the provider requires a qualified person. That is Anthropic's condition for "preparing legal documents".

None of these is decided.

## Ways to connect

There are five ways to connect an AI account. In all five, Civicsmith's main program never holds the credential.

| Way | What holds the credential | Suits | Source |
|---|---|---|---|
| Key in the gateway | Cloudflare's secrets store; the gateway adds the key to each call | API keys, and plans that come with a fixed key | [Stored keys](https://developers.cloudflare.com/ai-gateway/configuration/bring-your-own-keys/) |
| Federated credential | Nobody. Cloudflare trades a short-lived identity for access at each use | An organization's API account at Anthropic, OpenAI, Google Cloud or AWS | [Federated credentials](https://developers.cloudflare.com/workers/configuration/federated-credentials/) |
| Provider's own program | That program, in a container for each person's sign-in | Subscriptions, where the provider has a program | The first table above |
| Keyholder | A small separate program in the team's Cloudflare account | Sign-ins a provider gives to applications | Civicsmith design, not yet proven |
| Built-in AI | No credential | Any team | [Workers AI](https://developers.cloudflare.com/workers-ai/configuration/bindings/) |

Two limits apply. The keyholder is software Civicsmith wrote. And whoever controls the team's Cloudflare account could replace any of these programs.

## Data, against the seven privacy checks

Few accounts plainly pass. "For stated causes" means that people may read what is sent only for reasons such as suspected abuse, support or a legal demand. Civicsmith only suggests these checks: each team decides which it requires, and whether stated exceptions are acceptable to it (harvest map §6 item 357).

| Provider | Trains on what is sent | People there may read it | How long kept | Who it's passed to | Chinese developer |
|---|---|---|---|---|---|
| Alibaba | Personal, team and API: no. Qwen account: until switched off | For stated causes | Personal, team and API: stated. Qwen account: no figure | Named | Yes |
| Amazon | Personal: until switched off. Team and API: no | For stated causes | Stated | Named | No |
| Amp | No | For stated causes | Stated | Named | No |
| Anthropic | Personal: until switched off. Team and API: no, with exceptions | For stated causes | Stated | Named | No |
| Augment | Personal: yes. Team and enterprise: no | Personal: yes, without a cause. Team and enterprise: for stated causes | No figure | By kind only | No |
| ByteDance | Personal: yes. Team and API: no | For stated causes | Personal and team: stated. API: no figure | Personal and API: by kind only. Team: not stated | Yes |
| Cerebras | No | Not stated | Stated | By kind only | No |
| Cognition (Devin) | Personal and team: until switched off. Enterprise: no | For stated causes | Personal and team: no figure. Enterprise: stated | Named | No |
| Cohere | API: until switched off. Trial key: yes | API: for stated causes. Trial key: yes, without a cause | API: stated. Trial key: not stated | API: named. Trial key: by kind only | No |
| DeepSeek | Until switched off | Not stated | No figure | By kind only | Yes |
| Factory | No | Personal: not stated. Team and business: for stated causes | No figure | Named | No |
| Fireworks | API: no, with exceptions. Nexus plans, Nexus Enterprise and Fire Pass: no | API, Nexus plans and Nexus Enterprise: for stated causes. Fire Pass: not read | Stated | API, Nexus plans and Nexus Enterprise: named. Fire Pass: not read | No |
| GitHub and Microsoft | Personal: until switched off. Team and API: no | Personal and API: for stated causes. Team: not read | Personal and API: no figure. Team: not read | Named | No |
| Google | Personal: until switched off. Ultra in outside apps and Unpaid API: yes. Team plan, Cloud and enterprise and API: no. Business Edition: not stated | Personal, Ultra in outside apps, team plan and Unpaid API: yes, without a cause. Business Edition: not stated. Cloud and enterprise and API: for stated causes | Personal, Ultra in outside apps, Cloud and enterprise, API and Unpaid API: stated. Team plan: no figure. Business Edition: not stated | Personal, Ultra in outside apps, team plan, Business Edition and Unpaid API: by kind only. Cloud and enterprise and API: named | No |
| Hugging Face | No, with exceptions | For stated causes | Stated | Named | No |
| JetBrains | No, with exceptions | For stated causes | No figure | Named | No |
| Kilo | Personal, API and team: until switched off. Enterprise: not read | Personal, API and team: not stated. Enterprise: not read | Personal and API: no figure. Team: not stated. Enterprise: not read | Not read | No |
| Meta | Personal: until switched off. API: no | Yes, without a cause | No figure | Named | No |
| MiniMax | Yes | Yes, without a cause | No figure | By kind only | Yes |
| Mistral | Until switched off | For stated causes | Stated | Named | No |
| Moonshot (Kimi) | Personal: until switched off. Team: no. API: unclear | Personal: not stated. Team: not read. API: for stated causes | Personal and API: no figure. Team: not read | Personal and API: by kind only. Team: not read | Yes |
| Nous Research | Until switched off | Yes, without a cause | Stated | By kind only | No |
| Ollama | No | Not stated | Stated | By kind only | No |
| OpenAI | Personal: until switched off. Team: no. API: no, with exceptions | For stated causes | Stated | Personal: by kind only. Team and API: named | No |
| OpenCode | Personal and team: no. API: no, with exceptions | Not stated | Stated | By kind only | No |
| OpenRouter | Personal and team: until switched off. Enterprise: no, with exceptions | For stated causes | Stated | Named | No |
| Perplexity | API: no. Personal: yes. Enterprise and computer service: not read | API: not stated. Personal: yes, without a cause. Enterprise and computer service: not read | API: stated. Personal: no figure. Enterprise and computer service: not read | API: named. Personal: by kind only. Enterprise and computer service: not read | No |
| Poe | No, with exceptions | For stated causes | Not stated | By kind only | No |
| StepFun | Yes | Yes, without a cause | No figure | By kind only | Yes |
| Tabnine | No | Not stated | Stated | By kind only | No |
| Tencent (CodeBuddy) | Personal: until switched off. Enterprise: no | Not stated | No figure | By kind only | Yes |
| Warp | Until switched off | Not stated | No figure | Named | No |
| xAI and Cursor | Grok plans: until switched off. Grok team plans, API, Cursor plans and Grok API through Cursor: no, with exceptions. Cursor team plans: no | Grok plans: yes, without a cause. Grok team plans, API, Cursor plans and Grok API through Cursor: for stated causes. Cursor team plans: not stated | Grok plans and Cursor plans: no figure. Grok team plans, API, Cursor team plans and Grok API through Cursor: stated | Grok plans: by kind only. Grok team plans and API: not read. Cursor plans, Cursor team plans and Grok API through Cursor: named | No |
| Xiaomi (MiMo) | No | For stated causes | No figure | By kind only | Yes |
| Z.ai | Personal: until switched off. Team: no. API: no, with exceptions | Not stated | Personal and team: not stated. API: no figure | By kind only | Yes |

- **Until switched off:** training is on until the account's holder, or for a team its administrator, turns it off. A person at Kimi must write to customer service.
- **Exceptions:** OpenAI may train safety classifiers on some API customers' content. Anthropic may train on feedback a customer sends. The rest are in the full verdicts.
- **Free tiers** usually trade content for access. Google's unpaid API, Cohere's trial key and Kilo's free models say not to send personal information.
- **Two checks aren't the provider's:** the team's keep-away and first-use notice are Civicsmith's own.
- **Where it runs, and under whose law,** is in the full verdicts for each account.
- The last column is from general knowledge, not from the terms.

## Openings for a civic group

Five providers have an offer for nonprofits. Each needs recognized charitable status, which a team may or may not have.

| Offer | Who qualifies | Provider |
|---|---|---|
| Up to $5,000 a year in AWS credits | 501(c) nonprofits, and some public libraries | Amazon |
| $2,000 a year in Azure credits | 501(c)(3) and similar. **Not** nonprofits "whose activities focus on influencing public policy" | Microsoft |
| Workspace at no cost, with the Gemini app; 70% to 75% off higher plans | 501(c)(3) organizations | Google |
| Business seats at $8 or $10 a month; up to 75% off Enterprise. Not the API | Validated nonprofits | OpenAI |
| Team and Enterprise seats at $8 | 501(c)(3) organizations, 2 to 150 seats | Anthropic |

**Open to anyone who already pays for a plan**
- **OpenAI:** Pro and Business subscribers can claim monthly API credits, up to $500 a workspace.
- **Anthropic:** Max includes $100 a month in API credits, Ultra $200, and Team $20 or $100 a seat, up to $500.
- **Google:** paid individual plans include $10, $40 or $100 a month in cloud credits, usable with API keys.

**Free tiers that fit real use**
- **Run locally:** Ollama's program is free without limit on one's own hardware. DeepSeek, Mistral and Meta publish models to run oneself.
- **OpenRouter:** more than 25 free models, 50 requests a day, or 1,000 after buying 10 in credits once.
- **Amazon's Kiro and Google's unpaid API** are free too, but Kiro's plans are for software work, and the unpaid API bars personal information.

**Case by case or closed:** Hugging Face gives storage grants to nonprofits with shown community impact. Cohere's grants name "civic and public impact organizations" but aren't open now. OpenAI and Anthropic each give six months of a plan to maintainers of open-source projects, which might suit Civicsmith's own maintainers.

Warp says outright that it has no nonprofit discount. No nonprofit offer was found at the others.

## What was not read, and what could change this

- **Contracts that weren't public or couldn't be opened:** GitHub Copilot Business and Enterprise, Factory Business, Fireworks' Nexus Enterprise, Kilo Enterprise, Tabnine Enterprise, Perplexity Enterprise, Kimi's subscription agreements, Hugging Face's supplemental terms, OpenCode's Customer Agreement, Xiaomi's account agreement, Poe's platform terms, and the international editions of Tencent and ByteDance.
- **Perplexity's terms** are the versions that take effect on 1 January 2027.
- **Google Ultra's pilot** for outside applications runs to 9 January 2027.
- **Nothing was tried.** No account was opened and no provider was asked. These are readings of published words on 22 December 2026, not legal advice.
- **A reading by another company's AI is still to come.** Where it disagrees, the verdict should be reopened.

## How this was done

**Evidence.** One form for every provider: about 4,500 quotations, words that allow and words that limit sought alike, and silence recorded as silence. A script compared each quotation with its page or the copy saved when it was read. The first pass had missed decisive sentences, among them OpenAI's on Codex; a second search found them.

**Judging.** Names were removed. Two readers answered eight questions about every kind of account, by written definitions and one neutral description of Civicsmith. They gave the same answer on 1,025 of the 1,294 that both answered (79%). The points they read differently became 22 written rules and one added fact, fixed before any disputed answer was settled. A third reader then settled those answers. A last reader, shown only the clauses, fixed the places where the third reader's workers had differed.

**Limits to weigh**
- **Every reader is a Claude model, made by Anthropic, one of the providers judged.** An earlier session had held Anthropic to a stricter standard than its terms set. This method was made to correct that, in both directions.
- **Hiding names worked only in part.** Readers often guessed from the words left.
- **The session that wrote the rules knew the names.** These rules moved results for the two best-known providers:

| Rule | Effect |
|---|---|
| Where a program can be driven several ways, judge the least limited | Helped OpenAI: Codex's scripted mode counts |
| "Without permission", with nobody named, is unclear; "without *their* authorization" is a condition | Milder for Anthropic than for OpenAI |
| An example is read within its heading, so a privacy clause "as defined by applicable privacy laws" asks only what the law asks | Helped Anthropic: from "not met" to "unclear" |
| A qualified review the provider itself demands is a condition; a ban on unlicensed practice isn't | Harder on Anthropic, easier on OpenAI |
| An exception for one act doesn't reach another | Harder on Anthropic: its sign-in is barred, not "after approval" |

- **One assumption helps every provider:** that the work is lawful where it is done.
- **The privacy answers and openings had one reader each,** not two.

**What changed from the first survey.** It had listed 12 providers as having words against running their own program. Read at the source, eight allow it in whole or in part: OpenAI, StepFun, Xiaomi, Factory, JetBrains, Warp and OpenCode, and Moonshot, whose words on work with nobody present are unclear. Amazon and Augment stay closed to this work, Z.ai is unclear, and no such program was found in Perplexity's terms. ByteDance, which the first survey found silent, is closed.

Every verdict, with its reason and quotations: [the full verdicts](https://github.com/believeinoakland/civicsmith-next/blob/main/docs/engineering/slices/survey/provider-terms/VERDICTS.md).
