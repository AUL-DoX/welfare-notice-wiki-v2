// 返戻対応マニュアルの ANN4「対応方法④」に付いている、様式ごとのサービス種類の対応表。
type Row = [group: string, left: string, right: string];

const ROWS: Row[] = [
  ["居宅サービス", "11 訪問介護", ""],
  ["居宅サービス", "12 訪問入浴介護", "62 介護予防訪問入浴介護"],
  ["居宅サービス", "13 訪問看護", "63 介護予防訪問看護"],
  ["居宅サービス", "14 訪問リハビリテーション", "64 介護予防訪問リハビリテーション"],
  ["居宅サービス", "15 通所介護", ""],
  ["居宅サービス", "16 通所リハビリテーション", "66 介護予防通所リハビリテーション"],
  ["居宅サービス", "17 福祉用具貸与", "67 介護予防福祉用具貸与"],
  ["居宅サービス", "31 居宅療養管理指導", "34 介護予防居宅療養管理指導"],
  ["地域密着型サービス", "76 定期巡回・随時対応型訪問介護看護", ""],
  ["地域密着型サービス", "71 夜間対応型訪問介護", ""],
  ["地域密着型サービス", "72 認知症対応型通所介護", "74 介護予防認知症対応型通所介護"],
  ["地域密着型サービス", "78 地域密着型通所介護", ""],
  ["地域密着型サービス", "73 小規模多機能型居宅介護", "75 介護予防小規模多機能型居宅介護"],
  ["地域密着型サービス", "68 小規模多機能型居宅介護（短期利用型）", "69 介護予防小規模多機能型居宅介護（短期利用型）"],
  ["地域密着型サービス", "77 複合型サービス（看護小規模多機能型居宅介護）", ""],
  ["地域密着型サービス", "79 複合型サービス（看護小規模多機能型居宅介護・短期利用型）", ""],
];

const GROUPS = ["居宅サービス", "地域密着型サービス"];

export function Ann4FormTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm leading-6">
        <caption className="pb-2 text-left font-semibold text-stone-900">様式ごとのサービス種類（④の対応）</caption>
        <thead>
          <tr className="bg-stone-100">
            <th scope="col" className="border border-stone-300 px-2 py-1.5 text-left">様式第２</th>
            <th scope="col" className="border border-stone-300 px-2 py-1.5 text-left">様式第２の２</th>
          </tr>
        </thead>
        {GROUPS.map((group) => (
          <tbody key={group}>
            <tr>
              <th scope="colgroup" colSpan={2} className="border border-stone-300 bg-stone-50 px-2 py-1.5 text-left">
                {group}
              </th>
            </tr>
            {ROWS.filter((r) => r[0] === group).map(([, left, right]) => (
              <tr key={left}>
                <td className="border border-stone-300 px-2 py-1.5 align-top">{left}</td>
                <td className="border border-stone-300 px-2 py-1.5 align-top">{right}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
