import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CardKpi } from "./CardKpi";

describe("CardKpi", () => {
  it("renders one success indicator when the metric increases", () => {
    render(<CardKpi metrics={[{ label: "Users", value: "1.2k", description: "Active", trend: "increase", change: "12%" }]} />);

    expect(screen.getByRole("article")).toHaveClass("ads-card-kpi", "amount-single");
    expect(screen.getByText("Users")).toBeInTheDocument();
    expect(screen.getByText("1.2k")).toBeInTheDocument();
    expect(screen.getByText("12%")).toBeInTheDocument();
    expect(document.querySelectorAll(".ads-card-kpi-change")).toHaveLength(1);
    expect(document.querySelector(".ads-card-kpi-change")).toHaveClass("is-increase");
    expect(screen.getAllByRole("button", { name: "More options" })).toHaveLength(1);
  });

  it("renders three metrics for the multiple amount and reports which more action was used", () => {
    const onMoreClick = vi.fn();
    render(<CardKpi amount="multiple" onMoreClick={onMoreClick} />);

    expect(screen.getByRole("article")).toHaveClass("amount-multiple");
    const buttons = screen.getAllByRole("button", { name: "More options" });
    expect(buttons).toHaveLength(3);
    fireEvent.click(buttons[1]);
    expect(onMoreClick).toHaveBeenCalledWith(1);
  });

  it("uses a red decrease indicator and supports an untrended metric", () => {
    const { rerender } = render(<CardKpi metrics={[{ trend: "decrease", change: "3%" }]} showMore={false} />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText("3%").closest(".ads-card-kpi-change")).toHaveClass("is-decrease");
    expect(document.querySelectorAll(".ads-card-kpi-change")).toHaveLength(1);

    rerender(<CardKpi metrics={[{ trend: "none" }]} showMore={false} />);
    expect(document.querySelector(".ads-card-kpi-change")).not.toBeInTheDocument();
  });

  it("supports more than three related metrics in the multiple layout", () => {
    render(<CardKpi amount="multiple" metrics={[{ value: "1" }, { value: "2" }, { value: "3" }, { value: "4" }]} />);
    expect(document.querySelectorAll(".ads-card-kpi-item")).toHaveLength(4);
  });
});
