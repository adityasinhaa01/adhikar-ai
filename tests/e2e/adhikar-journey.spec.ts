import { expect, test } from "@playwright/test";

test.describe("AdhikarAI end-to-end citizen journey", () => {
  test("loads demo scenario, compiles plan, toggles bilingual & checklist, uses clarify chat, and opens export modal", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "AdhikarAI" })).toBeVisible();

    await page.getByRole("button", { name: /SNAP\/Medicaid Termination/i }).click();
    await page.getByRole("button", { name: /Compile Statutory Action Plan/i }).click();

    const statusBanner = page.getByRole("status");
    await expect(statusBanner).toContainText("Urgency:", { timeout: 15000 });
    await expect(statusBanner).toContainText("Action deadline:");

    await page.getByRole("button", { name: /हिंदी \/ Bilingual/i }).click();
    await expect(page.getByText(/वैधानिक समय-सीमा/i)).toBeVisible();

    await page.getByRole("tab", { name: /Grounded Chatbot/i }).click();
    await page.getByRole("button", { name: /Ask Grounded Clarification Assistant/i }).click();
    await page.getByRole("button", { name: /What if I miss the deadline/i }).click();
    await expect(page.getByRole("log")).toContainText("deadline");

    await page.getByRole("tab", { name: /Verification Ledger/i }).click();
    await page.getByRole("tab", { name: "Missing Required" }).click();
    await expect(page.getByText(/Missing required supporting record/i).first()).toBeVisible();

    await page.getByRole("button", { name: /समीक्षा एवं अपील डाउनलोड/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const downloadBtn = dialog.getByRole("button", { name: /Download Appeal/i });
    await expect(downloadBtn).toBeDisabled();

    await dialog.getByRole("checkbox").check();
    await expect(downloadBtn).toBeEnabled();
    await expect(dialog.getByRole("button", { name: /Print Official Packet/i })).toBeEnabled();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
});
