import { act, useState } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render, type, type Mounted } from "@/test/react";
import { Composer, type ComposerProps } from "./Composer";

const router = vi.hoisted(() => ({ request: vi.fn() }));

vi.mock("@/desktop/runtime", () => ({ isDesktop: () => false }));
vi.mock("./router/jev", () => ({
  requestJev: router.request,
}));
beforeEach(() => {
  router.request.mockReset().mockImplementation(async (text: string) => ({
    ok: true,
    suggestion: {
      source: "jev",
      ms: 1,
      intent: { value: text.startsWith("What") ? "ask" : "edit", confidence: 0.99 },
    },
  }));
});
vi.mock("@/dictation/useDictation", () => ({
  useDictation: () => ({
    active: false,
    status: { kind: "unavailable" },
    handleShortcut: () => false,
  }),
}));
const views: Mounted[] = [];
afterEach(() => views.splice(0).forEach((view) => view.unmount()));

function mount(jevKey = "", accepted = true, extra: Partial<ComposerProps> = {}) {
  const sent = vi.fn(() => accepted);
  function Harness() {
    const [draft, setDraft] = useState("");
    return (
      <Composer
        {...extra}
        value={draft}
        onValueChange={setDraft}
        onSend={sent}
        onCancel={() => {}}
        busy={false}
        modelId="chatgpt/test"
        onModelChange={() => {}}
        scope="scape"
        onScopeChange={() => {}}
        types={[]}
        onTypesChange={() => {}}
        selectionCount={0}
        mode="edit"
        onModeChange={() => {}}
        sendLabel="Edit"
        routing={{
          enabled: true,
          jevKey,
          getContext: () => ({ selection: { count: 0, types: [] }, objects: [] }),
        }}
      />
    );
  }
  const view = render(<Harness />);
  views.push(view);
  const input = view.container.querySelector("textarea")!;
  const send = () =>
    act(async () => {
      view.container.querySelector<HTMLButtonElement>('[aria-label="Send"]')!.click();
    });
  return { ...view, input, send, sent };
}

it.each([
  ["Create a note about a fictional launch", "edit"],
  ["What is missing from this scape?", "ask"],
])("routes the exact draft %s and clears it", async (text, intent) => {
  const view = mount("test-key");
  type(view.input, text);
  await view.send();
  expect(view.sent).toHaveBeenCalledWith(text, expect.objectContaining({ intent }));
  expect(view.input.value).toBe("");
  expect(view.container.querySelector('[aria-label="Scapi mode"]')).toBeNull();
});

it.each([
  ["Create a fictional launch note", "edit"],
  ["What is missing from this scape?", "ask"],
])("routes clear on-device wording %s without an extra mode choice", async (text, intent) => {
  const view = mount();
  type(view.input, text);
  await view.send();
  expect(view.sent).toHaveBeenCalledWith(text, expect.objectContaining({ intent }));
  expect(view.input.value).toBe("");
});

it("waits for explicit intent on ambiguous text and preserves the draft on cancel", async () => {
  const view = mount();
  type(view.input, "A fictional launch roadmap");
  await view.send();
  expect(view.sent).not.toHaveBeenCalled();
  expect(view.container.textContent).toContain("Answer or edit the canvas?");
  act(() =>
    [...view.container.querySelectorAll("button")]
      .find((button) => button.textContent === "Cancel")!
      .click(),
  );
  expect(view.input.value).toBe("A fictional launch roadmap");
  await view.send();
  act(() =>
    [...view.container.querySelectorAll("button")]
      .find((button) => button.textContent === "Answer")!
      .click(),
  );
  expect(view.sent).toHaveBeenCalledWith(
    "A fictional launch roadmap",
    expect.objectContaining({ intent: "ask" }),
  );
  expect(view.input.value).toBe("");
});

it("invalidates intent confirmation when the draft changes", async () => {
  const view = mount();
  type(view.input, "A fictional launch roadmap");
  await view.send();
  type(view.input, "Create a note instead");
  expect(view.container.querySelector('[aria-label="Confirm request intent"]')).toBeNull();
  expect(view.sent).not.toHaveBeenCalled();
});

it("retains a controlled draft when its parent refuses submission", async () => {
  const view = mount("test-key", false);
  type(view.input, "Create a fictional launch note");
  await view.send();
  expect(view.sent).toHaveBeenCalledOnce();
  expect(view.input.value).toBe("Create a fictional launch note");
});

it("asks for intent when the router throws, without sending or losing the draft", async () => {
  router.request.mockRejectedValue(new Error("offline"));
  const view = mount("test-key");
  type(view.input, "A fictional launch roadmap");
  await view.send();
  expect(view.sent).not.toHaveBeenCalled();
  expect(view.container.querySelector('[aria-label="Confirm request intent"]')).not.toBeNull();
  expect(view.input.value).toBe("A fictional launch roadmap");
});

it("does not submit an obsolete draft after delayed routing", async () => {
  let finish!: (value: unknown) => void;
  router.request.mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const view = mount("test-key");
  type(view.input, "Create the first fictional note");
  await view.send();
  type(view.input, "An updated fictional brief");
  await act(async () =>
    finish({
      ok: true,
      suggestion: { source: "jev", ms: 1, intent: { value: "edit", confidence: 1 } },
    }),
  );
  expect(view.sent).not.toHaveBeenCalled();
  expect(view.input.value).toBe("An updated fictional brief");
});

it("hides voice controls on web and rotates the options chevron on open", () => {
  const view = mount();
  expect(view.container.querySelector('[aria-label="Start live voice"]')).toBeNull();
  expect(view.container.querySelector('[aria-label="Dictate"]')).toBeNull();
  const options = view.container.querySelector<HTMLButtonElement>('[aria-haspopup="dialog"]')!;
  expect(options.getAttribute("aria-expanded")).toBe("false");
  act(() => options.click());
  expect(options.getAttribute("aria-expanded")).toBe("true");
  expect(options.querySelector("svg")?.classList.contains("rotate-180")).toBe(true);
});

it("commits nested instructions when clicking outside the options", () => {
  const changed = vi.fn();
  const view = mount("", true, { controls: { instructions: true }, onInstructionsChange: changed });
  act(() => view.container.querySelector<HTMLButtonElement>('[aria-haspopup="dialog"]')!.click());
  const instructions = [...view.container.querySelectorAll("button")].find(
    (button) => button.textContent?.trim() === "Instructions",
  )!;
  expect(instructions.querySelector("svg")).not.toBeNull();
  act(() => instructions.click());
  type(
    view.container.querySelector<HTMLTextAreaElement>("#scape-instructions")!,
    "Use fictional examples.",
  );
  act(() => document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true })));
  expect(changed).toHaveBeenCalledWith("Use fictional examples.");
  expect(view.container.querySelector('[aria-label="Options"][role="dialog"]')).toBeNull();
});
