import { byAcp } from "../acp.mts";
import { type Adapter, byPasting } from "../adapter.mts";

export const adapter: Adapter = {
  version: ["devin", "--version"],
  keeps: [".local/share/devin/credentials.toml"],
  signIn: (run) => byPasting(run, { argv: ["devin", "auth", "login", "--force-manual-token-flow"] }, null),
  answer: (run, ask) => byAcp(run, { argv: ["devin", "acp"] }, ask),
  // The server that answers takes its key under the name the product had before.
  keyName: "WINDSURF_API_KEY",
  signOut: ["devin", "auth", "logout"],
};
