import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/facts.cases.ts", import.meta.url));
