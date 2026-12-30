// Asking the installer from its own page. The permission and the work's credential are cookies that no script here can
// read, so none of it is ever within reach.
import type { InstallerPaths, Told } from "../../contract.ts";
import { INSTALLER_PATHS } from "../paths.ts";
import { isFields, jsonIn } from "../read.ts";

type Path = Exclude<keyof InstallerPaths, "install" | "update" | "callback">;
/** What the installer answered, or `null` where it wasn't reached or what came is none of its answers. */
export type Came<T> = Told<T> | null;
export type Asks = <T>(path: Path, sent?: unknown) => Promise<Came<T>>;
/** Why something came to nothing: a refusal, or that the installer wasn't reached. */
export type Fault = Extract<Told<never>, { readonly ok: false }> | "unreached";

/** Takes the browser's `fetch`. An answer is of the form that `InstallerPaths` says of its address: page and program are
 *  of one build. */
export const asksBy =
  (fetching: typeof fetch): Asks =>
  async <T>(path: Path, sent: unknown = null) => {
    try {
      const response = await fetching(INSTALLER_PATHS[path], {
        ...{ method: "POST", credentials: "same-origin", cache: "no-store" },
        headers: { "content-type": "application/json" },
        body: JSON.stringify(sent),
      });
      const told = jsonIn(await response.text());
      const isTold = isFields(told) && (told["ok"] === true ? "value" in told : typeof told["code"] === "string");
      return isTold ? (told as unknown as Told<T>) : null;
    } catch {
      return null;
    }
  };
