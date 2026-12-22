import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/connect.cases.ts", import.meta.url));
