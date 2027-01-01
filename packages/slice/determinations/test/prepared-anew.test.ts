import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/prepared-anew.cases.ts", import.meta.url));
