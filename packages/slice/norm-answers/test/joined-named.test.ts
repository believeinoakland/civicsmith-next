import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-named.cases.ts", import.meta.url));
