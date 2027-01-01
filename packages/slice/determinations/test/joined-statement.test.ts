import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-statement.cases.ts", import.meta.url));
