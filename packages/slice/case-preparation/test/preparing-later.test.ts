import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/preparing-later.cases.ts", import.meta.url));
