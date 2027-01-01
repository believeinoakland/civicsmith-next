import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-unknown.cases.ts", import.meta.url));
