// Runs in workerd, by themselves, the cases of what was made of an act since its event was withdrawn, and of how a newer
// edition has a finding.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/since-withdrawn.cases.ts", import.meta.url));
