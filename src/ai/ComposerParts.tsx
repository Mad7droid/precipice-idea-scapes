import { allPlugins } from "@/core/registry";
import type { RouteDimension } from "./router/types";

/** Shared pieces of the composer: route-lock sets, the pill style and the type picker. */

export const NO_LOCKS: ReadonlySet<RouteDimension> = new Set();
export const ALL_LOCKS: ReadonlySet<RouteDimension> = new Set([
  "intent",
  "scope",
  "types",
  "tier",
  "webSearch",
  "command",
]);
export const DIMENSION_NAMES: Record<RouteDimension, string> = {
  intent: "mode",
  scope: "scope",
  types: "types",
  tier: "model",
  webSearch: "web search",
  command: "command",
};

export const PILL =
  "mono cursor-pointer rounded-full border border-subtle bg-transparent px-2.5 py-1 " +
  "normal-case tracking-normal text-fg-secondary transition-colors duration-instant " +
  "ease-out hover:bg-hover hover:text-fg disabled:cursor-default disabled:opacity-40";

/** The types a composer may offer: the starter's subset, or every registered type. */
function offered(availableTypes?: string[]) {
  const all = allPlugins();
  const plugins =
    availableTypes && availableTypes.length > 0
      ? all.filter((p) => availableTypes.includes(p.type))
      : all;
  return { all, plugins };
}

/** The current type constraint in plain words, for the options summary. */
export function typesLabel(types: string[], availableTypes?: string[]): string {
  const { all, plugins } = offered(availableTypes);
  const selected = types.filter((t) => plugins.some((p) => p.type === t));
  const names = (list: string[]) =>
    list.map((t) => plugins.find((p) => p.type === t)?.label ?? t).join(" + ");
  if (selected.length === 0 || selected.length === plugins.length) {
    // "All types" is a lie when the scape's starter has already narrowed the menu.
    return plugins.length < all.length ? names(plugins.map((p) => p.type)) : "All types";
  }
  return names(selected);
}

/**
 * Constrains what the model is allowed to create.
 *
 * The common case is "everything", so an empty set means unconstrained rather than "nothing",
 * which keeps the default free of any prompt change at all.
 */
export function TypeChecklist({
  types,
  onChange,
  disabled,
  availableTypes,
}: {
  types: string[];
  onChange: (types: string[]) => void;
  disabled?: boolean;
  availableTypes?: string[];
}) {
  const { plugins } = offered(availableTypes);
  const selected = types.filter((t) => plugins.some((p) => p.type === t));
  const toggle = (type: string) => {
    const current = selected.length === 0 ? plugins.map((p) => p.type) : selected;
    const next = current.includes(type) ? current.filter((t) => t !== type) : [...current, type];
    // Every type on is the same as no constraint, and so is none: refusing to create
    // anything is never what someone means by unticking the last box.
    onChange(next.length === 0 || next.length === plugins.length ? [] : next);
  };
  return (
    <div role="group" aria-label="Types to create" className="flex flex-wrap gap-1.5">
      {plugins.map((plugin) => {
        const on = selected.length === 0 || selected.includes(plugin.type);
        return (
          <button
            type="button"
            key={plugin.type}
            aria-pressed={on}
            disabled={disabled}
            onClick={() => toggle(plugin.type)}
            className={PILL + (on ? " border-focus bg-selected !text-fg" : " text-fg-tertiary")}
          >
            {plugin.label}
          </button>
        );
      })}
    </div>
  );
}
