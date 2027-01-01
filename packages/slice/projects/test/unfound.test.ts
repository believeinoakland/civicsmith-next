import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/unfound.cases.ts", import.meta.url));
