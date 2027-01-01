// Runs the cases of who said that anybody can get the document of a filing, inside workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/on-word.cases.ts", import.meta.url));
