import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/measured-joined.cases.ts", import.meta.url));
