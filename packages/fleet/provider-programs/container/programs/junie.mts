import { byAcp } from "../acp.mts";
import { type Adapter, shell } from "../adapter.mts";

/** It is a Java program, which looks for its home folder and for whom to trust where only Java's own options say. Its own
 *  runtime has the tool that adds to what it trusts; the platform's authority is the last in the file that names it. */
const START = [
  'runtime="$(dirname "$(command -v junie)")/junie-app/lib/runtime"',
  'options="-Duser.home=$HOME"',
  'if [ -n "$SSL_CERT_FILE" ]; then',
  '  cat "$runtime/lib/security/cacerts" > "$HOME/trusted"',
  `  awk '/BEGIN CERT/ { one = "" } { one = one $0 "\\n" } END { printf "%s", one }' "$SSL_CERT_FILE" |`,
  '    "$runtime/bin/keytool" -importcert -noprompt -alias platform -keystore "$HOME/trusted" -storepass changeit > /dev/null 2>&1',
  '  options="$options -Djavax.net.ssl.trustStore=$HOME/trusted"',
  "fi",
  'JAVA_TOOL_OPTIONS="$options" exec junie "$@"',
].join("\n");

const CONFIG = JSON.stringify({ "auto-update": false, brave: false });

/** An agent with none of its tools, whose words are what the model is told. It is left the two by which it hands over an
 *  answer, which are no use of anything, and one that reads the documents of its own skills. */
const agentOf = (instructions: string): string =>
  `---\nname: answers\ndescription: Answers in words\ntools: []\n---\n\n${instructions}\n`;

/** Its sign-in is on a screen of its own alone, and its provider's pages name no other for a machine without a browser:
 *  there it takes a key, as they say. */
export const adapter: Adapter = {
  version: shell(START, "--version"),
  keeps: [],
  files: { ".junie/config.json": CONFIG },
  env: { JUNIE_SKIP_UPDATE_CHECK: "true", JUNIE_SHARE_ANONYMOUS_STATISTICS: "false" },
  keyName: "JUNIE_API_KEY",
  signIn: async () => null,
  async *answer(run, ask) {
    await run.write("work/agents/answers.md", agentOf(ask.instructions || "Answer what you are asked."));
    const argv = shell(
      START,
      "--acp",
      "true",
      "--agent",
      "answers",
      "--agent-location",
      "agents",
      "--skill-default-locations",
      "false",
    );
    yield* byAcp(run, { argv }, { ...ask, instructions: "" });
  },
  signOut: null,
};
