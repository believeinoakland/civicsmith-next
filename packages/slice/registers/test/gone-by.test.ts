// Runs the cases of by which act a row, or a file's document, went, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/gone-by.cases.ts", import.meta.url));
