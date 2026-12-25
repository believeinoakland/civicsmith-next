import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/aside.cases.ts", import.meta.url));
