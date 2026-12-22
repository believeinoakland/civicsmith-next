// The lines several coding programs print an answer in, one form with small differences: a first line that lists the
// tools offered, the provider's stream events as they come, whole messages, and a result with the use.

import { type Fields, fields, type Heard, list, reasonOf, useApart, useWithin } from "./adapter.mts";

export interface MessageForm {
  /** Whether the first line's list of tools is what the model is offered. One program lists all it has. */
  readonly listsOffered: boolean;
  /** Whether text comes as stream events, or in whole messages alone. */
  readonly inPieces: boolean;
  /** Whether the use counts what was cached within what went in. */
  readonly cachedWithin?: boolean;
  /** Whether it says why the provider ended the answer. One says that it ended by itself whatever the provider said. */
  readonly statesEnd: boolean;
}

export function messages(form: MessageForm): (said: Fields) => readonly Heard[] {
  let whole: boolean | null = null;
  const ends = (reason: unknown): void => {
    if (!form.statesEnd || typeof reason !== "string") return;
    whole = whole !== false && !/max_tokens|context_window/.test(reason);
  };
  return (said) => {
    switch (said.type) {
      case "system":
        return form.listsOffered && said.subtype === "init" && list(said.tools).length > 0 ? [{ kind: "tool" }] : [];
      case "stream_event": {
        const event = fields(said.event);
        if (event.type === "content_block_start") {
          return /tool_use/.test(String(fields(event.content_block).type)) ? [{ kind: "tool" }] : [];
        }
        if (event.type === "message_delta") {
          ends(fields(event.delta).stop_reason);
          return [];
        }
        const { type, text } = fields(event.delta);
        return form.inPieces &&
          event.type === "content_block_delta" &&
          type === "text_delta" &&
          typeof text === "string"
          ? [{ kind: "text", text }]
          : [];
      }
      case "assistant": {
        const message = fields(said.message);
        ends(message.stop_reason);
        const blocks = list(message.content).map(fields);
        if (blocks.some((b) => /tool_use/.test(String(b.type)))) return [{ kind: "tool" }];
        return form.inPieces
          ? []
          : blocks.flatMap((b): Heard[] =>
              b.type === "text" && typeof b.text === "string" ? [{ kind: "text", text: b.text }] : [],
            );
      }
      case "result": {
        const { input_tokens, cache_read_input_tokens, cache_creation_input_tokens, output_tokens } = fields(
          said.usage,
        );
        const use =
          form.cachedWithin === true
            ? useWithin(input_tokens, cache_read_input_tokens, output_tokens)
            : useApart(input_tokens, cache_read_input_tokens, cache_creation_input_tokens, output_tokens);
        if (said.is_error === true || said.subtype !== "success") {
          const why = [said.result, said.error, said.errors].map((v) => (v === undefined ? "" : JSON.stringify(v)));
          return [use, { kind: "failed", code: reasonOf(why.join(" ")) }];
        }
        ends(said.stop_reason);
        ends(said.terminal_reason);
        return [use, { kind: "done", whole }];
      }
      default:
        return [];
    }
  };
}
