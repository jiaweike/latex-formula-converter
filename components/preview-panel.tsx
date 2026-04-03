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
      <p className="caption">预览由 SVG 结果驱动，导出的 PNG 会基于同一份 SVG 栅格化生成。</p>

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
              : "输入一个公式后，这里会显示可导出的矢量预览。"}
          </div>
        )}
      </div>

      {error ? <div className="error-banner">{error}</div> : null}
    </section>
  );
}
