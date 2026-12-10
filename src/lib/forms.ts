// 事業所向け様式一覧（自治体 → 分野 → サービス → 場面別セクション）。
// データの正本は src/data/forms/<自治体>.json。ページはすべてここから生成するので、
// 様式の追加・URLの差し替えは JSON を直すだけで全ページに反映される。
// 様式ファイル自体はコピーせず、自治体の公式ページへのリンクだけを載せる。
import sapporoRaw from "@/data/forms/sapporo.json";

export type FormItem = {
  name: string;
  format: string; // Excel / PDF / Word / HTML / Webフォーム
  url: string;
  memo: string;
};

export type FormSection = {
  id: string;
  title: string;
  scene: string;
  source: string; // 市の元ページ
  note: string;
  items: FormItem[];
};

export type FormService = {
  slug: string;
  name: string;
  banner?: { text: string; url: string; label: string };
  intro?: string;
  sections: FormSection[];
};

export type FormField = {
  slug: string; // shogai / kaigo
  name: string;
  dept: string; // 所管課
  services: FormService[];
};

export type FormMunicipality = {
  slug: string;
  municipality: string;
  confirmed: string; // 最終確認日（YYYY-MM-DD）
  fields: FormField[];
};

const MUNICIPALITIES: FormMunicipality[] = [{ slug: "sapporo", ...(sapporoRaw as Omit<FormMunicipality, "slug">) }];

export function getMunicipalities(): FormMunicipality[] {
  return MUNICIPALITIES;
}

export function getMunicipality(city: string): FormMunicipality | undefined {
  return MUNICIPALITIES.find((m) => m.slug === city);
}

export function getField(city: string, field: string): { m: FormMunicipality; f: FormField } | undefined {
  const m = getMunicipality(city);
  const f = m?.fields.find((x) => x.slug === field);
  return m && f ? { m, f } : undefined;
}

export function getService(
  city: string,
  field: string,
  service: string,
): { m: FormMunicipality; f: FormField; s: FormService } | undefined {
  const mf = getField(city, field);
  const s = mf?.f.services.find((x) => x.slug === service);
  return mf && s ? { ...mf, s } : undefined;
}

export const formsPath = (city?: string, field?: string, service?: string) =>
  ["/forms", city, field, service].filter(Boolean).join("/");

export function formatConfirmed(date: string): string {
  const [y, mo, d] = date.split("-").map(Number);
  return `${y}年${mo}月${d}日`;
}

/** 分野ごとの色（トップページの分野チップと同じ：介護=sky、障がい福祉=orange） */
export const FIELD_STYLE: Record<string, { chip: string; card: string; accent: string }> = {
  shogai: {
    chip: "border-orange-200 bg-orange-50 text-orange-900",
    card: "border-orange-200 hover:border-orange-400 hover:bg-orange-50/60",
    accent: "border-orange-400",
  },
  kaigo: {
    chip: "border-sky-200 bg-sky-50 text-sky-900",
    card: "border-sky-200 hover:border-sky-400 hover:bg-sky-50/60",
    accent: "border-sky-400",
  },
};

export const fieldStyle = (slug: string) => FIELD_STYLE[slug] ?? FIELD_STYLE.shogai;

function normalize(text: string): string {
  return text.normalize("NFKC").toLowerCase();
}

export type FormsSearchMatch = { href: string; label: string; field: string; hits: number };

/** トップページの検索で、サービス名・様式名に一致する様式一覧ページを返す */
export function searchForms(query: string, limit = 5): { total: number; items: FormsSearchMatch[] } {
  const tokens = normalize(query).trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return { total: 0, items: [] };
  const matches: FormsSearchMatch[] = [];
  for (const m of MUNICIPALITIES) {
    for (const f of m.fields) {
      for (const s of f.services) {
        const head = normalize(`${m.municipality} ${f.name} ${s.name}`);
        const hits = s.sections
          .flatMap((sec) => sec.items.map((it) => normalize(`${sec.title} ${it.name} ${it.memo}`)))
          .filter((text) => tokens.every((t) => text.includes(t) || head.includes(t))).length;
        const nameHit = tokens.every((t) => head.includes(t));
        if (hits > 0 || nameHit) {
          matches.push({
            href: formsPath(m.slug, f.slug, s.slug),
            label: `${m.municipality}／${f.name}／${s.name}`,
            field: f.slug,
            hits,
          });
        }
      }
    }
  }
  return { total: matches.length, items: matches.slice(0, limit) };
}
