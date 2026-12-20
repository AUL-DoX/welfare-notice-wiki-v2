import Link from "next/link";
import { codeGroups, errorPath, groupAnchor, type ErrorService, type KokuhorenError } from "@/lib/kokuhoren-errors";

/** 解説のないコードは点線の枠と「未」の印で区別する（色だけに頼らない）。 */
export function CodeLegend() {
  return (
    <p className="text-sm leading-7 text-stone-600">
      <span className="rounded border border-stone-300 bg-white px-2 py-0.5 font-mono font-bold">AB12</span> 原因・対応方法あり
      <span className="ml-4 rounded border border-dashed border-stone-400 bg-stone-100 px-2 py-0.5 font-mono">AB12 未</span>{" "}
      解説未収録（メッセージのみ）
    </p>
  );
}

/** コードを頭2文字ごとにまとめて並べる。 */
export function ErrorCodeIndex({ service, errors }: { service: ErrorService; errors: KokuhorenError[] }) {
  const groups = codeGroups(errors);
  return (
    <div className="space-y-5">
      <nav aria-label="頭文字から探す" className="flex flex-wrap gap-1.5">
        {groups.map((g) => (
          <a key={g.prefix} href={`#${groupAnchor(service, g.prefix)}`} className="rounded-full border border-stone-200 bg-white px-2.5 py-1 font-mono text-sm hover:border-amber-900">
            {g.prefix}
          </a>
        ))}
      </nav>
      {groups.map((g) => (
        <section key={g.prefix} id={groupAnchor(service, g.prefix)} className="scroll-mt-32 space-y-2">
          <h3 className="font-semibold text-stone-900">
            {g.prefix} で始まるコード（{g.items.length}件）
          </h3>
          <ul className="flex flex-wrap gap-1.5">
            {g.items.map((e) => (
              <li key={e.key}>
                <Link
                  href={errorPath(e)}
                  title={e.title}
                  prefetch={false}
                  className={`block rounded border px-2 py-1 font-mono text-sm hover:border-amber-900 ${
                    e.detailed ? "border-stone-300 bg-white font-bold" : "border-dashed border-stone-400 bg-stone-100 text-stone-700"
                  }`}
                >
                  {e.code}
                  {e.detailed ? null : <span className="ml-1 text-xs">未</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
