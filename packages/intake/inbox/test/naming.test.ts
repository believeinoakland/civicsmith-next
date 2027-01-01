import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/naming.cases.ts", import.meta.url));
