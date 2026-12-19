import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { generateDocumentIndexFile, slugify, SOURCE_DOCS_DIR, SUPPORTED_EXTENSIONS } from "../src/lib/documents";

const execFileAsync = promisify(execFile);
const DATA_PATH = path.join(process.cwd(), "data", "watch-links.json");

type WatchLinkItem = {
  id: string;
  source: string;
  title: string;
  url: string;
  collectedAt: string;
  promotedSlug: string | null;
};

function isDownloadableUrl(url: string): boolean {
  try {
    const pathname = new URL(url).pathname.toLowerCase();
    return SUPPORTED_EXTENSIONS.some((extension) => pathname.endsWith(extension));
  } catch {
    return false;
  }
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

const MAX_FILENAME_BASE_BYTES = 170;

function truncateToBytes(text: string, maxBytes: number): string {
  let result = "";
  let bytes = 0;
  for (const ch of text) {
    const chBytes = Buffer.byteLength(ch, "utf8");
    if (bytes + chBytes > maxBytes) break;
    result += ch;
    bytes += chBytes;
  }
  return result.trim();
}

async function resolveFileName(title: string, extension: string, targetDir: string): Promise<string> {
  const sanitized = truncateToBytes(
    title.replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim(),
    MAX_FILENAME_BASE_BYTES,
  );
  const base = sanitized || "無題";

  let candidate = `${base}${extension}`;
  let suffix = 2;
  while (await fileExists(path.join(targetDir, candidate))) {
    candidate = `${base}-${suffix}${extension}`;
    suffix += 1;
  }

  return candidate;
}

/**
 * HTML本文の文字コードを判定してデコードする。政令市サイトはUTF-8が主流だが、
 * 一部の旧システムはShift_JISの場合があるため、文字化けを検知したら再デコードする。
 */
function decodeHtmlBuffer(buffer: Buffer): string {
  const utf8 = buffer.toString("utf8");
  if (!utf8.includes("�")) {
    return utf8;
  }

  try {
    return new TextDecoder("shift_jis").decode(buffer);
  } catch {
    return utf8;
  }
}

/**
 * ダウンロード不可（PDF/PPTX等ではない）なお知らせページ用に、HTMLタグを
 * 除去して読み上げ順のテキストへ変換する。厳密なHTMLパーサーは使わず、
 * 既存のPDF抽出と同程度の粗さで十分という前提の軽量実装。
 */
function stripHtmlToText(html: string): string {
  let text = html;
  text = text.replace(/<!--([\s\S]*?)-->/g, " ");
  text = text.replace(/<script[\s\S]*?<\/script>/gi, " ");
  text = text.replace(/<style[\s\S]*?<\/style>/gi, " ");
  text = text.replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  text = text.replace(/<br\s*\/?>/gi, "\n");
  text = text.replace(/<\/(p|div|li|tr|h[1-6]|table|section|article|dd|dt)>/gi, "\n");
  text = text.replace(/<[^>]+>/g, " ");
  text = text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_match, code: string) => String.fromCharCode(Number(code)));
  text = text.replace(/[ \t]+/g, " ");
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n");
}

const BODY_START_MARKERS = ["ここから本文です", "本文はここから"];
const BODY_END_MARKERS = [
  "サイトの利用条件",
  "個人情報保護方針",
  "アクセシビリティ方針",
  "All Rights Reserved",
  "Copyright ©",
  "COPYRIGHT",
];

/**
 * 札幌市サイト等のテンプレートに共通する「ここから本文です」スキップリンクの
 * 目印を使って、ヘッダー・グローバルナビ等の定型文を除いた本文相当の範囲を
 * 切り出す。目印が無いテンプレートではフルテキストをそのまま使う（多少の
 * ノイズは許容し、本文の取りこぼしを避ける）。
 */
function extractMainText(fullText: string): string {
  let body = fullText;

  for (const marker of BODY_START_MARKERS) {
    const startIndex = body.indexOf(marker);
    if (startIndex >= 0) {
      body = body.slice(startIndex + marker.length);
      break;
    }
  }

  for (const marker of BODY_END_MARKERS) {
    const endIndex = body.indexOf(marker);
    if (endIndex > 200) {
      body = body.slice(0, endIndex);
      break;
    }
  }

  return body.trim();
}

// ファイル名は長さや記号の制限で題が欠けることがある。その場合は題の全文をメタ情報に残し、
// 画面にはそちらを表示する
async function saveFullTitle(title: string, fileName: string): Promise<string | null> {
  const baseName = path.basename(fileName, path.extname(fileName));
  if (baseName === title) return null;

  const metaPath = path.join(SOURCE_DOCS_DIR, "meta", `${baseName}.md`);
  if (await fileExists(metaPath)) return null;

  await fs.mkdir(path.dirname(metaPath), { recursive: true });
  await fs.writeFile(metaPath, `---\ntitle: ${JSON.stringify(title)}\n---\n`, "utf8");
  return path.join("source-docs", "meta", `${baseName}.md`);
}

async function main() {
  const raw = await fs.readFile(DATA_PATH, "utf8");
  const data = JSON.parse(raw) as { items: WatchLinkItem[] };

  // ダウンロード可能なファイル（PDF/PPTX等）だけでなく、HTMLのお知らせページも
  // 対象にする。HTMLページは本文を抽出してMarkdownとして保存する。
  const targets = data.items.filter((item) => !item.promotedSlug);
  console.log(`Promoting ${targets.length} item(s)...`);

  const year = String(new Date().getFullYear());
  const targetDir = path.join(SOURCE_DOCS_DIR, year);
  await fs.mkdir(targetDir, { recursive: true });

  const committedFiles: string[] = [];

  for (const item of targets) {
    try {
      if (isDownloadableUrl(item.url)) {
        const extension = SUPPORTED_EXTENSIONS.find((ext) => new URL(item.url).pathname.toLowerCase().endsWith(ext))!;
        const response = await fetch(item.url);
        if (!response.ok) {
          console.error(`  skip (HTTP ${response.status}): ${item.title}`);
          continue;
        }
        const buffer = Buffer.from(await response.arrayBuffer());
        const fileName = await resolveFileName(item.title, extension, targetDir);
        await fs.writeFile(path.join(targetDir, fileName), buffer);

        const slug = slugify(fileName);
        item.promotedSlug = slug;
        committedFiles.push(path.join("source-docs", year, fileName));
        const metaFile = await saveFullTitle(item.title, fileName);
        if (metaFile) committedFiles.push(metaFile);
        console.log(`  saved: ${fileName}`);
        continue;
      }

      // HTMLのお知らせページ: 本文を抽出してMarkdownとして保存する
      const response = await fetch(item.url);
      if (!response.ok) {
        console.error(`  skip (HTTP ${response.status}): ${item.title}`);
        continue;
      }
      const buffer = Buffer.from(await response.arrayBuffer());
      const html = decodeHtmlBuffer(buffer);
      const bodyText = extractMainText(stripHtmlToText(html));

      if (!bodyText || bodyText.length < 20) {
        console.error(`  skip (本文を抽出できません): ${item.title}`);
        continue;
      }

      const fileName = await resolveFileName(item.title, ".md", targetDir);
      const markdown = [
        `# ${item.title}`,
        "",
        `出典: ${item.source}`,
        `元URL: ${item.url}`,
        `取得日: ${new Date().toISOString().slice(0, 10)}`,
        "",
        bodyText,
        "",
      ].join("\n");

      await fs.writeFile(path.join(targetDir, fileName), markdown, "utf8");

      const slug = slugify(fileName);
      item.promotedSlug = slug;
      committedFiles.push(path.join("source-docs", year, fileName));
      const metaFile = await saveFullTitle(item.title, fileName);
      if (metaFile) committedFiles.push(metaFile);
      console.log(`  saved (html): ${fileName}`);
    } catch (error) {
      console.error(`  error (${item.title}):`, error instanceof Error ? error.message : error);
    }
  }

  await fs.writeFile(DATA_PATH, `${JSON.stringify(data, null, 2)}\n`, "utf8");

  console.log("Regenerating document index...");
  await generateDocumentIndexFile();

  if (committedFiles.length > 0) {
    // 件数の表示には、題を残すためのメタ情報を含めない
    const documentCount = committedFiles.filter((f) => !f.startsWith(path.join("source-docs", "meta"))).length;
    const cwd = process.cwd();
    await execFileAsync("git", [
      "add",
      ...committedFiles,
      path.join("data", "document-metadata.json"),
      path.join("data", "document-index.json"),
      path.join("data", "watch-links.json"),
    ], { cwd });
    await execFileAsync("git", ["commit", "-m", `Bulk-promote ${documentCount} watch link(s)`], { cwd });
    console.log(`Committed ${documentCount} file(s).`);
  }

  console.log("Done.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
