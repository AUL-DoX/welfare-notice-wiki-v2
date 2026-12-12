import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FormsNotice, formsArticleClass, formsEyebrowClass, formsMainClass } from "@/components/forms-notice";
import { fieldStyle, formsPath, getMunicipalities, getMunicipality } from "@/lib/forms";

export const dynamicParams = false;

export function generateStaticParams() {
  return getMunicipalities().map((m) => ({ city: m.slug }));
}

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = getMunicipality((await params).city);
  if (!m) return {};
  return {
    title: `【${m.municipality}】事業所向け様式一覧（障がい福祉・介護）｜介護と障害福祉サービスの通知文Wiki`,
    description: `${m.municipality}に事業所が提出する指定申請・変更届・加算の体制届などの様式を、障がい福祉と介護に分けて、サービス別・場面別に公式ページへのリンクで整理しました。`,
    alternates: { canonical: formsPath(m.slug) },
  };
}

export default async function FormsCityPage({ params }: Props) {
  const m = getMunicipality((await params).city);
  if (!m) notFound();

  return (
    <main className={formsMainClass}>
      <article className={formsArticleClass}>
        <Breadcrumbs
          items={[
            { name: "トップ", href: "/" },
            { name: "様式一覧", href: "/forms" },
            { name: m.municipality, href: formsPath(m.slug) },
          ]}
        />
        <header className="space-y-3">
          <p className={formsEyebrowClass}>事業所向け様式一覧</p>
          <h1 className="text-2xl font-semibold leading-snug md:text-3xl">【{m.municipality}】分野を選んでください</h1>
          <p className="leading-8 text-stone-700">
            障がい福祉と介護は、所管課も制度も別です。手続きの窓口や様式が違うため、入口を分けています。
          </p>
        </header>

        <ul className="grid gap-4 md:grid-cols-2">
          {m.fields.map((f) => {
            const st = fieldStyle(f.slug);
            return (
              <li key={f.slug}>
                <Link
                  href={formsPath(m.slug, f.slug)}
                  className={`flex h-full flex-col gap-3 rounded-[1.5rem] border-2 p-5 transition ${st.card}`}
                >
                  <span className="text-2xl font-semibold text-stone-900">{f.name}</span>
                  <span className="text-sm leading-6 text-stone-600">{f.dept}</span>
                  <span className="flex flex-wrap gap-1.5">
                    {f.services.map((s) => (
                      <span key={s.slug} className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${st.chip}`}>
                        {s.name}
                      </span>
                    ))}
                  </span>
                  <span className="mt-auto text-sm font-semibold text-amber-900">{f.name}の様式を見る →</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <FormsNotice
          municipality={m.municipality}
          confirmed={m.confirmed}
          depts={m.fields.map((f) => ({ field: f.name, dept: f.dept, slug: f.slug }))}
        />
      </article>
    </main>
  );
}
