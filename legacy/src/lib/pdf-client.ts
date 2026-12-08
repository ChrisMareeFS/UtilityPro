/**
 * Browser-side PDF reading.
 *
 * Municipal statements are often dynamic Adobe XFA forms: every normal viewer
 * (and any AI reading the raw file) sees only a "Please wait..." notice, while
 * the real content lives in an XFA layout that must be built to be read.
 * pdf.js can build that layout, so we do it in the browser and send the
 * resulting text — plus page images as a fallback — to the server.
 */

type XfaNode = {
  name?: string;
  value?: string;
  attributes?: { textContent?: string; value?: string };
  children?: XfaNode[];
};

export type PdfReadResult = {
  text: string;
  images: string[];
};

const SKIP_TAGS = new Set(["script", "style"]);

function collectXfa(node: XfaNode | undefined, out: string[]): void {
  if (!node) return;
  if (node.name && SKIP_TAGS.has(node.name)) return;
  const value = node.value ?? node.attributes?.textContent ?? node.attributes?.value;
  if (typeof value === "string" && value.trim()) out.push(value.trim());
  for (const child of node.children ?? []) collectXfa(child, out);
}

export async function readPdfInBrowser(file: File): Promise<PdfReadResult> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = (
    await import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url")
  ).default;

  const data = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data, enableXfa: true }).promise;

  const parts: string[] = [];

  // 1. Dynamic XFA forms — the real statement content.
  const xfa = (doc as unknown as { allXfaHtml?: XfaNode }).allXfaHtml;
  if (xfa) {
    const values: string[] = [];
    collectXfa(xfa, values);
    const unique = Array.from(new Set(values)).filter((v) => v.length < 400);
    if (unique.length) parts.push(unique.join("\n"));
  }

  // 2. Normal page text.
  const pageCount = Math.min(doc.numPages, 12);
  for (let i = 1; i <= pageCount; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const line = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (line) parts.push(line);
  }

  let text = Array.from(new Set(parts)).join("\n").trim();
  if (/please wait/i.test(text) && text.length < 600) text = "";

  // 3. Fallback — rasterise the first pages so the model can read them visually.
  const images: string[] = [];
  if (text.length < 200) {
    for (let i = 1; i <= Math.min(doc.numPages, 3); i++) {
      const page = await doc.getPage(i);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.min(viewport.width, 2000);
      canvas.height = Math.min(viewport.height, 2600);
      const context = canvas.getContext("2d");
      if (!context) break;
      await page.render({ canvasContext: context, viewport }).promise;
      images.push(canvas.toDataURL("image/jpeg", 0.8));
    }
  }

  return { text: text.slice(0, 100_000), images };
}
