"""Pre-render the home page's default calculator result, cost-per-hire benchmarks and FAQ
into static HTML (so Google sees real numbers, not '-'). Safe to re-run: content lives between
BEGIN/END markers. Numbers come only from data/area/99.json (BLS OEWS national) and the
calculator's own default assumptions read from index.html."""
import json, re, sys, os, math, html as H
OUT = sys.argv[1] if len(sys.argv) > 1 else "public"
DOL = "$"
e = lambda s: H.escape(str(s), quote=True)
ROLES = ["23-1011","23-2011","15-1252","29-1141","13-2011","13-1071","11-3031","11-2021","11-1021","13-1111","41-3091","43-4051"]
TITLE = "Cost Per Hire Calculator: Free Hiring Cost &amp; Salary Tool"
DESC = ("Free cost per hire calculator: compare in-house vs. recruiter hiring costs and see what to pay for {n} roles "
        "in {a}+ U.S. metro areas, using Bureau of Labor Statistics wage data.")

def fmtj(n):  # mirrors app.js fmt()
    return "n/a" if n is None else DOL + format(math.floor(n + 0.5), ",") + ("+" if n >= 239200 else "")

def defaults(h):
    d = {}
    for k in ["fee","ben","hrh","hrr","mgh","mgr","ads","onb","vd1","vd2","plo"]:
        m = re.search(r'id="%s" type="number" value="([0-9.]+)"' % k, h)
        if not m: raise SystemExit("default input %s not found" % k)
        d[k] = float(m.group(1))
    return d

def model(sal, d):  # mirrors app.js calc()
    ben = d["ben"]/100; onb = sal*d["onb"]/100; daily = sal*(1+ben)/260*d["plo"]/100
    hr = d["hrh"]*d["hrr"]; mg = d["mgh"]*d["mgr"]; ads = d["ads"]
    v1 = daily*d["vd1"]; v2 = daily*d["vd2"]; fee = sal*d["fee"]/100
    return dict(hr=hr, mg=mg, ads=ads, onb=onb, v1=v1, v2=v2, fee=fee, t1=hr+mg+ads+onb+v1, t2=fee+mg+onb+v2, load=sal*(1+ben))

def put(h, name, block, anchor_before):
    b, en = "<!-- BEGIN %s -->" % name, "<!-- END %s -->" % name
    blk = b + "\n" + block + "\n" + en
    if b in h:
        return re.sub(re.escape(b) + r".*?" + re.escape(en), lambda m: blk, h, flags=re.S)
    if anchor_before not in h: raise SystemExit("anchor missing for " + name)
    return h.replace(anchor_before, blk + "\n" + anchor_before, 1)

def main():
    p = OUT + "/index.html"; h = open(p).read()
    occ = json.load(open(OUT + "/data/occupations.json")); nat = json.load(open(OUT + "/data/area/99.json"))
    areas = json.load(open(OUT + "/data/areas.json")); meta = json.load(open(OUT + "/data/meta.json"))
    if meta.get("sample"): raise SystemExit("sample data loaded; refusing to pre-render")
    d = defaults(h); label = next(a["t"] for a in areas if a["a"] == "99")
    titles = {o["c"]: o["t"] for o in occ}
    rolefile = {}
    for f in os.listdir(OUT + "/role"):
        m0 = re.search(r"-(\d\d-\d{4})\.html$", f)
        if m0: rolefile[m0.group(1)] = f
    o0 = occ[0]; w = nat[o0["c"]]; sal = w[2]; m = model(sal, d)
    rows = "".join("<tr><td>%s</td><td>%s</td></tr>" % (a, fmtj(b)) for a, b in
                   [("10th percentile", w[0]), ("25th percentile", w[1]), ("Median", w[2]), ("75th percentile", w[3]), ("90th percentile", w[4]), ("Mean", w[5])])
    brk = [("Item","In-house","Recruiter"),("Agency fee","-",fmtj(m["fee"])),("HR / recruiter time",fmtj(m["hr"]),"-"),("Job ads & tools",fmtj(m["ads"]),"-"),
           ("Manager interview time",fmtj(m["mg"]),fmtj(m["mg"])),("Onboarding & training",fmtj(m["onb"]),fmtj(m["onb"])),("Cost of vacancy",fmtj(m["v1"]),fmtj(m["v2"])),("Total",fmtj(m["t1"]),fmtj(m["t2"]))]
    brkh = "".join("<tr>" + "".join("<td>%s</td>" % e(c) for c in r) + "</tr>" for r in brk)
    result = f"""<div class="card"><h2 style="margin-top:0">What should I pay?</h2><div id="note" class="warn" hidden></div>
<div class="mut" id="hdr">{e(o0['t'])} in {e(label)}</div><div class="big" id="target">{fmtj(sal)} / year</div>
<div class="tbl"><table id="ranges">{rows}</table></div><small>Annual wages; excludes bonuses, equity and benefits.</small></div>
<div class="card"><h2 style="margin-top:0">Cost per hire: in-house vs. recruiter</h2>
<div class="grid"><div><div class="mut">In-house search</div><div class="big" id="c1">{fmtj(m['t1'])}</div></div><div><div class="mut">With a recruiter</div><div class="big" id="c2">{fmtj(m['t2'])}</div></div></div>
<div class="tbl"><table id="break">{brkh}</table></div><p class="mut" id="loadnote">First-year salary plus benefits load is about {fmtj(m['load'])}. Hiring costs exclude salary.</p>
<small>Estimate uses the editable assumptions above (not BLS data). The example shown on page load is {e(o0['t'])}, national median pay.</small></div>"""
    old = re.search(r'<div class="card"><h2 style="margin-top:0">What should I pay\?</h2><div id="note" class="warn" hidden></div>\s*<div class="mut" id="hdr"></div><div class="big" id="target">-</div>\s*<div class="tbl"><table id="ranges"></table></div><small>Annual wages; excludes bonuses, equity and benefits.</small></div>\n?', h)
    if old: h = h.replace(old.group(0), "", 1)
    h = put(h, "DEFAULT RESULT", result, '<div class="card"><h2 style="margin-top:0">Talk to a recruiter</h2>')
    trs = []; ex = {}
    for c in ROLES:
        if c not in nat or c not in titles or nat[c][2] is None: continue
        s = nat[c][2]; mm = model(s, d); ex[c] = (s, mm)
        name = e(titles[c]); f = rolefile.get(c)
        cell = f'<a href="role/{f}">{name}</a>' if f else name
        trs.append(f"<tr><td>{cell}</td><td>{fmtj(s)}</td><td>{fmtj(mm['t1'])}</td><td>{fmtj(mm['t2'])}</td></tr>")
    law = ex.get("23-1011"); para = ex.get("23-2011"); swe = ex.get("15-1252")
    faq = [
     ("How do you calculate cost per hire?",
      f"This calculator adds the costs of filling one role: HR or recruiter time ({d['hrh']:g} hours at {DOL}{d['hrr']:g}/hour by default), hiring-manager interview time ({d['mgh']:g} hours at {DOL}{d['mgr']:g}/hour), job ads and tools ({DOL}{d['ads']:,.0f}), onboarding and training ({d['onb']:g}% of salary) and the cost of the seat sitting empty ({d['plo']:g}% of daily pay plus a {d['ben']:g}% benefits load, for {d['vd1']:g} days in-house or {d['vd2']:g} days with a recruiter). A recruiter search swaps HR time and ads for an agency fee ({d['fee']:g}% of first-year salary by default). Every assumption is editable."),
     ("What is the average cost per hire for a lawyer?",
      f"At the national median lawyer salary of {fmtj(law[0])} (BLS OEWS {meta['vintage']}), this calculator's default assumptions give about {fmtj(law[1]['t1'])} for an in-house search and {fmtj(law[1]['t2'])} with a recruiter. Change the metro, pay level or assumptions above to fit your search.") if law else None,
     ("What does it cost to hire a paralegal?",
      f"With the national median paralegal salary of {fmtj(para[0])}, the default model estimates about {fmtj(para[1]['t1'])} in-house and {fmtj(para[1]['t2'])} with a recruiter, excluding salary.") if para else None,
     ("How much does a recruiter charge?",
      f"Contingency recruiters usually charge a percentage of first-year salary; this calculator defaults to {d['fee']:g}%. For a software developer at the national median of {fmtj(swe[0])}, that fee would be {fmtj(swe[1]['fee'])}. Enter your actual fee to compare.") if swe else None,
     ("Where does the salary data come from?",
      f"Salary ranges come from the {meta['source']}, covering {meta['occupations']} roles and {meta['areas']} areas. Hiring-cost assumptions are this calculator's editable defaults, not BLS data."),
     ("Is the cost per hire calculator free?", "Yes. It is free, needs no sign-up, and works for any U.S. role and metro area in the BLS data."),
    ]
    faq = [x for x in faq if x]
    ld = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}, ensure_ascii=False).replace("</", "<\\/")
    bench = f"""<section id="benchmarks" class="card"><h2 style="margin-top:0">Cost per hire by role (national median pay)</h2>
<p class="mut">Estimates use national median wages from the {e(meta['source'])} and this calculator's default assumptions shown above. They are worked examples, not survey averages; pick a role and metro to get your own number.</p>
<div class="tbl"><table><tr><th>Role</th><th>Median salary</th><th>Cost per hire, in-house</th><th>Cost per hire, with recruiter</th></tr>{''.join(trs)}</table></div></section>
<section id="faq"><h2>Cost per hire questions</h2>{''.join(f'<h3>{e(q)}</h3><p>{e(a)}</p>' for q, a in faq)}</section>
<script type="application/ld+json">{ld}</script>"""
    h = put(h, "BENCHMARKS", bench, "<!-- BEGIN ROLE LINKS -->")
    desc = DESC.format(n=meta["occupations"], a=(meta["areas"] // 10) * 10)
    h = re.sub(r"<title>.*?</title>", "<title>" + TITLE + "</title>", h, count=1)
    for pat, val in [(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % e(desc)),
                     (r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="%s">' % TITLE),
                     (r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="%s">' % e(desc)),
                     (r'<meta name="twitter:title" content="[^"]*">', '<meta name="twitter:title" content="%s">' % TITLE),
                     (r'<meta name="twitter:description" content="[^"]*">', '<meta name="twitter:description" content="%s">' % e(desc))]:
        h = re.sub(pat, lambda _m, v=val: v, h, count=1)
    h = h.replace("<h1>What does it cost to hire, and what should you pay?</h1>", "<h1>Cost per hire calculator: what does it cost to hire, and what should you pay?</h1>", 1)
    open(p, "w").write(h)
    print("prerendered", o0["t"], fmtj(sal), "in-house", fmtj(m["t1"]), "recruiter", fmtj(m["t2"]), "faq", len(faq), "bench", len(trs))

if __name__ == "__main__":
    main()
