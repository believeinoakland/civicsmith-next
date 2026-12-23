import { byAcp } from "../acp.mts";
import type { Adapter } from "../adapter.mts";

const SETTINGS = JSON.stringify({ cloudSessionSync: false });

/** It signs a person in on a screen of its own alone; a machine without one is given a key. By itself it may look and
 *  change nothing; that it looked ends the answer. */
export const adapter: Adapter = {
  version: ["droid", "--version"],
  keeps: [],
  files: { ".factory/settings.json": SETTINGS },
  env: { FACTORY_DROID_AUTO_UPDATE_ENABLED: "false" },
  keyName: "FACTORY_API_KEY",
  signIn: async () => null,
  answer: (run, ask) => byAcp(run, { argv: ["droid", "exec", "--output-format=acp"] }, ask),
  signOut: null,
};
