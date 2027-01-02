import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-lost.cases.ts", import.meta.url));
