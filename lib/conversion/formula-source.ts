const SVG_SOURCE_ATTRIBUTE = "data-formula-source";
const PNG_SOURCE_KEYWORD = "formula-source";
const PNG_SIGNATURE = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

type FormulaSourcePayload = {
  latex: string;
  version: 1;
};

function encodeUtf8(value: string) {
  return new TextEncoder().encode(value);
}

function decodeUtf8(value: Uint8Array) {
  return new TextDecoder().decode(value);
}

function encodeBase64(value: Uint8Array) {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(value).toString("base64");
  }

  let binary = "";

  for (const byte of value) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function decodeBase64(value: string) {
  if (typeof Buffer !== "undefined") {
    return new Uint8Array(Buffer.from(value, "base64"));
  }

  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function encodePayload(latex: string) {
  const payload: FormulaSourcePayload = {
    latex,
    version: 1,
  };

  return encodeBase64(encodeUtf8(JSON.stringify(payload)));
}

function decodePayload(value: string) {
  try {
    const parsed = JSON.parse(decodeUtf8(decodeBase64(value))) as Partial<FormulaSourcePayload>;

    if (typeof parsed.latex !== "string" || !parsed.latex.trim()) {
      throw new Error("missing latex");
    }

    return parsed.latex;
  } catch {
    throw new Error("图片元数据损坏，无法恢复 LaTeX。");
  }
}

function escapeHtmlAttribute(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function readUint32(bytes: Uint8Array, offset: number) {
  return (
    (bytes[offset]! << 24) |
    (bytes[offset + 1]! << 16) |
    (bytes[offset + 2]! << 8) |
    bytes[offset + 3]!
  ) >>> 0;
}

function writeUint32(value: number) {
  return new Uint8Array([
    (value >>> 24) & 0xff,
    (value >>> 16) & 0xff,
    (value >>> 8) & 0xff,
    value & 0xff,
  ]);
}

function concatBytes(...parts: Uint8Array[]) {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(total);
  let offset = 0;

  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }

  return output;
}

function createCrc32Table() {
  const table = new Uint32Array(256);

  for (let index = 0; index < table.length; index += 1) {
    let current = index;

    for (let bit = 0; bit < 8; bit += 1) {
      current = (current & 1) === 1 ? 0xedb88320 ^ (current >>> 1) : current >>> 1;
    }

    table[index] = current >>> 0;
  }

  return table;
}

const CRC32_TABLE = createCrc32Table();

function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;

  for (const byte of bytes) {
    crc = CRC32_TABLE[(crc ^ byte) & 0xff]! ^ (crc >>> 8);
  }

  return (crc ^ 0xffffffff) >>> 0;
}

function assertPng(bytes: Uint8Array) {
  const hasSignature =
    bytes.length >= PNG_SIGNATURE.length &&
    PNG_SIGNATURE.every((value, index) => bytes[index] === value);

  if (!hasSignature) {
    throw new Error("当前文件不是合法 PNG，无法恢复 LaTeX。");
  }
}

function createTextChunk(keyword: string, text: string) {
  const keywordBytes = encodeUtf8(keyword);
  const textBytes = encodeUtf8(text);
  const data = concatBytes(keywordBytes, new Uint8Array([0]), textBytes);
  const type = encodeUtf8("tEXt");
  const checksum = crc32(concatBytes(type, data));

  return concatBytes(writeUint32(data.length), type, data, writeUint32(checksum));
}

export function embedLatexInSvg(svg: string, latex: string) {
  if (!svg.includes("<svg")) {
    throw new Error("SVG 内容无效，无法写入公式元数据。");
  }

  const encoded = escapeHtmlAttribute(encodePayload(latex));

  if (svg.includes(`${SVG_SOURCE_ATTRIBUTE}=`)) {
    return svg.replace(
      new RegExp(`${SVG_SOURCE_ATTRIBUTE}="[^"]*"`, "u"),
      `${SVG_SOURCE_ATTRIBUTE}="${encoded}"`,
    );
  }

  return svg.replace("<svg", `<svg ${SVG_SOURCE_ATTRIBUTE}="${encoded}"`);
}

export function extractLatexFromSvg(svg: string) {
  const matched = svg.match(new RegExp(`${SVG_SOURCE_ATTRIBUTE}="([^"]+)"`, "u"));

  if (!matched?.[1]) {
    throw new Error("当前 SVG 未包含可恢复的 LaTeX 元数据，请先使用本工具导出的 SVG。");
  }

  return decodePayload(matched[1]);
}

export function embedLatexInPng(bytes: Uint8Array, latex: string) {
  assertPng(bytes);

  const metadataChunk = createTextChunk(PNG_SOURCE_KEYWORD, encodePayload(latex));
  const parts: Uint8Array[] = [bytes.slice(0, PNG_SIGNATURE.length)];
  let offset = PNG_SIGNATURE.length;

  while (offset < bytes.length) {
    const chunkStart = offset;
    const length = readUint32(bytes, offset);
    const typeStart = offset + 4;
    const type = decodeUtf8(bytes.slice(typeStart, typeStart + 4));
    const dataStart = typeStart + 4;
    const dataEnd = dataStart + length;
    const chunkEnd = dataEnd + 4;

    if (type === "IEND") {
      parts.push(metadataChunk);
    }

    if (!(type === "tEXt" && decodeUtf8(bytes.slice(dataStart, dataEnd)).startsWith(`${PNG_SOURCE_KEYWORD}\0`))) {
      parts.push(bytes.slice(chunkStart, chunkEnd));
    }

    offset = chunkEnd;
  }

  return concatBytes(...parts);
}

export function extractLatexFromPng(bytes: Uint8Array) {
  assertPng(bytes);

  let offset = PNG_SIGNATURE.length;

  while (offset < bytes.length) {
    const length = readUint32(bytes, offset);
    const typeStart = offset + 4;
    const dataStart = typeStart + 4;
    const dataEnd = dataStart + length;
    const chunkEnd = dataEnd + 4;
    const type = decodeUtf8(bytes.slice(typeStart, typeStart + 4));

    if (type === "tEXt") {
      const data = bytes.slice(dataStart, dataEnd);
      const separatorIndex = data.indexOf(0);

      if (separatorIndex > 0) {
        const keyword = decodeUtf8(data.slice(0, separatorIndex));

        if (keyword === PNG_SOURCE_KEYWORD) {
          return decodePayload(decodeUtf8(data.slice(separatorIndex + 1)));
        }
      }
    }

    offset = chunkEnd;
  }

  throw new Error("当前 PNG 未包含可恢复的 LaTeX 元数据，请先使用本工具导出的 PNG。");
}
