/**
 * Component tests for CostSummary dashboard card.
 * @author Yassim BEN HADDOU
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CostSummary } from "@/features/dashboard/components/cost-summary";

// ---------------------------------------------------------------------------
// Default props factory
// ---------------------------------------------------------------------------

function defaultProps(overrides: Partial<Parameters<typeof CostSummary>[0]> = {}) {
  return {
    totalCost: 12_345.67,
    currency: "USD",
    monthlyChange: 5.2,
    lastUpdated: "2025-05-01T10:00:00.000Z",
    isLoading: false,
    onRefresh: undefined,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Rendering with data
// ---------------------------------------------------------------------------

describe("CostSummary – rendered state", () => {
  it("displays the formatted total cost", () => {
    render(<CostSummary {...defaultProps({ totalCost: 12_345.67, currency: "USD" })} />);

    // Intl.NumberFormat formats 12345.67 as "$12,345.67"
    expect(screen.getByText(/\$12,345\.67/)).toBeInTheDocument();
  });

  it("displays the card title", () => {
    render(<CostSummary {...defaultProps()} />);
    expect(screen.getByText("Total Monthly Cost")).toBeInTheDocument();
  });

  it("renders the last-updated description text", () => {
    render(<CostSummary {...defaultProps({ lastUpdated: "2025-05-01T10:00:00.000Z" })} />);
    // The description always starts with "Last updated:"
    expect(screen.getByText(/Last updated:/i)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Positive vs negative trend
// ---------------------------------------------------------------------------

describe("CostSummary – trend indicator", () => {
  it("shows a positive trend label with a '+' prefix when monthlyChange > 0", () => {
    render(<CostSummary {...defaultProps({ monthlyChange: 5.2 })} />);

    const trendEl = screen.getByText(/\+5\.2% vs last month/i);
    expect(trendEl).toBeInTheDocument();
  });

  it("shows a negative trend label with a '-' prefix when monthlyChange < 0", () => {
    render(<CostSummary {...defaultProps({ monthlyChange: -3.7 })} />);

    const trendEl = screen.getByText(/-3\.7% vs last month/i);
    expect(trendEl).toBeInTheDocument();
  });

  it("accessible aria-label describes increase correctly", () => {
    render(<CostSummary {...defaultProps({ monthlyChange: 8.0 })} />);

    const trendEl = screen.getByLabelText(/8% increase vs last month/i);
    expect(trendEl).toBeInTheDocument();
  });

  it("accessible aria-label describes decrease correctly", () => {
    render(<CostSummary {...defaultProps({ monthlyChange: -4.5 })} />);

    const trendEl = screen.getByLabelText(/4\.5% decrease vs last month/i);
    expect(trendEl).toBeInTheDocument();
  });

  it("displays the absolute change value (no minus sign in text for negative change)", () => {
    render(<CostSummary {...defaultProps({ monthlyChange: -12.3 })} />);

    // The component shows "−12.3%" not "--12.3%"
    const trendEl = screen.getByText(/-12\.3% vs last month/i);
    expect(trendEl).toBeInTheDocument();
    // Should NOT show "+−" or "+-"
    expect(trendEl.textContent).not.toMatch(/\+-/);
  });

  it("zero change is treated as non-positive (no '+' prefix)", () => {
    render(<CostSummary {...defaultProps({ monthlyChange: 0 })} />);

    // 0 is falsy for isPositiveChange — the '-' prefix path is taken
    // No '+' should appear in the trend text
    const trendEl = screen.getByText(/0\.0% vs last month/i);
    expect(trendEl.textContent).not.toContain("+");
  });
});

// ---------------------------------------------------------------------------
// Currency formatting
// ---------------------------------------------------------------------------

describe("CostSummary – currency formatting", () => {
  it("formats EUR with the euro symbol", () => {
    render(<CostSummary {...defaultProps({ totalCost: 1000, currency: "EUR" })} />);
    expect(screen.getByText(/€1,000\.00/)).toBeInTheDocument();
  });

  it("formats GBP with the pound symbol", () => {
    render(<CostSummary {...defaultProps({ totalCost: 1000, currency: "GBP" })} />);
    expect(screen.getByText(/£1,000\.00/)).toBeInTheDocument();
  });

  it("formats a large cost with thousand separators", () => {
    render(<CostSummary {...defaultProps({ totalCost: 1_234_567.89, currency: "USD" })} />);
    expect(screen.getByText(/\$1,234,567\.89/)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Loading state
// ---------------------------------------------------------------------------

describe("CostSummary – loading state", () => {
  it("renders the skeleton when isLoading is true", () => {
    render(<CostSummary {...defaultProps({ isLoading: true })} />);

    // The skeleton card has aria-label="Loading cost summary" and aria-busy="true"
    const skeleton = screen.getByLabelText("Loading cost summary");
    expect(skeleton).toHaveAttribute("aria-busy", "true");
  });

  it("does not render the cost amount when isLoading is true", () => {
    render(<CostSummary {...defaultProps({ isLoading: true, totalCost: 9999 })} />);
    expect(screen.queryByText(/\$9,999/)).not.toBeInTheDocument();
  });

  it("does not render the trend indicator when isLoading is true", () => {
    render(<CostSummary {...defaultProps({ isLoading: true, monthlyChange: 5.0 })} />);
    expect(screen.queryByText(/vs last month/i)).not.toBeInTheDocument();
  });

  it("renders full content when isLoading is false", () => {
    render(<CostSummary {...defaultProps({ isLoading: false })} />);
    expect(screen.getByText(/vs last month/i)).toBeInTheDocument();
    expect(screen.getByText(/Total Monthly Cost/i)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Refresh button
// ---------------------------------------------------------------------------

describe("CostSummary – refresh button", () => {
  it("renders a refresh button when onRefresh is provided", () => {
    const onRefresh = vi.fn();
    render(<CostSummary {...defaultProps({ onRefresh })} />);

    const btn = screen.getByRole("button", { name: /refresh dashboard data/i });
    expect(btn).toBeInTheDocument();
  });

  it("does not render a refresh button when onRefresh is not provided", () => {
    render(<CostSummary {...defaultProps({ onRefresh: undefined })} />);
    expect(screen.queryByRole("button", { name: /refresh/i })).not.toBeInTheDocument();
  });

  it("calls onRefresh when the button is clicked", () => {
    const onRefresh = vi.fn();
    render(<CostSummary {...defaultProps({ onRefresh })} />);

    const btn = screen.getByRole("button", { name: /refresh dashboard data/i });
    fireEvent.click(btn);

    expect(onRefresh).toHaveBeenCalledTimes(1);
  });
});
