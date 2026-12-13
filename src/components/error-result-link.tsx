import type { ReactNode } from "react";

// コード別の解説ページがあるのは、コードが英数字の通常のエラーのみ
export function errorPageHref(service: "kaigo" | "shogai", key: string, code?: string | null): string | null {
  return code && /^[A-Z0-9]{2,8}$/.test(code) ? `/kokuhoren-error/${service}/${encodeURIComponent(key)}` : null;
}

export function ErrorResultLink({
  service,
  entryKey,
  code,
  children,
}: {
  service: "kaigo" | "shogai";
  entryKey: string;
  code?: string | null;
  children: ReactNode;
}) {
  const href = errorPageHref(service, entryKey, code);
  return href ? (
    <a href={href} className="underline underline-offset-4">
      {children}
    </a>
  ) : (
    <>{children}</>
  );
}
