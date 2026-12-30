// Runs in workerd, by themselves, the cases of votes entered twice and merged since.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/merged-votes.cases.ts", import.meta.url));
