import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/staying-in.cases.ts", import.meta.url));
