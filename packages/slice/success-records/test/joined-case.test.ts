import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-case.cases.ts", import.meta.url));
