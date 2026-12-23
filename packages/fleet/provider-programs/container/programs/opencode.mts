import { type Adapter, byCommand, byLines, type Heard, pageIn, shell, together } from "../adapter.mts";
import { runLines } from "../run-lines.mts";

const CONFIG = JSON.stringify({
  update: "disable",
  share: "disabled",
  permissions: [{ action: "*", resource: "*", effect: "deny" }],
});

/** Its sign-in is a row of the database that holds its conversations too, so it is taken out by the program's own
 *  command, and given back by another. */
const SIGN_IN = ".opencode-sign-in/credentials.json";
const OUT = `umask 077 && mkdir -p "$HOME/.opencode-sign-in" && opencode auth export opencode > "$HOME/${SIGN_IN}.new" && grep -q '"value"' "$HOME/${SIGN_IN}.new" && mv "$HOME/${SIGN_IN}.new" "$HOME/${SIGN_IN}"`;
const BACK = `opencode auth import "$HOME/${SIGN_IN}" > /dev/null 2>&1 < /dev/null`;
/** Its sign-out asks which, by an id that is new each time it is given back. */
const EACH = `opencode auth export opencode | sed -n 's/^    "id": *"\\([^"]*\\)".*/\\1/p' | { ended=1; while read -r id; do opencode auth logout opencode "$id" < /dev/null && ended=0; done; exit $ended; }`;

export const adapter: Adapter = {
  version: ["opencode", "--version"],
  keeps: [SIGN_IN],
  files: { ".config/opencode/opencode.json": CONFIG },
  env: { OPENCODE_DISABLE_AUTOUPDATE: "1", OPENCODE_DISABLE_CLAUDE_CODE: "1" },

  signIn: (run) =>
    byCommand(run, { argv: shell(`opencode auth login opencode --method device && ${OUT}`) }, (text) => {
      const page = pageIn(text);
      const code = text.match(/Enter code:\s*(\S+)/)?.[1];
      return page === null || code === undefined ? null : { page, codeToType: code };
    }),

  // Without a title it asks a model for one too. What it renewed is taken out again once it has answered, so its end is told only when that is done.
  async *answer(run, ask) {
    const line = `${BACK}; opencode run --format=json --archived --title=answer "$@"; ended=$?; ${OUT}; exit $ended`;
    const argv = shell(line, ...(ask.model === null ? [] : [`--model=${ask.model}`]));
    let end: Heard | null = null;
    for await (const heard of byLines(run, { argv }, together(ask), runLines())) {
      if (heard.kind === "done" || heard.kind === "failed") end ??= heard;
      else yield heard;
    }
    if (end !== null) yield end;
  },

  signOut: shell(`${BACK} && ${EACH}`),
};
