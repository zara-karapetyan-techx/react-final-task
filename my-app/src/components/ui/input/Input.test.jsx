import React, { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

jest.mock("./Input.css", () => ({}), { virtual: true });

import Input from "./Input";

describe("Input (ui/input/Input.jsx)", () => {
  test("renders with a label, associates it to the input via wrapping <label>, and applies classes", () => {
    const { container } = render(
      <Input label="Email" name="email" type="email" />
    );
    const control = screen.getByLabelText(/email/i);
    expect(control).toBeInTheDocument();
    expect(control).toHaveAttribute("type", "email");
    expect(control).toHaveClass("control");

    const wrapper = container.querySelector("label.field");
    const span = container.querySelector("span.label");
    expect(wrapper).toBeInTheDocument();
    expect(span).toBeInTheDocument();
    expect(span).toHaveTextContent("Email");
  });

  test("forwards arbitrary props to the input element", () => {
    render(
      <Input
        label="Password"
        name="password"
        type="password"
        placeholder="••••••••"
        autoComplete="new-password"
        readOnly
      />
    );
    const control = screen.getByLabelText(/password/i);
    expect(control).toHaveAttribute("name", "password");
    expect(control).toHaveAttribute("type", "password");
    expect(control).toHaveAttribute("placeholder", "••••••••");
    expect(control).toHaveAttribute("autocomplete", "new-password");
    expect(control).toHaveAttribute("readonly");
  });

  test("does not render the label <span> when label is missing or empty string", () => {
    const { container, rerender } = render(
      <Input name="username" placeholder="User" />
    );
    expect(screen.getByRole("textbox")).toBeInTheDocument();
    expect(container.querySelector("span.label")).toBeNull();

    rerender(<Input label="" name="username" />);
    expect(container.querySelector("span.label")).toBeNull();
  });

  test("calls onChange when typing and can be controlled by parent", async () => {
    const user = userEvent.setup();

    function Controlled() {
      const [val, setVal] = useState("");
      return (
        <Input
          label="Name"
          name="name"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="Jane"
        />
      );
    }

    render(<Controlled />);

    const control = screen.getByLabelText(/name/i);
    expect(control).toHaveValue("");

    await user.type(control, "Jane Doe");
    expect(control).toHaveValue("Jane Doe");
  });
});
