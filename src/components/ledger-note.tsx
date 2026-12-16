// 公表資料にある「受給者台帳」という言葉への当サイトの補足。まず介護・障がい福祉それぞれ表示回数の多い5ページで試す。
// 確認内容は各コードの公表資料の原因・対応方法などに基づく（契約内容報告書の行は実務上の補足）。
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
  "kaigo/12QA": [
    "請求明細書の「様式」と「要介護状態区分」が合っているか（下の表で、使う様式を確認する）",
    "合っているのにエラーになる場合は、受給者台帳の区分が違う可能性がある。ケアマネジャーに、認定の区分を確認する",
  ],
  "shogai/EG02": [
    "請求の「市町村番号」「受給者証番号」と、受給者証の記載",
    "サービス提供年月が、認定される前の月になっていないか",
  ],
  "shogai/EH12": [
    "請求の「サービス提供年月」が、受給者証の支給決定期間の終了後になっていないか",
    "請求の契約情報の「決定サービスコード」と、受給者証の支給決定の内容",
    "契約内容報告書（新規・変更・終了）を提出したか（札幌市は提出不要）",
  ],
  "shogai/EG13": [
    "請求の「サービス提供年月」の入力",
    "サービス提供年月が、受給者証の支給決定期間の終了後になっていないか",
  ],
  "shogai/EN21": [
    "請求明細書の「1割相当額」と「利用者負担額②」の入力内容",
    "その利用者に「市町村が定める額」（給付費等の額の特例）があるか",
  ],
  // EG28は確認項目を上の「ここを見る」に書いているので、言葉の説明だけ出す
  "shogai/EG28": [],
  "shogai/EG29": [
    "受給者証で、その利用者が上限額管理の対象かどうか",
    "対象でない場合、請求明細書の上限額管理事業所の「管理結果」に値が入っていないか",
  ],
};

export function LedgerNote({ pageKey }: { pageKey: string }) {
  const checks = TRIAL_PAGES[pageKey];
  if (!checks) return null;
  const kaigo = pageKey.startsWith("kaigo/");
  return (
    <aside className="space-y-3 rounded-xl border border-sky-200 bg-sky-50 p-4">
      <h2 className="text-lg font-semibold text-sky-950">受給者台帳とは</h2>
      <p className="leading-8 text-stone-800">
        {kaigo ? "市町村（保険者）が管理している利用者の情報です。" : "市町村が管理している、利用者の支給決定などの情報です。"}
        <strong>事業所の手元にはありません。</strong>
      </p>
      {checks.length > 0 && (
        <div>
          <h3 className="font-semibold text-stone-900">まず確認すること</h3>
          <ul className="list-disc pl-6 leading-8 text-stone-800">
            {checks.map((c) => (
              <li key={c}>{c}</li>
            ))}
            {kaigo ? (
              <li>
                {pageKey === "kaigo/12PA" ? "認定が確定しているのに返戻になる場合は" : "誤りがなければ"}、市町村（保険者）に問い合わせる。64歳以下の第2号被保険者（Hから始まる被保険者番号）の場合は、北海道総合振興局（振興局）・市の保護課へ
              </li>
            ) : (
              <li>誤りがなければ、受給者証を発行した市町村に問い合わせる</li>
            )}
          </ul>
        </div>
      )}
      <p className="text-xs text-stone-600">当サイトによる補足です。公表資料の原因と対応方法は、下に掲載しています。</p>
    </aside>
  );
}

// 特定のエラーに限らない場所（検索結果など）で出す、言葉の説明
export function LedgerTermCard() {
  return (
    <aside className="space-y-2 rounded-xl border border-sky-200 bg-sky-50 p-4">
      <h2 className="text-lg font-semibold text-sky-950">受給者台帳とは</h2>
      <p className="leading-8 text-stone-800">
        市町村が管理している、利用者の認定や支給決定などの情報です。<strong>事業所の手元にはありません。</strong>
      </p>
      <p className="text-xs text-stone-600">当サイトによる補足です。</p>
    </aside>
  );
}
