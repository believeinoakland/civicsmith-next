import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/pursuit.cases.ts", import.meta.url));
