import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/answered.cases.ts", import.meta.url));
