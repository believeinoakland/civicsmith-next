import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/accusing.cases.ts", import.meta.url));
