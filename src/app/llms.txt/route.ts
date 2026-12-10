import { getDocumentIndex } from "@/lib/documents";
import { DOCUMENT_CATEGORY_LABELS, type DocumentCategory } from "@/lib/document-categories";
import { formatConfirmed, formsPath, getMunicipalities } from "@/lib/forms";

export const dynamic = "force-dynamic";

export async function GET() {
  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://wn-wiki.aul-dox.jp";
  const { documents } = await getDocumentIndex();

  const byCategory = new Map<DocumentCategory, typeof documents>();
  for (const doc of documents) {
    const list = byCategory.get(doc.category) ?? [];
    list.push(doc);
    byCategory.set(doc.category, list);
  }

  const order: DocumentCategory[] = ["care", "disability", "common", "unclassified"];

  const lines: string[] = [];
  lines.push("# 介護と障害福祉サービスの通知文Wiki");
  lines.push("");
  lines.push(
    "> 介護保険サービスおよび障害福祉サービスに関する厚生労働省・自治体の通知文・様式・実態統計データを検索できるWikiです。原文の該当箇所を強調表示して閲覧できます。"
  );
  lines.push("");
  lines.push(`収録文書数: ${documents.length}件（最終更新: ${new Date().toISOString().slice(0, 10)}）`);
  lines.push("");

  for (const cat of order) {
    const docs = byCategory.get(cat);
    if (!docs || docs.length === 0) continue;

    lines.push(`## ${DOCUMENT_CATEGORY_LABELS[cat]}`);
    lines.push("");
    for (const doc of docs) {
      const url = `${BASE_URL}/docs/${encodeURIComponent(doc.slug)}`;
      const summary = doc.summary?.trim() ? `: ${doc.summary.trim().slice(0, 120)}` : "";
      lines.push(`- [${doc.title}](${url})${summary}`);
    }
    lines.push("");
  }

  lines.push("## 国保連請求エラー検索");
  lines.push("");
  lines.push(
    `- [国保連請求エラー検索（ハブ）](${BASE_URL}/kokuhoren-error): 介護・障がい福祉の国保連請求エラーを、コードから原因・確認事項・対応方法・一次情報までたどれます`
  );
  lines.push(`- [介護のエラーコード一覧](${BASE_URL}/kokuhoren-error/kaigo)`);
  lines.push(`- [障がい福祉のエラーコード一覧](${BASE_URL}/kokuhoren-error/shogai)`);
  lines.push(`- [返戻・仮審査エラー、どうすればいい？](${BASE_URL}/henrei-guide)`);
  lines.push(`- [このサイトについて](${BASE_URL}/about)`);
  lines.push("");

  lines.push("## 事業所向け様式一覧");
  lines.push("");
  lines.push(
    "指定申請・変更届・加算の体制届・更新・廃止などの様式を、自治体の公式ページへのリンクでサービス別・場面別に整理しています。福祉通知ウィキ独自の整理で、自治体の公式情報ではありません。障がい福祉と介護は所管課が違うため、入口を分けています。"
  );
  lines.push("");
  for (const m of getMunicipalities()) {
    lines.push(`- [${m.municipality}の様式一覧（分野選択）](${BASE_URL}${formsPath(m.slug)}): 最終確認日 ${formatConfirmed(m.confirmed)}`);
    for (const f of m.fields) {
      lines.push(`  - [${m.municipality}・${f.name}](${BASE_URL}${formsPath(m.slug, f.slug)}): 所管 ${f.dept}`);
      for (const sv of f.services) {
        lines.push(`    - [${sv.name}](${BASE_URL}${formsPath(m.slug, f.slug, sv.slug)})`);
      }
    }
  }
  lines.push("");

  lines.push("## その他");
  lines.push("");
  lines.push(`- [全文検索](${BASE_URL}/)`);
  lines.push(`- [Sitemap](${BASE_URL}/sitemap.xml)`);
  lines.push("");

  const body = lines.join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
