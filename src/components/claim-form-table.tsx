// 12QAなど「様式と要介護状態区分が合わない」エラーでの、請求明細書の様式の選び方（当サイトによる補足）。
const PAGES = new Set(["kaigo/12QA"]);

const ROWS = [
  { level: "要介護1〜5", example: "訪問看護", form: "様式第二" },
  { level: "要支援1・2", example: "介護予防訪問看護", form: "様式第二の二" },
  {
    level: "要支援1・2または事業対象者",
    example: "総合事業の訪問型・通所型サービス（Aから始まるサービスコード）",
    form: "様式第二の三",
  },
];

export function ClaimFormTable({ pageKey }: { pageKey: string }) {
  if (!PAGES.has(pageKey)) return null;
  return (
    <aside className="space-y-3 rounded-xl border border-sky-200 bg-sky-50 p-4">
      <h2 className="text-lg font-semibold text-sky-950">使う請求明細書の選び方</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[30rem] border-collapse bg-white text-left text-sm text-stone-900 md:text-base">
          <thead>
            <tr className="bg-stone-100">
              <th className="border border-stone-300 px-3 py-2 font-semibold">認定区分</th>
              <th className="border border-stone-300 px-3 py-2 font-semibold">提供したサービスの例</th>
              <th className="border border-stone-300 px-3 py-2 font-semibold">使う請求明細書</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.level}>
                <td className="border border-stone-300 px-3 py-2">{r.level}</td>
                <td className="border border-stone-300 px-3 py-2">{r.example}</td>
                <td className="border border-stone-300 px-3 py-2 font-bold">{r.form}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-stone-600">
        当サイトによる補足です。サービスの種類によって、使う様式は異なります。
      </p>
    </aside>
  );
}
