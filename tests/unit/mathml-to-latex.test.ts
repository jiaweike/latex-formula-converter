import { describe, expect, it } from "vitest";

import { mathmlToLatex } from "@/lib/conversion/mathml-to-latex";

describe("mathmlToLatex", () => {
  it("converts a simple expression", async () => {
    await expect(
      mathmlToLatex("<math><mrow><mi>x</mi><mo>+</mo><mn>1</mn></mrow></math>"),
    ).resolves.toBe("x + 1");
  });
});
