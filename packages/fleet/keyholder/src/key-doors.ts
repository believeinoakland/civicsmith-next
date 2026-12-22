// Where each provider takes an API key, as data. Each address, and the field that bounds an answer in the chat form, is
// from the pages named above its row, read on 22 December 2026; the other two forms have one field each, the form's
// own. None of it was tried with a key. For a provider the gateway knows, what its address there stands for is from
// https://developers.cloudflare.com/ai-gateway/usage/providers/, and said above the row where that page is in two minds
// or shows no such path. The key itself is the gateway's to add, as `Authorization: Bearer` at a door of ours in the
// gateway, so a form that would not take it so has no row here. What a provider's terms say of a kind of account is in
// the list of AIs. A provider whose key only starts an agent of its own has no door: nothing here could hold that agent
// to the tools and the reach the assistant is held to.

import type { CallForm, GatewayProvider, KeyDoor, KeyDoorId } from "../contract.ts";
import { deepFreeze } from "./freeze.ts";

type Forms = { readonly [F in CallForm]?: string };

/** The field that bounds what may be written in the chat form, which providers name in one of two ways. */
type ChatBound = "max_tokens" | "max_completion_tokens" | null;

const formsAt = (paths: Forms, chatBound: ChatBound): KeyDoor["forms"] => {
  const bounds = {
    "openai-responses": "max_output_tokens",
    "openai-chat": chatBound,
    "anthropic-messages": "max_tokens",
  } as const;
  return (Object.keys(bounds) as CallForm[]).flatMap((form) => {
    const path = paths[form];
    return path === undefined ? [] : [{ form, path, bound: bounds[form] }];
  });
};

/** A provider Cloudflare's gateway knows by itself. */
const known = (id: string, gateway: string, paths: Forms, chatBound: ChatBound = "max_tokens"): KeyDoor => ({
  id: id as KeyDoorId,
  gateway: gateway as GatewayProvider,
  custom: null,
  conversation: null,
  forms: formsAt(paths, chatBound),
});

/** A provider the account's gateway is told of. Two doors of one provider share what the gateway is told. */
const custom = (
  id: string,
  { slug, name, base }: { readonly slug: string; readonly name: string; readonly base: string },
  paths: Forms,
  chatBound: ChatBound = "max_tokens",
): KeyDoor => ({
  id: id as KeyDoorId,
  gateway: `custom-civicsmith-${slug}` as GatewayProvider,
  custom: { slug: `civicsmith-${slug}`, name, base },
  conversation: null,
  forms: formsAt(paths, chatBound),
});

const openCode = { slug: "opencode", name: "OpenCode", base: "https://opencode.ai" } as const;

const rows: readonly KeyDoor[] = [
  // https://developers.cloudflare.com/ai-gateway/usage/providers/openai/ and
  // https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create
  known(
    "openai",
    "openai",
    { "openai-responses": "/responses", "openai-chat": "/chat/completions" },
    "max_completion_tokens",
  ),
  // https://developers.cloudflare.com/ai-gateway/usage/providers/anthropic/
  known("anthropic", "anthropic", { "anthropic-messages": "/v1/messages" }),
  // https://docs.aws.amazon.com/bedrock/latest/userguide/inference-chat-completions.html and
  // https://developers.cloudflare.com/ai-gateway/usage/providers/bedrock/, which shows no `/openai` path; the bound is
  // from https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-openai.html. What is stored is not one
  // key: it is the account's `accessKeyId`, `secretAccessKey` and `region`, as JSON, by which the gateway signs each
  // request. Written with no space in it, it passes the form a key is given by. A door is of one region, which must be
  // the JSON's too.
  known(
    "amazon-bedrock-us-east-1",
    "aws-bedrock",
    { "openai-chat": "/bedrock-runtime/us-east-1/openai/v1/chat/completions" },
    "max_completion_tokens",
  ),
  // https://inference-docs.cerebras.ai/api-reference/chat-completions
  known("cerebras", "cerebras", { "openai-chat": "/chat/completions" }, "max_completion_tokens"),
  // https://docs.cohere.com/docs/compatibility-api. The gateway's page says that its address stands for
  // `https://api.cohere.ai/v1`, but its examples add `/v1` to it, and so does this row; it shows no `/compatibility`
  // path.
  known("cohere", "cohere", { "openai-chat": "/compatibility/v1/chat/completions" }),
  // https://api-docs.deepseek.com/api/create-chat-completion and https://api-docs.deepseek.com/guides/anthropic_api.
  // The gateway's page shows no `/anthropic` path.
  known("deepseek", "deepseek", {
    "openai-chat": "/chat/completions",
    "anthropic-messages": "/anthropic/v1/messages",
  }),
  // https://aistudio.google.com/docs/openai, which names no field that bounds what is written. The gateway's page shows
  // no `/openai` path.
  known("google", "google-ai-studio", { "openai-chat": "/v1beta/openai/chat/completions" }, null),
  // https://docs.mistral.ai/api/endpoint/chat
  known("mistral", "mistral", { "openai-chat": "/v1/chat/completions" }),
  // https://openrouter.ai/docs/api_reference/overview. The gateway's page says that its address stands for
  // `https://openrouter.ai/api/v1`, as here, but its example adds `/v1` to it; it shows no `/responses` path.
  known("openrouter", "openrouter", { "openai-chat": "/chat/completions", "openai-responses": "/responses" }),
  // https://docs.perplexity.ai/docs/orchestrator/quickstart: the way to a model alone. The provider's other API
  // searches the web by itself, and is the only one the gateway's page shows.
  known("perplexity", "perplexity-ai", {
    "openai-responses": "/orchestrator/v1/responses",
    "openai-chat": "/orchestrator/v1/chat/completions",
    "anthropic-messages": "/orchestrator/v1/messages",
  }),
  // https://docs.x.ai/developers/rest-api-reference/inference/responses and
  // https://docs.x.ai/developers/rest-api-reference/inference/chat-completions. In both forms the bound leaves out what
  // the model reasons, so an answer may take more than it says. The gateway's page says that its address stands for
  // `https://api.x.ai/v1`, but its first example adds `/v1` to it, and so does this row.
  known(
    "xai",
    "grok",
    { "openai-responses": "/v1/responses", "openai-chat": "/v1/chat/completions" },
    "max_completion_tokens",
  ),

  // https://www.alibabacloud.com/help/en/model-studio/compatibility-of-openai-with-dashscope. The address each
  // workspace has of its own, which the page recommends, can't be a row; this one serves every workspace of the
  // Singapore region. The bound is from
  // https://www.alibabacloud.com/help/en/model-studio/qwen-api-via-openai-chat-completions, by which the `max_tokens`
  // of the first page is to go.
  custom(
    "alibaba",
    { slug: "alibaba", name: "Alibaba Cloud Model Studio", base: "https://dashscope-intl.aliyuncs.com" },
    { "openai-chat": "/compatible-mode/v1/chat/completions" },
    "max_completion_tokens",
  ),
  // https://docs.fireworks.ai/tools-sdks/openai-compatibility, with its pages on the other two forms
  custom(
    "fireworks",
    { slug: "fireworks", name: "Fireworks", base: "https://api.fireworks.ai" },
    {
      "openai-responses": "/inference/v1/responses",
      "openai-chat": "/inference/v1/chat/completions",
      "anthropic-messages": "/inference/v1/messages",
    },
  ),
  // https://huggingface.co/docs/inference-providers/tasks/chat-completion. The gateway's own row for it goes to an
  // older service, by model.
  custom(
    "huggingface",
    { slug: "huggingface", name: "Hugging Face", base: "https://router.huggingface.co" },
    { "openai-chat": "/v1/chat/completions" },
  ),
  // https://kilo.ai/docs/gateway/api-reference
  custom(
    "kilo",
    { slug: "kilo", name: "Kilo", base: "https://ai-gateway.kilo.ai" },
    {
      "openai-responses": "/api/v1/responses",
      "openai-chat": "/api/v1/chat/completions",
      "anthropic-messages": "/api/v1/messages",
    },
  ),
  // https://dev.meta.ai/docs/protocols and https://dev.meta.ai/docs/protocols/chat-completions
  custom(
    "meta",
    { slug: "meta", name: "Meta", base: "https://api.meta.ai" },
    {
      "openai-responses": "/v1/responses",
      "openai-chat": "/v1/chat/completions",
      "anthropic-messages": "/v1/messages",
    },
    "max_completion_tokens",
  ),
  // https://platform.minimax.io/docs/api-reference/api-overview and
  // https://platform.minimax.io/docs/api-reference/text-openai-api
  custom(
    "minimax",
    { slug: "minimax", name: "MiniMax", base: "https://api.minimax.io" },
    {
      "openai-responses": "/v1/responses",
      "openai-chat": "/v1/chat/completions",
      "anthropic-messages": "/anthropic/v1/messages",
    },
    "max_completion_tokens",
  ),
  // https://platform.kimi.ai/docs/api/overview and https://platform.kimi.ai/docs/api/chat
  custom(
    "moonshot",
    { slug: "moonshot", name: "Moonshot (Kimi)", base: "https://api.moonshot.ai" },
    {
      "openai-responses": "/v1/responses",
      "openai-chat": "/v1/chat/completions",
      "anthropic-messages": "/anthropic/v1/messages",
    },
    "max_completion_tokens",
  ),
  // https://www.kimi.com/code/docs/en/: the key of a membership, at an address of its own. This is the one for
  // overseas; a membership of China's has another, `https://api.kimi.com`. No page of its gives the chat form's bound.
  custom(
    "kimi-code",
    { slug: "kimi-code", name: "Kimi Code", base: "https://api.kimi.ai" },
    {
      "openai-responses": "/coding/v1/responses",
      "openai-chat": "/coding/v1/chat/completions",
      "anthropic-messages": "/coding/v1/messages",
    },
    null,
  ),
  // https://portal.nousresearch.com/api/openapi
  custom(
    "nous",
    { slug: "nous", name: "Nous Research", base: "https://inference-api.nousresearch.com" },
    { "openai-chat": "/v1/chat/completions" },
  ),
  // https://docs.ollama.com/api/authentication and https://docs.ollama.com/api/openai-compatibility
  custom(
    "ollama",
    { slug: "ollama", name: "Ollama", base: "https://ollama.com" },
    {
      "openai-responses": "/v1/responses",
      "openai-chat": "/v1/chat/completions",
      "anthropic-messages": "/v1/messages",
    },
    "max_completion_tokens",
  ),
  // https://opencode.ai/docs/console/models/: models paid by use. No page of its gives the chat form's bound.
  custom(
    "opencode",
    openCode,
    {
      "openai-responses": "/inference/openai/v1/responses",
      "openai-chat": "/inference/openai/v1/chat/completions",
      "anthropic-messages": "/inference/anthropic/v1/messages",
    },
    null,
  ),
  // https://opencode.ai/docs/console/go/ and https://opencode.ai/docs/console/harnesses/: the Go plans. A client is
  // asked to name itself in `user-agent` too. Neither page gives the chat form's bound.
  {
    ...custom(
      "opencode-go",
      openCode,
      {
        "openai-responses": "/inference/go/openai/v1/responses",
        "openai-chat": "/inference/go/openai/v1/chat/completions",
        "anthropic-messages": "/inference/go/anthropic/v1/messages",
      },
      null,
    ),
    conversation: "x-opencode-session",
  },
  // https://creator.poe.com/docs/external-applications/openai-compatible-api, and its page on the Anthropic form
  custom(
    "poe",
    { slug: "poe", name: "Poe", base: "https://api.poe.com" },
    {
      "openai-responses": "/v1/responses",
      "openai-chat": "/v1/chat/completions",
      "anthropic-messages": "/v1/messages",
    },
  ),
  // https://platform.stepfun.ai/docs/en/api-reference/chat/chat-completion-create, and its pages on the other two
  // forms. A plan's key has other addresses, under `/step_plan`.
  custom(
    "stepfun",
    { slug: "stepfun", name: "StepFun", base: "https://api.stepfun.ai" },
    {
      "openai-responses": "/v1/responses",
      "openai-chat": "/v1/chat/completions",
      "anthropic-messages": "/v1/messages",
    },
  ),
  // https://mimo.mi.com/docs/en-US/api/chat/openai-api-post, its pages on the other two forms, and
  // https://mimo.mi.com/docs/en-US/quick-start/faq/api-integration, by which a key is taken as a bearer's too. A plan's
  // key has other addresses.
  custom(
    "xiaomi",
    { slug: "xiaomi", name: "Xiaomi MiMo", base: "https://api.xiaomimimo.com" },
    {
      "openai-responses": "/v1/responses",
      "openai-chat": "/v1/chat/completions",
      "anthropic-messages": "/anthropic/v1/messages",
    },
    "max_completion_tokens",
  ),
  // https://docs.z.ai/api-reference/introduction and https://docs.z.ai/api-reference/llm/chat-completion. A plan's key
  // has other addresses, under `/api/coding`.
  custom(
    "zai",
    { slug: "zai", name: "Z.ai", base: "https://api.z.ai" },
    { "openai-chat": "/api/paas/v4/chat/completions" },
  ),
];

export const keyDoors: readonly KeyDoor[] = deepFreeze(rows);
