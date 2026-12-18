// 公表資料だけでは確認する場所が分かりにくいエラーへの、当サイトの補足（ページごと）。
// 1〜3は公表資料の「原因」の言い換え、転居の項目は実務上の補足。
const CHECK_NOTES: Record<
  string,
  { title?: string; intro?: string; checks: { text: string; details?: string[] }[]; footnote?: string }
> = {
  // 基準該当事業所で算定できない報酬の具体名は、公表資料で確認できていないので載せない
  "shogai/EF27": {
    title: "ここを見る：実績記録票の「加算」の欄",
    intro: "基準該当事業所は、指定事業所と違って、算定できない報酬・加算があります。その加算を入れていませんか。",
    checks: [
      { text: "入れていたら：その加算を外して再請求します。" },
      { text: "入れていないのに出るなら：事業所台帳の区分（指定／基準該当）が、実際と合っているかを、市町村に確認します。" },
    ],
    footnote: "※ 算定できる加算は、サービスの種類で違います。",
  },
  "shogai/PP19": {
    checks: [
      { text: "実績記録票にあるサービスが、請求明細書にも入っているか（入れ忘れがないか）" },
      { text: "実績記録票と請求明細書で、サービス提供年月・市町村番号・事業所番号・受給者証番号が同じか" },
      { text: "サービス種類コードが、実績記録票の様式に合っているか" },
      {
        text: "月の途中で別の自治体に転居した利用者がいるか",
        details: [
          "転居した月の分は、転居前の自治体に請求します。新しい自治体への請求は、翌月分からです。",
          "自治体が変わると受給者証番号も変わります。実績記録票と請求明細書の片方だけが、新しい番号になっていないか確認してください。",
        ],
      },
    ],
    footnote: "同じ自治体の中の転居（区の移動など）では、受給者証番号は変わりません。",
  },
};

// EG61：月の途中の利用開始で出る仮審査エラー。実務経験に基づくので、断定せず確認先を添える
function NoteEG61() {
  return (
    <aside className="space-y-3 rounded-xl border border-sky-200 bg-sky-50 p-4">
      <h2 className="text-lg font-semibold text-sky-950">月の途中で利用を始めた場合</h2>
      <p className="leading-8 text-stone-800">
        仮審査で EG61 が表示されることがあります。実務では、<strong>返戻にならず、そのままでよい場合が多い</strong>
        エラーです。
      </p>
      <p className="leading-8 text-stone-800">
        ただし扱いは状況によって異なるため、札幌市の事業所は
        <a href="https://ttzk.graffer.jp/city-sapporo/smart-apply/apply-procedure-alias/situmonhyo" className="underline" target="_blank" rel="noopener noreferrer">
          スマート申請（質問票）
        </a>
        で確認することをおすすめします。
      </p>
      <div>
        <p className="leading-8 text-stone-800">次の場合は、入力を直してください。</p>
        <ul className="list-disc pl-6 leading-8 text-stone-800">
          <li>契約開始年月日の入力が間違っている</li>
          <li>契約終了年月日が、支給決定の終了日より後になっている</li>
        </ul>
      </div>
      <p className="text-xs text-stone-600">当サイトによる実務上の補足です。公表資料の原因と対応方法は、下に掲載しています。</p>
    </aside>
  );
}

export function CheckNote({ pageKey }: { pageKey: string }) {
  if (pageKey === "shogai/EG61") return <NoteEG61 />;
  const note = CHECK_NOTES[pageKey];
  if (!note) return null;
  return (
    <aside className="space-y-3 rounded-xl border border-sky-200 bg-sky-50 p-4">
      <h2 className="text-lg font-semibold text-sky-950">{note.title ?? "チェックしたいポイント"}</h2>
      {note.intro && <p className="leading-8 text-stone-800">{note.intro}</p>}
      <ol className="list-decimal pl-6 leading-8 text-stone-800">
        {note.checks.map((c) => (
          <li key={c.text}>
            {c.text}
            {c.details && (
              <ul className="list-disc pl-6">
                {c.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
      {note.footnote && <p className="leading-8 text-stone-800">{note.footnote}</p>}
      <p className="text-xs text-stone-600">当サイトによる補足です。公表資料の原因と対応方法は、下に掲載しています。</p>
    </aside>
  );
}
