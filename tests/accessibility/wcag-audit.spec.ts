import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("WCAG 2.2 AA Accessibility Audit", () => {
  test("has zero axe-core violations across initial load, compiled plan, clarify chat, and bilingual mode", async ({
    page,
  }) => {
    await page.goto("/");

    const initialAudit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(initialAudit.violations).toEqual([]);

    await page.getByRole("button", { name: /48-Hour Utility Shutoff/i }).click();
    await page.getByRole("button", { name: /Compile Statutory Action Plan/i }).click();
    await expect(page.getByRole("status")).toContainText("CRITICAL", { timeout: 15000 });

    await page.getByRole("button", { name: /हिंदी \/ Bilingual/i }).click();
    await page.getByRole("tab", { name: /Grounded Chatbot/i }).click();
    await page.getByRole("button", { name: /Ask Grounded Clarification Assistant/i }).click();

    const compiledAudit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(compiledAudit.violations).toEqual([]);
  });
});
