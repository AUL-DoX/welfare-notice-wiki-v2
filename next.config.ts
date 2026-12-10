import type { NextConfig } from "next";

// 2026-12-10 に公開した単体HTML版の様式一覧（/forms/sapporo/*.html、障がい福祉のみ）の旧URLを、
// 分野で分けた新しいページへ恒久転送する。
const OLD_SHOGAI_FORM_SLUGS = ["seikatsu", "jiritsu", "ikou", "a", "b", "teichaku", "sentaku", "ryoyo"];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/forms/sapporo/index.html", destination: "/forms/sapporo/shogai", permanent: true },
      ...OLD_SHOGAI_FORM_SLUGS.map((slug) => ({
        source: `/forms/sapporo/${slug}.html`,
        destination: `/forms/sapporo/shogai/${slug}`,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
