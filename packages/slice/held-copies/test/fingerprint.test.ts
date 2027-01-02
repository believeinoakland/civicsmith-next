import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/fingerprint.cases.ts", import.meta.url));
