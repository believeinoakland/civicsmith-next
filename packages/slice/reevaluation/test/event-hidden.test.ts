import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-hidden.cases.ts", import.meta.url));
