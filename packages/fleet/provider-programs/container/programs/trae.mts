import { Acp, byAcp } from "../acp.mts";
import { type Adapter, fields, list, orMoment, PAGE_MS, pageIn } from "../adapter.mts";

const PROTOCOL = { argv: ["traecli", "acp", "serve"] };

export const adapter: Adapter = {
  version: ["traecli", "--version"],
  // In which file it keeps its sign-in is not published: one whose name says so, in the folders it may have.
  keeps: [".trae/", ".config/trae/", ".local/share/trae/"].map((folder) => ({ folder, names: /auth|cred|token/i })),

  // The protocol's own sign-in, with the page taken from wherever the program gives it.
  async signIn(run) {
    const acp = new Acp(run, PROTOCOL);
    let shown: (page: string | null) => void = () => {};
    const page = new Promise<string | null>((resolve) => {
      shown = resolve;
    });
    acp.onMessage((_method, params) => {
      const found = pageIn(JSON.stringify(params));
      if (found !== null) shown(found);
    });
    void acp.program.until((text) => pageIn(text), PAGE_MS).then((found) => shown(found));
    let stands: "done" | "waiting" | "refused" = "waiting";
    const ended = acp
      .initialize()
      .then(({ authMethods }) => acp.call("authenticate", { methodId: fields(list(authMethods)[0]).id }))
      .then(
        () => {
          stands = "done";
        },
        () => {
          stands = "refused";
        },
      );
    const found = await Promise.race([page, ended.then(() => null)]);
    if (found === null) return null;
    return {
      page: found,
      codeToType: null,
      async finish() {
        await orMoment(ended);
        return stands;
      },
    };
  },

  answer: (run, ask) => byAcp(run, PROTOCOL, ask),
  signOut: null,
};
