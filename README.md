# LaTeX 公式一键转换器

一个本地运行的单页网页工具，支持：

- LaTeX -> SVG
- LaTeX -> PNG
- LaTeX -> MathML
- MathML -> LaTeX

## 启动

```bash
npm install
npm run dev
```

打开 `http://127.0.0.1:3000`

## 质量检查

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## MVP 说明

- 页面为单页工具型
- 提供输入、预览、导出、复制、历史记录
- 复杂宏和非常规 MathML 结构目前按 best-effort 处理
- PNG 导出基于浏览器把 SVG 栅格化到 Canvas
