import { type Adapter, byPasting, byWhole, geminiObject, together } from "../adapter.mts";

/** Its settings are of the form of the Gemini CLI's, whose empty list of tools offers the model none. */
const SETTINGS = JSON.stringify({ general: { enableAutoUpdate: false }, tools: { core: [] } });

/** Its folder is of the Gemini CLI's form too, which writes each conversation beside the sign-in. */
const CREDENTIALS = ".tabnine/agent/oauth_creds.json";

export const adapter: Adapter = {
  version: ["tabnine", "--version"],
  keeps: [CREDENTIALS],
  files: { ".tabnine/agent/settings.json": SETTINGS },
  env: { NO_BROWSER: "true" },
  keyName: "TABNINE_TOKEN",
  signIn: (run) => byPasting(run, { argv: ["tabnine"] }, () => run.settled(CREDENTIALS)),
  answer: (run, ask) =>
    byWhole(
      run,
      ["tabnine", "--output-format=json", ...(ask.model === null ? [] : [`--model=${ask.model}`])],
      together(ask),
      geminiObject,
    ),
  signOut: null,
};
