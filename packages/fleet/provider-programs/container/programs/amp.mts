import { type Adapter, byLines, byPasting, together } from "../adapter.mts";
import { messages } from "../messages.mts";

const SETTINGS = JSON.stringify({
  "amp.updates.mode": "disabled",
  "amp.tools.enable": ["none"],
  "amp.tools.disable": ["*"],
});

export const adapter: Adapter = {
  version: ["amp", "--version"],
  keeps: [".local/share/amp/secrets.json"],
  files: { ".config/amp/settings.json": SETTINGS },

  keyName: "AMP_API_KEY",

  signIn: (run) => byPasting(run, { argv: ["amp", "login"] }, null),

  async *answer(run, ask) {
    // Its threads are shown to the whole of the member's workspace unless they are made private.
    const argv = [
      "amp",
      "--execute",
      "--stream-json",
      "--visibility=private",
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
    ];
    yield* byLines(run, { argv }, together(ask), messages({ listsOffered: true, inPieces: false, statesEnd: true }));
  },

  signOut: ["amp", "logout"],
};
