import henreiRaw from "@/data/henrei-search.json";
import shogaiRaw from "@/data/shogai-error-search.json";
import { parseContent, type ContentBlock, type HenreiData } from "@/lib/henrei-search";
import type { ShogaiData } from "@/lib/shogai-error-search";

export type ErrorService = "kaigo" | "shogai";

export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://wn-wiki.aul-dox.jp";
export const HUB_PATH = "/kokuhoren-error";

// 収録データを最後に出典と突き合わせて確認した月。データ更新時はここも更新する。
export const LAST_VERIFIED = "2026年10月";

export const SERVICE_LABEL: Record<ErrorService, string> = {
  kaigo: "介護",
  shogai: "障がい福祉",
};

export const SERVICE_FULL_LABEL: Record<ErrorService, string> = {
  kaigo: "介護給付費等（介護保険請求）",
  shogai: "障害福祉サービス費等（障害福祉サービス請求）",
};

export interface KokuhorenError {
  service: ErrorService;
  /** URLに使う識別子（データ上のキー） */
  key: string;
  code: string;
  title: string;
  /** 原因（障がい福祉は原本の記載、介護は原本の「原因」節） */
  cause?: string;
  /** 対応方法 */
  remedy?: string;
  /** 介護の返戻事例・Pointなど、原因／対応方法以外の節 */
  extraBlocks: { label: string; text: string }[];
  /** 原因・対応方法まで解説された収録か（false は一覧のみの簡易収録） */
  detailed: boolean;
  sourceName: string;
  sourceKind: string;
  /** 資料の版。原本で確認できていないものは「確認要」 */
  sourceVersion: string;
  /** サイトに取り込んだ日 */
  importedOn: string;
}

// 項目の先頭を示す記号（①、・、→、※、(1) など）。この記号で始まる行は前の行に連結しない。
const ITEM_START = /^(?:[①-⑳㉑-㉟・●○◆■□▼▲★→⇒※＊*＜<＞(（]|[0-9０-９]+[.．)）]|[-－—]\s)/;
// 行末が読点のときだけ、文の途中で折り返された行とみなして次の行へつなぐ（別の文を誤って結合しないため）。
const JOINS_NEXT = /[、，,]$/;

/**
 * PDFの組版で入った途中の改行・余分な空白を整える（表示専用。文言は変えない）。
 * 読点で終わる行だけ次の行へつなぎ、それ以外の改行は残す。
 */
export function tidyText(text: string): string {
  const lines = text
    .split("\n")
    .map((l) => l.replace(/[ \t　]{2,}/g, " ").trim())
    .filter((l) => l !== "" && !/^[－\-—]{5,}$/.test(l));
  const out: string[] = [];
  for (const line of lines) {
    const prev = out[out.length - 1];
    if (prev !== undefined && JOINS_NEXT.test(prev) && !ITEM_START.test(line)) {
      const needSpace = /[A-Za-z0-9]$/.test(prev) && /^[A-Za-z0-9]/.test(line);
      out[out.length - 1] = prev + (needSpace ? " " : "") + line;
    } else {
      out.push(line);
    }
  }
  return out.join("\n");
}

// 末尾に紙面の2段組の表があるコード。表はページ側で表として描くため、本文からは外す。
const LAYOUT_TABLE = /\n\s*様式第２\s{5,}様式第２の２[\s\S]*$/;

/**
 * 原本が複数ページにわたるコードの本文を整える（文言は変えない）。
 * 紙面の幅で折り返された行をつなぐ。句点や閉じかっこで終わる行、短い行、項目の先頭の行はつながない。
 */
function unwrapPageText(text: string): string {
  const out: string[] = [];
  let joinable = false;
  for (const raw of text.replace(LAYOUT_TABLE, "").split("\n")) {
    const line = raw.trim();
    if (!line || /^[－\-—]{5,}$/.test(line)) continue;
    if (joinable && !ITEM_START.test(line) && !/^(?:《|例)/.test(line)) out[out.length - 1] += line;
    else out.push(line);
    joinable = line.length >= 30 && !/[。）」》]$/.test(line);
  }
  return out.join("\n");
}

const CODE_PATTERN = /^[A-Z0-9]{2,8}$/;

const SRC_HOKKAIDO_KAIGO = "北海道国民健康保険団体連合会";
const SRC_HOKKAIDO_SHOGAI = "北海道国民健康保険団体連合会";
const SRC_MHLW = "厚生労働省 社会・援護局 障害保健福祉部";

function buildKaigo(): KokuhorenError[] {
  const data = henreiRaw as unknown as HenreiData;
  const result: KokuhorenError[] = [];
  for (const key of data.order) {
    const e = data.entries[key];
    if (!e.code || !CODE_PATTERN.test(e.code)) continue;
    let cause: string | undefined;
    let remedy: string | undefined;
    const extraBlocks: { label: string; text: string }[] = [];
    if (e.content) {
      const blocks: ContentBlock[] = parseContent(e.content);
      // 原本が複数ページのコードは同じ見出しが何度も出るので、見出しごとにすべてつなげる。
      const sections = new Map<string, string[]>();
      for (const b of blocks) {
        if (b.type !== "section") continue;
        sections.set(b.label, [...(sections.get(b.label) ?? []), b.text]);
      }
      const multiPage = blocks.some((b) => b.type === "continuation");
      const format = multiPage ? unwrapPageText : tidyText;
      for (const [label, texts] of sections) {
        const text = format(texts.join("\n"));
        if (label === "原因") cause = text;
        else if (label === "対応方法") remedy = text;
        else extraBlocks.push({ label, text });
      }
    }
    result.push({
      service: "kaigo",
      key,
      code: e.code,
      title: e.title,
      cause,
      remedy,
      extraBlocks,
      detailed: !!e.content,
      sourceName: SRC_HOKKAIDO_KAIGO,
      sourceVersion: "確認要",
      importedOn: "2026年7月7日",
      sourceKind: e.content
        ? "返戻対応マニュアル（介護給付費等請求）"
        : "介護給付費等 エラーコード一覧（返戻対応マニュアル付属）",
    });
  }
  return result;
}

function buildShogai(): KokuhorenError[] {
  const data = shogaiRaw as unknown as ShogaiData;
  return data.order.map((key) => {
    const e = data.entries[key];
    const brief = !!e.brief;
    return {
      service: "shogai" as const,
      key,
      code: e.code,
      title: e.title,
      cause: e.cause ? tidyText(e.cause) : undefined,
      remedy: e.remedy ? tidyText(e.remedy) : undefined,
      extraBlocks: [],
      detailed: !brief,
      sourceName: brief ? SRC_MHLW : SRC_HOKKAIDO_SHOGAI,
      sourceVersion: brief ? "令和8年6月2日" : "令和5年7月",
      importedOn: "2026年8月21日",
      sourceKind: brief
        ? e.source === "r9"
          ? "「警告」から「エラー（返戻）」へ移行するエラーコード一覧（令和9年1月審査対応）"
          : "審査機能強化等対応に係る新規エラーコード一覧（令和8年7月審査対応）"
        : "障害者総合支援請求情報エラーメッセージ一覧（令和5年7月）",
    };
  });
}

let cache: Record<ErrorService, KokuhorenError[]> | null = null;

function all() {
  cache ??= { kaigo: buildKaigo(), shogai: buildShogai() };
  return cache;
}

export function isErrorService(value: string): value is ErrorService {
  return value === "kaigo" || value === "shogai";
}

export function getErrors(service: ErrorService): KokuhorenError[] {
  return all()[service];
}

export function getError(service: ErrorService, key: string): KokuhorenError | undefined {
  return all()[service].find((e) => e.key === key);
}

export function errorPath(e: Pick<KokuhorenError, "service" | "key">): string {
  return `${HUB_PATH}/${e.service}/${encodeURIComponent(e.key)}`;
}

export function servicePath(service: ErrorService): string {
  return `${HUB_PATH}/${service}`;
}

/** 一覧で使う、頭2文字ごとのまとまり。 */
export function codeGroups(errors: KokuhorenError[]): { prefix: string; items: KokuhorenError[] }[] {
  const map = new Map<string, KokuhorenError[]>();
  for (const e of errors) {
    const prefix = e.code.slice(0, 2);
    map.set(prefix, [...(map.get(prefix) ?? []), e]);
  }
  return [...map]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([prefix, items]) => ({ prefix, items: items.sort((a, b) => a.code.localeCompare(b.code)) }));
}

export function groupAnchor(service: ErrorService, prefix: string): string {
  return `${service}-${prefix}`;
}

/** 同じサービスで、コードの先頭2文字が共通する別のエラー（解説付きを優先）。 */
export function getRelatedErrors(e: KokuhorenError, limit = 8): KokuhorenError[] {
  const prefix = e.code.slice(0, 2);
  return getErrors(e.service)
    .filter((o) => o.key !== e.key && o.code.slice(0, 2) === prefix)
    .sort((a, b) => Number(b.detailed) - Number(a.detailed))
    .slice(0, limit);
}

// 検索語に合わせて、タイトルと説明文では「障害福祉」と表記する。
const SEARCH_LABEL: Record<ErrorService, string> = { kaigo: "介護", shogai: "障害福祉" };

export function errorTitle(e: KokuhorenError): string {
  const tail = e.detailed ? "請求の意味と対処" : "請求のエラーコード";
  return `${e.code} エラー｜国保連 ${SEARCH_LABEL[e.service]}${tail}`;
}

export function errorDescription(e: KokuhorenError): string {
  const head = `国保連の${SEARCH_LABEL[e.service]}請求エラー${e.code}「${e.title}」。`;
  return e.detailed
    ? `${head}${e.service === "shogai" ? "公式資料の" : "公式資料をもとに整理した"}原因と対応方法、出典を掲載しています。`
    : `${head}このサイトには原因・対応方法の解説を収録していません。出典と関連コードを掲載しています。`;
}
