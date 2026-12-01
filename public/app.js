const C = window.CONFIG || {}, S = window.HireCostSearch, $ = id => document.getElementById(id);
const fmt = n => n == null ? "n/a" : "$" + Math.round(n).toLocaleString("en-US") + (n >= 239200 ? "+" : "");
let occ = [], areas = [], meta = {}, cache = {}, summary = "", calcGen = 0;
const j = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u); return r.json(); };
const area = async c => cache[c] || (cache[c] = await j("data/area/" + c + ".json"));
const num = id => +$(id).value || 0;
function rowsInto(tb, rows) {
  tb.replaceChildren(...rows.map(r => { const tr = document.createElement("tr");
    r.forEach(t => { const td = document.createElement("td"); td.textContent = t; tr.append(td); }); return tr; }));
}
function mailtoLead(d) {
  location.href = "mailto:" + C.EMAIL + "?subject=" + encodeURIComponent("Hiring inquiry: " + (d.role || "")) +
    "&body=" + encodeURIComponent((d.message || "") + "\n\n" + (d.name || "") + ", " + (d.company || "") + ", " + (d.phone || "") + "\n" + (d.estimate || ""));
}
async function calc() {
  const gen = ++calcGen;
  const o = occ.find(x => x.t.toLowerCase() === $("role").value.trim().toLowerCase());
  if (!o) return;
  let code = $("area").value, w = (await area(code).catch(() => ({})))[o.c], note = "";
  if (gen !== calcGen) return;
  if (!w || w[2] == null) { w = (await area("99"))[o.c]; code = "99"; note = "BLS does not publish this role for the selected metro, so national wages are shown."; }
  if (gen !== calcGen) return;
  if (!w) return;
  $("note").hidden = !note; $("note").textContent = note;
  const label = areas.find(a => a.a === code).t, idx = +$("pos").value, Salar = w[idx] ?? w[2];
  $("hdr").textContent = o.t + " in " + label;
  $("target").textContent = fmt(Salar) + " / year";
  rowsInto($("ranges"), [["10th percentile", fmt(w[0])], ["25th percentile", fmt(w[1])], ["Median", fmt(w[2])], ["75th percentile", fmt(w[3])], ["90th percentile", fmt(w[4])], ["Mean", fmt(w[5])]]);
  const ben = num("ben") / 100, onb = Salar * num("onb") / 100, daily = Salar * (1 + ben) / 260 * num("plo") / 100;
  const hr = num("hrh") * num("hrr"), mg = num("mgh") * num("mgr"), ads = num("ads");
  const v1 = daily * num("vd1"), v2 = daily * num("vd2"), fee = Salar * num("fee") / 100;
  const t1 = hr + mg + ads + onb + v1, t2 = fee + mg + onb + v2;
  const c1 = $("c1"), c2 = $("c2"), brk = $("break"), load = $("loadnote");
  if (c1) c1.textContent = fmt(t1);
  if (c2) c2.textContent = fmt(t2);
  if (brk) rowsInto(brk, [["Item", "In-house", "Recruiter"], ["Agency fee", "-", fmt(fee)], ["HR / recruiter time", fmt(hr), "-"], ["Job ads & tools", fmt(ads), "-"],
    ["Manager interview time", fmt(mg), fmt(mg)], ["Onboarding & training", fmt(onb), fmt(onb)], ["Cost of vacancy", fmt(v1), fmt(v2)], ["Total", fmt(t1), fmt(t2)]]);
  if (load) load.textContent = "First-year salary plus benefits load is about " + fmt(Salar * (1 + ben)) + ". Hiring costs exclude salary.";
  summary = `${o.t} in ${label}; pay ${fmt(Salar)}; est. cost in-house ${fmt(t1)}, with recruiter ${fmt(t2)}`;
  document.querySelector("[name=role]").value = o.t;
  document.querySelector("[name=metro]").value = label;
  document.querySelector("[name=estimate]").value = summary;
}
async function init() {
  [occ, areas, meta] = await Promise.all([j("data/occupations.json"), j("data/areas.json"), j("data/meta.json")]);
  const q = new URLSearchParams(location.search);
  S.bindTypeahead({
    input: $("role"), list: $("role-list"), empty: $("role-empty"), button: $("role-search"),
    items: occ, getTitle: o => o.t, filter: S.filterRoles, onSelect: calc,
    emptyMessage: "No matching role", noQueryMessage: "Type a role name to search"
  });
  const national = () => areas.find(a => a.a === "99") || areas[0];
  S.bindTypeahead({
    input: $("metro"), list: $("metro-list"), empty: $("metro-empty"), button: $("metro-search"),
    items: areas, getTitle: a => a.t, filter: S.filterAreas,
    onSelect: a => { $("area").value = a.a; calc(); },
    onEmpty: () => {
      const n = national();
      if (!n) return;
      $("area").value = n.a;
      $("metro").value = n.t;
      calc();
    },
    emptyMessage: "No matching metro area", noQueryMessage: "Type a metro area to search"
  });
  const r0 = occ.find(o => o.c === q.get("role")) || occ[0];
  const a0 = areas.find(a => a.a === (q.get("area") || "99")) || areas.find(a => a.a === "99") || areas[0];
  $("role").value = r0 ? r0.t : "";
  $("metro").value = a0 ? a0.t : "";
  $("area").value = a0 ? a0.a : "99";
  $("sample").hidden = !meta.sample;
  $("src").textContent = "Wage data: " + meta.source + ".";
  if (C.AGENCY_FEE != null) $("fee").value = C.AGENCY_FEE;
  document.querySelectorAll("input:not(#lead input):not(#role):not(#metro),select").forEach(el => el.addEventListener("input", calc));
  calc();
}
function showLeadError(m, detail) {
  m.replaceChildren();
  const line = document.createElement("span");
  line.textContent = detail
    ? ("Sorry, that could not be sent (" + detail + "). Email " + C.EMAIL + " or ")
    : ("Sorry, that could not be sent. Email " + C.EMAIL + " or ");
  const a = document.createElement("a");
  a.href = "mailto:" + C.EMAIL;
  a.textContent = "open an email draft";
  m.append(line, a, document.createTextNode("."));
}
function leadPayload(f) {
  const d = Object.fromEntries(new FormData(f));
  delete d._gotcha;
  delete d.website;
  return d;
}
$("lead").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target;
  const gotcha = f.elements._gotcha || f.elements.website;
  if (gotcha && String(gotcha.value || "").trim()) return;
  const d = leadPayload(f), m = $("msg");
  m.replaceChildren();
  if (!C.FORM_ENDPOINT) { mailtoLead(d); return; }
  try {
    const r = await fetch(C.FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(d)
    });
    const body = await r.json().catch(() => ({}));
    if (r.ok && body.ok === true) {
      m.textContent = "Thanks! A recruiter will be in touch.";
      f.reset();
      calc();
      return;
    }
    const detail = body.error || (Array.isArray(body.errors) && body.errors.map(x => x.message || x).join("; ")) || ("status " + r.status);
    throw new Error(detail);
  } catch (x) {
    showLeadError(m, x && x.message);
    mailtoLead(d);
  }
});
init();
