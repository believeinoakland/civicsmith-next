import { byAcp } from "../acp.mts";
import { type Adapter, fields } from "../adapter.mts";

export const adapter: Adapter = {
  version: ["junie", "--version"],
  keeps: [],
  keyName: "JUNIE_API_KEY",
  // Java looks for a home folder in the machine's list of users, and not in the environment.
  env: (home) => ({ JAVA_TOOL_OPTIONS: `-Duser.home=${home}` }),

  answer(run, ask) {
    const argv = [
      "junie",
      "--acp=true",
      "--agent-mode=chat",
      // The name of no tool. The model is then offered only the two calls by which it gives its answer.
      "--allowed-tools=none",
      "--skip-update-check",
      "--share-anonymous-statistics=false",
      ...(ask.model === null ? [] : [`--model=${ask.model}`]),
    ];
    const isAside = (update: Readonly<Record<string, unknown>>): boolean =>
      fields(fields(update._meta).junie).phase === "commentary";
    return byAcp(run, { argv }, { ...ask, model: null }, { cachedApart: true, isAside });
  },

  signOut: null,
};
