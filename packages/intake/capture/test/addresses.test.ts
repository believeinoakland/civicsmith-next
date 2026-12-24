import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/addresses.cases.ts", import.meta.url));
