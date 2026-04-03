// @vitest-environment node

import { describe, expect, it } from "vitest";

import {
  embedLatexInPng,
  embedLatexInSvg,
  extractLatexFromPng,
  extractLatexFromSvg,
} from "@/lib/conversion/formula-source";

const ONE_BY_ONE_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aB9kAAAAASUVORK5CYII=";

describe("formula source metadata", () => {
  it("round-trips latex through svg metadata", () => {
    const svg = embedLatexInSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"></svg>',
      String.raw`\frac{1}{2}`,
    );

    expect(extractLatexFromSvg(svg)).toBe(String.raw`\frac{1}{2}`);
  });

  it("round-trips latex through png metadata", () => {
    const annotated = embedLatexInPng(
      new Uint8Array(Buffer.from(ONE_BY_ONE_PNG_BASE64, "base64")),
      String.raw`\int_0^1 x^2 \\, dx`,
    );

    expect(extractLatexFromPng(annotated)).toBe(String.raw`\int_0^1 x^2 \\, dx`);
  });

  it("rejects svg without source metadata", () => {
    expect(() =>
      extractLatexFromSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"></svg>'),
    ).toThrow("当前 SVG 未包含可恢复的 LaTeX 元数据，请先使用本工具导出的 SVG。");
  });
});
