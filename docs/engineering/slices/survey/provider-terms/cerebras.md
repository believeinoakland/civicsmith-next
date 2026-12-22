# Cerebras

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed. The mark […] stands for text left out between the opening words of a list and the item quoted.

The hosts www.cerebras.ai, cloud.cerebras.ai and inference-docs.cerebras.ai could not be read from this session. This form rests on public repository pages of the provider; no contract, policy, plan page or product documentation was read.

**Kinds of account in the documents read:** Cerebras Inference API account (API key). Plan pages, and any subscription plan, were not read.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| cerebras-cloud-sdk-python repository README | https://raw.githubusercontent.com/Cerebras/cerebras-cloud-sdk-python/main/README.md | no date shown | part (searched by keyword and the sections quoted) |
| cerebras-cloud-sdk-python repository LICENSE (Apache 2.0) | https://raw.githubusercontent.com/Cerebras/cerebras-cloud-sdk-python/main/LICENSE | January 2004 (date of the standard licence) | part (heading) |
| inference-examples repository README | https://raw.githubusercontent.com/Cerebras/inference-examples/main/README.md | copyright 2024 | full |

- **Applies to:** client library

  > Apache License Version 2.0, January 2004 http://www.apache.org/licenses/ TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION 1.

  cerebras-cloud-sdk-python repository LICENSE (Apache 2.0), https://raw.githubusercontent.com/Cerebras/cerebras-cloud-sdk-python/main/LICENSE, January 2004 (date of the standard licence); read 22 December 2026. Covers: licence of the client library.

- Documents located by address and not read: https://www.cerebras.ai/terms-of-service, https://www.cerebras.ai/privacy-policy, https://cloud.cerebras.ai/privacy, https://www.cerebras.ai/policies, https://www.cerebras.ai/coupon-rules, https://www.cerebras.ai/referral-program. Effective dates: not read.

## B. Credential

- **Applies to:** API

  > Get an API Key from [cloud.cerebras.ai](https://cloud.cerebras.ai/) and add it to your environment variables:

  cerebras-cloud-sdk-python repository README, https://raw.githubusercontent.com/Cerebras/cerebras-cloud-sdk-python/main/README.md, no date shown; read 22 December 2026. Covers: the key and where the page says to put it.

- **Applies to:** API

  > TextStandard --> ```python import os from cerebras.cloud.sdk import Cerebras client = Cerebras( api_key=os.environ.get("CEREBRAS_API_KEY"), # This is the default and can be omitted ) completion = client.completions.create( prompt="It was a dark and stormy ", max_tokens=100, model="gpt-oss-120b", ) print(completion) ``` While you can provide an `api_key` keyword argument, we recommend using [python-dotenv](https://pypi.org/project/python-dotenv/) to add `CEREBRAS_API_KEY="My API Key"` to your `.env` file so that your API Key is not stored in source control.

  cerebras-cloud-sdk-python repository README, https://raw.githubusercontent.com/Cerebras/cerebras-cloud-sdk-python/main/README.md, no date shown; read 22 December 2026. Covers: keeping the key.

- Whether the key shows the kind of account, its lifetime and renewal: not addressed in: SDK README (searched), inference-examples README.

## C. Use through other software

- **Applies to:** API

  > The Cerebras Python library provides convenient access to the Cerebras REST API from any Python 3.10+ application.

  cerebras-cloud-sdk-python repository README, https://raw.githubusercontent.com/Cerebras/cerebras-cloud-sdk-python/main/README.md, no date shown; read 22 December 2026. Covers: use from the user's own applications.

- **Applies to:** API

  > - Learn how to integrate Cerebras with Streamlit to build interactive applications.

  inference-examples repository README, https://raw.githubusercontent.com/Cerebras/inference-examples/main/README.md, copyright 2024; read 22 December 2026. Covers: an example of use in an application.

## D. Who may use it

- Not addressed in: SDK README (searched), inference-examples README. No contract or policy was read (see L).

## E. Serving others

- **Applies to:** API

  > - Build commercially with high throughput - Effortlessly scale your AI workloads with our seamless clustering technology Our CS-3 systems can be quickly and easily clustered to create the largest AI supercomputers in the world, making it simple to place and run the largest models.

  cerebras-cloud-sdk-python repository README, https://raw.githubusercontent.com/Cerebras/cerebras-cloud-sdk-python/main/README.md, no date shown; read 22 December 2026. Covers: commercial building, in a list of what can be done with the service.

- Resale, proxying, acting on behalf of others: not addressed in: SDK README (searched), inference-examples README. No contract or policy was read (see L).

## F. Automation

- **Applies to:** API

  > - Build an AI agentic workflow using Langchain.

  inference-examples repository README, https://raw.githubusercontent.com/Cerebras/inference-examples/main/README.md, copyright 2024; read 22 December 2026. Covers: an example of agent use.

## G. Use of the output and subject matter

- Not addressed in: SDK README (searched), inference-examples README. No contract or policy was read (see L).

## H. Data

- Not addressed in: SDK README (searched), inference-examples README. No contract or policy was read (see L).

## I. Registration or approval

- Registration of a client id, or approval: not addressed in: SDK README (searched), inference-examples README. No contract or policy was read (see L).

## J. Enforcement

- Not addressed in: SDK README (searched), inference-examples README. No contract or policy was read (see L).

## K. Openings

- Not addressed in: SDK README (searched), inference-examples README. The pricing, coupon and referral pages were not read (see L).

## L. Documents not read, and why

- https://www.cerebras.ai/terms-of-service, /privacy-policy, /policies, /pricing; https://cloud.cerebras.ai/terms; https://inference-docs.cerebras.ai/llms.txt: hosts refused by this session's network settings, not by the provider. The other addresses in A are on the same hosts and were not requested. A third party publishes summaries of these documents; they were not used.

