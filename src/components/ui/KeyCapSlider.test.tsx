// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, expect, test, vi } from "vitest";
import { KeyCapSlider } from "./KeyCapSlider";

declare global {
  var __UI_SDK_STRICT__: boolean | undefined;
}

const playMechanicalSound = vi.fn();
vi.mock("@/lib/mechanicalAudio", () => ({
  playMechanicalSound: (...args: unknown[]) => playMechanicalSound(...args),
}));

beforeAll(() => {
  globalThis.__UI_SDK_STRICT__ = true;
  Element.prototype.getAnimations = () => [];
  Element.prototype.scrollIntoView = function () {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(() => {
  cleanup();
  playMechanicalSound.mockClear();
});

function Duration({
  onChange,
  disabled,
  disableSound,
}: {
  onChange?: (v: number) => void;
  disabled?: boolean;
  disableSound?: boolean;
}) {
  const [hours, setHours] = useState(2);
  return (
    <KeyCapSlider
      label="Shoot duration"
      inputLabel="Hours"
      unit="h"
      min={1}
      max={8}
      step={0.5}
      value={hours}
      onValueChange={(v) => {
        setHours(v);
        onChange?.(v);
      }}
      format={(v) => `${v} h`}
      marks={["Express", "Half day", "Full day"]}
      disabled={disabled}
      disableSound={disableSound}
    />
  );
}

test("the thumb is named by the label and reads the formatted value", () => {
  render(<Duration />);
  const thumb = screen.getByRole("slider", { name: "Shoot duration" });
  expect(thumb).toHaveProperty("value", "2");
  expect(thumb.getAttribute("aria-valuetext")).toBe("2 h");
  expect(thumb.getAttribute("min")).toBe("1");
  expect(thumb.getAttribute("max")).toBe("8");
  expect(thumb.getAttribute("step")).toBe("0.5");
});

test("arrow keys step by half an hour and report a number", async () => {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<Duration onChange={onChange} />);
  const thumb = screen.getByRole("slider", { name: "Shoot duration" });

  thumb.focus();
  await user.keyboard("{ArrowRight}");
  expect(onChange).toHaveBeenLastCalledWith(2.5);
  await user.keyboard("{ArrowLeft}{ArrowLeft}");
  expect(onChange).toHaveBeenLastCalledWith(1.5);
  expect(thumb.getAttribute("aria-valuetext")).toBe("1.5 h");
});

test("Home and End jump to the bounds", async () => {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<Duration onChange={onChange} />);
  screen.getByRole("slider", { name: "Shoot duration" }).focus();

  await user.keyboard("{End}");
  expect(onChange).toHaveBeenLastCalledWith(8);
  await user.keyboard("{Home}");
  expect(onChange).toHaveBeenLastCalledWith(1);
});

test("shows the value in the input and the marks under the track", () => {
  render(<Duration />);
  expect(screen.getByRole("textbox", { name: "Hours" })).toHaveProperty("value", "2");
  for (const mark of ["Express", "Half day", "Full day"]) {
    expect(screen.getByText(mark)).toBeTruthy();
  }
});

test("typing a number moves the slider", async () => {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<Duration onChange={onChange} />);
  const input = screen.getByRole("textbox", { name: "Hours" });

  await user.clear(input);
  await user.type(input, "6{Enter}");
  expect(onChange).toHaveBeenLastCalledWith(6);
  expect(screen.getByRole("slider", { name: "Shoot duration" })).toHaveProperty("value", "6");
});

test("typed numbers outside the range or off the step are corrected on commit", async () => {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<Duration onChange={onChange} />);
  const input = screen.getByRole("textbox", { name: "Hours" });

  await user.clear(input);
  await user.type(input, "20{Enter}");
  expect(onChange).toHaveBeenLastCalledWith(8);
  expect(input).toHaveProperty("value", "8");

  await user.clear(input);
  await user.type(input, "3.7");
  await user.tab();
  expect(onChange).toHaveBeenLastCalledWith(3.5);
  expect(input).toHaveProperty("value", "3.5");
});

test("clearing the input doesn't report an empty value", async () => {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<Duration onChange={onChange} />);
  await user.clear(screen.getByRole("textbox", { name: "Hours" }));
  expect(onChange).not.toHaveBeenCalled();
});

test("a step plays a tick unless sound is off", async () => {
  const user = userEvent.setup();
  render(<Duration />);
  screen.getByRole("slider", { name: "Shoot duration" }).focus();
  await user.keyboard("{ArrowRight}");
  expect(playMechanicalSound).toHaveBeenCalledWith("release");

  cleanup();
  playMechanicalSound.mockClear();
  render(<Duration disableSound />);
  screen.getByRole("slider", { name: "Shoot duration" }).focus();
  await user.keyboard("{ArrowRight}");
  expect(playMechanicalSound).not.toHaveBeenCalled();
});

test("a disabled slider can't be moved", async () => {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<Duration onChange={onChange} disabled />);
  const thumb = screen.getByRole("slider", { name: "Shoot duration" });
  expect(thumb).toHaveProperty("disabled", true);
  thumb.focus();
  await user.keyboard("{ArrowRight}");
  expect(onChange).not.toHaveBeenCalled();
});
