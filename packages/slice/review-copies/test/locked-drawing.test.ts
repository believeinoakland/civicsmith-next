import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/locked-drawing.cases.ts", import.meta.url));
