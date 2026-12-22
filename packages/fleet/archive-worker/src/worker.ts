// The Worker's entry. The main program reaches its default export through a service binding, and it hosts the class that
// runs the container, asleep when idle. No other file imports this one.

import { Container, ContainerProxy } from "@cloudflare/containers";
import { type Deps, handle } from "./handler.ts";

// The platform finds it by name beside the class that needs it.
export { ContainerProxy };

/** What the worker is deployed with. */
export interface Env {
  /** The team's file store for captured bytes, which the worker only reads. */
  readonly CAPTURES?: R2Bucket;
  readonly READER?: DurableObjectNamespace;
  /** The build, as it was installed. */
  readonly VERSION?: string;
}

// canon:sppjdb — The seven fleet members: what each does, what it reads, and how it runs
/** The image that reads archives. It is handed every byte it works on, and has no internet access. A request under way,
 *  its answer's last byte included, keeps it awake. */
export class ArchiveReader extends Container<Env> {
  override defaultPort = 8080;
  override sleepAfter = "5m";
  override enableInternet = false;
}

// canon:hgsrwd — Long readings are carried by a durable workflow, and heavy kinds of file are read by established tools on a larger machine, built in stages
/** The one instance there is: the cap on how many run at once is one. */
const INSTANCE = "reader";

const depsOf = ({ CAPTURES, READER, VERSION }: Env): Deps => ({
  store: CAPTURES ?? null,
  reader:
    READER === undefined
      ? null
      : (path, body) =>
          READER.get(READER.idFromName(INSTANCE)).fetch(
            new Request(`http://container${path}`, { method: "POST", body }),
          ),
  build: VERSION || null,
});

export default { fetch: (request, env) => handle(depsOf(env), request) } satisfies ExportedHandler<Env>;
