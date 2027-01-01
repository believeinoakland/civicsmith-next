// Runs, in workerd and by themselves, the cases of a figure typed into a calculation and asked of the words cited for it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/typed.cases.ts", import.meta.url));
