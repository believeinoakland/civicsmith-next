import { byAcp } from "../acp.mts";
import type { Adapter } from "../adapter.mts";

const CONFIG = JSON.stringify({ "auto-update": false, brave: false });

/** Its sign-in is on a screen of its own alone, and its provider's pages name no other for a machine without a browser:
 *  there it takes a key, as they say. Its terminal tool stays on whatever it is told. */
export const adapter: Adapter = {
  version: ["junie", "--version"],
  keeps: [],
  files: { ".junie/config.json": CONFIG },
  env: { JUNIE_SKIP_UPDATE_CHECK: "true", JUNIE_SHARE_ANONYMOUS_STATISTICS: "false" },
  keyName: "JUNIE_API_KEY",
  signIn: async () => null,
  answer: (run, ask) => byAcp(run, { argv: ["junie", "--acp", "true"] }, ask),
  signOut: null,
};
