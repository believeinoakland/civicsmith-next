// Civicsmith's own wizards that this release offers: the id of each, and the digest of its English text, by which
// `slice/wizard-scripts` knows a copy, a side trip and one that was finished. They belong to `ui/wizards`, which runs in a
// browser and can't be imported here; `test/library.test.ts` compares the two, and prints the row that is to stand here
// where a wizard's words, steps or acts have changed.

import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { LibraryWizard } from "@civicsmith/slice-wizard-scripts";

const DIGESTS: Readonly<Record<string, string>> = {
  "set-up": "d58f65f8dbf3034898d72a5a796b380c15a84b578d15d11c611b002a15b91f1b",
  welcome: "abcfed110d1b96a3c5c52d566b5f1519d75d42d7d75dd3100fbf2aa2591d7834",
  publish: "bfec357b8722b9fc8af5e958ce5292dac58f9c0bef29b156dde1f6fb860b48bd",
  "get-record": "8eb454f6861d2582f7767238c56877c539757c73ecfd33feaf2dc034752d687a",
  "check-claim": "0112d0fd25f7c36cff4ee5aca3b19505775e22340149eefa93ce3bd0c903bb29",
  "first-question": "4ed9587502eaa05c10ea9ab3bb0cc3c531f3a7ab11e93d25f9810bee109a7bb0",
  proceeding: "2d40c9b53ffbc0164acd2b4a6f751762fe3dc66e0f29b1a63e2ae82481f09f95",
  money: "cd35993d636604991e4330ab94a2fe40ef5a369d0c14644452be315bc4d7c2ed",
  timeline: "7552980e8178451414b212b4245fe3f50916d8715eb08afa00b462f19fafd611",
  "keep-asking": "7869d7055f5f1647a15fbba1e5d7a5062170a17b418cf8dc1812a4f4c17a714f",
  "other-case": "2d107586e69eeaad00242777c9dbc0a808d3327912d5c2948e66e414f38b8779",
  "team-identity": "217a001b311a371a8c218bcb24ad6ba09a0bfd53257740714d5fd7ff52e45ea9",
  invite: "f8a637a85c131e647ccad7d9c2fbf92072c8b4ed99ff65db6bc5a6533eb8ecfb",
  "connect-ai": "efaa699a89e30eeecd5f2499b911d96bed6e96cd40e988cba02d000bf3ee2cad",
  ties: "962c284a4b59530c1ae57690c187d0bdc1491516aee00f8da46519cd3f219f29",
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
