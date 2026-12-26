import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/stage.cases.ts", import.meta.url));
