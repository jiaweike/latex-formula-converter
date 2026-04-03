"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { HistoryPanel } from "@/components/history-panel";
import { InputPanel } from "@/components/input-panel";
import { OutputPanel } from "@/components/output-panel";
import { PreviewPanel } from "@/components/preview-panel";
import {
  type HistoryEntry,
  readHistory,
  saveHistoryEntry,
  subscribeHistory,
} from "@/lib/history/local-history";
import { downloadSvg, svgToPngBlob } from "@/lib/export/svg-to-png";
import type { FormulaMode } from "@/lib/validation/formula-validation";

type ConversionResult = {
  mode: FormulaMode;
  latex: string;
  mathml: string;
  svg: string;
};

type Status = "idle" | "loading" | "success" | "error";

const SAMPLE_INPUTS: Record<FormulaMode, string[]> = {
  latex: [
    String.raw`\int_0^1 x^2 \, dx = \frac{1}{3}`,
    String.raw`f(x)=\frac{-b\pm\sqrt{b^2-4ac}}{2a}`,
    String.raw`\sum_{n=1}^{10} n = 55`,
  ],
  mathml: [
    `<math><mfrac><mrow><mo>-</mo><mi>b</mi><mo>±</mo><msqrt><mrow><msup><mi>b</mi><mn>2</mn></msup><mo>-</mo><mn>4</mn><mi>a</mi><mi>c</mi></mrow></msqrt></mrow><mrow><mn>2</mn><mi>a</mi></mrow></mfrac></math>`,
    `<math><mrow><msubsup><mo>∫</mo><mn>0</mn><mn>1</mn></msubsup><msup><mi>x</mi><mn>2</mn></msup><mi>d</mi><mi>x</mi><mo>=</mo><mfrac><mn>1</mn><mn>3</mn></mfrac></mrow></math>`,
  ],
};

async function convertFormula(
  mode: FormulaMode,
  value: string,
  signal?: AbortSignal,
): Promise<ConversionResult> {
  const response = await fetch("/api/convert", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ mode, value }),
    signal,
  });

  const payload = (await response.json()) as
    | ConversionResult
    | {
        error?: string;
      };

  if (!response.ok || !("svg" in payload)) {
    const failure = payload as { error?: string };
    throw new Error(failure.error || "转换失败，请检查输入内容。");
  }

  return payload;
}

async function copyText(value: string) {
  await navigator.clipboard.writeText(value);
}

export function ConverterPage() {
  const [mode, setMode] = useState<FormulaMode>("latex");
  const [input, setInput] = useState<string>(SAMPLE_INPUTS.latex[0]);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string>("");
  const history = useSyncExternalStore(subscribeHistory, readHistory, () => []);
  const [copied, setCopied] = useState<string>("");

  useEffect(() => {
    const trimmed = input.trim();

    if (!trimmed) {
      return;
    }

    let active = true;
    const controller = new AbortController();

    const handle = window.setTimeout(async () => {
      if (!active) {
        return;
      }

      setStatus("loading");
      setCopied("");

      try {
        const nextResult = await convertFormula(mode, input, controller.signal);

        if (!active) {
          return;
        }

        setResult(nextResult);
        setStatus("success");
        setError("");

        try {
          saveHistoryEntry({
            mode,
            input,
          });
        } catch {
          // 历史记录是非关键路径，不应影响主转换结果。
        }
      } catch (conversionError) {
        if (!active || controller.signal.aborted) {
          return;
        }

        setStatus("error");
        setResult(null);
        setError(
          conversionError instanceof Error
            ? conversionError.message
            : "转换失败，请检查输入内容。",
        );
      }
    }, 350);

    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(handle);
    };
  }, [input, mode]);

  const handleInputChange = (value: string) => {
    setInput(value);

    if (!value.trim()) {
      setResult(null);
      setError("");
      setStatus("idle");
      setCopied("");
    }
  };

  const statusText = useMemo(() => {
    switch (status) {
      case "loading":
        return "正在转换并生成预览…";
      case "success":
        return "转换完成，可继续复制或导出。";
      case "error":
        return "转换失败，请检查输入。";
      default:
        return "输入公式后会自动进行实时预览。";
    }
  }, [status]);

  const handleModeChange = (nextMode: FormulaMode) => {
    setMode(nextMode);
    setInput(SAMPLE_INPUTS[nextMode][0] ?? "");
    setResult(null);
    setError("");
    setStatus("idle");
    setCopied("");
  };

  const handleUseSample = () => {
    const samples = SAMPLE_INPUTS[mode];
    const currentIndex = Math.max(samples.indexOf(input), 0);
    const nextIndex = (currentIndex + 1) % samples.length;
    setInput(samples[nextIndex] ?? samples[0] ?? "");
  };

  const handleHistoryLoad = (entry: HistoryEntry) => {
    setMode(entry.mode);
    setInput(entry.input);
    setCopied("");
  };

  const handleDownloadSvg = () => {
    if (!result) {
      return;
    }

    downloadSvg(result.svg, `formula-${Date.now()}.svg`);
  };

  const handleDownloadPng = async () => {
    if (!result) {
      return;
    }

    try {
      const blob = await svgToPngBlob(result.svg);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `formula-${Date.now()}.png`;
      link.click();
      URL.revokeObjectURL(url);
      setError("");
    } catch (downloadError) {
      setError(
        downloadError instanceof Error
          ? downloadError.message
          : "PNG 导出失败，请改用 SVG 下载。",
      );
    }
  };

  const handleCopy = async (kind: "latex" | "mathml") => {
    if (!result) {
      return;
    }

    const value = kind === "latex" ? result.latex : result.mathml;
    await copyText(value);
    setCopied(kind === "latex" ? "已复制 LaTeX" : "已复制 MathML");
  };

  return (
    <main className="page-shell">
      <section className="hero">
        <h1>LaTeX 公式一键转换器</h1>
        <p>
          本地网页工具，支持 LaTeX 与 MathML 互转，并导出 SVG / PNG。适合写作、教学、笔记和前端嵌入场景。
        </p>
      </section>

      <section className="grid main-grid">
        <div className="grid">
          <InputPanel
            input={input}
            mode={mode}
            onChange={handleInputChange}
            onModeChange={handleModeChange}
            onUseSample={handleUseSample}
            statusText={statusText}
            status={status}
          />
          <OutputPanel
            copied={copied}
            mode={mode}
            onCopy={handleCopy}
            onDownloadPng={handleDownloadPng}
            onDownloadSvg={handleDownloadSvg}
            result={result}
          />
        </div>
        <div className="grid">
          <PreviewPanel error={error} result={result} status={status} />
          <HistoryPanel entries={history} onLoad={handleHistoryLoad} />
        </div>
      </section>

      <p className="footer-note">
        MVP 范围：LaTeX → SVG / PNG / MathML，以及 MathML → LaTeX。复杂宏和非常规 MathML 结构目前按 best-effort 处理。
      </p>
    </main>
  );
}
