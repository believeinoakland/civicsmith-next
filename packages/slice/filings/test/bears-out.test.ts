// Runs, in workerd and by itself, the cases of what bears out a letter and what a member only asked or entered.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/bears-out.cases.ts", import.meta.url));
