import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Table } from "./Table";
import { TableCell } from "../TableCell/TableCell";
import { TableEmpty } from "../TableEmpty/TableEmpty";
import { TableFooter } from "../TableFooter/TableFooter";
import { TableHeader } from "../TableHeader/TableHeader";
import { TableHeaderCell } from "../TableHeaderCell/TableHeaderCell";
import { TableRow } from "../TableRow/TableRow";

describe("Table family", () => {
  it("composes a table with header, row, cells, and footer", () => {
    render(
      <Table aria-label="People">
        <TableHeader>
          <TableHeaderCell label="Name" />
          <TableHeaderCell sort="actions" />
        </TableHeader>
        <TableRow>
          <TableCell name="Ada Lovelace" type="person" />
          <TableCell type="actions" />
        </TableRow>
        <TableFooter summary="1–1 of 1" type="summary" />
      </Table>
    );

    expect(screen.getByRole("table", { name: "People" })).toHaveClass("ads-table");
    expect(screen.getAllByRole("row")).toHaveLength(2);
    expect(screen.getByRole("columnheader", { name: "Name" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Actions" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).toBeInTheDocument();
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit" })).toHaveClass("ads-btn", "icon-only");
    expect(screen.getByText("1–1 of 1")).toBeInTheDocument();
    expect(screen.getByText("Total · ₺48,240")).toBeInTheDocument();
  });

  it("renders every cell type", () => {
    const { container } = render(
      <>
        {(["value", "person", "identity", "status", "tag", "actions", "checkbox"] as const).map((type) => (
          <TableCell key={type} type={type} />
        ))}
      </>
    );

    expect(container.querySelectorAll(".ads-table-cell")).toHaveLength(7);
    expect(screen.getByText("Product Designer")).toBeInTheDocument();
    expect(screen.getByText("Value")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Select row" })).toBeInTheDocument();
  });

  it("uses consistent column order and existing ADS status colors for a localized leave table", () => {
    render(
      <Table aria-label="İzinler">
        <TableHeader selectable={false}>
          <TableHeaderCell label="Çalışan" />
          <TableHeaderCell label="Tür" />
          <TableHeaderCell label="Durum" />
          <TableHeaderCell sort="actions" label="İşlem" />
        </TableHeader>
        <TableRow selectable={false}>
          <TableCell name="Elif Yıldız" type="person" />
          <TableCell name="Yıllık izin" supportingText="Yıllık" type="identity" />
          <TableCell statusLabel="Onay bekliyor" tagColor="orange" type="status" />
          <TableCell type="actions" />
        </TableRow>
      </Table>
    );

    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
      "Çalışan", "Tür", "Durum", "İşlem"
    ]);
    expect(screen.getByRole("row", { name: /Elif Yıldız/ }).querySelectorAll('[role="cell"]')).toHaveLength(4);
    expect(screen.getByText("Onay bekliyor").closest(".ads-tag")).toHaveClass("color-orange", "variant-soft");
    expect(screen.getByText("Elif Yıldız")).toHaveAttribute("title", "Elif Yıldız");
  });

  it("reports row selection and supports selected, disabled, and non-selectable rows", () => {
    const onSelectedChange = vi.fn();
    const { rerender } = render(<TableRow onSelectedChange={onSelectedChange} />);

    fireEvent.click(screen.getByRole("checkbox", { name: "Select row" }));
    expect(onSelectedChange).toHaveBeenCalledWith(true);

    rerender(<TableRow selected />);
    expect(screen.getByRole("row")).toHaveClass("state-selected");
    expect(screen.getByRole("row")).toHaveAttribute("aria-selected", "true");

    rerender(<TableRow disabled />);
    expect(screen.getByRole("row")).toHaveClass("state-disabled");
    expect(screen.getByRole("checkbox", { name: "Select row" })).toBeDisabled();

    rerender(<TableRow selectable={false} />);
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("reports select-all from the header", () => {
    const onCheckedChange = vi.fn();
    render(<TableHeader indeterminate onCheckedChange={onCheckedChange} />);

    fireEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));
    expect(onCheckedChange).toHaveBeenCalled();
  });

  it("cycles the header sort and exposes aria-sort", () => {
    const onSortChange = vi.fn();
    render(<TableHeaderCell label="Name" onSortChange={onSortChange} sortable />);
    const header = screen.getByRole("columnheader");

    expect(header).toHaveAttribute("aria-sort", "none");
    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(onSortChange).toHaveBeenLastCalledWith("ascending");
    expect(header).toHaveAttribute("aria-sort", "ascending");
    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(onSortChange).toHaveBeenLastCalledWith("descending");
    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(onSortChange).toHaveBeenLastCalledWith("default");
  });

  it("renders controlled descending sort without a toggle when not sortable by handler", () => {
    render(<TableHeaderCell label="Date" sort="descending" />);

    expect(screen.getByRole("columnheader")).toHaveAttribute("aria-sort", "descending");
  });

  it("renders the three empty types and the pagination footer", () => {
    const onPageChange = vi.fn();
    const { rerender } = render(<TableEmpty />);
    expect(screen.getByText("No results found")).toBeInTheDocument();

    rerender(<TableEmpty type="no-items" />);
    expect(screen.getByText("No items yet")).toBeInTheDocument();

    rerender(<TableEmpty type="error" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Unable to load data");

    rerender(<TableFooter onPageChange={onPageChange} pageCount={5} />);
    fireEvent.click(screen.getByRole("button", { name: /Next/ }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
