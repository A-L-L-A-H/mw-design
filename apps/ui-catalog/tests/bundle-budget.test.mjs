import { test, expect } from "vitest";
import { checkBudget } from "../scripts/check-ui-catalog-budget.mjs";

test("bundle budget check passes within declared budgets", async () => {
  const result = checkBudget();
  expect(result.passed).toBe(true);
});