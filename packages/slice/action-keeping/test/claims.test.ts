import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/claims.cases.ts", import.meta.url));
