// Civicsmith's own wizards that this release offers: the id of each, and the digest of its English text, by which
// `slice/wizard-scripts` knows a copy, a side trip and one that was finished. They belong to `ui/wizards`, which runs in a
// browser and can't be imported here; `test/library.test.ts` compares the two, and prints the row that is to stand here
// where a wizard's words, steps or acts have changed.

import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { LibraryWizard } from "@civicsmith/slice-wizard-scripts";

const DIGESTS: Readonly<Record<string, string>> = {
  "set-up": "e356159cd4ff665e0c49f2730bb05aa996ef7798e1b51b65fdbb722e3226b777",
  welcome: "abcfed110d1b96a3c5c52d566b5f1519d75d42d7d75dd3100fbf2aa2591d7834",
  publish: "bfec357b8722b9fc8af5e958ce5292dac58f9c0bef29b156dde1f6fb860b48bd",
  "get-record": "8eb454f6861d2582f7767238c56877c539757c73ecfd33feaf2dc034752d687a",
  "check-claim": "1bacccf5a2adf6323e0d45fe6e26f8a5b5f187cde7e6621b0a39da34c0073b17",
  "first-question": "4ed9587502eaa05c10ea9ab3bb0cc3c531f3a7ab11e93d25f9810bee109a7bb0",
  proceeding: "0bf5b4b2880d9a6d2ad147e5107a62b8a0df85bc83872d43e63d44dbdc1fc451",
  money: "427ca1b8e5c895cf931c8fdae2f1f80648023828af6b9ebe4f86b3f52ed41620",
  timeline: "7552980e8178451414b212b4245fe3f50916d8715eb08afa00b462f19fafd611",
  "keep-asking": "7869d7055f5f1647a15fbba1e5d7a5062170a17b418cf8dc1812a4f4c17a714f",
  "other-case": "2d107586e69eeaad00242777c9dbc0a808d3327912d5c2948e66e414f38b8779",
  "team-identity": "70bd52317898a0a2e1be1c4e9e003a0171bf09e46f75112c19958fa68e3b962b",
  invite: "f8a637a85c131e647ccad7d9c2fbf92072c8b4ed99ff65db6bc5a6533eb8ecfb",
  "connect-ai": "efaa699a89e30eeecd5f2499b911d96bed6e96cd40e988cba02d000bf3ee2cad",
  ties: "a84ef3f92b001305cd236474301c0bb999132cb2b1ad60a62f28a25a779c7b93",
  "start-send": "eb5ebd248bb1c280a5c619395b03ef2ccc903c7f9c5025432aea2197986e370e",
  comment: "3a8f64ded535c9f4b75266543364efe92b861cee4c089373283d61f8592a6af3",
  demand: "90d124009f79b58ab444791d35baf7a093ce6fd0a7f35c99d63b7def056ff02a",
  refer: "909e24b3fcfef348d17b1ad150a782d434c1d0e6805e8c731b1040a140428c25",
  escalation: "cd3433f85cf2fe62f9c9b32cff6e8cf9b1b9d13aa80b09fb09e5676f35f3dd09",
  "pick-up-plan": "329ec92645a223fc69c24a72e2fe994ac91627b7c6ab7a92fe78c04cac50300d",
};

// canon:6axazg — Two libraries of wizards, and three that are required
export const LIBRARY: readonly LibraryWizard[] = Object.entries(DIGESTS).map(([wizard, digest]) => ({
  wizard,
  digest: digest as Sha256Hex,
}));
