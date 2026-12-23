// The receiving side of the team's page: one exchange for each loading of it.
import { type Sha256Stream, startSha256 } from "@civicsmith/kernel-grammar";
import type {
  CopyReceived,
  Offered,
  PageSays,
  Receiving,
  ReceivingEnded,
  ReceivingHost,
  ToolSays,
} from "../contract.ts";
import { PIECE_BYTES, pieceLength, readToolSays, TOOL_OLDEST, TOOL_PROTOCOLS } from "./says.ts";
import { isOlder, isToolOrigin, largestOf, WAIT_LIMITS } from "./stated.ts";

/** Where the exchange stands: `asking` while the address is judged, `held` once the copy came whole. */
type Stage =
  | { readonly at: "alone" | "calling" | "asking" | "held" | "over" }
  | { readonly at: "sign_in" | "ready"; readonly protocol: number }
  | {
      readonly at: "receiving";
      readonly offered: Offered;
      readonly from: CopyReceived["address"];
      readonly bytes: Uint8Array;
      readonly digest: Sha256Stream;
      next: number;
    };

export function receiveCopy(host: ReceivingHost): Receiving {
  const { opener } = host;
  if (opener === null) {
    host.show({ at: "alone" });
    return { signedInNow() {}, stop() {} };
  }

  let stage: Stage = { at: "calling" };
  let peer: string | null = null;
  /** The release that greeted this page, by which it was let in. */
  let release: string | null = null;
  let unwait = (): void => {};
  const wait = (milliseconds: number, then: () => void): void => {
    unwait();
    unwait = host.after(milliseconds, then);
  };
  const say = (says: PageSays): void => {
    if (peer !== null) opener.say(says, peer);
  };
  const end = (why: ReceivingEnded, says: PageSays | null = { civicsmith: "stopped" }): void => {
    unwait();
    stage = { at: "over" };
    if (says !== null) say(says);
    host.show({ at: "ended", why });
  };
  const silent = (): void => end("tool_silent");

  const ready = (protocol: number): void => {
    stage = { at: "ready", protocol };
    // The tool makes the copy before it offers it.
    wait(WAIT_LIMITS.copy + WAIT_LIMITS.answer, silent);
    say({ civicsmith: "ready", protocol });
    host.show({ at: "waiting" });
  };

  const hello = ({ tool, protocols }: Extract<ToolSays, { civicsmith: "hello" }>): void => {
    release = tool;
    const protocol = TOOL_PROTOCOLS.find((one) => protocols.includes(one));
    if (isOlder(tool, TOOL_OLDEST)) end("tool_too_old", { civicsmith: "refused", why: "tool_too_old" });
    else if (protocol === undefined) end("no_shared_protocol", { civicsmith: "refused", why: "no_shared_protocol" });
    else if (host.signedIn()) ready(protocol);
    else {
      unwait();
      stage = { at: "sign_in", protocol };
      say({ civicsmith: "sign_in" });
      host.show({ at: "sign_in" });
    }
  };

  const finish = (offered: Offered, from: CopyReceived["address"], bytes: Uint8Array, digest: Sha256Stream): void => {
    unwait();
    stage = { at: "held" };
    say({ civicsmith: "have_it" });
    const { copy, takenAt, left } = offered;
    host.show({
      at: "received",
      // canon:w3w457 — What a member's own browser brings in never earns the grade of the system's own capture
      copy: {
        offered,
        address: from,
        bytes,
        sha256: digest.digest(),
        came: "own_browser",
        means: "browser_tool",
        stated: { copy, takenAt, left },
      },
    });
  };

  const ask = (index: number): void => {
    wait(WAIT_LIMITS.answer, silent);
    say({ civicsmith: "next", index });
  };

  const offer = async (offered: Offered): Promise<void> => {
    if (offered.tool !== release) return end("not_as_offered");
    if (offered.bytes > largestOf(offered.mediaType)) return end("copy_too_large");
    const asking: Stage = { at: "asking" };
    stage = asking;
    wait(WAIT_LIMITS.answer, () => end("address_not_judged"));
    // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
    const judged = await (async () => host.takesAddress(offered.address))().catch(() => null);
    if (stage !== asking) return;
    if (judged === null) return end("address_not_judged");
    if (!judged.ok) return end(judged.code, { civicsmith: "refused", why: "address_not_taken" });
    const digest = startSha256();
    const bytes = new Uint8Array(offered.bytes);
    if (offered.bytes === 0) return finish(offered, judged.value, bytes, digest);
    stage = { at: "receiving", offered, from: judged.value, bytes, digest, next: 0 };
    host.show({ at: "receiving", offered, received: 0 });
    ask(0);
  };

  const piece = (index: number, given: Uint8Array): void => {
    if (stage.at !== "receiving") return;
    const { offered, from, bytes, digest, next } = stage;
    // One asked for by the page that stood here before.
    if (index < next) return;
    if (index > next || given.length !== pieceLength(offered.bytes, index)) return end("not_as_offered");
    bytes.set(given, index * PIECE_BYTES);
    digest.update(given);
    const received = index * PIECE_BYTES + given.length;
    if (received === offered.bytes) return finish(offered, from, bytes, digest);
    stage.next = index + 1;
    host.show({ at: "receiving", offered, received });
    ask(index + 1);
  };

  host.onSaid((said, origin) => {
    if (/^(over|alone|held)$/.test(stage.at)) return;
    if (peer === null ? !isToolOrigin(origin) : origin !== peer) return;
    const read = readToolSays(said);
    if (!read.ok) return;
    const says = read.value;
    if (peer === null) {
      if (says.civicsmith !== "hello") return;
      peer = origin;
      hello(says);
    } else if (says.civicsmith === "stopped") end("tool_stopped", null);
    else if (says.civicsmith === "offer" && stage.at === "ready" && says.protocol === stage.protocol)
      void offer(says.offered);
    else if (says.civicsmith === "piece") piece(says.index, says.bytes);
  });
  wait(WAIT_LIMITS.answer, () => {
    stage = { at: "alone" };
    host.show({ at: "alone" });
  });
  // It says only that a page is here, and to whom is not known yet, so it is said to any.
  opener.say({ civicsmith: "here" }, "*");
  host.show({ at: "waiting" });

  return {
    signedInNow() {
      if (stage.at === "sign_in") ready(stage.protocol);
    },
    stop() {
      if (stage.at === "over" || stage.at === "alone") return;
      // The tool let its own copy go when it was told that this page has it.
      end("you_stopped", stage.at === "held" ? null : { civicsmith: "stopped" });
    },
  };
}
