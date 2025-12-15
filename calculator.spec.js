// @ts-check
const { test, expect } = require("@playwright/test");

const CALCULATOR_URL = "http://localhost:5500";

test.describe("Calculator App", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(CALCULATOR_URL);
  });

  test.describe("Initial State", () => {
    test('should display "Calculator APP built with Vanilla JavaScript"', async ({ page }) => {
      await expect(page.getByText("Calculator APP built with Vanilla JavaScript")).toBeVisible();
    });

    test("should display 00 on load", async ({ page }) => {
      const display = page.locator(".calculator-display");
      await expect(display).toHaveText("00");
    });
  });

  test.describe("Number Input", () => {
    test("should display single digit when pressed", async ({ page }) => {
      await page.click('[data-value="5"]');
      await expect(page.locator(".calculator-display")).toHaveText("5");
    });

    test("should display multiple digits when pressed sequentially", async ({
      page,
    }) => {
      await page.click('[data-value="1"]');
      await page.click('[data-value="2"]');
      await page.click('[data-value="3"]');
      await expect(page.locator(".calculator-display")).toHaveText("123");
    });

    test("should handle zero input correctly", async ({ page }) => {
      await page.click('[data-value="0"]');
      await expect(page.locator(".calculator-display")).toHaveText("0");
    });
  });

  test.describe("Basic Operations", () => {
    test("should add two numbers correctly", async ({ page }) => {
      await page.click('[data-value="5"]');
      await page.click('[data-operator="+"]');
      await page.click('[data-value="3"]');
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("8");
    });

    test("should subtract two numbers correctly", async ({ page }) => {
      await page.click('[data-value="9"]');
      await page.click('[data-operator="-"]');
      await page.click('[data-value="4"]');
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("5");
    });

    test("should multiply two numbers correctly", async ({ page }) => {
      await page.click('[data-value="6"]');
      await page.click('[data-operator="*"]');
      await page.click('[data-value="7"]');
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("42");
    });

    test("should divide two numbers correctly", async ({ page }) => {
      await page.click('[data-value="8"]');
      await page.click('[data-operator="/"]');
      await page.click('[data-value="2"]');
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("4");
    });
  });

  test.describe("Division Edge Cases", () => {
    test("should handle division by zero", async ({ page }) => {
      await page.click('[data-value="5"]');
      await page.click('[data-operator="/"]');
      await page.click('[data-value="0"]');
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("Error");
    });

    test("should handle decimal division results", async ({ page }) => {
      await page.click('[data-value="5"]');
      await page.click('[data-operator="/"]');
      await page.click('[data-value="2"]');
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("2.5");
    });
  });

  test.describe("Clear Button", () => {
    test("should reset display to 00", async ({ page }) => {
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-action="clear"]');
      await expect(page.locator(".calculator-display")).toHaveText("00");
    });

    test("should reset state after operation in progress", async ({ page }) => {
      await page.click('[data-value="5"]');
      await page.click('[data-operator="+"]');
      await page.click('[data-value="3"]');
      await page.click('[data-action="clear"]');
      await expect(page.locator(".calculator-display")).toHaveText("00");

      // Verify state is truly reset by starting fresh calculation
      await page.click('[data-value="2"]');
      await page.click('[data-operator="+"]');
      await page.click('[data-value="2"]');
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("4");
    });
  });

  test.describe("Delete Button", () => {
    test("should remove last digit", async ({ page }) => {
      await page.click('[data-value="1"]');
      await page.click('[data-value="2"]');
      await page.click('[data-value="3"]');
      await page.click('[data-action="delete"]');
      await expect(page.locator(".calculator-display")).toHaveText("12");
    });

    test("should show 0 when deleting single digit", async ({ page }) => {
      await page.click('[data-value="5"]');
      await page.click('[data-action="delete"]');
      await expect(page.locator(".calculator-display")).toHaveText("0");
    });
  });

  test.describe("Chained Operations", () => {
    test("should handle chained addition", async ({ page }) => {
      await page.click('[data-value="2"]');
      await page.click('[data-operator="+"]');
      await page.click('[data-value="3"]');
      await page.click('[data-operator="+"]');
      await page.click('[data-value="4"]');
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("9");
    });

    test("should handle mixed operations", async ({ page }) => {
      await page.click('[data-value="5"]');
      await page.click('[data-operator="+"]');
      await page.click('[data-value="3"]');
      await page.click('[data-operator="*"]');
      await page.click('[data-value="2"]');
      await page.click('[data-action="calculate"]');
      // Note: This tests left-to-right evaluation (5+3=8, 8*2=16)
      // NOT order of operations (which would be 5+(3*2)=11)
      await expect(page.locator(".calculator-display")).toHaveText("16");
    });
  });

  test.describe("Decimal Operations", () => {
    test("should handle decimal input", async ({ page }) => {
      await page.click('[data-value="3"]');
      await page.click('[data-action="decimal"]');
      await page.click('[data-value="5"]');
      await expect(page.locator(".calculator-display")).toHaveText("3.5");
    });

    test("should calculate with decimals correctly", async ({ page }) => {
      await page.click('[data-value="2"]');
      await page.click('[data-action="decimal"]');
      await page.click('[data-value="5"]');
      await page.click('[data-operator="+"]');
      await page.click('[data-value="1"]');
      await page.click('[data-action="decimal"]');
      await page.click('[data-value="5"]');
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("4");
    });
  });

  test.describe("Edge Cases & Bugs", () => {
    test("should allow new calculation after equals", async ({ page }) => {
      await page.click('[data-value="5"]');
      await page.click('[data-operator="+"]');
      await page.click('[data-value="5"]');
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("10");

      // Start new calculation
      await page.click('[data-value="3"]');
      await expect(page.locator(".calculator-display")).toHaveText("3");
    });

    test("should ignore operator press with no input", async ({ page }) => {
      // Fresh state - pressing operator should do nothing
      await page.click('[data-operator="+"]');
      await expect(page.locator(".calculator-display")).toHaveText("00");
    });

    test("pressing equals with no operation should do nothing", async ({
      page,
    }) => {
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("00");
    });

    test("should handle large numbers", async ({ page }) => {
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-operator="*"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("99980001");
    });

    test("BUG CHECK: multiple decimals should not be allowed", async ({
      page,
    }) => {
      await page.click('[data-value="3"]');
      await page.click('[data-action="decimal"]');
      await page.click('[data-value="1"]');
      await page.click('[data-action="decimal"]'); // Second decimal - should be ignored
      await page.click('[data-value="4"]');

      const display = page.locator(".calculator-display");
      const text = await display.textContent();

      // This test will FAIL if multiple decimals are allowed
      // Expected: "3.14" - only one decimal point
      expect(text?.split(".").length).toBeLessThanOrEqual(2);
    });

    test("BUG CHECK: leading zeros handling", async ({ page }) => {
      await page.click('[data-value="0"]');
      await page.click('[data-value="0"]');
      await page.click('[data-value="5"]');

      // Should either be "5" or "005" - testing current behavior
      const display = page.locator(".calculator-display");
      const text = await display.textContent();
      console.log("Leading zeros result:", text);
      // This documents current behavior rather than asserting "correct" behavior
    });
  });

  test.describe("Operator State Management", () => {
    test("should update operator if pressed twice without number", async ({
      page,
    }) => {
      await page.click('[data-value="5"]');
      await page.click('[data-operator="+"]');
      await page.click('[data-operator="-"]'); // Change mind, want to subtract

      // Now enter second number and calculate
      await page.click('[data-value="3"]');
      await page.click('[data-action="calculate"]');

      // If operator update works: 5-3=2
      // If it doesn't handle this: could be 5+3=8 or other bug
      const display = page.locator(".calculator-display");
      const text = await display.textContent();
      console.log("Operator change result:", text);
      // This exposes a potential bug - pressing operators back-to-back
    });
  });

  test.describe("Brutal Edge Cases", () => {
    test("should handle floating point precision (0.1 + 0.2)", async ({ page }) => {
      await page.click('[data-value="0"]');
      await page.click('[data-action="decimal"]');
      await page.click('[data-value="1"]');
      await page.click('[data-operator="+"]');
      await page.click('[data-value="0"]');
      await page.click('[data-action="decimal"]');
      await page.click('[data-value="2"]');
      await page.click('[data-action="calculate"]');
      // Brutal expectation: Should be formatted to 0.3, not 0.30000000000000004
      await expect(page.locator(".calculator-display")).toHaveText("0.3");
    });

    test("should handle rapid operator switching", async ({ page }) => {
      // 5 + - * / 2 = 2.5 (should take the last operator)
      await page.click('[data-value="5"]');
      await page.click('[data-operator="+"]');
      await page.click('[data-operator="-"]');
      await page.click('[data-operator="*"]');
      await page.click('[data-operator="/"]');
      await page.click('[data-value="2"]');
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("2.5");
    });

    test("should handle division by zero in chain", async ({ page }) => {
      // 5 / 0 + 2
      await page.click('[data-value="5"]');
      await page.click('[data-operator="/"]');
      await page.click('[data-value="0"]');
      // Pressing next operator usually calculates pending operation
      await page.click('[data-operator="+"]'); 
      
      const display = page.locator(".calculator-display");
      const text = await display.textContent();
      
      // If it calculated 5/0, it should be Error or Infinity
      if (text === "Error" || text === "Infinity") {
        // If we are in error state, adding 2 might be ignored or reset
        await page.click('[data-value="2"]');
        await page.click('[data-action="calculate"]');
        // Expecting it to stay Error or handle it gracefully
        await expect(display).toHaveText(/Error|Infinity/);
      }
    });

    test("should recover from Error state", async ({ page }) => {
      // 5 / 0 = Error. Then Clear. Then 1 + 1 = 2.
      await page.click('[data-value="5"]');
      await page.click('[data-operator="/"]');
      await page.click('[data-value="0"]');
      await page.click('[data-action="calculate"]');
      
      // Verify we are in error/infinity state
      await expect(page.locator(".calculator-display")).toHaveText(/Error|Infinity/);

      await page.click('[data-action="clear"]');
      await expect(page.locator(".calculator-display")).toHaveText("00");
      
      await page.click('[data-value="1"]');
      await page.click('[data-operator="+"]');
      await page.click('[data-value="1"]');
      await page.click('[data-action="calculate"]');
      await expect(page.locator(".calculator-display")).toHaveText("2");
    });

    test("should handle max safe integer overflow", async ({ page }) => {
      // 999999 * 999999 = 999998000001
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-operator="*"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-value="9"]');
      await page.click('[data-action="calculate"]');
      
      await expect(page.locator(".calculator-display")).toHaveText("999998000001");
    });
  });
});
