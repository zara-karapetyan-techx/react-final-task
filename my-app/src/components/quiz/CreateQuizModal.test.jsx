import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.mock("./CreateQuizModal.css", () => ({}), { virtual: true });

jest.mock("../ui/button/Button", () => ({
  __esModule: true,
  default: ({ children, onClick, disabled, ...rest }) => (
    <div
      role="button"
      aria-disabled={disabled ? "true" : "false"}
      onClick={onClick}
      {...rest}
    >
      {children}
    </div>
  ),
}));

jest.mock("../ui/input/Input", () => ({
  __esModule: true,
  default: ({ label, value, onChange }) => (
    <label>
      <span>{label}</span>
      <input aria-label={label} value={value} onChange={onChange} />
    </label>
  ),
}));

import CreateQuizModal from "./CreateQuizModal";

afterEach(() => {
  jest.restoreAllMocks();
});

test("renders nothing when closed", () => {
  const { container } = render(
    <CreateQuizModal open={false} onClose={jest.fn()} onGenerate={jest.fn()} />
  );
  expect(container).toBeEmptyDOMElement();
});

test("opens with default state, Escape closes, and keydown listener is cleaned up", async () => {
  const onClose = jest.fn();

  const addSpy = jest.spyOn(window, "addEventListener");
  const removeSpy = jest.spyOn(window, "removeEventListener");

  const { unmount } = render(
    <CreateQuizModal open={true} onClose={onClose} onGenerate={jest.fn()} />
  );

  expect(screen.getByText(/Create New Quiz/i)).toBeInTheDocument();
  expect(screen.getByLabelText("Topic")).toHaveValue("");
  expect(screen.getByLabelText("Language")).toHaveValue("English");
  expect(screen.getByLabelText("Difficulty")).toHaveValue("Medium");
  expect(screen.getByLabelText(/Number of Questions/i)).toHaveValue("5");
  expect(screen.getByLabelText(/Special Requirements/i)).toHaveValue("");

  expect(addSpy).toHaveBeenCalledWith("keydown", expect.any(Function));
  fireEvent.keyDown(window, { key: "Escape" });
  expect(onClose).toHaveBeenCalledTimes(1);

  unmount();
  expect(removeSpy).toHaveBeenCalledWith("keydown", expect.any(Function));
});

test("backdrop closes but clicking inside modal does not", () => {
  const onClose = jest.fn();
  const { container } = render(
    <CreateQuizModal open={true} onClose={onClose} onGenerate={jest.fn()} />
  );

  const backdrop = container.querySelector(".cqm-backdrop");
  const modal = container.querySelector(".cqm-modal");

  fireEvent.mouseDown(modal);
  expect(onClose).not.toHaveBeenCalled();

  fireEvent.mouseDown(backdrop);
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("close (✕) button calls onClose", async () => {
  const onClose = jest.fn();
  render(
    <CreateQuizModal open={true} onClose={onClose} onGenerate={jest.fn()} />
  );
  const user = userEvent.setup();

  await user.click(screen.getByRole("button", { name: /close/i }));
  expect(onClose).toHaveBeenCalled();
});

test("early return in handleGenerate when cannot generate (topic empty) — no side effects", async () => {
  const onClose = jest.fn();
  const onGenerate = jest.fn();

  render(
    <CreateQuizModal open={true} onClose={onClose} onGenerate={onGenerate} />
  );
  const user = userEvent.setup();

  const generateBtn = screen.getByRole("button", { name: /generate quiz/i });
  expect(generateBtn).toHaveAttribute("aria-disabled", "true");

  await user.click(generateBtn);

  expect(onGenerate).not.toHaveBeenCalled();
  expect(onClose).not.toHaveBeenCalled();
  expect(generateBtn).toHaveTextContent("Generate Quiz");
});

test("fills form and generates quiz; busy state toggles and values trimmed/converted; then closes", async () => {
  const onClose = jest.fn();
  const onGenerate = jest.fn();

  jest.useFakeTimers();
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

  render(
    <CreateQuizModal open={true} onClose={onClose} onGenerate={onGenerate} />
  );

  await user.type(screen.getByLabelText("Topic"), "  JavaScript  ");
  await user.selectOptions(screen.getByLabelText("Language"), "Spanish");
  await user.selectOptions(screen.getByLabelText("Difficulty"), "Hard");
  await user.selectOptions(screen.getByLabelText(/Number of Questions/i), "15");
  await user.type(
    screen.getByLabelText(/Special Requirements/i),
    "  focus strings  "
  );

  const generateBtn = screen.getByRole("button", { name: /generate quiz/i });
  expect(generateBtn).toHaveAttribute("aria-disabled", "false");

  await user.click(generateBtn);

  expect(screen.getByText(/Generating.../i)).toBeInTheDocument();
  expect(generateBtn).toHaveAttribute("aria-disabled", "true");

  await act(async () => {
    jest.advanceTimersByTime(300);
  });

  expect(onGenerate).toHaveBeenCalledTimes(1);
  expect(onGenerate).toHaveBeenCalledWith({
    topic: "JavaScript",
    language: "Spanish",
    difficulty: "Hard",
    numQuestions: 15,
    requirements: "focus strings",
  });
  expect(onClose).toHaveBeenCalledTimes(1);

  jest.useRealTimers();
});

test("reopening resets the form and busy state", async () => {
  const onClose = jest.fn();
  const onGenerate = jest.fn();

  const { rerender } = render(
    <CreateQuizModal open={true} onClose={onClose} onGenerate={onGenerate} />
  );

  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Topic"), "Temp");
  await user.selectOptions(screen.getByLabelText("Language"), "German");

  rerender(
    <CreateQuizModal open={false} onClose={onClose} onGenerate={onGenerate} />
  );

  rerender(
    <CreateQuizModal open={true} onClose={onClose} onGenerate={onGenerate} />
  );

  expect(screen.getByLabelText("Topic")).toHaveValue("");
  expect(screen.getByLabelText("Language")).toHaveValue("English");
  expect(
    screen.getByRole("button", { name: /generate quiz/i })
  ).toHaveAttribute("aria-disabled", "true");
});
