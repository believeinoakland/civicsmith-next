// Runs, in workerd and by itself, the cases of `workers/lists-public.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/lists-public.cases.ts", import.meta.url));
