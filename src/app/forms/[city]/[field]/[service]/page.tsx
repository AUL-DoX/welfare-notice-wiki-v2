import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FormsNotice, formsArticleClass, formsEyebrowClass, formsMainClass } from "@/components/forms-notice";
import { fieldStyle, formsPath, getMunicipalities, getService } from "@/lib/forms";

export const dynamicParams = false;

export function generateStaticParams() {
  return getMunicipalities().flatMap((m) =>
    m.fields.flatMap((f) => f.services.map((s) => ({ city: m.slug, field: f.slug, service: s.slug }))),
  );
}

type Props = { params: Promise<{ city: string; field: string; service: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, field, service } = await params;
  const found = getService(city, field, service);
  if (!found) return {};
  const { m, f, s } = found;
  return {
    title: `【${m.municipality}】${s.name}の様式一覧（指定申請・変更届・加算など）｜介護と障害福祉サービスの通知文Wiki`,
    description: `${m.municipality}の${s.name}（${f.name}）で使う様式を、${s.sections.map((x) => x.title).join("・")}の場面別に、${m.municipality}の公式ページへのリンクで整理しました。`,
    alternates: { canonical: formsPath(m.slug, f.slug, s.slug) },
  };
}

const linkClass = "underline decoration-stone-300 underline-offset-4 hover:text-amber-900 hover:decoration-amber-900";

export default async function FormsServicePage({ params }: Props) {
  const { city, field, service } = await params;
  const found = getService(city, field, service);
  if (!found) notFound();
  const { m, f, s } = found;
  const st = fieldStyle(f.slug);
  const siblings = f.services.filter((x) => x.slug !== s.slug);

  return (
    <main className={formsMainClass}>
      <article className={formsArticleClass}>
        <Breadcrumbs
          items={[
            { name: "トップ", href: "/" },
            { name: "様式一覧", href: "/forms" },
            { name: m.municipality, href: formsPath(m.slug) },
            { name: f.name, href: formsPath(m.slug, f.slug) },
            { name: s.name, href: formsPath(m.slug, f.slug, s.slug) },
          ]}
        />
        <header className="space-y-3">
          <p className="flex flex-wrap items-center gap-2">
            <span className={formsEyebrowClass}>事業所向け様式一覧</span>
            <span className={`rounded-full border px-3 py-0.5 text-sm font-semibold ${st.chip}`}>
              {m.municipality}・{f.name}
            </span>
          </p>
          <h1 className="text-2xl font-semibold leading-snug md:text-3xl">【{m.municipality}】{s.name}の様式一覧</h1>
          {s.intro ? <p className="leading-8 text-stone-700">{s.intro}</p> : null}
        </header>

        {s.banner ? (
          <div role="alert" className="rounded-[1.35rem] border-2 border-rose-300 bg-rose-50 p-4 leading-7 text-rose-950">
            <p className="font-semibold">⚠ {s.banner.text}</p>
            <a href={s.banner.url} target="_blank" rel="noopener" className={`text-sm font-semibold ${linkClass}`}>
              {s.banner.label} ↗
            </a>
          </div>
        ) : null}

        <FormsNotice municipality={m.municipality} confirmed={m.confirmed} depts={[{ field: f.name, dept: f.dept, slug: f.slug }]} />

        <nav aria-label="場面から探す" className="flex flex-wrap gap-2">
          {s.sections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="rounded-full border border-stone-300 px-3 py-1 text-sm font-semibold text-stone-700 transition hover:border-amber-800 hover:text-amber-900"
            >
              {sec.title}
            </a>
          ))}
        </nav>

        {s.sections.map((sec) => (
          <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-3">
            <h2 className={`border-l-4 pl-3 text-xl font-semibold md:text-2xl ${st.accent}`}>{sec.title}</h2>
            {sec.scene ? <p className="text-stone-700">{sec.scene}</p> : null}
            {sec.note ? (
              <p className="rounded-xl bg-amber-50 px-4 py-2 text-sm leading-7 text-stone-800">{sec.note}</p>
            ) : null}
            <ul className="divide-y divide-stone-200 border-y border-stone-200">
              {sec.items.map((it, i) => (
                <li key={`${it.url}-${i}`} className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-start sm:gap-3">
                  <span className="w-fit shrink-0 rounded bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-700 sm:mt-1 sm:w-24 sm:text-center">
                    {it.format}
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <a href={it.url} target="_blank" rel="noopener" className={`leading-7 text-stone-900 ${linkClass}`}>
                      {it.name}
                    </a>
                    {it.memo ? <span className="text-sm leading-6 text-stone-600">{it.memo}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
            {sec.source ? (
              <p className="text-right text-sm text-stone-600">
                <a href={sec.source} target="_blank" rel="noopener" className={linkClass}>
                  {m.municipality}の元ページ ↗
                </a>
              </p>
            ) : null}
          </section>
        ))}

        {siblings.length > 0 ? (
          <section className="space-y-2 border-t border-stone-200 pt-4">
            <h2 className="text-base font-semibold text-stone-900">{f.name}の他のサービス</h2>
            <ul className="flex flex-wrap gap-2">
              {siblings.map((x) => (
                <li key={x.slug}>
                  <Link
                    href={formsPath(m.slug, f.slug, x.slug)}
                    className={`inline-block rounded-full border px-3 py-1 text-sm font-semibold transition hover:opacity-80 ${st.chip}`}
                  >
                    {x.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <p className="text-sm text-stone-600">
          <Link href={formsPath(m.slug)} className={linkClass}>
            ← {m.municipality}の分野選択（障がい福祉／介護）に戻る
          </Link>
        </p>
      </article>
    </main>
  );
}
