import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/bodies.cases.ts", import.meta.url));
