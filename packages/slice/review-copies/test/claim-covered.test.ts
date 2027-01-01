import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/claim-covered.cases.ts", import.meta.url));
