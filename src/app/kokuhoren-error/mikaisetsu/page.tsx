import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CodeLegend, ErrorCodeIndex } from "@/components/error-code-index";
import { HUB_PATH, LAST_VERIFIED, SERVICE_LABEL, getErrors, type ErrorService } from "@/lib/kokuhoren-errors";

const PATH = `${HUB_PATH}/mikaisetsu`;
const TITLE = "解説が未収録の国保連エラーコード一覧（介護・障害福祉）";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: "このサイトに原因・対応方法の解説がなく、メッセージのみを掲載している国保連請求エラーコードの一覧です。",
  alternates: { canonical: PATH },
};

export default function UnrecordedErrorsPage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f5f1e8_0%,#fcfbf8_26%,#f2f4ec_100%)] px-5 py-8 text-stone-900 lg:px-8">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <Breadcrumbs
          items={[
            { name: "ホーム", href: "/" },
            { name: "国保連請求エラー検索", href: HUB_PATH },
            { name: "解説未収録のコード", href: PATH },
          ]}
        />
        <header className="space-y-3">
          <h1 className="text-2xl font-semibold leading-snug md:text-3xl">解説が未収録のエラーコード</h1>
          <p className="leading-8 text-stone-700">
            このサイトでメッセージのみを掲載しているコードです。公式資料で説明が空白かどうかは、まだ確認できていません。詳しくは国保連・自治体にご確認ください。最終確認：{LAST_VERIFIED}。
          </p>
          <CodeLegend />
        </header>
        {(["kaigo", "shogai"] as ErrorService[]).map((s) => {
          const errors = getErrors(s).filter((e) => !e.detailed);
          const sources = [...new Set(errors.map((e) => `${e.sourceName}「${e.sourceKind}」（版：${e.sourceVersion}／取込日：${e.importedOn}）`))];
          return (
            <section key={s} className="space-y-4">
              <h2 className="text-xl font-semibold">
                {SERVICE_LABEL[s]}（{errors.length}件）
              </h2>
              <ul className="list-disc pl-5 text-sm leading-7 text-stone-600">
                {sources.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <ErrorCodeIndex service={s} errors={errors} />
            </section>
          );
        })}
        <Link href={HUB_PATH} className="text-sm font-medium underline underline-offset-4 hover:text-amber-900">
          すべてのコード一覧に戻る
        </Link>
      </div>
    </main>
  );
}
