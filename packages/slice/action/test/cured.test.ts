import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/cured.cases.ts", import.meta.url));
