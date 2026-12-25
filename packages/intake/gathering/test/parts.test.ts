import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/parts.cases.ts", import.meta.url));
workersSuite(new URL("./workers/removed.cases.ts", import.meta.url));
