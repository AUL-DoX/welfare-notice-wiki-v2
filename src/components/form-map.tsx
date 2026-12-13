// 請求書類の「どの欄を見るか」を示す簡単な図（ページごと）。
// 欄の位置は、北海道国保連「返戻対応マニュアル（介護請求）」の図（様式第十一）と突き合わせたもの。
const PAGES = new Set(["kaigo/12P5"]);

const cell = "border border-stone-400 px-2 py-2";
const sub = "text-stone-500";

export function FormMap({ pageKey }: { pageKey: string }) {
  if (!PAGES.has(pageKey)) return null;
  return (
    <aside className="space-y-3 rounded-xl border-2 border-amber-400 bg-amber-50 p-4">
      <h2 className="text-lg font-semibold text-stone-950">ここを見る：給付管理票の「作成区分」（右上）</h2>
      <div className="grid grid-cols-2 bg-white sm:grid-cols-3 text-center text-xs sm:text-sm" role="img" aria-label="給付管理票の上の部分。右上の作成区分の欄を見ます。">
        <div className={`${cell} ${sub}`}>保険者番号</div>
        <div className={`${cell} ${sub}`}>保険者名</div>
        <div className="order-first col-span-2 border-4 sm:order-none sm:col-span-1 sm:row-span-2 border-red-600 bg-yellow-200 px-2 py-2 text-left font-semibold text-stone-950">
          👉 作成区分
          <ol className="mt-1 list-decimal pl-5 font-normal">
            <li>居宅介護支援事業者作成</li>
            <li>被保険者自己作成</li>
            <li>介護予防支援事業者・地域包括支援センター作成</li>
          </ol>
        </div>
        <div className={`${cell} ${sub}`}>被保険者番号</div>
        <div className={`${cell} ${sub}`}>被保険者氏名</div>
      </div>
      <p className="leading-8 text-stone-800">
        <strong>違っていたら</strong>：直して再請求します。
        <br />
        <strong>合っていたら</strong>：市町村（保険者）に、受給者台帳の登録を確認します。
      </p>
      <p className="text-xs text-stone-600">
        当サイトで簡略化した図です（様式第十一の上の部分）。請求ソフトから給付管理票を印刷して確認してください。
      </p>
    </aside>
  );
}
