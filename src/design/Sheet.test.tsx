import { afterEach, expect, it, vi } from "vitest";
import { render, type Mounted } from "@/test/react";
import { sheetHeightFor } from "@/core/viewport";
import { Sheet } from "./Sheet";

const viewport = vi.hoisted(() => ({ height: 400, keyboardInset: 400 }));
vi.mock("@/shared/useLayout", () => ({ useVisualViewport: () => viewport }));
let mounted: Mounted | undefined;
afterEach(() => mounted?.unmount());

it.each([
  [400, 400, 56, 400, 400],
  [800, 0, 56, 744, 56],
  [760, 40, 56, 744, 56],
])(
  "fits a sheet above keyboard and action bar (%i/%i/%i)",
  (height, keyboardInset, bottomOffset, available, bottom) => {
    Object.assign(viewport, { height, keyboardInset });
    mounted = render(
      <Sheet
        open
        onClose={() => {}}
        title="Fictional sheet"
        snap="full"
        bottomOffset={bottomOffset}
      >
        <input aria-label="Draft" />
      </Sheet>,
    );
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!;
    expect(dialog.style.height).toBe(`${sheetHeightFor("full", available)}px`);
    expect(dialog.style.bottom).toBe(`${bottom}px`);
  },
);
