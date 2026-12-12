"""Download BLS OEWS (Occupational Employment and Wage Statistics) and build the site's data + role pages.
Official source: https://www.bls.gov/oes/tables.htm
May 2025 metro file (oesm25ma.zip) does not include national estimates; those are in oesm25nat.zip.
If BLS blocks the download, save the zips as data/oesmYYnat.zip and data/oesmYYma.zip (or a combined data/oesm.zip) and re-run.
"""
import io, os, re, json, zipfile, html, shutil, urllib.request

from openpyxl import load_workbook

OUT = "public"
SITE = os.environ.get("SITE_URL") or "https://hirecostcalculator.com"
PREFIX = ("11", "13", "15", "17", "23", "29", "41", "43")  # management, business, computer, engineering, legal, healthcare, sales, office
# BLS asks scripts to identify themselves with a contact address.
UA = {"User-Agent": "hire-cost-calculator/1.0 (wage-site-builder; contact: daniel@drvstaffing.com)"}
# Official May 2025 field note: "# = indicates a wage equal to or greater than $115.00 per hour or $239,200 per year"
TOPCODE = 239200
slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
e = html.escape


def fetch(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=180) as r:
        data = r.read()
    if data[:2] != b"PK":
        raise ValueError(f"not a zip ({len(data)} bytes)")
    return data


def _zf_from_path_or_bytes(path=None, data=None):
    if path:
        return zipfile.ZipFile(open(path, "rb"))
    return zipfile.ZipFile(io.BytesIO(data))


def get_zips():
    """Return (list of ZipFile, vintage label). Needs national + metro workbooks."""
    if os.path.exists("data/oesm.zip"):
        return [_zf_from_path_or_bytes(path="data/oesm.zip")], "local file"

    # Use a complete local pair first so a rebuild does not re-download.
    for yy in (26, 25, 24, 23):
        nat, ma = f"data/oesm{yy}nat.zip", f"data/oesm{yy}ma.zip"
        if os.path.exists(nat) and os.path.exists(ma):
            parts = [_zf_from_path_or_bytes(path=nat), _zf_from_path_or_bytes(path=ma)]
            print("using:", f"local {os.path.basename(nat)}; local {os.path.basename(ma)}")
            return parts, f"May 20{yy}"
    for yy in (26, 25, 24, 23):
        label = f"May 20{yy}"
        parts = []
        have = []
        for kind in ("nat", "ma"):
            local = f"data/oesm{yy}{kind}.zip"
            if os.path.exists(local):
                parts.append(_zf_from_path_or_bytes(path=local))
                have.append(f"local {os.path.basename(local)}")
                continue
            url = f"https://www.bls.gov/oes/special-requests/oesm{yy}{kind}.zip"
            try:
                data = fetch(url)
                parts.append(_zf_from_path_or_bytes(data=data))
                have.append(url)
            except Exception as ex:
                print("not available:", url, ex)
        if len(parts) == 2:
            print("using:", "; ".join(have))
            return parts, label
        for z in parts:
            z.close()
    raise SystemExit(
        "Could not download OEWS national and metro files. "
        "Save them as data/oesmYYnat.zip and data/oesmYYma.zip and re-run."
    )


def rows(zfs, pattern):
    found = False
    for zf in zfs:
        names = [n for n in zf.namelist() if re.search(pattern, os.path.basename(n), re.I) and not n.endswith("/")]
        if not names:
            continue
        found = True
        name = names[0]
        print("reading", name)
        ws = load_workbook(io.BytesIO(zf.read(name)), read_only=True, data_only=True).active
        it = ws.iter_rows(values_only=True)
        hdr = [str(h).strip().upper() if h else "" for h in next(it)]
        for r in it:
            yield dict(zip(hdr, r))
    if not found:
        raise SystemExit(f"No workbook matching {pattern!r} in the OEWS zip(s)")


def num(x):
    if x == "#":
        return TOPCODE
    try:
        return float(x)
    except (TypeError, ValueError):
        return None


def money(v):
    if v is None:
        return "n/a"
    plus = "+" if v >= TOPCODE else ""
    return f"${v:,.0f}{plus}"


FOOTER = """<footer>
<p><small>Wage data: U.S. Bureau of Labor Statistics, Occupational Employment and Wage Statistics (OEWS), {label}.
This site covers U.S. roles and metro areas only.
Estimates are informational, not legal or financial advice.</small></p>
<p><small><a href="{priv}">Privacy policy</a> · {brand}</small></p>
</footer>"""



def short_metro(n):
    city, _, st = n.partition(",")
    return f"{city.split('-')[0].strip()}, {st.strip().split('-')[0]}" if st else city


def social(title, desc, url):
    return (f'<meta property="og:type" content="website"><meta property="og:site_name" content="Cost of Hire & Salary Calculator">'
            f'<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">'
            f'<meta property="og:url" content="{url}"><meta name="twitter:card" content="summary">'
            f'<meta name="twitter:title" content="{e(title)}"><meta name="twitter:description" content="{e(desc)}">')


GROUPS = [
    ("11", "Management"),
    ("13", "Business and financial operations"),
    ("15", "Computer and mathematical"),
    ("17", "Architecture and engineering"),
    ("23", "Legal"),
    ("29", "Healthcare practitioners and technical"),
    ("41", "Sales and related"),
    ("43", "Office and administrative support"),
]


def role_directory_html(pages):
    """Plain HTML list of all role pages, grouped by SOC major group, for the home page."""
    by = {code: [] for code, _ in GROUPS}
    for title, code, path in pages:
        by.setdefault(code[:2], []).append((title, path))
    parts = [
        '<section id="roles" class="role-dir">',
        "<h2>Browse hiring costs by role</h2>",
        '<p class="mut">Open a role page for national pay ranges and a link back to the calculator. These links work without JavaScript.</p>',
    ]
    for code, name in GROUPS:
        items = sorted(by.get(code) or [], key=lambda x: x[0].lower())
        if not items:
            continue
        parts.append(f"<h3>{e(name)}</h3>")
        parts.append('<ul class="role-cols">')
        for title, path in items:
            parts.append(f'<li><a href="{e(path)}">{e(title)}</a></li>')
        parts.append("</ul>")
    parts.append("</section>")
    return "\n".join(parts)


def patch_home_role_links(html):
    path = f"{OUT}/index.html"
    text = open(path, encoding="utf-8").read()
    start, end = "<!-- BEGIN ROLE LINKS -->", "<!-- END ROLE LINKS -->"
    if start not in text or end not in text:
        raise SystemExit("public/index.html is missing BEGIN/END ROLE LINKS markers")
    pre, rest = text.split(start, 1)
    _, post = rest.split(end, 1)
    open(path, "w", encoding="utf-8").write(pre + start + "\n" + html + "\n" + end + post)


def main():
    zfs, label = get_zips()
    shutil.rmtree(f"{OUT}/data", ignore_errors=True)
    shutil.rmtree(f"{OUT}/role", ignore_errors=True)
    shutil.rmtree(f"{OUT}/salary", ignore_errors=True)
    os.makedirs(f"{OUT}/salary")
    os.makedirs(f"{OUT}/data/area")
    os.makedirs(f"{OUT}/role")
    occs, areas, wages = {}, {}, {}
    n_rows = 0
    for pat in (r"^national_M\d+_dl", r"^MSA_M\d+_dl"):
        for r in rows(zfs, pat):
            n_rows += 1
            code = str(r.get("OCC_CODE") or "")
            if str(r.get("O_GROUP", "")).lower() != "detailed" or not code.startswith(PREFIX):
                continue
            a = str(r["AREA"]).split(".")[0]
            areas[a] = "United States (national)" if a == "99" else r["AREA_TITLE"]
            occs[code] = r["OCC_TITLE"]
            wages.setdefault(a, {})[code] = [num(r.get(k)) for k in
                ("A_PCT10", "A_PCT25", "A_MEDIAN", "A_PCT75", "A_PCT90", "A_MEAN", "TOT_EMP")]
    for z in zfs:
        z.close()
    if "99" not in wages:
        raise SystemExit("National estimates (AREA 99) were not found. Need the oesmYYnat.zip national workbook.")
    for a, w in wages.items():
        json.dump(w, open(f"{OUT}/data/area/{a}.json", "w"), separators=(",", ":"))
    ol = sorted(({"c": c, "t": t} for c, t in occs.items()), key=lambda x: x["t"])
    al = sorted(({"a": a, "t": t} for a, t in areas.items()), key=lambda x: (x["a"] != "99", x["t"]))
    json.dump(ol, open(f"{OUT}/data/occupations.json", "w"))
    json.dump(al, open(f"{OUT}/data/areas.json", "w"))
    json.dump({
        "sample": False,
        "source": f"U.S. Bureau of Labor Statistics, Occupational Employment and Wage Statistics (OEWS), {label}",
        "vintage": label,
        "occupations": len(ol),
        "areas": len(areas),
        "wage_records": sum(len(w) for w in wages.values()),
    }, open(f"{OUT}/data/meta.json", "w"))
    urls = ["", "privacy.html"]
    role_pages = []
    for o in ol:
        nat = wages.get("99", {}).get(o["c"])
        if not nat or nat[2] is None:
            continue
        metros = sorted(
            ((areas[a], w[o["c"]]) for a, w in wages.items() if a != "99" and o["c"] in w and w[o["c"]][2] and w[o["c"]][6]),
            key=lambda x: -x[1][6],
        )[:15]
        rowsh = "".join(
            f"<tr><td>{e(n)}</td><td>{money(v[1])}</td><td>{money(v[2])}</td><td>{money(v[3])}</td></tr>"
            for n, v in metros
        )
        path = f"role/{slug(o['t'])}-{o['c']}.html"
        urls.append(path)
        role_pages.append((o["t"], o["c"], path))
        t = o["t"]
        top = metros[0] if metros else None
        year = label.split()[-1]
        metro_ids = sorted(
            [a for a, w in wages.items() if a != "99" and o["c"] in w and w[o["c"]][2] and w[o["c"]][6]],
            key=lambda a: -wages[a][o["c"]][6])[:15]
        rows2 = []
        for a in metro_ids:
            v = wages[a][o["c"]]
            sp = f"salary/{slug(o['t'])}-in-{slug(short_metro(areas[a]))}-{a}.html"
            rows2.append((a, areas[a], v, sp))
            urls.append(sp)
        rowsh = "".join(
            f'<tr><td><a href="../{sp}">{e(areas[a])}</a></td><td>{money(v[1])}</td><td>{money(v[2])}</td><td>{money(v[3])}</td></tr>'
            for a, _n, v, sp in rows2
        )
        faq = [
            (f"What is the median salary for {t} in the United States?",
             f"The median annual wage for {t} is {money(nat[2])} nationally. The middle half earns between {money(nat[1])} and {money(nat[3])} (BLS OEWS, {label})."),
        ]
        if top:
            faq.append((f"Where do {t} earn the most among the largest U.S. metros?",
                        "Among the 15 metro areas with the most workers in this role, see the table on this page for 25th percentile, median and 75th percentile wages."))
        title = f"{t} Salary and Cost to Hire ({year} BLS Data)"
        desc = f"{t}: median salary {money(nat[2])} nationally, middle half {money(nat[1])} to {money(nat[3])}. Pay by U.S. metro and what it costs to hire, from BLS data."
        ld = [
            {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Cost of Hire Calculator", "item": SITE + "/"},
                {"@type": "ListItem", "position": 2, "name": f"{t} salary and cost to hire", "item": f"{SITE}/{path}"}]},
            {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ans}} for q, ans in faq]},
        ]
        faqh = "".join(f"<h3>{e(q)}</h3><p>{e(ans)}</p>" for q, ans in faq)
        page = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}/{path}">
{social(title, desc, SITE + "/" + path)}
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="icon" href="../favicon.ico" sizes="any">
<script type="application/ld+json">{json.dumps(ld, separators=(",", ":"))}</script>
<link rel="stylesheet" href="../style.css">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XQ51FVG4GR"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-XQ51FVG4GR');</script>
</head><body><main>
<p><a href="../">&larr; Calculator</a></p><h1>{e(t)} salary and cost to hire</h1>
<p>Nationally, the median annual wage for this role is <b>{money(nat[2])}</b>, with the middle half earning between {money(nat[1])} and {money(nat[3])} (25th-75th percentile).</p>
<p><a class="btn" href="../?role={o['c']}">Estimate your cost to hire {e(t)} &rarr;</a></p>
<h2>Annual wages in the largest U.S. metros for this role</h2><div class="tbl"><table><tr><th>Metro area</th><th>25th pct</th><th>Median</th><th>75th pct</th></tr>{rowsh}</table></div>
<h2>Questions about hiring {e(t)}</h2>{faqh}
{FOOTER.format(label=e(label), priv="../privacy.html", brand="DRV Staffing")}
</main></body></html>"""
        open(f"{OUT}/{path}", "w").write(page)
        for a, nm, v, sp in rows2:
            sm = short_metro(nm)
            mt = f"{t} Salary in {sm} ({year} BLS Data)"
            diff = v[2] - nat[2]
            cmp_ = "about the same as" if abs(diff) < nat[2] * 0.01 else (f"{abs(diff)/nat[2]*100:.0f}% {'above' if diff > 0 else 'below'}")
            md = f"{t} in {sm}: median salary {money(v[2])}, middle half {money(v[1])} to {money(v[3])}. Compare with the U.S. median and estimate your cost to hire."
            faq2 = [
                (f"What is the median salary for {t} in {sm}?", f"The median annual wage for {t} in the {nm} metro area is {money(v[2])} (BLS OEWS, {label})."),
                (f"How does {sm} compare with the national median for {t}?", f"The local median of {money(v[2])} is {cmp_} the U.S. median of {money(nat[2])}." if cmp_.startswith("about") is False else f"The local median of {money(v[2])} is {cmp_} the U.S. median of {money(nat[2])}."),
            ]
            ld2 = [
                {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Cost of Hire Calculator", "item": SITE + "/"},
                    {"@type": "ListItem", "position": 2, "name": f"{t} salary and cost to hire", "item": f"{SITE}/{path}"},
                    {"@type": "ListItem", "position": 3, "name": f"{t} in {sm}", "item": f"{SITE}/{sp}"}]},
                {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ans}} for q, ans in faq2]},
            ]
            other = "".join(f'<li><a href="../{sp2}">{e(short_metro(n2))}</a></li>' for a2, n2, v2, sp2 in rows2 if a2 != a)
            emp = f"<p>BLS estimates about {int(v[6]):,} people employed as {e(t)} in this metro area.</p>" if v[6] else ""
            pg = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(mt)}</title>
<meta name="description" content="{e(md)}">
<link rel="canonical" href="{SITE}/{sp}">
{social(mt, md, SITE + "/" + sp)}
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="icon" href="../favicon.ico" sizes="any">
<script type="application/ld+json">{json.dumps(ld2, separators=(",", ":"))}</script>
<link rel="stylesheet" href="../style.css">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XQ51FVG4GR"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-XQ51FVG4GR');</script>
</head><body><main>
<p><a href="../">&larr; Calculator</a> · <a href="../{path}">All {e(t)} pay data</a></p><h1>{e(t)} salary in {e(sm)}</h1>
<p>In the {e(nm)} metro area, the median annual wage for this role is <b>{money(v[2])}</b>, with the middle half earning between {money(v[1])} and {money(v[3])}. The top 10% earn {money(v[4])} or more and the bottom 10% earn {money(v[0])} or less.</p>
<p>The U.S. median for {e(t)} is {money(nat[2])}, so this metro area is {cmp_} the national figure.</p>{emp}
<p><a class="btn" href="../?role={o['c']}&amp;area={a}">Estimate your cost to hire {e(t)} in {e(sm)} &rarr;</a></p>
<h2>Questions</h2>{"".join(f"<h3>{e(q)}</h3><p>{e(ans)}</p>" for q, ans in faq2)}
<h2>{e(t)} salary in other large metros</h2><ul class="role-cols">{other}</ul>
{FOOTER.format(label=e(label), priv="../privacy.html", brand="DRV Staffing")}
</main></body></html>"""
            open(f"{OUT}/{sp}", "w").write(pg)
    open(f"{OUT}/sitemap.xml", "w").write(
        "<?xml version='1.0' encoding='UTF-8'?><urlset xmlns='http://www.sitemaps.org/schemas/sitemap/0.9'>"
        + "".join(f"<url><loc>{SITE}/{u}</loc></url>" for u in urls)
        + "</urlset>"
    )
    open(f"{OUT}/robots.txt", "w").write(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
    patch_home_role_links(role_directory_html(role_pages))
    # Static default result, cost-per-hire benchmarks + FAQ schema on the home page (SEO).
    import importlib.util, os as _os
    _sp = importlib.util.spec_from_file_location('prerender_home', _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'prerender_home.py'))
    _m = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_m); _m.OUT = OUT; _m.main()
    print(
        f"{label}: {n_rows} source rows read; {len(ol)} occupations, {len(areas)} areas, "
        f"{sum(len(w) for w in wages.values())} wage records, {len(urls) - 2} role and metro pages"
    )


if __name__ == "__main__":
    main()
