import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/above.cases.ts", import.meta.url));
