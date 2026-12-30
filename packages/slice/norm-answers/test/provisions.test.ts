import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/provisions.cases.ts", import.meta.url));
