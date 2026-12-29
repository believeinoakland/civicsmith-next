// What a run directs, for whoever fetches: which addresses, by how each stands to the run as `slice/run-web` alone
// answers it, and which of its member's sign-ins. It looks at the run and never at a session, since a capture is
// fetched in the scheduler's call while its run waits.
// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
import type { RunId } from "@civicsmith/kernel-ops";
import { addressStands } from "@civicsmith/slice-run-web";
import type * as C from "../contract.ts";
import { directedAt } from "./openings.ts";
import { runKept } from "./runs.ts";
import { State } from "./state.ts";

export const runMandate: typeof C.runMandate = (assistant) => {
  const state = State.of(assistant);
  return (ctx, act) => {
    const run = runKept(state, act);
    if (run === null || run.end !== null || run.work === null || run.work.state === "opening") return null;
    // Nobody but its member, its own credential and the scheduler is told anything of it.
    const own =
      ctx.class === "scheduler" ||
      (ctx.class === "assistant" ? ctx.run?.id === run.run : ctx.class === "interface" && ctx.caller === run.member);
    if (!own) return null;
    const stands = (address: Parameters<typeof addressStands>[3]) =>
      addressStands(state.given.web, ctx, run.run as RunId, address);
    return {
      member: run.member ?? run.mintedBy,
      covers: (address, reached, purpose) => {
        const is = stands(address)?.is ?? null;
        if (is === null) return false;
        // The site named it, and not the AI.
        if (reached === "by_redirect") return is !== "in_confidence";
        return is === "found" || (is === "member" && purpose === "read");
      },
      variedFrom: (address) => {
        const is = stands(address);
        return is?.is === "varied" ? is.from : null;
      },
      whyNot: (address, purpose) => {
        const is = stands(address)?.is ?? null;
        if (is === "member" && purpose === "capture") return "address_undirected";
        if (is === "in_confidence") return "address_in_confidence";
        return is === "varied_spent" ? "varied_spent" : null;
      },
      finishes: false,
      // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
      directsLogin: (place) => directedAt(state, run, place),
    };
  };
};
