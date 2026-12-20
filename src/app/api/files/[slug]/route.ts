import { NextResponse } from "next/server";
import { getDocumentFileBuffer } from "@/lib/documents";

// 資料ファイルは検索結果に出さず、解説のある /docs のページを入口にする。
// robots.txt で止めるとこの指定が読まれないため、応答ヘッダーで伝える。
const NOINDEX = { "X-Robots-Tag": "noindex" };

type RouteProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteProps) {
  const { slug } = await params;
  const file = await getDocumentFileBuffer(slug);

  if (!file) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  // ウェブページの文字を写し取った資料（.md）は、表や添付ファイルが欠けるので、公式ページを直接開く
  if (file.sourceType === "md") {
    const sourceUrl = file.buffer.toString("utf8", 0, 2000).match(/^元URL:[ \t]*(https?:\/\/\S+)/m)?.[1];
    if (sourceUrl) return NextResponse.redirect(sourceUrl, { status: 307, headers: NOINDEX });
  }

  const contentType = getContentType(file.sourceType);

  return new NextResponse(file.buffer, {
    headers: {
      ...NOINDEX,
      "Content-Type": contentType,
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
    },
  });
}

function getContentType(type: string) {
  switch (type) {
    case "pdf":
      return "application/pdf";
    case "pptx":
      return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
    case "xlsx":
      return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    case "xlsm":
      return "application/vnd.ms-excel.sheet.macroEnabled.12";
    case "xls":
      return "application/vnd.ms-excel";
    case "docx":
      return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    case "doc":
      return "application/msword";
    case "md":
      return "text/markdown; charset=utf-8";
    case "csv":
      return "text/csv; charset=utf-8";
    default:
      return "text/plain; charset=utf-8";
  }
}
