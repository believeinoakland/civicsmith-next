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
  "get-record": "f71495a153d7b968b10039e1e28be49cf393cb41c3bacb2644d987c4062c75ad",
  "check-claim": "0112d0fd25f7c36cff4ee5aca3b19505775e22340149eefa93ce3bd0c903bb29",
  "first-question": "4ed9587502eaa05c10ea9ab3bb0cc3c531f3a7ab11e93d25f9810bee109a7bb0",
  proceeding: "2d40c9b53ffbc0164acd2b4a6f751762fe3dc66e0f29b1a63e2ae82481f09f95",
  money: "cd35993d636604991e4330ab94a2fe40ef5a369d0c14644452be315bc4d7c2ed",
  timeline: "c8be001b422b19d0486ba04b75897021468735892104fcbe2ae0811e59ce7291",
  "keep-asking": "7869d7055f5f1647a15fbba1e5d7a5062170a17b418cf8dc1812a4f4c17a714f",
  "other-case": "2d107586e69eeaad00242777c9dbc0a808d3327912d5c2948e66e414f38b8779",
  "team-identity": "7f41a70f9e69a8c3b90d4f5bb8aa48482e79b3146dae04d76e6d0c77ec2b2003",
  invite: "02eef964624d4b9a06acc9ccfb506a0ef3e4a91fd5e1ac0f994679bd0471d1c7",
  "connect-ai": "efaa699a89e30eeecd5f2499b911d96bed6e96cd40e988cba02d000bf3ee2cad",
  ties: "962c284a4b59530c1ae57690c187d0bdc1491516aee00f8da46519cd3f219f29",
  "start-send": "eb5ebd248bb1c280a5c619395b03ef2ccc903c7f9c5025432aea2197986e370e",
  comment: "3a8f64ded535c9f4b75266543364efe92b861cee4c089373283d61f8592a6af3",
  demand: "90d124009f79b58ab444791d35baf7a093ce6fd0a7f35c99d63b7def056ff02a",
  refer: "06c16709796c650332804841a7a92042db79ec38c18f8f828c3d4ad3488ec404",
  escalation: "cd3433f85cf2fe62f9c9b32cff6e8cf9b1b9d13aa80b09fb09e5676f35f3dd09",
  "pick-up-plan": "329ec92645a223fc69c24a72e2fe994ac91627b7c6ab7a92fe78c04cac50300d",
};

// canon:6axazg — Two libraries of wizards, and three that are required
export const LIBRARY: readonly LibraryWizard[] = Object.entries(DIGESTS).map(([wizard, digest]) => ({
  wizard,
  digest: digest as Sha256Hex,
}));
