import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FormsNotice, formsArticleClass, formsEyebrowClass, formsMainClass } from "@/components/forms-notice";
import { fieldStyle, formsPath, getField, getMunicipalities } from "@/lib/forms";

export const dynamicParams = false;

export function generateStaticParams() {
  return getMunicipalities().flatMap((m) => m.fields.map((f) => ({ city: m.slug, field: f.slug })));
}

type Props = { params: Promise<{ city: string; field: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, field } = await params;
  const mf = getField(city, field);
  if (!mf) return {};
  const { m, f } = mf;
  return {
    title: `【${m.municipality}】${f.name}の様式一覧（サービス別）｜介護と障害福祉サービスの通知文Wiki`,
    description: `${m.municipality}の${f.name}事業所向けに、${f.services.map((s) => s.name).join("・")}の指定申請・変更届・加算の体制届などの様式を、場面別に公式ページへのリンクで整理しました。`,
    alternates: { canonical: formsPath(m.slug, f.slug) },
  };
}

export default async function FormsFieldPage({ params }: Props) {
  const { city, field } = await params;
  const mf = getField(city, field);
  if (!mf) notFound();
  const { m, f } = mf;
  const st = fieldStyle(f.slug);
  const otherFields = m.fields.filter((x) => x.slug !== f.slug);

  return (
    <main className={formsMainClass}>
      <article className={formsArticleClass}>
        <Breadcrumbs
          items={[
            { name: "トップ", href: "/" },
            { name: "様式一覧", href: "/forms" },
            { name: m.municipality, href: formsPath(m.slug) },
            { name: f.name, href: formsPath(m.slug, f.slug) },
          ]}
        />
        <header className="space-y-3">
          <p className={formsEyebrowClass}>事業所向け様式一覧</p>
          <h1 className="text-2xl font-semibold leading-snug md:text-3xl">
            【{m.municipality}】{f.name}：サービスを選んでください
          </h1>
          <p className="leading-8 text-stone-700">
            サービスごとに、新規指定・変更・加算（体制届）・更新・廃止などの場面別に様式を並べています。
          </p>
        </header>

        <FormsNotice municipality={m.municipality} confirmed={m.confirmed} depts={[{ field: f.name, dept: f.dept, slug: f.slug }]} />

        <ul className="grid gap-3 sm:grid-cols-2">
          {f.services.map((s) => (
            <li key={s.slug}>
              <Link
                href={formsPath(m.slug, f.slug, s.slug)}
                className={`flex h-full flex-col gap-1 rounded-[1.35rem] border-2 p-4 transition ${st.card}`}
              >
                <span className="text-lg font-semibold text-stone-900">{s.name}</span>
                {s.banner ? (
                  <span className="text-sm font-semibold text-rose-800">⚠ {s.banner.text.split("。")[0]}。</span>
                ) : null}
                <span className="text-sm text-stone-600">
                  {s.sections.map((sec) => sec.title).join("／")}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {otherFields.length > 0 ? (
          <p className="text-sm leading-7 text-stone-600">
            {otherFields.map((o, i) => (
              <span key={o.slug}>
                {i > 0 ? "、" : ""}
                <Link
                  href={formsPath(m.slug, o.slug)}
                  className="font-semibold text-amber-900 underline decoration-stone-300 underline-offset-4 hover:decoration-amber-900"
                >
                  {o.name}の様式一覧
                </Link>
              </span>
            ))}
            は別のページです（所管課が違います）。
          </p>
        ) : null}
      </article>
    </main>
  );
}
