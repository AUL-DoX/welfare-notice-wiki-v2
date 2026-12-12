import { formatConfirmed } from "@/lib/forms";

// 札幌市：書き方などの問い合わせ先（電話・メールは原則受け付けず、スマート申請で受け付けている）。
const INQUIRY: Record<string, { label: string; url: string }> = {
  kaigo: {
    label: "スマート申請（お問い合わせ受付フォーム）",
    url: "https://ttzk.graffer.jp/city-sapporo/smart-apply/apply-procedure-alias/QA",
  },
  shogai: {
    label: "スマート申請（質問票）",
    url: "https://ttzk.graffer.jp/city-sapporo/smart-apply/apply-procedure-alias/situmonhyo",
  },
};

/** 様式一覧の各ページに必ず出す注意書き（所管課・最終確認日・公式情報ではない旨・最新版の確認） */
export function FormsNotice({
  municipality,
  confirmed,
  depts,
}: {
  municipality: string;
  confirmed: string;
  depts: { field: string; dept: string; slug?: string }[];
}) {
  return (
    <section
      aria-label="この一覧について"
      className="space-y-2 rounded-[1.35rem] border border-stone-200 bg-stone-50 p-4 text-sm leading-7 text-stone-700"
    >
      <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
        {depts.map((d) => (
          <div key={d.field} className="contents">
            <dt className="font-semibold text-stone-900">所管課{depts.length > 1 ? `（${d.field}）` : ""}</dt>
            <dd>{d.dept}</dd>
          </div>
        ))}
        <dt className="font-semibold text-stone-900">最終確認日</dt>
        <dd>
          <time dateTime={confirmed}>{formatConfirmed(confirmed)}</time>
        </dd>
      </dl>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          様式は{municipality}の公式ページへのリンクです。
          <strong className="font-semibold text-stone-900">提出前に必ず最新版かご確認ください。</strong>
        </li>
        <li>この一覧は福祉通知ウィキ独自の整理です。{municipality}の公式情報ではありません。</li>
        <li>
          記入の仕方は、担当者や年度によって扱いが異なる場合があります。迷ったら、提出前に、
          {municipality}の
          {depts
            .filter((d) => d.slug && INQUIRY[d.slug])
            .map((d, i) => {
              const q = INQUIRY[d.slug as string];
              return (
                <span key={d.slug}>
                  {i > 0 ? "、" : ""}
                  {depts.length > 1 ? `${d.field}は` : ""}
                  <a href={q.url} target="_blank" rel="noopener" className="font-semibold text-amber-900 underline">
                    {q.label}
                  </a>
                </span>
              );
            })}
          で確認してください。
        </li>
      </ul>
    </section>
  );
}

export const formsMainClass =
  "min-h-screen bg-[linear-gradient(180deg,#f5f1e8_0%,#fcfbf8_26%,#f2f4ec_100%)] px-5 py-8 text-stone-900 lg:px-8";
export const formsArticleClass =
  "mx-auto flex w-full max-w-4xl flex-col gap-6 rounded-[2rem] border border-stone-200/70 bg-white/90 p-5 shadow-[0_24px_70px_rgba(55,43,24,0.08)] md:p-8";
export const formsEyebrowClass = "text-sm font-semibold uppercase tracking-[0.24em] text-amber-900/80";
