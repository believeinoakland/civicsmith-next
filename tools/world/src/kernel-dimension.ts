import { bindDimensionPackage, createDimensions, dimensionsReader } from "@civicsmith/kernel-dimension";
import type { PackageDeclaration } from "@civicsmith/kernel-store";
import { starter, value, type World } from "./world.ts";

/** The dimensions' kernel. A package's own hold is `dimensionOf`; the reader of every dimension, `everyDimension`. */
export const dimensionsOf = starter("kernel-dimension", () => createDimensions());
export const dimensionOf = (w: World, declaration: PackageDeclaration) =>
  value(bindDimensionPackage(dimensionsOf(w), declaration));
export const everyDimension = (w: World) => dimensionsReader(dimensionsOf(w));
