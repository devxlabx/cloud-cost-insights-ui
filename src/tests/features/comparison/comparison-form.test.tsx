/**
 * Component tests for the comparison configuration form.
 * @author Yassim BEN HADDOU
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ComparisonForm } from "@/features/comparison/components/comparison-form";
import type { ComparisonFormValues } from "@/features/comparison/hooks/use-comparison";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function renderForm(onSubmit = vi.fn(), isLoading = false) {
  const user = userEvent.setup();
  const utils = render(<ComparisonForm onSubmit={onSubmit} isLoading={isLoading} />);
  return { ...utils, user, onSubmit };
}

// ---------------------------------------------------------------------------
// Initial render
// ---------------------------------------------------------------------------

describe("ComparisonForm – initial render", () => {
  it("renders the card title", () => {
    renderForm();
    expect(screen.getByText("Configure Comparison")).toBeInTheDocument();
  });

  it("renders all three provider checkboxes", () => {
    renderForm();
    expect(screen.getByLabelText("Include AWS")).toBeInTheDocument();
    expect(screen.getByLabelText("Include GCP")).toBeInTheDocument();
    expect(screen.getByLabelText("Include Azure")).toBeInTheDocument();
  });

  it("renders the Region select with a default value of us-east-1", () => {
    renderForm();
    const regionSelect = screen.getByLabelText<HTMLSelectElement>("Region");
    expect(regionSelect.value).toBe("us-east-1");
  });

  it("renders the Resource Type select with a default value of compute", () => {
    renderForm();
    const rtSelect = screen.getByLabelText<HTMLSelectElement>("Resource Type");
    expect(rtSelect.value).toBe("compute");
  });

  it("renders the usage-hours input with a default value of 730", () => {
    renderForm();
    const input = screen.getByLabelText<HTMLInputElement>("Monthly Usage (hours)");
    expect(Number(input.value)).toBe(730);
  });

  it("renders the Currency select with a default value of USD", () => {
    renderForm();
    const currencySelect = screen.getByLabelText<HTMLSelectElement>("Currency");
    expect(currencySelect.value).toBe("USD");
  });

  it("renders the submit button labelled 'Compare Costs'", () => {
    renderForm();
    expect(screen.getByRole("button", { name: "Compare Costs" })).toBeInTheDocument();
  });

  it("pre-checks AWS and GCP by default", () => {
    renderForm();
    expect(screen.getByLabelText<HTMLInputElement>("Include AWS")).toBeChecked();
    expect(screen.getByLabelText<HTMLInputElement>("Include GCP")).toBeChecked();
    expect(screen.getByLabelText<HTMLInputElement>("Include Azure")).not.toBeChecked();
  });
});

// ---------------------------------------------------------------------------
// Valid submission
// ---------------------------------------------------------------------------

describe("ComparisonForm – valid submission", () => {
  it("calls onSubmit with the default form values when submitted immediately", async () => {
    const { user, onSubmit } = renderForm();

    await user.click(screen.getByRole("button", { name: "Compare Costs" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    const submitted: ComparisonFormValues = onSubmit.mock.calls[0]![0];
    expect(submitted.providers).toContain("AWS");
    expect(submitted.providers).toContain("GCP");
    expect(submitted.region).toBe("us-east-1");
    expect(submitted.resourceType).toBe("compute");
    expect(submitted.usageHours).toBe(730);
    expect(submitted.currency).toBe("USD");
  });

  it("includes the newly checked provider in submitted providers list", async () => {
    const { user, onSubmit } = renderForm();

    // Check Azure (not checked by default)
    await user.click(screen.getByLabelText("Include Azure"));
    await user.click(screen.getByRole("button", { name: "Compare Costs" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));

    const submitted: ComparisonFormValues = onSubmit.mock.calls[0]![0];
    expect(submitted.providers).toContain("Azure");
  });

  it("reflects a region change in the submitted values", async () => {
    const { user, onSubmit } = renderForm();

    const regionSelect = screen.getByLabelText("Region");
    await user.selectOptions(regionSelect, "eu-west-1");
    await user.click(screen.getByRole("button", { name: "Compare Costs" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]![0].region).toBe("eu-west-1");
  });

  it("reflects a resource-type change in the submitted values", async () => {
    const { user, onSubmit } = renderForm();

    const rtSelect = screen.getByLabelText("Resource Type");
    await user.selectOptions(rtSelect, "storage");
    await user.click(screen.getByRole("button", { name: "Compare Costs" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]![0].resourceType).toBe("storage");
  });

  it("reflects a currency change in the submitted values", async () => {
    const { user, onSubmit } = renderForm();

    const currencySelect = screen.getByLabelText("Currency");
    await user.selectOptions(currencySelect, "EUR");
    await user.click(screen.getByRole("button", { name: "Compare Costs" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]![0].currency).toBe("EUR");
  });
});

// ---------------------------------------------------------------------------
// Provider selection
// ---------------------------------------------------------------------------

describe("ComparisonForm – provider checkboxes", () => {
  it("un-checking a pre-checked provider removes it from the list", async () => {
    const { user, onSubmit } = renderForm();

    // Uncheck AWS
    await user.click(screen.getByLabelText("Include AWS"));
    await user.click(screen.getByRole("button", { name: "Compare Costs" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    const providers: string[] = onSubmit.mock.calls[0]![0].providers;
    expect(providers).not.toContain("AWS");
  });

  it("shows a validation error when fewer than 2 providers are selected", async () => {
    const { user, onSubmit } = renderForm();

    // Uncheck both default providers
    await user.click(screen.getByLabelText("Include AWS"));
    await user.click(screen.getByLabelText("Include GCP"));
    await user.click(screen.getByRole("button", { name: "Compare Costs" }));

    await waitFor(() => {
      const error = screen.getByRole("alert");
      expect(error.textContent).toMatch(/select at least 2 providers/i);
    });

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("allows selecting all three providers", async () => {
    const { user, onSubmit } = renderForm();

    await user.click(screen.getByLabelText("Include Azure"));
    await user.click(screen.getByRole("button", { name: "Compare Costs" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));

    const providers: string[] = onSubmit.mock.calls[0]![0].providers;
    expect(providers).toHaveLength(3);
    expect(providers).toContain("AWS");
    expect(providers).toContain("GCP");
    expect(providers).toContain("Azure");
  });
});

// ---------------------------------------------------------------------------
// Field validation
// ---------------------------------------------------------------------------

describe("ComparisonForm – field validation", () => {
  it("shows an error when usageHours is below the minimum (1)", async () => {
    const { user, onSubmit } = renderForm();

    const input = screen.getByLabelText("Monthly Usage (hours)");
    await user.clear(input);
    await user.type(input, "0");
    await user.click(screen.getByRole("button", { name: "Compare Costs" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/minimum 1 hour/i);
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows an error when usageHours exceeds the maximum (744)", async () => {
    const { user, onSubmit } = renderForm();

    const input = screen.getByLabelText("Monthly Usage (hours)");
    await user.clear(input);
    await user.type(input, "800");
    await user.click(screen.getByRole("button", { name: "Compare Costs" }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/maximum 744 hours/i);
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("accepts the boundary minimum value of 1", async () => {
    const { user, onSubmit } = renderForm();

    const input = screen.getByLabelText("Monthly Usage (hours)");
    await user.clear(input);
    await user.type(input, "1");
    await user.click(screen.getByRole("button", { name: "Compare Costs" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]![0].usageHours).toBe(1);
  });

  it("accepts the boundary maximum value of 744", async () => {
    const { user, onSubmit } = renderForm();

    const input = screen.getByLabelText("Monthly Usage (hours)");
    await user.clear(input);
    await user.type(input, "744");
    await user.click(screen.getByRole("button", { name: "Compare Costs" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]![0].usageHours).toBe(744);
  });

  it("marks usageHours input as aria-invalid when it has a validation error", async () => {
    const { user } = renderForm();

    const input = screen.getByLabelText<HTMLInputElement>("Monthly Usage (hours)");
    await user.clear(input);
    await user.type(input, "0");
    await user.click(screen.getByRole("button", { name: "Compare Costs" }));

    await waitFor(() => {
      expect(input).toHaveAttribute("aria-invalid", "true");
    });
  });
});

// ---------------------------------------------------------------------------
// Loading state
// ---------------------------------------------------------------------------

describe("ComparisonForm – loading state", () => {
  it("disables the submit button when isLoading is true", () => {
    renderForm(vi.fn(), true);
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
  });

  it("shows 'Calculating…' label when isLoading is true", () => {
    renderForm(vi.fn(), true);
    expect(screen.getByRole("button")).toHaveTextContent(/calculating/i);
  });

  it("shows 'Compare Costs' label when isLoading is false", () => {
    renderForm(vi.fn(), false);
    expect(screen.getByRole("button")).toHaveTextContent(/compare costs/i);
  });
});

// ---------------------------------------------------------------------------
// Region and resource-type options
// ---------------------------------------------------------------------------

describe("ComparisonForm – select options", () => {
  it("lists all five expected regions", () => {
    renderForm();
    const regionSelect = screen.getByLabelText("Region");
    const options = Array.from(regionSelect.querySelectorAll("option")).map((o) => o.value);

    expect(options).toContain("us-east-1");
    expect(options).toContain("us-west-2");
    expect(options).toContain("eu-west-1");
    expect(options).toContain("eu-central-1");
    expect(options).toContain("ap-southeast-1");
  });

  it("lists all four resource types", () => {
    renderForm();
    const rtSelect = screen.getByLabelText("Resource Type");
    const options = Array.from(rtSelect.querySelectorAll("option")).map((o) => o.value);

    expect(options).toContain("compute");
    expect(options).toContain("storage");
    expect(options).toContain("database");
    expect(options).toContain("networking");
  });

  it("lists USD, EUR, and GBP as currency options", () => {
    renderForm();
    const currencySelect = screen.getByLabelText("Currency");
    const options = Array.from(currencySelect.querySelectorAll("option")).map((o) => o.value);

    expect(options).toContain("USD");
    expect(options).toContain("EUR");
    expect(options).toContain("GBP");
  });
});
