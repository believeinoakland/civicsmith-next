import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/copied-event.cases.ts", import.meta.url));
