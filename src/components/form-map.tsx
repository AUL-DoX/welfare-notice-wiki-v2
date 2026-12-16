// 請求書類の「どの欄を見るか」を示す簡単な図（ページごと）。
// 欄の位置は、北海道国保連「返戻対応マニュアル（介護請求）」の図（様式第二・様式第十一）と突き合わせたもの。

const cell = "border border-stone-400 px-2 py-2";
const sub = "text-stone-500";

const mark = "border-4 border-red-600 bg-yellow-200 px-2 py-3 font-semibold text-stone-950";

// 12QT：請求明細書（様式第二）の左上、被保険者の欄
function Map12QT() {
  return (
    <aside className="space-y-3 rounded-xl border-2 border-amber-400 bg-amber-50 p-4">
      <h2 className="text-lg font-semibold text-stone-950">ここを見る：請求明細書の「生年月日・性別」（左上）</h2>
      <div className="grid grid-cols-3 bg-white text-center text-sm" role="img" aria-label="請求明細書の左上。生年月日と性別の欄を見ます。">
        <div className={`${cell} ${sub} col-span-3`}>被保険者番号（あわせて確認）</div>
        <div className={`${cell} ${sub} col-span-3`}>氏名</div>
        <div className={`${mark} col-span-2`}>👉 生年月日</div>
        <div className={mark}>👉 性別</div>
      </div>
      <p className="leading-8 text-stone-800">
        <strong>被保険者証と違っていたら</strong>：直して再請求します。請求ソフトの利用者情報も直します。
        <br />
        <strong>合っていたら</strong>：市町村（保険者）に、受給者台帳の登録を確認します。
      </p>
      <p className="text-xs text-stone-600">
        当サイトで簡略化した図です（様式第二の左上の部分）。給付管理票にも同じ欄があります。
      </p>
    </aside>
  );
}

// EG28：2つの書類の数字を比べる。公表資料の原因・対応方法に基づく（欄の位置は示さない）
function MapEG28() {
  return (
    <aside className="space-y-3 rounded-xl border-2 border-amber-400 bg-amber-50 p-4">
      <h2 className="text-lg font-semibold text-stone-950">ここを見る：「契約支給量」と受給者証の「支給量」</h2>
      <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2 text-center">
        <div className={mark}>
          <span className="block text-xs font-normal">請求明細書（契約情報の欄）</span>
          👉 契約支給量
        </div>
        <div className="self-center text-xl font-bold text-stone-950">≦</div>
        <div className={mark}>
          <span className="block text-xs font-normal">受給者証</span>
          👉 支給量
        </div>
      </div>
      <p className="leading-8 text-stone-800">
        <strong>契約支給量のほうが大きければ</strong>：直して再請求します。
        <br />
        <strong>超えていなければ</strong>：請求明細書の「利用日数管理票・対象期間」の設定を確認し、それでも分からなければ、市町村に受給者台帳の支給決定を確認します。
      </p>
      <p className="leading-8 text-stone-800">
        支給量が「当該月の日数から8日を引いた日数」の場合は、月ごとに上限が変わります。
      </p>
      <p className="text-xs text-stone-600">当サイトによる補足です。公表資料の原因と対応方法は、下に掲載しています。</p>
    </aside>
  );
}

export function FormMap({ pageKey }: { pageKey: string }) {
  if (pageKey === "kaigo/12QT") return <Map12QT />;
  if (pageKey === "shogai/EG28") return <MapEG28 />;
  if (pageKey !== "kaigo/12P5") return null;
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
