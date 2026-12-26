import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL(`./workers/${process.env.CASES}.cases.ts`, import.meta.url));
