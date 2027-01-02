// Runs in workerd, by themselves, the cases of a To-do and a joining once the papers of an act are gone.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/gone-since.cases.ts", import.meta.url));
