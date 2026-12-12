import type { DocumentCategory } from "@/lib/document-categories";

// 分類が未設定の資料を、タイトル（ファイル名）の言葉から仕分ける。
// 判定できないものは undefined（未分類のまま）。手で付けた分類は呼び出し側で優先する。
const DISABILITY = /補装具|肢体不自由|医療的ケア児|障害|障がい|児童発達|放課後等|こども家庭|強度行動|就労|(?<!入居者|入所)生活介護|(?<!入所)療養介護|重度訪問介護|相談支援事業所|(?<!型)居宅介護(?!支援)/;
const CARE = /介護|老健|特養|老人ホーム|老人保健|老人福祉|ケアハウス|ケアマネ|福祉用具|高齢者|認知症|総合事業|地域包括|ケアプラン/;
const SHOGAI_KAIGO_WORDS = /介護給付費等|(?<!入居者|入所)生活介護|(?<!入所)療養介護|重度訪問介護|(?<!型)居宅介護(?!支援)/g;

export function guessCategory(title: string): DocumentCategory | undefined {
  const disability = DISABILITY.test(title);
  // 「介護」を含んでいても障害福祉の制度・サービス名であるものは、介護の判定から除く
  const care = CARE.test(disability ? title.replace(SHOGAI_KAIGO_WORDS, "") : title);
  if (disability && care) return "common";
  if (disability) return "disability";
  if (care) return "care";
  return undefined;
}
