import { render, screen, fireEvent } from "@testing-library/react";
import Button from "./Button";

describe("Button component", () => {
  test("renders with default props", () => {
    render(<Button>Click me</Button>);
    const btn = screen.getByRole("button", { name: /click me/i });

    expect(btn).toBeInTheDocument();
    expect(btn).toHaveClass("btn btn-primary btn-md");
  });

  test("applies custom variant and size", () => {
    render(
      <Button variant="secondary" size="lg">
        Submit
      </Button>
    );
    const btn = screen.getByRole("button", { name: /submit/i });

    expect(btn).toHaveClass("btn btn-secondary btn-lg");
  });

  test("passes through extra props like onClick", () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Press</Button>);
    const btn = screen.getByRole("button", { name: /press/i });

    fireEvent.click(btn);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
