import { inflateSync } from "node:zlib";

/**
 * Many South African municipalities issue their statements as dynamic XFA PDFs.
 * Those files render as a "Please wait... if this message is not replaced"
 * Adobe notice in every normal PDF viewer (and to any AI that reads the page),
 * while the real billing data lives in embedded XFA XML streams.
 *
 * This helper pulls that XML out of the raw PDF bytes and flattens it into
 * readable "Label: value" text that can be handed to the model instead.
 */

const decoder = new TextDecoder("utf-8", { fatal: false });
// latin1 keeps a 1:1 byte<->character mapping, so string offsets are byte offsets.
const latin1 = new TextDecoder("latin1");

function decodeUtf16IfNeeded(text: string): string {
  // Some XFA datasets are stored as UTF-16; a quick heuristic on NUL density.
  const nulls = (text.match(/\u0000/g) ?? []).length;
  if (nulls > text.length / 4) return text.replace(/\u0000/g, "");
  return text;
}

function inflateStreams(bytes: Uint8Array): Uint8Array[] {
  const raw = latin1.decode(bytes);
  const out: Uint8Array[] = [];
  const re = /stream\r?\n?/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(raw)) !== null) {
    const start = match.index + match[0].length;
    const end = raw.indexOf("endstream", start);
    if (end === -1) continue;
    const slice = bytes.subarray(start, end);
    if (slice.length < 8) continue;
    try {
      out.push(inflateSync(slice));
    } catch {
      out.push(slice);
    }
    re.lastIndex = end;
  }
  return out;
}

function inflateCandidates(bytes: Uint8Array): string[] {
  return inflateStreams(bytes)
    .map((s) => decodeUtf16IfNeeded(decoder.decode(s)))
    .filter((s) => s.includes("<"));
}


function unescapeXml(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCharCode(Number(d)))
    .replace(/&amp;/g, "&");
}

function flattenXml(xml: string): string {
  const lines: string[] = [];
  const re = /<([A-Za-z_][\w.:-]*)\b[^>]*>([^<]*)<\/\1>/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(xml)) !== null) {
    const tag = (match[1] ?? "").replace(/^.*:/, "");
    const value = unescapeXml((match[2] ?? "").trim());
    if (!value) continue;
    if (/^(script|xfa|template|config|localeSet|desc)$/i.test(tag)) continue;
    const label = tag
      .replace(/[_.-]+/g, " ")
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .trim();
    lines.push(`${label}: ${value}`);
  }
  // De-duplicate while preserving order.
  return Array.from(new Set(lines)).join("\n");
}

export function isXfaPdf(bytes: Uint8Array): boolean {
  const head = decoder.decode(bytes.subarray(0, Math.min(bytes.length, 400_000)));
  return head.includes("/XFA");
}

/**
 * Returns flattened field text from a dynamic XFA PDF, or null when the file
 * is a normal PDF (or when no usable data could be recovered).
 */
export function extractXfaText(bytes: Uint8Array): string | null {
  let chunks = inflateCandidates(bytes);
  // Uncompressed XFA packets sometimes sit directly in the file body.
  const wholeFile = decodeUtf16IfNeeded(decoder.decode(bytes));
  if (wholeFile.includes("<xfa:datasets") || wholeFile.includes("<xfa:data")) {
    chunks = chunks.concat(wholeFile);
  }

  const datasets = chunks.filter(
    (c) => c.includes("<xfa:data") || c.includes("<xfa:datasets") || c.includes("<topmostSubform"),
  );
  const source = datasets.length > 0 ? datasets : chunks.filter((c) => c.trimStart().startsWith("<"));
  if (source.length === 0) return null;

  const text = source
    .map((c) => {
      // Prefer the data packet when the chunk holds the whole XFA bundle.
      const start = c.indexOf("<xfa:data");
      const end = c.indexOf("</xfa:data>");
      return start !== -1 && end > start ? c.slice(start, end + 11) : c;
    })
    .map(flattenXml)
    .filter(Boolean)
    .join("\n");

  const cleaned = Array.from(new Set(text.split("\n")))
    .filter((line) => line.length < 300)
    .join("\n")
    .trim();

  return cleaned.length > 40 ? cleaned.slice(0, 60_000) : null;
}

const OCTAL = /\\([0-7]{1,3})/g;

function decodePdfString(value: string): string {
  return value
    .replace(/\\([nrtbf()\\])/g, (_, c: string) =>
      c === "n" ? "\n" : c === "r" ? "" : c === "t" ? " " : c === "b" || c === "f" ? "" : c,
    )
    .replace(OCTAL, (_, o: string) => String.fromCharCode(parseInt(o, 8)));
}

function looksLikeText(line: string): boolean {
  const printable = line.replace(/[^\x20-\x7E\u00A0-\u024F]/g, "");
  return printable.length > line.length * 0.7;
}

/**
 * Pulls visible page text out of ordinary PDF content streams (Tj / TJ
 * operators). Works for the static "background" pages of hybrid statements.
 */
export function extractPdfPageText(bytes: Uint8Array): string {
  const lines: string[] = [];
  for (const stream of inflateStreams(bytes)) {
    const text = latin1.decode(stream);
    if (!/\bTJ\b|\bTj\b/.test(text)) continue;
    let current = "";
    const re = /\((?:\\.|[^\\()])*\)|\bTJ\b|\bTj\b|\bTd\b|\bTD\b|\bT\*\b|\bET\b/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      const token = m[0];
      if (token.startsWith("(")) {
        current += decodePdfString(token.slice(1, -1));
      } else if (token === "Td" || token === "TD" || token === "T*" || token === "ET") {
        if (current.trim()) lines.push(current.trim());
        current = "";
      }
    }
    if (current.trim()) lines.push(current.trim());
  }
  return lines.filter(looksLikeText).join("\n").slice(0, 60_000);
}

/**
 * Reads AcroForm field values (/T name + /V value pairs), which hybrid
 * XFA statements usually keep in sync with the XFA data.
 */
export function extractAcroFormText(bytes: Uint8Array): string {
  const sources = [latin1.decode(bytes), ...inflateStreams(bytes).map((s) => latin1.decode(s))];
  const lines: string[] = [];
  const re = /\/T\s*\(((?:\\.|[^\\()])*)\)[\s\S]{0,400}?\/V\s*\(((?:\\.|[^\\()])*)\)/g;
  for (const source of sources) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(source)) !== null) {
      const name = decodePdfString(m[1] ?? "").trim();
      const value = decodePdfString(m[2] ?? "").trim();
      if (name && value) lines.push(`${name}: ${value}`);
    }
  }
  return Array.from(new Set(lines)).filter(looksLikeText).join("\n").slice(0, 30_000);
}

/** Everything readable we can recover from a PDF, without rendering it. */
export function extractPdfContext(bytes: Uint8Array): string {
  const parts: string[] = [];
  let xfa: string | null = null;
  try {
    xfa = extractXfaText(bytes);
  } catch {
    xfa = null;
  }
  if (xfa) parts.push(`--- FORM DATA (XFA) ---\n${xfa}`);
  const fields = extractAcroFormText(bytes);
  if (fields) parts.push(`--- FORM FIELDS ---\n${fields}`);
  const page = extractPdfPageText(bytes);
  if (page) parts.push(`--- PAGE TEXT ---\n${page}`);
  return parts.join("\n\n").slice(0, 120_000);
}
