import type { HistoryEntry } from "@/lib/history/local-history";

type HistoryPanelProps = {
  entries: HistoryEntry[];
  onLoad: (entry: HistoryEntry) => void;
};

const MODE_LABELS = {
  latex: "LaTeX",
  mathml: "MathML",
  svg: "SVG",
  png: "PNG",
} as const;

export function HistoryPanel({ entries, onLoad }: HistoryPanelProps) {
  return (
    <section className="panel">
      <h2>本地历史记录</h2>
      <p className="caption">保留最近 10 条成功转换记录；PNG 上传文件默认不写入历史，避免本地存储膨胀。</p>

      <div className="history-list">
        {entries.length === 0 ? (
          <div className="preview-placeholder">完成一次成功转换后，这里会出现最近的输入历史。</div>
        ) : (
          entries.map((entry) => (
            <article className="history-item" key={entry.id}>
              <div className="history-actions">
                <span className="small-text">
                  {MODE_LABELS[entry.mode]} · {new Date(entry.createdAt).toLocaleString()}
                </span>
                <button className="history-button" onClick={() => onLoad(entry)} type="button">
                  重新加载
                </button>
              </div>
              <pre>{entry.input}</pre>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
