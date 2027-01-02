import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/named-by-nothing.cases.ts", import.meta.url));
