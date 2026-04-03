import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ConverterPage } from "@/components/converter-page";

const fetchMock = vi.fn();
const FILE_READER_RESULT =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6d8AAAAASUVORK5CYII=";

class MockFileReader {
  static result = FILE_READER_RESULT;

  result: string | ArrayBuffer | null = null;
  onerror: null | (() => void) = null;
  onload: null | (() => void) = null;

  readAsDataURL() {
    this.result = MockFileReader.result;
    this.onload?.();
  }
}

describe("ConverterPage", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    window.localStorage.clear();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("FileReader", MockFileReader as unknown as typeof FileReader);
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        mode: "latex",
        latex: String.raw`\int_0^1 x^2 \, dx = \frac{1}{3}`,
        mathml: "<math><mfrac><mn>1</mn><mn>3</mn></mfrac></math>",
        svg: '<svg xmlns="http://www.w3.org/2000/svg"></svg>',
      }),
    });
  });

  it("renders successful conversion outputs", async () => {
    render(<ConverterPage />);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalled();
    });

    expect(await screen.findByRole("textbox", { name: "LaTeX 输入" })).toHaveValue(
      String.raw`\int_0^1 x^2 \, dx = \frac{1}{3}`,
    );
    expect(screen.getByRole("button", { name: "下载 SVG" })).toBeEnabled();
  });

  it("switches input mode to mathml", async () => {
    render(<ConverterPage />);
    fireEvent.click(screen.getByRole("button", { name: "MathML 输入" }));

    await waitFor(() => {
      const calls = fetchMock.mock.calls as Array<[RequestInfo | URL, RequestInit | undefined]>;
      const hasMathmlCall = calls.some(([, init]) => String(init?.body).includes('"mode":"mathml"'));
      expect(hasMathmlCall).toBe(true);
    });
  });

  it("switches input mode to svg", async () => {
    render(<ConverterPage />);
    fireEvent.click(screen.getByRole("button", { name: "SVG 输入" }));

    await waitFor(() => {
      const calls = fetchMock.mock.calls as Array<[RequestInfo | URL, RequestInit | undefined]>;
      const hasSvgCall = calls.some(([, init]) => String(init?.body).includes('"mode":"svg"'));
      expect(hasSvgCall).toBe(true);
    });
  });

  it("uploads png input and posts png mode", async () => {
    render(<ConverterPage />);
    fireEvent.click(screen.getByRole("button", { name: "PNG 输入" }));
    fireEvent.change(screen.getByLabelText("上传 PNG 文件"), {
      target: {
        files: [new File(["png"], "formula.png", { type: "image/png" })],
      },
    });

    await waitFor(() => {
      const calls = fetchMock.mock.calls as Array<[RequestInfo | URL, RequestInit | undefined]>;
      const hasPngCall = calls.some(([, init]) => String(init?.body).includes('"mode":"png"'));
      expect(hasPngCall).toBe(true);
    });

    expect(screen.getByText("已选择：formula.png")).toBeInTheDocument();
  });

  it("loads existing local history after mount", async () => {
    window.localStorage.setItem(
      "latex-formula-converter.history",
      JSON.stringify([
        {
          id: "history-1",
          mode: "latex",
          input: "x+1",
          createdAt: "2026-04-03T02:00:00.000Z",
        },
      ]),
    );

    render(<ConverterPage />);

    expect(await screen.findByRole("button", { name: "重新加载" })).toBeInTheDocument();
    expect(screen.getByText("x+1")).toBeInTheDocument();
  });

  it("does not emit hydration mismatch errors when local history already exists", async () => {
    window.localStorage.setItem(
      "latex-formula-converter.history",
      JSON.stringify([
        {
          id: "history-1",
          mode: "latex",
          input: "x+1",
          createdAt: "2026-04-03T02:00:00.000Z",
        },
      ]),
    );

    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const container = document.createElement("div");
    container.innerHTML = renderToString(<ConverterPage />);
    document.body.appendChild(container);

    hydrateRoot(container, <ConverterPage />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "重新加载" })).toBeInTheDocument();
    });

    const hasHydrationMismatch = consoleError.mock.calls.some((call) =>
      call.some(
        (value) => typeof value === "string" && value.toLowerCase().includes("hydration"),
      ),
    );

    expect(hasHydrationMismatch).toBe(false);

    consoleError.mockRestore();
    container.remove();
  });
});
