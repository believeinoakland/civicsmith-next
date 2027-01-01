import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-gone.cases.ts", import.meta.url));
