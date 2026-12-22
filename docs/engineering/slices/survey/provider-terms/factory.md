# Factory (Droid)

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out between the opening words of a list and the item quoted.

The hosts factory.ai (which leads to factory.com) and docs.factory.ai (docs.factory.com) could not be read from this session. This form rests on two public repository pages of the provider; no contract, policy, plan page or product documentation was read.

**Kinds of account in the documents read:** not established: the plan and contract pages were not read. The repositories read describe a Factory API key.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| factory repository README | https://raw.githubusercontent.com/Factory-AI/factory/main/README.md | no date shown | full |
| droid-action repository README | https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md | no date shown | part (searched by keyword and the sections quoted) |

- **Applies to:** program

  > Copyright © 2025-2026 Factory AI. All rights reserved.

  factory repository README, https://raw.githubusercontent.com/Factory-AI/factory/main/README.md, no date shown; read 22 December 2026. Covers: the licence line of the repository.

- Documents located by address and not read: https://factory.ai/terms, https://factory.ai/terms-of-service, https://factory.ai/legal/terms, https://factory.ai/legal/terms-may-27-2026, https://factory.ai/legal/eula. Effective dates: not read.

## B. Credential

- **Applies to:** API key

  > Generate a token at [https://app.factory.ai/settings/api-keys](https://app.factory.ai/settings/api-keys) and save it as `FACTORY_API_KEY` in your repository or organization secrets.

  droid-action repository README, https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md, no date shown; read 22 December 2026. Covers: making the key and where the page says to keep it.

- Whether the key shows the kind of account, its lifetime and renewal: not addressed in: factory README, droid-action README (searched).

## C. Use through other software

- **Applies to:** API key

  > Everything runs inside GitHub Actions using your Factory API key, so the bot never leaves your repository and operates with the permissions you grant.

  droid-action repository README, https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md, no date shown; read 22 December 2026. Covers: the provider's agent on a CI server.

- **Applies to:** API key

  > One CI-agnostic script, [`bitbucket/droid-review.sh`](bitbucket/droid-review.sh), runs the review from Bitbucket Pipelines (Cloud), Jenkins, or Bamboo (Data Center).

  droid-action repository README, https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md, no date shown; read 22 December 2026. Covers: the agent run by other CI systems.

- **Applies to:** program

  > ## SDKs - [TypeScript SDK](https://github.com/Factory-AI/droid-sdk-typescript) - [Python SDK](https://github.com/Factory-AI/droid-sdk-python)

  factory repository README, https://raw.githubusercontent.com/Factory-AI/factory/main/README.md, no date shown; read 22 December 2026. Covers: software development kits are offered.

- **Applies to:** API key

  > **CI Steward does not run on pull requests from forks.** `workflow_run` executes in the base repository with write-scoped tokens and access to secrets, so checking out a fork's commit and running commands against it would hand the pull request author the app token, the workflow token, and your Factory API key.

  droid-action repository README, https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md, no date shown; read 22 December 2026. Covers: keeping the key from people outside the repository.

## D. Who may use it

- Not addressed in: factory README, droid-action README (searched). No contract or policy was read (see L).

## E. Serving others

- Not addressed in: factory README, droid-action README (searched). No contract or policy was read (see L).

## F. Automation

- **Applies to:** API key

  > Set `automatic_review: true` to run code reviews automatically on non-draft PRs.

  droid-action repository README, https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md, no date shown; read 22 December 2026. Covers: automatic runs.

- **Applies to:** API key

  > - To run on a schedule, invoke the action from a cron-triggered workflow with `security_scan_schedule: true`.

  droid-action repository README, https://raw.githubusercontent.com/Factory-AI/droid-action/main/README.md, no date shown; read 22 December 2026. Covers: scheduled runs.

## G. Use of the output and subject matter

- Not addressed in: factory README, droid-action README (searched). No contract or policy was read (see L).

## H. Data

- Not addressed in: factory README. No contract or policy was read (see L).

## I. Registration or approval

- Registration of a client id, or approval: not addressed in: factory README, droid-action README (searched). No contract or policy was read (see L).

## J. Enforcement

- Not addressed in: factory README, droid-action README (searched). No contract or policy was read (see L).

## K. Openings

- Not addressed in: factory README, droid-action README (searched). The pricing page was not read (see L).

## L. Documents not read, and why

- https://factory.ai/terms, /privacy, /pricing and https://docs.factory.ai/llms.txt: each led to factory.com or docs.factory.com, hosts refused by this session's network settings, not by the provider. The other four addresses in A are on the same site and were not requested. The SDK repositories and the guides linked from the README: not opened.

