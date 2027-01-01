import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/why-out.cases.ts", import.meta.url));
