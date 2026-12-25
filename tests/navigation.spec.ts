import { test, expect } from "@playwright/test";
test("map, detail, bookmarks and comparison", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Multiverse");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: /Earth-616/ }).click();
  await page.getByText("Explore reality").click();
  await page.getByRole("button", { name: "Bookmark", exact: true }).click();
  await page.reload();
  await expect(page.getByLabel("Remove bookmark")).toBeVisible();
  await page
    .locator("main")
    .getByText("Peter Parker", { exact: false })
    .first()
    .click();
  await page.getByText("Compare versions").click();
  await page.getByLabel("Incarnation 2").selectOption("miles-ultimate");
  await page.reload();
  await expect(page.getByLabel("Incarnation 2")).toHaveValue("miles-ultimate");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("search, settings and protected story", async ({ page }) => {
  await page.goto("/stories/home/");
  await expect(page.getByText(/three collaborate/)).toHaveCount(0);
  await page.getByText("Reveal spoilers for this story").click();
  await expect(page.getByText(/three collaborate/)).toBeVisible();
  await page.getByText("Hide spoiler").click();
  await page.getByText("Mark as watched").click();
  if (await page.getByLabel("Menu", { exact: true }).isVisible())
    await page.getByLabel("Menu", { exact: true }).click();
  await page.getByRole("button", { name: "Spoiler settings" }).click();
  await page.getByRole("button", { name: /My list/ }).click();
  await page.getByLabel("Close", { exact: true }).click();
  await page.reload();
  await expect(page.getByText(/three collaborate/)).toBeVisible();
  await page.keyboard.press("Control+k");
  await page.getByRole("searchbox").fill("616");
  await expect(
    page
      .locator("dialog")
      .getByText(/Earth-199999/)
      .first(),
  ).toBeVisible();
  await page.getByRole("searchbox").fill("Ghost-Spider");
  await page.locator('dialog a[href="/characters/gwen/"]').click();
  await expect(page.locator("h1")).toHaveText("Gwen Stacy");
});
test("list mode, timeline and guide checkpoints", async ({ page }) => {
  await page.goto("/multiverse/");
  await page.getByRole("button", { name: "List", exact: true }).click();
  await page.getByLabel("Filter realities").selectOption("Animation");
  await page.getByRole("button", { name: /Spider-Verse/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.goto("/timeline/");
  await page.getByText("Story order", { exact: true }).click();
  await expect(page.locator(".event").first()).toContainText("First Avenger");
  await page.goto("/guides/spider-verse/");
  await page.getByText("Mark as read").first().click();
  await page.reload();
  await expect(page.getByText("1 of 5 completed")).toBeVisible();
});
test("zoom, daily challenge and local reset", async ({ page }) => {
  await page.goto("/multiverse/");
  const center = page.getByRole("button", { name: "Recenter" });
  await expect(center).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Zoom in" }).click();
  await center.click();
  await expect(page.getByRole("button", { name: "Zoom out" })).toBeDisabled();
  await page.goto("/discover/");
  await page.locator(".choice").first().click();
  await page.reload();
  await expect(page.locator(".choice").first()).toBeDisabled();
  await page.goto("/collection/");
  await expect(page.locator("main")).toContainText(
    "1 daily questions answered",
  );
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset" }).click();
  await page.reload();
  await expect(page.locator("main")).toContainText(
    "0 daily questions answered",
  );
});
