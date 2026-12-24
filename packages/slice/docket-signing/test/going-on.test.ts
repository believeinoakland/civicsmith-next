import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/going-on.cases.ts", import.meta.url));
