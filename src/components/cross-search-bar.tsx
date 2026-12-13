"use client";

import { usePathname } from "next/navigation";

// 専用の検索欄があるページでは出さない（欄が2つ並ぶと迷うため）
const HIDDEN = new Set(["/", "/kokuhoren-error", "/henrei-search", "/shogai-error-search"]);

export function CrossSearchBar() {
  const pathname = usePathname();
  if (HIDDEN.has(pathname)) return null;

  return (
    <form key={pathname} role="search" action="/" className="mx-auto flex w-full max-w-3xl gap-2 px-5 py-3">
      <input
        type="search"
        name="q"
        required
        aria-label="サイト全体を検索"
        placeholder="通知文・エラーコード・様式を検索"
        className="min-w-0 flex-1 rounded-full border-2 border-stone-300 bg-white px-4 py-2 text-base outline-none focus:border-amber-800"
      />
      <button
        type="submit"
        className="shrink-0 rounded-full bg-stone-900 px-5 py-2 text-base font-semibold text-white hover:bg-amber-900"
      >
        検索する
      </button>
    </form>
  );
}
