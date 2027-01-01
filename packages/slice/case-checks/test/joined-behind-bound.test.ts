import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-behind-bound.cases.ts", import.meta.url));
