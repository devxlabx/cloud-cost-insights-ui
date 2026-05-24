/**
 * End-to-end tests for dashboard navigation and the comparison form.
 * @author Yassim BEN HADDOU
 */

import { test, expect } from "@playwright/test";

// ---------------------------------------------------------------------------
// Dashboard page
// ---------------------------------------------------------------------------

test.describe("Dashboard page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/dashboard");
  });

  test("has the correct page title", async ({ page }) => {
    await expect(page).toHaveTitle(/Dashboard.*Cloud Cost Insights/i);
  });

  test("displays the main heading 'Dashboard'", async ({ page }) => {
    const heading = page.getByRole("heading", { name: "Dashboard", level: 1 });
    await expect(heading).toBeVisible();
  });

  test("shows the cost summary section", async ({ page }) => {
    // The cost-summary section is labelled via a visually-hidden <h2>
    const summarySection = page.getByRole("region", { name: /cost summary/i });
    await expect(summarySection).toBeVisible();
  });

  test("cost summary card is visible and contains 'Total Monthly Cost'", async ({ page }) => {
    const label = page.getByText("Total Monthly Cost");
    await expect(label).toBeVisible();
  });

  test("shows the data disclaimer", async ({ page }) => {
    // DataDisclaimer renders text about data being simulated / illustrative
    const disclaimer = page.getByText(/simulated|illustrative|estimated/i).first();
    await expect(disclaimer).toBeVisible();
  });

  test("navigation sidebar contains the Dashboard link marked as current page", async ({ page }) => {
    const dashboardLink = page.getByRole("link", { name: "Dashboard" });
    await expect(dashboardLink).toBeVisible();
    await expect(dashboardLink).toHaveAttribute("aria-current", "page");
  });

  test("navigating from root (/) redirects to /dashboard", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/dashboard/);
  });
});

// ---------------------------------------------------------------------------
// Compare page
// ---------------------------------------------------------------------------

test.describe("Compare page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/compare");
  });

  test("has the correct page title", async ({ page }) => {
    await expect(page).toHaveTitle(/Compare Providers.*Cloud Cost Insights/i);
  });

  test("displays the main heading 'Compare Providers'", async ({ page }) => {
    const heading = page.getByRole("heading", { name: "Compare Providers", level: 1 });
    await expect(heading).toBeVisible();
  });

  test("the comparison form is visible with all expected fields", async ({ page }) => {
    // Card title
    await expect(page.getByText("Configure Comparison")).toBeVisible();

    // Provider checkboxes
    await expect(page.getByLabel("Include AWS")).toBeVisible();
    await expect(page.getByLabel("Include GCP")).toBeVisible();
    await expect(page.getByLabel("Include Azure")).toBeVisible();

    // Region select
    await expect(page.getByLabel("Region")).toBeVisible();

    // Resource type select
    await expect(page.getByLabel("Resource Type")).toBeVisible();

    // Usage hours input
    await expect(page.getByLabel("Monthly Usage (hours)")).toBeVisible();

    // Currency select
    await expect(page.getByLabel("Currency")).toBeVisible();

    // Submit button
    await expect(page.getByRole("button", { name: "Compare Costs" })).toBeVisible();
  });

  test("AWS and GCP are checked by default", async ({ page }) => {
    await expect(page.getByLabel("Include AWS")).toBeChecked();
    await expect(page.getByLabel("Include GCP")).toBeChecked();
    await expect(page.getByLabel("Include Azure")).not.toBeChecked();
  });

  test("shows a placeholder message before any results are computed", async ({ page }) => {
    const placeholder = page.getByText(/configure providers.*click.*compare costs/i);
    await expect(placeholder).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Comparison form submission and results
// ---------------------------------------------------------------------------

test.describe("Comparison form – submit and results", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/compare");
  });

  test("clicking 'Compare Costs' shows a loading state", async ({ page }) => {
    await page.getByRole("button", { name: "Compare Costs" }).click();

    // During the simulated 800ms delay, the button text changes to "Calculating…"
    const loadingButton = page.getByRole("button", { name: /calculating/i });
    await expect(loadingButton).toBeVisible();
  });

  test("comparison results appear after submitting the form with defaults", async ({ page }) => {
    await page.getByRole("button", { name: "Compare Costs" }).click();

    // Wait for the results section to appear (aria-label set on the result container)
    const results = page.getByLabel("Comparison results");
    await expect(results).toBeVisible({ timeout: 5_000 });
  });

  test("results section contains a bar chart", async ({ page }) => {
    await page.getByRole("button", { name: "Compare Costs" }).click();

    const chart = page.getByLabel("Bar chart comparing monthly costs across providers");
    await expect(chart).toBeVisible({ timeout: 5_000 });
  });

  test("results show a savings banner when switching providers", async ({ page }) => {
    // Default selection (AWS + GCP) will have a cost difference
    await page.getByRole("button", { name: "Compare Costs" }).click();

    // Banner text: "Switching from X to Y could save you …"
    const banner = page.getByRole("status").filter({ hasText: /switching from/i });
    await expect(banner).toBeVisible({ timeout: 5_000 });
  });

  test("selecting all three providers shows three provider cards", async ({ page }) => {
    // Check Azure to get all three
    await page.getByLabel("Include Azure").check();
    await page.getByRole("button", { name: "Compare Costs" }).click();

    const results = page.getByLabel("Comparison results");
    await expect(results).toBeVisible({ timeout: 5_000 });

    // Each provider renders a card — look for all three provider names inside results
    await expect(results.getByText("AWS")).toBeVisible();
    await expect(results.getByText("GCP")).toBeVisible();
    await expect(results.getByText("Azure")).toBeVisible();
  });

  test("changing the region updates the submitted comparison", async ({ page }) => {
    // Select a different region and submit
    await page.getByLabel("Region").selectOption("eu-west-1");
    await page.getByRole("button", { name: "Compare Costs" }).click();

    // Results should still appear — the key assertion is no error shown
    await expect(page.getByLabel("Comparison results")).toBeVisible({ timeout: 5_000 });
    await expect(page.getByRole("alert")).not.toBeVisible();
  });

  test("shows a validation error for too few providers before calling the API", async ({ page }) => {
    // Uncheck both default providers
    await page.getByLabel("Include AWS").uncheck();
    await page.getByLabel("Include GCP").uncheck();
    await page.getByRole("button", { name: "Compare Costs" }).click();

    const error = page.getByRole("alert");
    await expect(error).toBeVisible();
    await expect(error).toHaveText(/select at least 2 providers/i);
  });
});

// ---------------------------------------------------------------------------
// Cross-page navigation
// ---------------------------------------------------------------------------

test.describe("Sidebar navigation", () => {
  test("navigates from Dashboard to Compare page via sidebar link", async ({ page }) => {
    await page.goto("/dashboard");

    // Click the sidebar Compare link
    await page.getByRole("link", { name: "Compare" }).click();

    await expect(page).toHaveURL(/\/compare/);
    await expect(page).toHaveTitle(/Compare Providers/i);
  });

  test("navigates from Compare page back to Dashboard via sidebar link", async ({ page }) => {
    await page.goto("/compare");

    await page.getByRole("link", { name: "Dashboard" }).click();

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page).toHaveTitle(/Dashboard/i);
  });

  test("sidebar marks Compare link as current page when on /compare", async ({ page }) => {
    await page.goto("/compare");
    const compareLink = page.getByRole("link", { name: "Compare" });
    await expect(compareLink).toHaveAttribute("aria-current", "page");
  });
});
