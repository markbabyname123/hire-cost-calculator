/* Role and metro typeahead matching for the cost-of-hire calculator.
   Works in the browser (window.HireCostSearch) and in Node (module.exports). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.HireCostSearch = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Everyday names -> official BLS OEWS titles. Only titles that exist in this site's data.
  // Short keys (2 letters) apply only as a whole query or as a whole word.
  const ROLE_SYNONYMS = {
    attorney: "Lawyers",
    attorneys: "Lawyers",
    lawyer: "Lawyers",
    lawyers: "Lawyers",
    counsel: "Lawyers",
    esquire: "Lawyers",
    litigator: "Lawyers",
    litigators: "Lawyers",
    "trial lawyer": "Lawyers",
    "trial attorney": "Lawyers",
    "in house counsel": "Lawyers",
    "in house lawyer": "Lawyers",
    "general counsel": "Lawyers",
    paralegal: "Paralegals and Legal Assistants",
    paralegals: "Paralegals and Legal Assistants",
    "legal assistant": "Paralegals and Legal Assistants",
    "legal assistants": "Paralegals and Legal Assistants",
    judge: "Judges, Magistrate Judges, and Magistrates",
    judges: "Judges, Magistrate Judges, and Magistrates",
    magistrate: "Judges, Magistrate Judges, and Magistrates",
    magistrates: "Judges, Magistrate Judges, and Magistrates",
    "legal secretary": "Legal Secretaries and Administrative Assistants",
    "legal secretaries": "Legal Secretaries and Administrative Assistants",
    recruiter: "Human Resources Specialists",
    recruiters: "Human Resources Specialists",
    headhunter: "Human Resources Specialists",
    headhunters: "Human Resources Specialists",
    "talent acquisition": "Human Resources Specialists",
    "talent acquisition specialist": "Human Resources Specialists",
    "hr specialist": "Human Resources Specialists",
    "human resources recruiter": "Human Resources Specialists",
    hr: "Human Resources Specialists",
    "human resources": "Human Resources Specialists",
    nurse: "Registered Nurses",
    nurses: "Registered Nurses",
    rn: "Registered Nurses",
    rns: "Registered Nurses",
    "registered nurse": "Registered Nurses",
    "registered nurses": "Registered Nurses",
    lpn: "Licensed Practical and Licensed Vocational Nurses",
    lvn: "Licensed Practical and Licensed Vocational Nurses",
    "practical nurse": "Licensed Practical and Licensed Vocational Nurses",
    np: "Nurse Practitioners",
    "nurse practitioner": "Nurse Practitioners",
    "nurse practitioners": "Nurse Practitioners",
    dev: "Software Developers",
    developer: "Software Developers",
    developers: "Software Developers",
    programmer: "Software Developers",
    programmers: "Software Developers",
    "software engineer": "Software Developers",
    "software engineers": "Software Developers",
    "software dev": "Software Developers",
    "software developer": "Software Developers",
    swe: "Software Developers",
    coder: "Software Developers",
    accountant: "Accountants and Auditors",
    accountants: "Accountants and Auditors",
    auditor: "Accountants and Auditors",
    auditors: "Accountants and Auditors",
    cpa: "Accountants and Auditors",
    "cpa accountant": "Accountants and Auditors",
    bookkeeper: "Bookkeeping, Accounting, and Auditing Clerks",
    bookkeeping: "Bookkeeping, Accounting, and Auditing Clerks",
    receptionist: "Receptionists and Information Clerks",
    receptionists: "Receptionists and Information Clerks",
    "web developer": "Web Developers",
    "web developers": "Web Developers",
    frontend: "Web Developers",
    "front end": "Web Developers",
    "front end developer": "Web Developers",
    qa: "Software Quality Assurance Analysts and Testers",
    "software tester": "Software Quality Assurance Analysts and Testers",
    "qa tester": "Software Quality Assurance Analysts and Testers",
    "project manager": "Project Management Specialists",
    "project managers": "Project Management Specialists",
    "program manager": "Project Management Specialists",
    "help desk": "Computer User Support Specialists",
    "it support": "Computer User Support Specialists",
    "tech support": "Computer User Support Specialists",
    "desktop support": "Computer User Support Specialists",
    "cyber security": "Information Security Analysts",
    cybersecurity: "Information Security Analysts",
    "security analyst": "Information Security Analysts",
    "information security": "Information Security Analysts",
    sysadmin: "Network and Computer Systems Administrators",
    "system administrator": "Network and Computer Systems Administrators",
    "systems administrator": "Network and Computer Systems Administrators",
    "data scientist": "Data Scientists",
    "data scientists": "Data Scientists",
    "law clerk": "Judicial Law Clerks",
    "judicial clerk": "Judicial Law Clerks",
    mediator: "Arbitrators, Mediators, and Conciliators",
    arbitrator: "Arbitrators, Mediators, and Conciliators",
    "compliance officer": "Compliance Officers",
    compliance: "Compliance Officers",
    realtor: "Real Estate Sales Agents",
    "real estate agent": "Real Estate Sales Agents",
    "real estate agents": "Real Estate Sales Agents",
    pharmacist: "Pharmacists",
    "physical therapist": "Physical Therapists",
    pt: "Physical Therapists",
    "physician assistant": "Physician Assistants",
    pa: "Physician Assistants",
    ceo: "Chief Executives",
    "chief executive": "Chief Executives",
    "sales manager": "Sales Managers"
  };

  const AREA_SYNONYMS = {
    nyc: "New York-Newark-Jersey City, NY-NJ",
    "new york city": "New York-Newark-Jersey City, NY-NJ",
    "new york": "New York-Newark-Jersey City, NY-NJ",
    manhattan: "New York-Newark-Jersey City, NY-NJ",
    la: "Los Angeles-Long Beach-Anaheim, CA",
    "los angeles": "Los Angeles-Long Beach-Anaheim, CA",
    chicago: "Chicago-Naperville-Elgin, IL-IN",
    dc: "Washington-Arlington-Alexandria, DC-VA-MD-WV",
    "washington dc": "Washington-Arlington-Alexandria, DC-VA-MD-WV",
    "washington d c": "Washington-Arlington-Alexandria, DC-VA-MD-WV",
    "d c": "Washington-Arlington-Alexandria, DC-VA-MD-WV",
    "washington": "Washington-Arlington-Alexandria, DC-VA-MD-WV",
    sf: "San Francisco-Oakland-Fremont, CA",
    "san francisco": "San Francisco-Oakland-Fremont, CA",
    "bay area": "San Francisco-Oakland-Fremont, CA",
    "silicon valley": "San Jose-Sunnyvale-Santa Clara, CA",
    "san jose": "San Jose-Sunnyvale-Santa Clara, CA",
    "san diego": "San Diego-Chula Vista-Carlsbad, CA",
    boston: "Boston-Cambridge-Newton, MA-NH",
    miami: "Miami-Fort Lauderdale-West Palm Beach, FL",
    dallas: "Dallas-Fort Worth-Arlington, TX",
    "fort worth": "Dallas-Fort Worth-Arlington, TX",
    dfw: "Dallas-Fort Worth-Arlington, TX",
    houston: "Houston-Pasadena-The Woodlands, TX",
    atlanta: "Atlanta-Sandy Springs-Roswell, GA",
    philly: "Philadelphia-Camden-Wilmington, PA-NJ-DE-MD",
    philadelphia: "Philadelphia-Camden-Wilmington, PA-NJ-DE-MD",
    phoenix: "Phoenix-Mesa-Chandler, AZ",
    seattle: "Seattle-Tacoma-Bellevue, WA",
    denver: "Denver-Aurora-Centennial, CO",
    detroit: "Detroit-Warren-Dearborn, MI",
    minneapolis: "Minneapolis-St. Paul-Bloomington, MN-WI",
    "twin cities": "Minneapolis-St. Paul-Bloomington, MN-WI",
    tampa: "Tampa-St. Petersburg-Clearwater, FL",
    orlando: "Orlando-Kissimmee-Sanford, FL",
    "las vegas": "Las Vegas-Henderson-North Las Vegas, NV",
    vegas: "Las Vegas-Henderson-North Las Vegas, NV",
    austin: "Austin-Round Rock-San Marcos, TX",
    nashville: "Nashville-Davidson--Murfreesboro--Franklin, TN",
    charlotte: "Charlotte-Concord-Gastonia, NC-SC",
    baltimore: "Baltimore-Columbia-Towson, MD",
    "st louis": "St. Louis, MO-IL",
    "saint louis": "St. Louis, MO-IL",
    "kansas city": "Kansas City, MO-KS",
    pittsburgh: "Pittsburgh, PA",
    sacramento: "Sacramento-Roseville-Folsom, CA",
    raleigh: "Raleigh-Cary, NC",
    "salt lake": "Salt Lake City-Murray, UT",
    "salt lake city": "Salt Lake City-Murray, UT",
    "san antonio": "San Antonio-New Braunfels, TX",
    "united states": "United States (national)",
    us: "United States (national)",
    usa: "United States (national)",
    national: "United States (national)",
    nationwide: "United States (national)"
  };

  function normalize(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .replace(/\s+/g, " ");
  }

  function resolveSynonym(query, map) {
    const q = normalize(query);
    if (!q || !map) return null;
    if (map[q]) return { title: map[q], exact: true };
    let best = null;
    for (const key of Object.keys(map)) {
      const k = normalize(key);
      if (!k) continue;
      const short = k.length <= 2;
      const re = new RegExp("(^| )" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "( |$)");
      if (short && q !== k && !re.test(q)) continue;
      if (q === k || re.test(q)) {
        if (!best || k.length > best.key.length) best = { key: k, title: map[key], exact: q === k };
      }
    }
    return best ? { title: best.title, exact: best.exact } : null;
  }

  function scoreTitle(q, title) {
    const t = normalize(title);
    if (!q || !t) return 0;
    if (t === q) return 1000;
    if (t.startsWith(q)) return 800;
    const words = t.split(" ");
    if (words.some(function (w) { return w === q; })) return 700;
    if (words.some(function (w) { return w.startsWith(q); })) return 600;
    if (t.includes(q)) return 500;
    const qWords = q.split(" ").filter(Boolean);
    if (qWords.length > 1 && qWords.every(function (qw) {
      return words.some(function (w) { return w === qw || w.startsWith(qw); });
    })) return 400;
    return 0;
  }

  function filterItems(query, items, getTitle, synonymMap) {
    const q = normalize(query);
    if (!q) return [];
    getTitle = getTitle || function (x) { return x.t; };
    const syn = resolveSynonym(q, synonymMap);
    const rows = [];
    let bestBase = 0;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const title = getTitle(item);
      const base = scoreTitle(q, title);
      if (base > bestBase) bestBase = base;
      rows.push({ item: item, title: title, base: base, score: base });
    }
    if (syn) {
      const synNorm = normalize(syn.title);
      const boost = syn.exact ? 950 : (bestBase >= 600 ? 550 : 850);
      for (let i = 0; i < rows.length; i++) {
        if (normalize(rows[i].title) === synNorm) rows[i].score = Math.max(rows[i].score, boost);
      }
    }
    return rows
      .filter(function (r) { return r.score > 0; })
      .sort(function (a, b) { return b.score - a.score || a.title.localeCompare(b.title); })
      .map(function (r) { return r.item; });
  }

  function filterRoles(query, occupations) {
    return filterItems(query, occupations, function (o) { return o.t; }, ROLE_SYNONYMS);
  }

  function filterAreas(query, areas) {
    return filterItems(query, areas, function (a) { return a.t; }, AREA_SYNONYMS);
  }

  function topMatch(query, items, getTitle, synonymMap) {
    const list = filterItems(query, items, getTitle, synonymMap);
    return list.length ? list[0] : null;
  }

  function bindTypeahead(opts) {
    const input = opts.input, list = opts.list, empty = opts.empty, button = opts.button;
    const items = opts.items || [];
    const getTitle = opts.getTitle || function (x) { return x.t; };
    const filter = opts.filter;
    const onSelect = opts.onSelect || function () {};
    const onEmpty = opts.onEmpty;
    const emptyMessage = opts.emptyMessage || "No matches";
    const noQueryMessage = opts.noQueryMessage || "Type to search";
    let results = [];
    let active = -1;
    let selected = null;
    let blurTimer = null;

    function hideLists() {
      list.hidden = true;
      list.innerHTML = "";
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      active = -1;
    }

    function showEmpty(msg) {
      hideLists();
      if (empty) {
        empty.hidden = false;
        empty.textContent = msg;
      }
    }

    function hideEmpty() {
      if (empty) {
        empty.hidden = true;
        empty.textContent = "";
      }
    }

    function close() {
      hideLists();
      hideEmpty();
    }

    function move(delta) {
      if (!results.length || list.hidden) return;
      active = (active + delta + results.length) % results.length;
      const els = list.querySelectorAll("[role=option]");
      for (let i = 0; i < els.length; i++) {
        const on = i === active;
        els[i].setAttribute("aria-selected", on ? "true" : "false");
        if (on) {
          input.setAttribute("aria-activedescendant", els[i].id);
          if (typeof els[i].scrollIntoView === "function") els[i].scrollIntoView({ block: "nearest" });
        }
      }
    }

    function render() {
      list.innerHTML = "";
      const frag = document.createDocumentFragment();
      for (let i = 0; i < results.length; i++) {
        const li = document.createElement("li");
        li.id = (input.id || "ta") + "-opt-" + i;
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", "false");
        li.textContent = getTitle(results[i]);
        li.addEventListener("mousedown", function (e) { e.preventDefault(); });
        li.addEventListener("click", (function (item) {
          return function () { select(item); };
        })(results[i]));
        frag.appendChild(li);
      }
      list.appendChild(frag);
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
      active = -1;
    }

    function commit() {
      const q = input.value;
      if (!String(q).trim()) {
        results = [];
        close();
        if (typeof onEmpty === "function") onEmpty();
        else if (empty) showEmpty(noQueryMessage);
        return null;
      }
      results = filter(q, items);
      if (!results.length) {
        showEmpty(emptyMessage);
        return null;
      }
      hideEmpty();
      select(results[0]);
      return results[0];
    }

    function run(pickTop) {
      const q = input.value;
      if (!String(q).trim()) {
        results = [];
        if (pickTop) return commit();
        close();
        if (typeof onEmpty === "function") onEmpty();
        return null;
      }
      results = filter(q, items);
      if (!results.length) {
        showEmpty(emptyMessage);
        return null;
      }
      hideEmpty();
      if (pickTop) {
        select(results[0]);
        return results[0];
      }
      render();
      return results[0];
    }

    function select(item) {
      selected = item;
      input.value = getTitle(item);
      close();
      onSelect(item);
    }

    function setSelected(item) {
      selected = item;
      input.value = item ? getTitle(item) : "";
      close();
    }

    input.addEventListener("input", function () {
      selected = null;
      run(false);
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (list.hidden) run(false);
        move(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (list.hidden) run(false);
        move(-1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (!list.hidden && active >= 0 && results[active]) select(results[active]);
        else commit();
      } else if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    });
    if (button) {
      // Apply on mousedown so a blur from leaving the input cannot swallow the click.
      button.addEventListener("mousedown", function (e) { e.preventDefault(); commit(); });
      button.addEventListener("click", function (e) { e.preventDefault(); commit(); });
    }
    input.addEventListener("search", function () { commit(); });
    input.addEventListener("focus", function () {
      if (blurTimer) clearTimeout(blurTimer);
      if (String(input.value).trim()) run(false);
    });
    input.addEventListener("blur", function () {
      blurTimer = setTimeout(function () {
        hideLists();
        if (empty && empty.textContent === noQueryMessage) hideEmpty();
      }, 150);
    });

    return {
      run: run,
      commit: commit,
      select: select,
      setSelected: setSelected,
      getSelected: function () { return selected; },
      close: close
    };
  }

  return {
    ROLE_SYNONYMS: ROLE_SYNONYMS,
    AREA_SYNONYMS: AREA_SYNONYMS,
    normalize: normalize,
    resolveSynonym: resolveSynonym,
    scoreTitle: scoreTitle,
    filterItems: filterItems,
    filterRoles: filterRoles,
    filterAreas: filterAreas,
    topMatch: topMatch,
    bindTypeahead: bindTypeahead
  };
});
