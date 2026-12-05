// 公表資料の分かりにくい言葉への、当サイトの補足（ページごと）。
const TERM_NOTES: Record<string, { term: string; text: string }> = {
  "shogai/AC06": {
    term: "指定桁数とは",
    text: "その欄に入力する文字の数です。受給者証番号などの番号に、不足・余分・全角文字・空白がないか確認してください。",
  },
};

export function TermNote({ pageKey }: { pageKey: string }) {
  const note = TERM_NOTES[pageKey];
  if (!note) return null;
  return (
    <aside className="space-y-2 rounded-xl border border-sky-200 bg-sky-50 p-4">
      <h2 className="text-lg font-semibold text-sky-950">{note.term}</h2>
      <p className="leading-8 text-stone-800">{note.text}</p>
      <p className="text-xs text-stone-600">当サイトによる補足です。</p>
    </aside>
  );
}
