import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-behind.cases.ts", import.meta.url));
