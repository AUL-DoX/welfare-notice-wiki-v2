// 公表資料だけでは確認する場所が分かりにくいエラーへの、当サイトの補足（ページごと）。
// 1〜3は公表資料の「原因」の言い換え、転居の項目は実務上の補足。
const CHECK_NOTES: Record<string, { checks: { text: string; details?: string[] }[]; footnote?: string }> = {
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

export function CheckNote({ pageKey }: { pageKey: string }) {
  const note = CHECK_NOTES[pageKey];
  if (!note) return null;
  return (
    <aside className="space-y-3 rounded-xl border border-sky-200 bg-sky-50 p-4">
      <h2 className="text-lg font-semibold text-sky-950">チェックしたいポイント</h2>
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
