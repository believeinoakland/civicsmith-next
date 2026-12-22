# ByteDance (TRAE, Volcengine Ark)

Accounts covered: individual subscription (Agent Plan and Coding Plan personal editions, Volcengine Ark; TRAE plans); team or business subscription (Agent Plan and Coding Plan enterprise editions, by seat); API account (Volcengine Ark platform, pay-as-you-go).

The terms, plan pages and privacy policies of TRAE and Volcengine Ark could not be reached (see L). This form rests on the provider's own GitHub repositories: Ark CLI (its documents are in Chinese; the original is quoted, with a literal translation marked "translation mine") and Trae Agent.

## A. Documents that govern it
**Volcengine Ark personal plans**
> “[…] 请注意，使用Agent Plan个人版前需要进行相关协议的签署，在初次使用时请阅读并同意以下协议：”
> — Ark CLI: 三方渠道订单首用数据协议签署, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/references/arkcli-plans-agreement-signing.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Please note: before using Agent Plan personal edition the related agreements must be signed; on first use please read and agree to the following agreements:"
> “[…] 《火山引擎数据授权协议》 […]”
> — Ark CLI: 三方渠道订单首用数据协议签署, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/references/arkcli-plans-agreement-signing.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

> “[…] 《方舟平台专用条款》 […]”
> — Ark CLI: 三方渠道订单首用数据协议签署, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/references/arkcli-plans-agreement-signing.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Volcengine Data Authorization Agreement"; "Ark Platform Special Terms".
> “[…] Agent Plan 个人版 = 6 份数据协议（必选）+ 1 份 Harness 协议（可选），Coding Plan 个人版 = 5 份数据协议（必选，无 Harness 项）；”
> — Ark CLI: 三方渠道订单首用数据协议签署, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/references/arkcli-plans-agreement-signing.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Agent Plan personal edition = 6 data agreements (required) + 1 Harness agreement (optional); Coding Plan personal edition = 5 data agreements (required, no Harness item)".
Texts of these agreements: not read (see L).
**Ark CLI program**: Apache License 2.0, https://github.com/volcengine/ark-cli/blob/main/LICENSE
**Trae Agent program**: licence text quoted in E, copyright 2025 ByteDance Ltd. and/or its affiliates, https://github.com/bytedance/trae-agent/blob/main/LICENSE
**TRAE product**: Terms of Service and Privacy Policy not read (see L).

## B. Credential
**API account and plans: sign-in that yields a key**
> “登录后 Ark CLI 会自动完成身份、profile 和 API Key 配置。你通常不需要手动复制密钥。”
> — Ark CLI README, https://github.com/volcengine/ark-cli/blob/main/README.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "After login, Ark CLI completes the identity, profile and API key configuration automatically. You normally do not need to copy the key by hand."
**Whether it shows the kind of account**
> “[…] coding-plan 个人版 | 个人订阅 | 与 platform 共用普通 API Key 池；在普通 Key 管理入口处理，没有 Coding Plan 个人版专属 Key […]”
> — Ark CLI: arkcli-plans skill, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/SKILL.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "coding-plan personal edition | personal subscription | shares the ordinary API key pool with platform; handled at the ordinary key management entry; there is no dedicated key for Coding Plan personal edition".
> “[…] agent-plan-team | 企业席位 | 当前 Running 席位的 Key；用 plans team rotate-apikey 管理 […]”
> — Ark CLI: arkcli-plans skill, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/SKILL.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "agent-plan-team | enterprise seat | key of the current Running seat; managed with plans team rotate-apikey".
**Renewal**
> “[…] 调用成功后原 APIKey 立即失效，需要立即替换接入该 API Key 的模型 / Harness 配置以避免服务中断。”
> — Ark CLI: plans personal rotate-apikey, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/references/arkcli-plans-personal-rotate-apikey.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "After a successful call the original API key is invalid at once; the model / Harness configuration using that key must be replaced immediately to avoid interruption."
**Where it may be kept**
> “请勿在群内发送 API Key、AK/SK、Token 等敏感信息。”
> — Ark CLI README, https://github.com/volcengine/ark-cli/blob/main/README.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Do not send API keys, AK/SK, tokens or other sensitive information in the group."
**Trae Agent program**
> “API key for your chosen provider (OpenAI, Anthropic, Google Gemini, OpenRouter, etc.)”
> — Trae Agent README, https://github.com/bytedance/trae-agent; repository state of 5 February 2026, no effective date shown; read 22 December 2026.

TRAE sign-in: not read.

## C. Use through other software
**Volcengine Ark, all accounts**
> “火山方舟模型、生成、多模态理解、Plan、精调、部署、用量、账单和诊断能力，都可以通过 Ark CLI + Skills 交给 Claude Code、OpenCode、Codex 等本地 Agent 调用。”
> — Ark CLI README, https://github.com/volcengine/ark-cli/blob/main/README.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Volcengine Ark's model, generation, multimodal understanding, Plan, fine-tuning, deployment, usage, billing and diagnosis capabilities can all be handed, through Ark CLI + Skills, to local agents such as Claude Code, OpenCode and Codex to call."
**A program on a server and not the user's own machine**
> “无浏览器环境，例如远程开发机、CI 或 Agent 沙箱：”
> — Ark CLI README, https://github.com/volcengine/ark-cli/blob/main/README.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Environments without a browser, such as a remote development machine, CI or an agent sandbox:" (heading a login command)
**Coding Plan**
> “Coding Plan（coding-plan / coding-plan-team）：编程辅助套餐，按 tier 划档（lite/pro）。”
> — Ark CLI: arkcli-plans skill, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/SKILL.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Coding Plan (coding-plan / coding-plan-team): programming-assistance package, tiered (lite/pro)."
**Trae Agent program run by other software**
> “It provides a powerful CLI interface that can understand natural language instructions and execute complex software engineering workflows using various tools and LLM providers.”
> — Trae Agent README, https://github.com/bytedance/trae-agent; repository state of 5 February 2026, no effective date shown; read 22 December 2026.

Plan rules on which tools are allowed, and TRAE's rules: not read (plan pages, terms).

## D. Who may use it
> “personal 一个账号下一份订阅；team 是按席位（SeatID）粒度管理，每个席位绑一个子用户。”
> — Ark CLI: arkcli-plans skill, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/SKILL.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "personal: one subscription under one account; team: managed by seat (SeatID), each seat bound to one sub-user."
> “把 Agent Plan / Coding Plan 企业版席位绑定到 IAM 子用户。”
> — Ark CLI: plans team seat-assign, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/references/arkcli-plans-team-seat-assign.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Bind an Agent Plan / Coding Plan enterprise seat to an IAM sub-user."
Sharing, end users of an application, volunteers or members of a group: not addressed in: Ark CLI README, arkcli-plans skill, seat-assign. Terms: not read.

## E. Serving others
**Volcengine Ark API**
> “服务上线：基础模型或自定义模型一键部署为 Endpoint”
> — Ark CLI README, https://github.com/volcengine/ark-cli/blob/main/README.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Going live: deploy a base model or custom model as an Endpoint in one step."
**Trae Agent program**
> “Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:”
> — Trae Agent LICENSE, https://github.com/bytedance/trae-agent/blob/main/LICENSE; copyright 2025; read 22 December 2026.

Resale, proxying and acting for others under the hosted services: not read (terms).

## F. Automation
**Personal plans, unattended use**
> “严格模式，--yes 在非 TTY 下不放行：”
> — Ark CLI: 三方渠道订单首用数据协议签署, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/references/arkcli-plans-agreement-signing.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Strict mode: --yes does not let the call through outside a TTY:"
> “显式设置 ARKCLI_ALLOW_HEADLESS_PLAN_AGREEMENT=1：stderr 审计行后调 SignAccountAgreement 签署必选数据协议并放行，不开通 Harness 抵扣（给真·无人值守自动化 […]”
> — Ark CLI: 三方渠道订单首用数据协议签署, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/references/arkcli-plans-agreement-signing.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Explicitly set ARKCLI_ALLOW_HEADLESS_PLAN_AGREEMENT=1: after an audit line on stderr, call SignAccountAgreement to sign the required data agreements and let the call through, without enabling the Harness deduction (for truly unattended automation".
These cover signing of the first-use agreements where no person is at a terminal, for personal plans bought through third-party shops.
**Agents acting on the user's behalf**
> “[…] 第一次调用必须不带 --yes — 拿到 agreements 数组”
> — Ark CLI: arkcli-plans skill, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/SKILL.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

> “[…] 必须真人看过才能勾。”
> — Ark CLI: arkcli-plans skill, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/SKILL.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "The first call must be without --yes — obtain the agreements array." "A real person must have seen it before it can be ticked."
These cover purchases and renewals made by an agent.

## G. Output and subject matter
Naming or evaluating real people, public officials, public records, journalism, research, political work, lobbying, legal matters, decisions that affect people, surveillance, biometrics: not read (terms of TRAE and Volcengine Ark). Not addressed in: Ark CLI README, arkcli-plans skill, Trae Agent README.

## H. Data
> “火山官网在抖店/移动商城等三方渠道售卖 Agent Plan / Coding Plan 个人版时，下单环节无法签署数据授权协议。”
> — Ark CLI: 三方渠道订单首用数据协议签署, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/references/arkcli-plans-agreement-signing.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "When the Volcengine site sells Agent Plan / Coding Plan personal edition through third-party channels such as Doudian / mobile mall, the data authorization agreement cannot be signed in the ordering step."
> “[…] 团队版与 platform 不触发 […]”
> — Ark CLI: 三方渠道订单首用数据协议签署, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/references/arkcli-plans-agreement-signing.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "team edition and platform do not trigger it" (the signing check).
Covers which accounts are asked to sign a data authorization agreement at first use; the agreement's text on training, retention, location, governing law, sub-processors and opt-out: not read.
**Trae Agent program**
> “Trae Agent automatically records detailed execution trajectories for debugging and analysis:”
> — Trae Agent README, https://github.com/bytedance/trae-agent; repository state of 5 February 2026, no effective date shown; read 22 December 2026.


## I. Registration or approval
**Real-name verification**
> “[…] 开通模型要求账号已完成实名认证 […]”
> — Ark CLI: realname gate, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-auth/references/realname-gate.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "activating a model requires that the account has completed real-name verification".
**Approval for one plan**
> “[…] Coding Plan 企业版不再通过 CLI 销售，只有个人版可购买 […]”
> — Ark CLI: arkcli-plans skill, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/SKILL.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

> “[…] 直接说明该能力仅对白名单客户开放、请联系销售开白 […]”
> — Ark CLI: arkcli-plans skill, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/SKILL.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Coding Plan enterprise edition is no longer sold through the CLI; only the personal edition can be bought." "State directly that this is open only to whitelisted customers; contact sales to be whitelisted."
Technical registration (client id): not addressed in: Ark CLI README, arkcli-plans skill.

## J. Enforcement
> “严格模式，--yes 在非 TTY 下不放行： 无逃生 env：硬拒，返回 plan_agreement_required 结构化错误，引导到交互式终端签署；”
> — Ark CLI: 三方渠道订单首用数据协议签署, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-plans/references/arkcli-plans-agreement-signing.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "Strict mode: --yes does not let the call through outside a TTY: without the escape variable: hard refusal, returning the structured error plan_agreement_required and directing the user to sign in an interactive terminal".
Covers refusal of service where the agreements are unsigned. Suspension, termination and notice: not read (terms).

## K. Openings
A free quota is named as a kind of balance the program can show:
> “火山视觉免费额度命令的正确形态是 arkcli usage balance --type free-quota --modality ComputerVision --page-all --format json；套餐快照使用 arkcli usage plan --format json。”
> — Ark CLI: arkcli-gen intent and validation, https://github.com/volcengine/ark-cli/blob/main/skills/arkcli-gen/references/intent-and-validation.md; repository state of 15 December 2026, no effective date shown; read 22 December 2026.

Translation mine: "The correct form of the Volcengine Vision free-quota command is [command]; for a plan snapshot use [command]."
Its amount and conditions: not read (plan and pricing pages).
**Research design of the Trae Agent program**
> “This _research-friendly design_ enables the academic and open-source communities to contribute to and build upon the foundational agent framework, fostering innovation in the rapidly evolving field of AI agents.”
> — Trae Agent README, https://github.com/bytedance/trae-agent; repository state of 5 February 2026, no effective date shown; read 22 December 2026.

Credits, nonprofit, open-source and partner programmes: not addressed in: Ark CLI README, Trae Agent README.

## L. Documents not read, and why
- https://www.trae.ai (Terms of Service, Privacy Policy, plan pages): blocked by this session's network settings.
- https://www.volcengine.com (Ark documentation, plan pages, the data authorization agreement at /docs/82379/1928265, the model service agreement at /docs/82379/1142195): blocked by this session's network settings.
- trae.cn and the BytePlus international edition: not requested.
- Read in full: Ark CLI README, Trae Agent README (to the trajectory section), the agreement-signing document. Read in part: arkcli-plans skill, seat-assign, rotate-apikey, real-name check. The provider's GitHub repository Trae-AI/TRAE holds no terms.
