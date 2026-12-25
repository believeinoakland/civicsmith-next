import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/quiet.cases.ts", import.meta.url));
