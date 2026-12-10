import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { formsArticleClass, formsEyebrowClass, formsMainClass } from "@/components/forms-notice";
import { fieldStyle, formatConfirmed, formsPath, getMunicipalities } from "@/lib/forms";

export const metadata: Metadata = {
  title: "事業所向け様式一覧｜介護と障害福祉サービスの通知文Wiki",
  description:
    "指定申請・変更届・加算の体制届・更新・廃止など、事業所が自治体に出す様式を、サービス別・場面別に公式ページへのリンクで整理しました。障がい福祉と介護に分けて掲載しています。",
  alternates: { canonical: "/forms" },
};

export default function FormsTopPage() {
  const municipalities = getMunicipalities();
  return (
    <main className={formsMainClass}>
      <article className={formsArticleClass}>
        <Breadcrumbs
          items={[
            { name: "トップ", href: "/" },
            { name: "様式一覧", href: "/forms" },
          ]}
        />
        <header className="space-y-3">
          <p className={formsEyebrowClass}>事業所向け様式一覧</p>
          <h1 className="text-2xl font-semibold leading-snug md:text-3xl">自治体を選んでください</h1>
          <p className="leading-8 text-stone-700">
            自治体の公式サイトは「担当課ごと」に様式が分かれていて、「自分のサービスで何を出せばいいか」から探しにくいことがあります。
            このページでは、サービス別・場面別（新規指定、変更、加算、更新、廃止など）に、自治体の公式ページへのリンクを整理しています。
            様式ファイルそのものは置いていません。
          </p>
        </header>

        <ul className="grid gap-3">
          {municipalities.map((m) => (
            <li key={m.slug}>
              <Link
                href={formsPath(m.slug)}
                className="block rounded-[1.35rem] border border-stone-200 p-5 transition hover:border-amber-700 hover:bg-amber-50/50"
              >
                <span className="text-xl font-semibold text-stone-900">{m.municipality}</span>
                <span className="mt-2 flex flex-wrap gap-2">
                  {m.fields.map((f) => (
                    <span key={f.slug} className={`rounded-full border px-3 py-0.5 text-sm font-semibold ${fieldStyle(f.slug).chip}`}>
                      {f.name}（{f.services.length}サービス）
                    </span>
                  ))}
                </span>
                <span className="mt-2 block text-sm text-stone-500">最終確認日 {formatConfirmed(m.confirmed)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-sm leading-7 text-stone-600">
          この一覧は福祉通知ウィキ独自の整理です。各自治体の公式情報ではありません。提出前に必ず自治体のページで最新版をご確認ください。
        </p>
      </article>
    </main>
  );
}
