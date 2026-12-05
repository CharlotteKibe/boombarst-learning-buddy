import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ParentAccessProvider, ParentOnly } from "@/lib/parent-access";

const route = vi.hoisted(() => ({ pathname: "/conversation-guides/new-baby" }));
vi.mock("@tanstack/react-router", () => ({ useRouterState: () => route.pathname }));

function PrivateGuide() {
  return <ParentAccessProvider><ParentOnly><div data-testid="private-guide">Private guide</div></ParentOnly></ParentAccessProvider>;
}

beforeEach(() => { localStorage.clear(); route.pathname = "/conversation-guides/new-baby"; });
afterEach(cleanup);

describe("Parent guide protection", () => {
  it("requires the four-digit review PIN 1234 even for a direct guide URL", () => {
    render(<PrivateGuide />);
    expect(screen.queryByTestId("private-guide")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Four-digit parent PIN"), { target: { value: "4321" } });
    fireEvent.click(screen.getByRole("button", { name: "Unlock" }));
    expect(screen.queryByTestId("private-guide")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Four-digit parent PIN"), { target: { value: "1234" } });
    fireEvent.click(screen.getByRole("button", { name: "Unlock" }));
    expect(screen.getByTestId("private-guide")).toBeInTheDocument();
  });

  it("keeps unlock across parent pages but locks after visiting a child screen", () => {
    const view = render(<PrivateGuide />);
    fireEvent.change(screen.getByLabelText("Four-digit parent PIN"), { target: { value: "1234" } });
    fireEvent.click(screen.getByRole("button", { name: "Unlock" }));
    route.pathname = "/conversation-guides";
    view.rerender(<PrivateGuide />);
    expect(screen.getByTestId("private-guide")).toBeInTheDocument();
    route.pathname = "/lesson";
    view.rerender(<PrivateGuide />);
    expect(screen.queryByTestId("private-guide")).not.toBeInTheDocument();
    route.pathname = "/conversation-guides/new-baby";
    view.rerender(<PrivateGuide />);
    expect(screen.queryByTestId("private-guide")).not.toBeInTheDocument();
  });
});