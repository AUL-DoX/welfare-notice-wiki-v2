# -*- coding: utf-8 -*-
"""札幌市「別紙一覧表.xlsx」から、番号ごとの掲載ページ対応表を作る。"""
import json, re, unicodedata, openpyxl

DIR = "source-docs/2026/sapporo-bessi3-76/"
index = json.load(open("data/document-index.json", encoding="utf-8"))
index = index if isinstance(index, list) else index["documents"]
docs = [d for d in index if "sapporo-bessi3-76" in d.get("filePath", "")]
norm = lambda s: unicodedata.normalize("NFKC", str(s or "")).strip()
text = lambda s: " ".join(str(s or "").split())

def files_for(kind, number):
    return [d for d in docs if re.match(rf"{kind}{number}_", d["fileName"])]

sheets = {}
def sheet_names(doc):
    name = doc["fileName"]
    if not name.endswith(".xlsx"):
        return []
    if name not in sheets:
        sheets[name] = openpyxl.load_workbook(DIR + name, read_only=True).sheetnames
    return sheets[name]

rows = []
wb = openpyxl.load_workbook(DIR + "別紙一覧表.xlsx")
for ws in wb:
    for r in ws.iter_rows(min_row=2):
        no, title = text(r[0].value), text(r[1].value)
        if not no or not title:
            continue
        old = [text(c.value) for c in r[2:4]]
        if no == "別紙" and "短期入所" in title:
            no, key = "別紙15", "別紙15"   # 原本は番号が抜けている行
            note = "一覧表の原本では番号が「別紙」のみ"
        else:
            key, note = norm(no), ""
        m = re.match(r"(市様式|別紙)(\d+)(?:-(\d+))?", key)
        kind, number, branch = m[1], int(m[2]), m[3]
        found = files_for(kind, number)
        if (kind, number) == ("別紙", 1):
            word = "障害児" if branch == "2" else "障害福祉サービス"
            found = [d for d in found if word in d["fileName"]]
        elif (kind, number) == ("市様式", 3):
            word = {"1": "実施", "2": "変更", "3": "休止"}[branch]
            found = [d for d in found if word in d["fileName"]]
        elif len(found) > 1:
            found = [d for d in found if d["fileName"].endswith(".xlsx")]
        assert len(found) == 1, (no, [d["fileName"] for d in found])
        doc = found[0]
        names = sheet_names(doc)
        sheet = ""
        if branch and len(names) > 1:
            # シート名は「別紙6-1 (260401～)」のように後ろに日付が付くことがある
            hit = [n for n in names if re.match(re.escape(key) + r"(?!\d)", norm(n))]
            sheet = hit[0] if hit else ""
        rows.append({"no": no, "title": title, "oldSha": old[0], "oldJi": old[1],
                     "slug": doc["slug"], "app": "Word" if doc["fileName"].endswith(".docx") else "Excel", "sheet": sheet, "note": note})
json.dump(rows, open("src/data/sapporo-besshi.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(rows), "rows;", sum(bool(r["sheet"]) for r in rows), "with sheet")
for r in rows:
    if "-" in r["no"] and not r["sheet"]:
        print("no sheet:", r["no"], r["slug"])
