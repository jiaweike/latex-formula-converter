type PreviewPanelProps = {
  error: string;
  result: {
    svg: string;
  } | null;
  status: "idle" | "loading" | "success" | "error";
};

export function PreviewPanel({ error, result, status }: PreviewPanelProps) {
  return (
    <section className="panel">
      <h2>实时预览</h2>
      <p className="caption">
        预览由 SVG 结果驱动；从 SVG / PNG 反向提取到 LaTeX 后，也会在这里重新生成标准化预览。
      </p>

      <div className="preview-surface">
        {result ? (
          <div
            aria-label="公式预览"
            className="preview-svg"
            dangerouslySetInnerHTML={{ __html: result.svg }}
          />
        ) : (
          <div className="preview-placeholder">
            {status === "loading"
              ? "正在生成 SVG 预览…"
              : "输入公式、粘贴 SVG，或上传 PNG 后，这里会显示可导出的矢量预览。"}
          </div>
        )}
      </div>

      {error ? <div className="error-banner">{error}</div> : null}
    </section>
  );
}
