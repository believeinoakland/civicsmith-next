import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/gone-for-good.cases.ts", import.meta.url));
