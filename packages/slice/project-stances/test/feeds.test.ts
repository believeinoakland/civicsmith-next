import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/feeds.cases.ts", import.meta.url));
