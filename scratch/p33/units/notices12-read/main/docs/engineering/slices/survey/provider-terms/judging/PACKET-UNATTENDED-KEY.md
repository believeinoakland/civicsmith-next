# Key to PACKET-UNATTENDED.md

**Not for any reader of the packet.** It says whose account each code is and where each quotation comes from. Made 22 December 2026 for one question: whether each provider's words rule out unattended work unambiguously. Bob's ruling of that day is that such work is refused only where they do.

| Code | Account | Control | Set of quotations |
|---|---|---|---|
| U74 | Tabnine: regular user account |  | incomplete |
| U35 | OpenCode Console models (pay-as-you-go), by key |  | incomplete |
| U22 | MiniMax pay-as-you-go API account, by key |  | incomplete |
| U77 | Kilo: individual account |  | complete |
| U38 | Xiaomi MiMo Token Plan (individual; the team edition's words are the same), through MiMo Code |  | incomplete |
| U72 | MiniMax M Plan, by the plan's key |  | incomplete |
| U80 | Cohere API account, free (trial key) | control | complete |
| U30 | Alibaba: Qwen account with subscription, through Qwen Code |  | complete |
| U93 | Mistral: Free, Pro, Max, Team and Enterprise plans, by sign-in |  | complete |
| U60 | Alibaba Token Plan Personal Edition | control | complete |
| U23 | OpenCode Go Teams, by a member's key |  | incomplete |
| U95 | Z.ai GLM Coding Plan (individual; the team plan refers to the same terms), through ZCode |  | complete |
| U32 | Kimi Code (individual subscription) |  | incomplete |
| U54 | Anthropic individual subscription (Free, Pro, Max, Ultra), through Claude Code | control | complete |
| U88 | OpenAI individual subscription (ChatGPT plans), through Codex | control | complete |
| U31 | OpenCode Go and Go Plus, by key |  | incomplete |
| U40 | Kilo: API account |  | complete |

Codes are new, and unrelated to the P codes of [`KEY.json`](KEY.json). Codes, accounts and quotations were put in random order by script; quotations from one page stay together.

## Controls
Both readers of round 2 gave each control the same answer in substance. That was an answer to the earlier question, not to this one, so a different answer here is a finding and not proof of a careless reader. Two things to know when reading the results:
- The Alibaba control's rules for the plan are explicit, but the program's own pages describe a scripted setup for the same plan. Those words are in the packet.
- The Cohere control rests on the same clause, almost word for word, as the three OpenCode accounts ("processes that run or are activated while you are not logged into"). Its answer should be read beside theirs.

## Sets that are incomplete
- U74: The agreement a customer signs for a paid licence has no public copy and was not read. One quotation refers to it.
- U35: A "Customer Agreement" that another of the provider's documents names is not published and was not read.
- U22: The terms of the provider's own program could not be read. They would matter only to use through that program.
- U38: A general account agreement that the contract names as part of it could not be read.
- U72: The terms of the provider's own program could not be read. They would matter only to use through that program.
- U23: A "Customer Agreement" that another of the provider's documents names is not published and was not read.
- U32: The provider's user agreement and paid-service agreement, which it says govern the account, could not be read.
- U31: A "Customer Agreement" that another of the provider's documents names is not published and was not read.

For the others, no document known to govern the account was left unread on this question. Large documentation sites were searched by keyword, not read whole.

## Words found now that the provider forms lack
The pages were fetched again on 22 December 2026, with neighbouring pages the forms had not opened. These bear on verdicts already given, and the forms and [`../VERDICTS.md`](../VERDICTS.md) have not been changed:
- **Z.ai:** the program's pages on scheduled tasks, and on idle-time tasks ("Idle-time runs are unattended"). The second kind needs a Coding Plan connection.
- **Mistral:** a page on scheduled tasks in its web product ("A scheduled task runs unattended"), and scheduled loops in its coding program.
- **Kimi:** pages on scheduled tasks and on a "fully unattended mode" in its program.
- **Alibaba:** pages on scheduled prompts in Qwen Code, and a scripted setup for Token Plan.
- **Tabnine:** a page saying "If you want to use Tabnine in a CI/CD pipeline, please contact our team", and one offering non-interactive use after a sign-in.
- **OpenCode:** a Batch API open to personal and service account keys. The page doesn't say whether the Go plans cover it.
- **Xiaomi:** a built-in skill that schedules recurring prompts.

## How it was checked
Every quotation was compared by script with the page as fetched, or with the provider's form where the source line says "form"; all matched. A script then searched the packet's quotations for the names in `scripts/names.json` and found none. Exact words can still be found by a search, so the packet tells its reader not to search. The collector is a Claude model, made by Anthropic, whose account is one of the controls.

# Sources
"Fetched and compared" means the live page was read again on that date. "Form [n]" is the number of the quotation in that provider's file.

## U74: Tabnine: regular user account

1. Docs: GitLab CI (Tabnine CLI), https://docs.tabnine.com/main/getting-started/tabnine-cli/git-integrations/gitlab-ci.md, undated, fetched and compared 22 December 2026
2. Docs: GitLab CI (Tabnine CLI), https://docs.tabnine.com/main/getting-started/tabnine-cli/git-integrations/gitlab-ci.md, undated, fetched and compared 22 December 2026
3. Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, undated, fetched and compared 22 December 2026
4. Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, undated, fetched and compared 22 December 2026
5. Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, undated, fetched and compared 22 December 2026
6. Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, undated, fetched and compared 22 December 2026
7. Docs: Service Accounts and Token Limits, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits.md, undated, fetched and compared 22 December 2026
8. Docs: Personal Access Tokens, https://docs.tabnine.com/main/administering-tabnine/managing-your-team/settings/access-tokens.md, undated, fetched and compared 22 December 2026
9. Terms of Use, https://be.tricentis.com/media-assets/pdf/legal-tabnine-terms-of-use.pdf, last update July 25, 2024; read 22 December 2026. Covers: several accounts and accounts for another person; an item in a list of what the user "shall not" do. (form [30] of `../tabnine.md`)
10. Docs: Scripts and CI, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/scripts-and-ci.md, undated, fetched and compared 22 December 2026
11. Docs: Scripts and CI, https://docs.tabnine.com/main/getting-started/tabnine-plugin-for-opencode/scripts-and-ci.md, undated, fetched and compared 22 December 2026
12. Docs: Tabnine CLI quickstart, https://docs.tabnine.com/main/getting-started/tabnine-cli/getting-started/quickstart.md, undated, fetched and compared 22 December 2026

## U35: OpenCode Console models (pay-as-you-go), by key

1. Docs: Console API, https://opencode.ai/docs/console/api/, undated, fetched and compared 22 December 2026
2. Docs: Console API, https://opencode.ai/docs/console/api/, undated, fetched and compared 22 December 2026
3. Docs: Console API, https://opencode.ai/docs/console/api/, undated, fetched and compared 22 December 2026
4. Docs: Console API, https://opencode.ai/docs/console/api/, undated, fetched and compared 22 December 2026
5. Docs: Harnesses, https://opencode.ai/docs/console/harnesses/, undated, fetched and compared 22 December 2026
6. Docs: CLI, https://opencode.ai/docs/cli, undated, fetched and compared 22 December 2026
7. Docs: Batch API, https://opencode.ai/docs/console/api/batches/, undated, fetched and compared 22 December 2026
8. Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026, fetched and compared 22 December 2026
9. Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026, fetched and compared 22 December 2026

## U22: MiniMax pay-as-you-go API account, by key

1. MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026. (form [1] of `../minimax.md`)
2. M Plan Usage, https://platform.minimax.io/docs/m-plan/usage-rules, undated, fetched and compared 22 December 2026
3. MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026. (form [21] of `../minimax.md`)
4. MiniMax Code README, https://github.com/MiniMax-AI/MiniMax-Code, v0.8.5, undated, fetched and compared 22 December 2026
5. MiniMax Code README, https://github.com/MiniMax-AI/MiniMax-Code, v0.8.5, undated, fetched and compared 22 December 2026
6. MiniMax Code README, https://github.com/MiniMax-AI/MiniMax-Code, v0.8.5, undated, fetched and compared 22 December 2026
7. M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq, undated, fetched and compared 22 December 2026

## U77: Kilo: individual account

1. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated, fetched and compared 22 December 2026
2. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated, fetched and compared 22 December 2026
3. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026. (form [30] of `../kilo.md`)
4. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated, fetched and compared 22 December 2026
5. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated, fetched and compared 22 December 2026
6. Terms of Service, https://kilo.ai/terms, last updated November 2, 2026, fetched and compared 22 December 2026
7. Terms of Service, https://kilo.ai/terms, last updated November 2, 2026, fetched and compared 22 December 2026
8. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026. (form [46] of `../kilo.md`)
9. Kilo Terms of Service, https://kilo.ai/terms, last updated November 2, 2026, read 22 December 2026. (form [26] of `../kilo.md`)
10. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: making, lifetime and scope of a personal token. (form [8] of `../kilo.md`)
11. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated, fetched and compared 22 December 2026
12. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026. (form [47] of `../kilo.md`)

## U38: Xiaomi MiMo Token Plan (individual; the team edition's words are the same), through MiMo Code

1. MiMo Code Security, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/SECURITY.md, undated, fetched and compared 22 December 2026
2. Token Plan: Individual Subscription, https://mimo.mi.com/docs/en-US/tokenplan/Token%20Plan/subscription, page update November 19, 2026, fetched and compared 22 December 2026
3. Overview of AI Tools, https://mimo.mi.com/docs/en-US/integration/tools-overview; page update September 21, 2026; read 22 December 2026. (form [28] of `../xiaomi.md`)
4. Xiaomi MiMoCode Use Restrictions, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/USE_RESTRICTIONS.md, undated, fetched and compared 22 December 2026
5. MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md, undated, fetched and compared 22 December 2026
6. MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md, undated, fetched and compared 22 December 2026
7. MiMo Code README, https://github.com/XiaomiMiMo/MiMo-Code/blob/main/README.md, undated, fetched and compared 22 December 2026

## U72: MiniMax M Plan, by the plan's key

1. M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq, undated, fetched and compared 22 December 2026
2. MiniMax Code README, https://github.com/MiniMax-AI/MiniMax-Code, v0.8.5, undated, fetched and compared 22 December 2026
3. MiniMax Code README, https://github.com/MiniMax-AI/MiniMax-Code, v0.8.5, undated, fetched and compared 22 December 2026
4. MiniMax Code README, https://github.com/MiniMax-AI/MiniMax-Code, v0.8.5, undated, fetched and compared 22 December 2026
5. M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq, undated, fetched and compared 22 December 2026
6. M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq, undated, fetched and compared 22 December 2026
7. M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq, undated, fetched and compared 22 December 2026
8. MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026. (form [1] of `../minimax.md`)
9. MiniMax Open Platform Terms of Service, https://platform.minimax.io/protocol/terms-of-service; effective December 20, 2026; read 22 December 2026. (form [21] of `../minimax.md`)
10. M Plan FAQ, https://platform.minimax.io/docs/m-plan/faq, undated, fetched and compared 22 December 2026
11. M Plan Usage, https://platform.minimax.io/docs/m-plan/usage-rules, undated, fetched and compared 22 December 2026

## U80: Cohere API account, free (trial key)

Control. Earlier verdict: barred, by both readers in round 2.

1. Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026. (form [73] of `../cohere.md`)
2. Cohere Terms of Use, https://cohere.com/terms-of-use; last updated September 7, 2022; read 22 December 2026. (form [28] of `../cohere.md`)
3. Different Types of API Keys and Rate Limits, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/rate-limits.mdx, undated, fetched and compared 22 December 2026
4. Cohere Usage Policy (published at docs.cohere.com/docs/usage-policy), https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/responsible-use/responsible-use/usage-guidelines.mdx; updated 12/09/2026; read 22 December 2026. (form [72] of `../cohere.md`)
5. Cohere Terms of Use, https://cohere.com/terms-of-use, last updated September 7, 2022, fetched and compared 22 December 2026
6. Cohere Pricing, https://cohere.com/pricing, undated, fetched and compared 22 December 2026
7. Cohere Terms of Use, https://cohere.com/terms-of-use, last updated September 7, 2022, fetched and compared 22 December 2026
8. Going Live, https://github.com/cohere-ai/cohere-developer-experience/blob/main/fern/pages/going-to-production/going-live.mdx, undated, fetched and compared 22 December 2026

## U30: Alibaba: Qwen account with subscription, through Qwen Code

1. Qwen Code docs: Headless Mode, https://github.com/QwenLM/qwen-code/blob/main/docs/users/features/headless.md, undated, fetched and compared 22 December 2026
2. Qwen Code docs: Headless Mode, https://github.com/QwenLM/qwen-code/blob/main/docs/users/features/headless.md, undated, fetched and compared 22 December 2026
3. Qwen Service Agreement (international edition), https://qwen.ai/termsservice; effective September 10, 2026; read 22 December 2026. (form [40] of `../alibaba.md`)
4. Qwen Code docs: Authentication, https://github.com/QwenLM/qwen-code/blob/main/docs/users/configuration/auth.md, undated, fetched and compared 22 December 2026
5. Qwen Code docs: Run Prompts on a Schedule, https://github.com/QwenLM/qwen-code/blob/main/docs/users/features/scheduled-tasks.md, undated, fetched and compared 22 December 2026
6. Qwen Service Agreement (international edition), https://qwen.ai/termsservice; effective September 10, 2026; read 22 December 2026. (form [41] of `../alibaba.md`)
7. Qwen Service Agreement (international edition), https://qwen.ai/termsservice; effective September 10, 2026; read 22 December 2026. (form [96] of `../alibaba.md`)
8. Qwen Code docs: Channels overview, https://github.com/QwenLM/qwen-code/blob/main/docs/users/features/channels/overview.md, undated, fetched and compared 22 December 2026

## U93: Mistral: Free, Pro, Max, Team and Enterprise plans, by sign-in

1. Docs, Use Vibe in other IDEs, https://docs.mistral.ai/vibe/code/use-vibe-in-other-ides, undated, fetched and compared 22 December 2026
2. Docs, Schedule tasks, https://docs.mistral.ai/vibe/work/web/scheduled-tasks, undated, fetched and compared 22 December 2026
3. Docs, Vibe CLI API keys and profiles, https://docs.mistral.ai/vibe/code/cli/api-keys-profiles, undated, fetched and compared 22 December 2026
4. Docs, Vibe CLI API keys and profiles, https://docs.mistral.ai/vibe/code/cli/api-keys-profiles, undated, fetched and compared 22 December 2026
5. Terms of Service for consumers outside of the European Economic Area, §3, <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026. (form [68] of `../mistral.md`)
6. Terms of Service for consumers outside of the European Economic Area, §3(f), <https://legal.mistral.ai/terms/row-consumer-terms>, effective October 12, 2026, read 22 December 2026. (form [41] of `../mistral.md`)
7. Docs, Work with the Vibe CLI, https://docs.mistral.ai/vibe/code/cli/work-with-cli, undated, fetched and compared 22 December 2026
8. Docs, Work with the Vibe CLI, https://docs.mistral.ai/vibe/code/cli/work-with-cli, undated, fetched and compared 22 December 2026
9. Help Center, Why am I hitting API rate limits and how do I increase them?, <https://help.mistral.ai/en/articles/698531-why-am-i-hitting-api-rate-limits-and-how-do-i-increase-them>, no fixed date shown, read 22 December 2026. (form [23] of `../mistral.md`)

## U60: Alibaba Token Plan Personal Edition

Control. Earlier verdict: barred, by both readers in round 2.

1. Qwen Code docs: Headless Mode, https://github.com/QwenLM/qwen-code/blob/main/docs/users/features/headless.md, undated, fetched and compared 22 December 2026
2. Qwen Code docs: Headless Mode, https://github.com/QwenLM/qwen-code/blob/main/docs/users/features/headless.md, undated, fetched and compared 22 December 2026
3. Qwen Code docs: Authentication, https://github.com/QwenLM/qwen-code/blob/main/docs/users/configuration/auth.md, undated, fetched and compared 22 December 2026
4. Qwen Code docs: Run Prompts on a Schedule, https://github.com/QwenLM/qwen-code/blob/main/docs/users/features/scheduled-tasks.md, undated, fetched and compared 22 December 2026
5. Token Plan Personal Edition overview, https://www.alibabacloud.com/help/en/model-studio/token-plan-personal-overview, undated, fetched and compared 22 December 2026
6. Token Plan: Permissions and usage policy, https://www.alibabacloud.com/help/en/model-studio/token-plan-permissions-and-usage, undated, fetched and compared 22 December 2026
7. Token Plan FAQ, https://www.alibabacloud.com/help/en/model-studio/token-plan-faq, undated, fetched and compared 22 December 2026
8. Qwen Code docs: Channels overview, https://github.com/QwenLM/qwen-code/blob/main/docs/users/features/channels/overview.md, undated, fetched and compared 22 December 2026

## U23: OpenCode Go Teams, by a member's key

1. Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026, fetched and compared 22 December 2026
2. Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026, fetched and compared 22 December 2026
3. Docs: Batch API, https://opencode.ai/docs/console/api/batches/, undated, fetched and compared 22 December 2026
4. Docs: Go, https://opencode.ai/docs/console/go/, undated, fetched and compared 22 December 2026
5. Docs: Console API, https://opencode.ai/docs/console/api/, undated, fetched and compared 22 December 2026
6. Docs: Console API, https://opencode.ai/docs/console/api/, undated, fetched and compared 22 December 2026
7. Docs: Console API, https://opencode.ai/docs/console/api/, undated, fetched and compared 22 December 2026
8. Docs: Console API, https://opencode.ai/docs/console/api/, undated, fetched and compared 22 December 2026
9. Docs: Harnesses, https://opencode.ai/docs/console/harnesses/, undated, fetched and compared 22 December 2026
10. Docs: CLI, https://opencode.ai/docs/cli, undated, fetched and compared 22 December 2026
11. Docs: Go, https://opencode.ai/docs/console/go/, undated, fetched and compared 22 December 2026
12. Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: monitoring of Go traffic. (form [41] of `../opencode.md`)
13. Docs: Go, https://opencode.ai/docs/console/go/, undated, fetched and compared 22 December 2026

## U95: Z.ai GLM Coding Plan (individual; the team plan refers to the same terms), through ZCode

1. ZCode Terms of Service, https://zcode.z.ai/en/terms, effective June 15, 2026, fetched and compared 22 December 2026
2. Subscriptions, Fees, and Payment, https://docs.z.ai/legal-agreement/subscription-terms, undated, fetched and compared 22 December 2026
3. ZCode Terms of Service, https://zcode.z.ai/en/terms, effective June 15, 2026, fetched and compared 22 December 2026
4. ZCode docs: Idle-time Tasks, https://zcode.z.ai/en/docs/idle-time-tasks, undated, fetched and compared 22 December 2026
5. ZCode docs: Scheduled Tasks, https://zcode.z.ai/en/docs/automations, undated, fetched and compared 22 December 2026
6. GLM Coding Plan Overview, https://docs.z.ai/devpack/overview, undated, fetched and compared 22 December 2026
7. GLM Coding Team Plan Benefits, https://docs.z.ai/devpack/teamplan; no effective date shown; read 22 December 2026. (form [62] of `../zai.md`)
8. ZCode Terms of Service, https://zcode.z.ai/en/terms, effective June 15, 2026, fetched and compared 22 December 2026
9. Subscriptions, Fees, and Payment, https://docs.z.ai/legal-agreement/subscription-terms, undated, fetched and compared 22 December 2026

## U32: Kimi Code (individual subscription)

1. Kimi Code CLI: Tools, https://www.kimi.com/code/docs/en/kimi-code-cli/reference/tools.html, undated, fetched and compared 22 December 2026
2. Kimi Code CLI: kimi Command, https://www.kimi.com/code/docs/en/kimi-code-cli/reference/kimi-command.html, undated, fetched and compared 22 December 2026
3. Kimi Code CLI: kimi Command, https://www.kimi.com/code/docs/en/kimi-code-cli/reference/kimi-command.html, undated, fetched and compared 22 December 2026
4. Kimi Code CLI: Use cases, https://www.kimi.com/code/docs/en/kimi-code-cli/guides/use-cases.html, undated, fetched and compared 22 December 2026
5. Kimi Help Center: 会员订阅服务权益介绍, https://www.kimi.com/help/membership/membership-overview; no effective date shown; read 22 December 2026. (form [69] of `../moonshot.md`) Translated from Chinese by the collector.
6. Kimi Code CLI: Interaction, https://www.kimi.com/code/docs/en/kimi-code-cli/guides/interaction.html, undated, fetched and compared 22 December 2026
7. Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html, undated, fetched and compared 22 December 2026
8. Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html, undated, fetched and compared 22 December 2026
9. Kimi Code Community Guidelines, https://www.kimi.com/code/docs/en/kimi-code/community-guidelines.html, undated, fetched and compared 22 December 2026
10. Kimi Code CLI: Using in Other Agents, https://www.kimi.com/code/docs/en/kimi-code-cli/guides/other-agents.html, undated, fetched and compared 22 December 2026

## U54: Anthropic individual subscription (Free, Pro, Max, Ultra), through Claude Code

Control. Earlier verdict: allowed, by both readers in round 2.

1. Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated, fetched and compared 22 December 2026
2. Claude Code: Legal and compliance, https://code.claude.com/docs/en/legal-and-compliance, undated, fetched and compared 22 December 2026
3. Claude Code: Authentication, https://code.claude.com/docs/en/authentication, undated, fetched and compared 22 December 2026
4. Claude Code: Run Claude Code programmatically, https://code.claude.com/docs/en/headless, undated, fetched and compared 22 December 2026
5. Claude Code: running programmatically, https://code.claude.com/docs/en/headless, undated page, read 22 December 2026. Claude Code bare mode, which does not use a subscription sign-in. (form [94] of `../anthropic.md`)
6. Claude Code: running programmatically, https://code.claude.com/docs/en/headless, undated page, read 22 December 2026. Claude Code "bare mode", which the page says needs an API key for the Anthropic API. (form [87] of `../anthropic.md`)
7. Log in to your Claude account, https://support.claude.com/en/articles/13189465, "Updated this week", read 22 December 2026. All subscription plans. (form [64] of `../anthropic.md`)
8. Usage Policy, https://www.anthropic.com/legal/aup, effective December 8, 2026, read 22 December 2026. All accounts: the controls for high-risk uses. (form [129] of `../anthropic.md`)
9. Consumer Terms of Service, https://www.anthropic.com/legal/consumer-terms, effective October 8, 2025, fetched and compared 22 December 2026
10. Claude Code: Automate work with scheduled tasks, https://code.claude.com/docs/en/routines, undated, fetched and compared 22 December 2026

## U88: OpenAI individual subscription (ChatGPT plans), through Codex

Control. Earlier verdict: allowed, by both readers in round 2.

1. Maintain Codex account auth in CI/CD (advanced), https://learn.chatgpt.com/docs/auth/ci-cd-auth, undated, fetched and compared 22 December 2026
2. Terms of Use, https://openai.com/policies/row-terms-of-use/, effective January 1, 2026, read 22 December 2026. Individual subscription; item in the list introduced by "For example, you may not:". (form [98] of `../openai.md`)
3. Scheduled tasks, https://learn.chatgpt.com/docs/automations, undated, fetched and compared 22 December 2026
4. Codex pricing, https://learn.chatgpt.com/docs/pricing, undated page, read 22 December 2026. (form [112] of `../openai.md`)
5. Codex pricing, https://learn.chatgpt.com/docs/pricing, undated page, read 22 December 2026. (form [111] of `../openai.md`)
6. Codex pricing, https://learn.chatgpt.com/docs/pricing, undated page, read 22 December 2026. (form [31] of `../openai.md`)
7. Service terms, https://openai.com/policies/service-terms/, updated December 14, 2026, read 22 December 2026. Agentic features, all accounts. (form [103] of `../openai.md`)
8. Non-interactive mode, https://learn.chatgpt.com/docs/non-interactive-mode, undated, fetched and compared 22 December 2026
9. Non-interactive mode, https://learn.chatgpt.com/docs/non-interactive-mode, undated page, read 22 December 2026. Codex command line: which credential in automation. (form [100] of `../openai.md`)
10. Usage policies, https://openai.com/policies/usage-policies/, effective December 17, 2026, read 22 December 2026. All accounts; item in a list of uses the policy says it does not allow. The areas follow under G. (form [104] of `../openai.md`)

## U31: OpenCode Go and Go Plus, by key

1. Docs: Console API, https://opencode.ai/docs/console/api/, undated, fetched and compared 22 December 2026
2. Docs: Console API, https://opencode.ai/docs/console/api/, undated, fetched and compared 22 December 2026
3. Docs: Console API, https://opencode.ai/docs/console/api/, undated, fetched and compared 22 December 2026
4. Docs: Console API, https://opencode.ai/docs/console/api/, undated, fetched and compared 22 December 2026
5. Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026, fetched and compared 22 December 2026
6. Terms of Use, https://opencode.ai/legal/terms-of-service, effective November 25, 2026, fetched and compared 22 December 2026
7. Docs: Go, https://opencode.ai/docs/console/go/, undated, fetched and compared 22 December 2026
8. Docs: CLI, https://opencode.ai/docs/cli, undated, fetched and compared 22 December 2026
9. Docs: Batch API, https://opencode.ai/docs/console/api/batches/, undated, fetched and compared 22 December 2026
10. Docs: Go, https://opencode.ai/docs/console/go/, undated, fetched and compared 22 December 2026
11. Docs: Go, https://opencode.ai/docs/console/go/, no date shown; read 22 December 2026. Covers: monitoring of Go traffic. (form [41] of `../opencode.md`)
12. Docs: Harnesses, https://opencode.ai/docs/console/harnesses/, undated, fetched and compared 22 December 2026

## U40: Kilo: API account

1. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated, fetched and compared 22 December 2026
2. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, no date shown; read 22 December 2026. Covers: making, lifetime and scope of a personal token. (form [8] of `../kilo.md`)
3. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated, fetched and compared 22 December 2026
4. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026. (form [46] of `../kilo.md`)
5. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated, fetched and compared 22 December 2026
6. Kilo Terms of Service, https://kilo.ai/terms, last updated November 2, 2026, read 22 December 2026. (form [26] of `../kilo.md`)
7. Terms of Service, https://kilo.ai/terms, last updated November 2, 2026, fetched and compared 22 December 2026
8. Terms of Service, https://kilo.ai/terms, last updated November 2, 2026, fetched and compared 22 December 2026
9. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated page, read 22 December 2026. (form [30] of `../kilo.md`)
10. Kilo documentation, single-file edition, https://kilo.ai/docs/llms.txt, undated, fetched and compared 22 December 2026
