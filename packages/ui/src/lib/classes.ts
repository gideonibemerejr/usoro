import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const merge = extendTailwindMerge({ prefix: "usoro" });
export function cn(...values: ClassValue[]) {
  return merge(clsx(values));
}

// Resolve overrides after React Aria has computed the current interaction state.
export function classes<T>(
  base: string,
  override?: string | ((state: T) => string),
) {
  return typeof override === "function"
    ? (state: T) => cn(base, override(state))
    : cn(base, override);
}
