# Perplexity

Form: `FORM.md`, evidence only. Day read: 22 December 2026. Quotations are verbatim from the text of each page; line breaks and page markup are removed.

The provider's legal pages on www.perplexity.ai answered an automated request with status 403 and a browser check; reading stopped there, as the form requires. The host docs.perplexity.ai could not be read from this session. This form rests on public repository pages of the provider; no contract, policy, plan page or product documentation was read.

**Kinds of account in the documents read:** API Platform account (API key). Consumer subscription and enterprise pages were not read.

## A. Governing documents

| Document | URL | Date shown | How read |
|---|---|---|---|
| perplexity-py repository README | https://raw.githubusercontent.com/perplexityai/perplexity-py/main/README.md | no date shown | part (searched by keyword and the sections quoted) |
| perplexity-py repository LICENSE (Apache 2.0) | https://raw.githubusercontent.com/perplexityai/perplexity-py/main/LICENSE | January 2004 (date of the standard licence) | part (heading and last lines) |
| modelcontextprotocol repository README (API Platform MCP Server) | https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/README.md | no date shown | part (first 90 lines) |
| modelcontextprotocol repository LICENSE (MIT) | https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/LICENSE | copyright 2025 | full |
| api-cookbook repository README | https://raw.githubusercontent.com/perplexityai/api-cookbook/main/README.md | no date shown | full |

- **Applies to:** client library

  > Apache License Version 2.0, January 2004

  perplexity-py repository LICENSE (Apache 2.0), https://raw.githubusercontent.com/perplexityai/perplexity-py/main/LICENSE, January 2004 (date of the standard licence); read 22 December 2026. Covers: licence of the client library.

- Documents located by address and not read: https://www.perplexity.ai/hub/legal/terms-of-service, /hub/legal/perplexity-api-terms-of-service, /hub/legal/enterprise-terms-of-service, /hub/legal/aup, /hub/legal/privacy-policy. Effective dates: not read.

## B. Credential

- **Applies to:** API

  > 1. Get your Perplexity API Key from the [API Portal](https://console.perplexity.ai)

  modelcontextprotocol repository README (API Platform MCP Server), https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/README.md, no date shown; read 22 December 2026. Covers: the key and where it is made.

- **Applies to:** API

  > so that your API Key is not stored in source control.

  perplexity-py repository README, https://raw.githubusercontent.com/perplexityai/perplexity-py/main/README.md, no date shown; read 22 December 2026. Covers: keeping the key.

- **Applies to:** API

  > The Agent Plugins format does not carry secrets, so set the `PERPLEXITY_API_KEY` environment variable through your client's plugin or MCP settings.

  modelcontextprotocol repository README (API Platform MCP Server), https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/README.md, no date shown; read 22 December 2026. Covers: keeping the key in other clients.

- Whether the key shows the kind of account, its lifetime and renewal: not addressed in: perplexity-py README (searched), MCP Server README (part).

## C. Use through other software

- **Applies to:** API

  > The official MCP server implementation for the Perplexity API Platform, providing AI assistants with real-time web search

  modelcontextprotocol repository README (API Platform MCP Server), https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/README.md, no date shown; read 22 December 2026. Covers: use through other AI assistants.

- **Applies to:** API

  > Most clients can be configured manually using the same `mcpServers` wrapper in their client config

  modelcontextprotocol repository README (API Platform MCP Server), https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/README.md, no date shown; read 22 December 2026. Covers: other clients.

- **Applies to:** API

  > The Perplexity Python library provides convenient access to the Perplexity REST API from any Python 3.10+ application.

  perplexity-py repository README, https://raw.githubusercontent.com/perplexityai/perplexity-py/main/README.md, no date shown; read 22 December 2026. Covers: use from the user's own applications.

## D. Who may use it

- Not addressed in: perplexity-py README (searched), MCP Server README (part), api-cookbook README. No contract or policy was read (see L).

## E. Serving others

- **Applies to:** MCP server program

  > to deal in the Software without restriction

  modelcontextprotocol repository LICENSE (MIT), https://raw.githubusercontent.com/perplexityai/modelcontextprotocol/main/LICENSE, copyright 2025; read 22 December 2026. Covers: the MCP server's own code.

- Making the service itself available to others, resale, proxying: not addressed in: perplexity-py README (searched), MCP Server README (part), api-cookbook README. No contract or policy was read (see L).

## F. Automation

- Not addressed in: perplexity-py README (searched), MCP Server README (part), api-cookbook README. No contract or policy was read (see L).

## G. Use of the output and subject matter

- Not addressed in: perplexity-py README (searched), MCP Server README (part), api-cookbook README. No contract or policy was read (see L).

## H. Data

- Not addressed in: perplexity-py README (searched), MCP Server README (part), api-cookbook README. No contract or policy was read (see L).

## I. Registration or approval

- **Applies to:** API

  > Maintainers review submissions before publishing them in the docs gallery.

  api-cookbook repository README, https://raw.githubusercontent.com/perplexityai/api-cookbook/main/README.md, no date shown; read 22 December 2026. Covers: review of projects sent to the provider's gallery.

- Registration of a client id, or approval of a route: not addressed in: perplexity-py README (searched), MCP Server README (part), api-cookbook README. No contract or policy was read (see L).

## J. Enforcement

- Not addressed in: perplexity-py README (searched), MCP Server README (part), api-cookbook README. No contract or policy was read (see L).

## K. Openings

- **Applies to:** API

  > Accepted projects appear in the [cookbook gallery on docs.perplexity.ai](https://docs.perplexity.ai/docs/cookbook) under Showcase.

  api-cookbook repository README, https://raw.githubusercontent.com/perplexityai/api-cookbook/main/README.md, no date shown; read 22 December 2026. Covers: a gallery for projects.

- Free tier, credits, nonprofit, open-source or research programme: not addressed in: perplexity-py README (searched), MCP Server README (part), api-cookbook README. The plan pages were not read (see L).

## L. Documents not read, and why

- Legal hub, Terms of Service, API Terms of Service, Enterprise Terms of Service, Acceptable Use Policy, Privacy Policy (www.perplexity.ai): the site refused automated reading (status 403, browser check); no other route was tried. A search also listed copies on hub-prod.perplexity.ai; they were not opened, for the same reason. Documentation (docs.perplexity.ai): refused by this session's network settings, not by the provider. A third party publishes summaries of these documents; they were not used.

