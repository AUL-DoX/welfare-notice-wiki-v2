"use client";

import Link from "next/link";
import { useState } from "react";
import rows from "@/data/sapporo-besshi.json";

const norm = (s: string) => s.normalize("NFKC").replace(/\s/g, "").toLowerCase();

/** 旧番号は「別紙11」でも「旧別紙11」でも探せるようにする。 */
const oldLabels = (s: string) => s.split(" ").filter(Boolean).map((n) => `旧${n}`).join(" ");

/** 別紙一覧表（札幌市）の番号から、各様式のファイルを直接開く表。 */
export function SapporoBesshiTable() {
  const [query, setQuery] = useState("");
  const q = norm(query);
  const shown = q
    ? rows.filter((r) => norm(`${r.no} ${r.title} ${oldLabels(r.oldSha)} ${oldLabels(r.oldJi)}`).includes(q))
    : rows;

  return (
    <section className="space-y-4 rounded-[2rem] border border-stone-200/80 bg-white/90 p-5">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-stone-900">番号から様式を開く</h2>
        <p className="leading-8 text-stone-700">
          様式の名前を押すと、ExcelやWordのファイルがそのまま開きます（ダウンロードされます）。旧番号でも探せます。札幌市の別紙一覧表と様式を2026年4月29日に取り込んだものです。提出の前に、
          <a
            href="https://www.city.sapporo.jp/shogaifukushi/zigyoshasitei/bessi3-76excel.html"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline underline-offset-4 hover:text-amber-900"
          >
            札幌市の最新の様式
          </a>
          をご確認ください。
        </p>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="別紙の番号や様式名で絞り込む"
          placeholder="番号や言葉で絞り込む（例：別紙48、送迎、旧別紙11）"
          className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-lg"
        />
        <p className="text-sm text-stone-600" aria-live="polite">
          {shown.length} / {rows.length} 件
        </p>
      </div>
      <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
        {shown.map((r) => (
          <li key={`${r.no}-${r.title}`} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:gap-4">
            <span className="w-28 shrink-0 font-bold text-stone-900">{r.no}</span>
            <div className="min-w-0 flex-1">
              <a
                href={`/api/files/${encodeURIComponent(r.slug)}`}
                className="leading-8 underline underline-offset-4 hover:text-amber-900"
              >
                {r.title}
                <span className="ml-2 inline-block rounded border border-stone-300 px-1.5 text-xs font-semibold leading-6 text-stone-600">
                  {r.app}
                </span>
              </a>
              <p className="text-sm leading-7 text-stone-500">
                {[
                  r.sheet ? `ファイル内の「${r.sheet}」シート` : "",
                  r.oldSha ? `旧番号（者）：${r.oldSha}` : "",
                  r.oldJi ? `旧番号（児）：${r.oldJi}` : "",
                  r.note,
                ]
                  .filter(Boolean)
                  .join("　")}
                <Link
                  href={`/docs/${encodeURIComponent(r.slug)}`}
                  prefetch={false}
                  className="ml-3 underline underline-offset-4 hover:text-amber-900"
                >
                  内容をページで見る
                </Link>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
