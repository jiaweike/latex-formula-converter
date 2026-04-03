import { embedLatexInPng } from "@/lib/conversion/formula-source";

function waitForImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("SVG 无法转换为图片，请检查公式内容。"));
    image.src = url;
  });
}

export function downloadSvg(svg: string, filename: string) {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export async function svgToPngBlob(svg: string, latex: string, scale = 2) {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  try {
    const image = await waitForImage(url);
    const width = image.naturalWidth || image.width || 600;
    const height = image.naturalHeight || image.height || 200;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("当前浏览器不支持 Canvas 导出。请尝试下载 SVG。");
    }

    context.scale(scale, scale);
    context.drawImage(image, 0, 0, width, height);

    const pngBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((value) => resolve(value), "image/png");
    });

    if (!pngBlob) {
      throw new Error("PNG 导出失败，请改用 SVG 下载。");
    }

    const bytes = new Uint8Array(await pngBlob.arrayBuffer());
    const annotatedBytes = embedLatexInPng(bytes, latex);
    return new Blob([annotatedBytes], { type: "image/png" });
  } finally {
    URL.revokeObjectURL(url);
  }
}
