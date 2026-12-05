// 公表資料にある「受給者台帳」という言葉への当サイトの補足。まず表示回数の多い5ページで試す。
// 確認内容は、各コードの公表資料の「対応方法」「注意」「参考」に基づく。
const TRIAL_PAGES: Record<string, string[]> = {
  "kaigo/12QT": [
    "請求明細書（給付管理票）と被保険者証の「性別・生年月日」。あわせて被保険者番号も確認する",
    "介護ソフトの利用者情報に、誤った内容が登録されていないか",
  ],
  "kaigo/12SA": [
    "請求明細書の「給付率」と、介護保険負担割合証の「利用者負担の割合」",
    "毎年8月は給付率が変わる利用者が多いので、特に注意する（8月サービス分・9月請求）",
  ],
  "kaigo/12PA": [
    "要介護状態区分の変更（更新）の認定が確定したか。申請中は請求できない",
    "認定が確定してから再請求する",
  ],
  "kaigo/12P5": [
    "給付管理票の「居宅サービス計画 作成区分」",
    "「12P4」も表示されている場合は、12P4に対応すると連動して解消することがある",
  ],
  "kaigo/12P0": ["請求明細書と介護保険被保険者証の「保険者番号」「被保険者番号」"],
};

export function LedgerNote({ pageKey }: { pageKey: string }) {
  const checks = TRIAL_PAGES[pageKey];
  if (!checks) return null;
  return (
    <aside className="space-y-3 rounded-xl border border-sky-200 bg-sky-50 p-4">
      <h2 className="text-lg font-semibold text-sky-950">受給者台帳とは</h2>
      <p className="leading-8 text-stone-800">
        市町村（保険者）が管理している利用者の情報です。<strong>事業所の手元にはありません。</strong>
      </p>
      <div>
        <h3 className="font-semibold text-stone-900">まず確認すること</h3>
        <ul className="list-disc pl-6 leading-8 text-stone-800">
          {checks.map((c) => (
            <li key={c}>{c}</li>
          ))}
          <li>
            {pageKey === "kaigo/12PA" ? "認定が確定しているのに返戻になる場合は" : "誤りがなければ"}、市町村（保険者）に問い合わせる。64歳以下の第2号被保険者（Hから始まる被保険者番号）の場合は、北海道総合振興局（振興局）・市の保護課へ
          </li>
        </ul>
      </div>
      <p className="text-xs text-stone-600">当サイトによる補足です。公表資料の原因と対応方法は、下に掲載しています。</p>
    </aside>
  );
}
