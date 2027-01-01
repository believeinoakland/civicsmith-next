import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/way-went.cases.ts", import.meta.url));
