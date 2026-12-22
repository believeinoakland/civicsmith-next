import { type Adapter, byPasting, byWhole, together } from "../adapter.mts";

/** Its settings are of the form of the Gemini CLI's, whose empty list of tools offers the model none. */
const SETTINGS = JSON.stringify({ general: { enableAutoUpdate: false }, tools: { core: [] } });

const KEPT = ".tabnine/agent/";

export const adapter: Adapter = {
  version: ["tabnine", "--version"],
  keeps: [KEPT],
  files: { ".tabnine/agent/settings.json": SETTINGS },
  env: { NO_BROWSER: "true" },
  signIn: (run) =>
    byPasting(run, { argv: ["tabnine"] }, async () => (await run.read(`${KEPT}oauth_creds.json`)) !== null),
  answer: (run, ask) =>
    byWhole(
      run,
      ["tabnine", "--output-format=json", ...(ask.model === null ? [] : [`--model=${ask.model}`])],
      together(ask),
    ),
  signOut: null,
};
