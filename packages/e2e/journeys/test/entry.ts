// The entry a release writes: the program with what the release fixes. The list of AIs is signed by nobody here, so no
// listed AI is offered.
import { mainProgram, type Release } from "@civicsmith/app-plane";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";

const release: Release = {
  build: "journeys",
  checker: {
    version: "civicsmith-checker/1",
    sha256: "0".repeat(64) as Sha256Hex,
    size: 1,
    name: "check-case.mjs",
    runs: { runtime: "node", from: "22" },
    releasedAt: "https://civicsmith.example.org/releases/journeys/checker",
  },
  checkerAt: "/release/check-case.mjs",
  interfaceBuildAt: "/release/build.txt",
  lawyersPageAt: "/release/lawyers-page.txt",
  list: { text: "", signature: "" },
  listKeys: [],
  feedWords: null,
  fileRefusedWords: null,
};

const { Store, worker, AssistantDesk } = mainProgram(release);

export { AssistantDesk, Store };
export default worker;
