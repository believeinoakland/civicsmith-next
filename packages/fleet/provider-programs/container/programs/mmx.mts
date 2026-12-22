import { type Adapter, PAGE_MS, pageIn, reasonOf, soon } from "../adapter.mts";

export const adapter: Adapter = {
  version: ["mmx", "--version"],
  keeps: [".mmx/config.json"],

  // It signs in only at a terminal, though it asks nothing there.
  async signIn(run) {
    const argv = ["mmx", "auth", "login", "--recommend", "--region=global"];
    const program = run.start({ argv, terminal: true }).listen();
    const found = await program.until((text) => {
      const code = text.match(/Code:\s+(\S+)/)?.[1];
      const page = pageIn(text);
      return page === null || code === undefined ? null : { page, codeToType: code };
    }, PAGE_MS);
    if (found === null) return null;
    return {
      ...found,
      finish: () =>
        soon(async () => {
          if ((await run.read(".mmx/config.json"))?.includes('"oauth"') === true) return "done";
          return program.child.exitCode === null ? "waiting" : "refused";
        }),
    };
  },

  // A client of the provider's models and no agent: it has no tools. It prints an answer's text and nothing else.
  async *answer(run, ask) {
    const program = run.start({
      argv: [
        "mmx",
        "text",
        "chat",
        "--messages-file=-",
        "--stream",
        "--output=text",
        "--quiet",
        "--non-interactive",
        "--no-color",
        "--max-tokens=32000",
        ...(ask.model === null ? [] : [`--model=${ask.model}`]),
      ],
    });
    program.feed(
      JSON.stringify([
        ...(ask.instructions === "" ? [] : [{ role: "system", content: ask.instructions }]),
        { role: "user", content: ask.prompt },
      ]),
    );
    let some = false;
    for await (const text of program.pieces()) {
      some = true;
      yield { kind: "text", text };
    }
    const exit = await program.exited;
    yield exit === 0 && some ? { kind: "done", whole: true } : { kind: "failed", code: reasonOf(program.text) };
  },

  signOut: ["mmx", "auth", "logout", "--yes", "--non-interactive"],
};
