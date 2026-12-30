import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/turned.cases.ts", import.meta.url));
