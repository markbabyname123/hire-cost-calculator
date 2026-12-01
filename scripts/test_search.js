#!/usr/bin/env node
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const root = path.join(__dirname, "..");
const Search = require(path.join(root, "public/search.js"));
const occ = JSON.parse(fs.readFileSync(path.join(root, "public/data/occupations.json"), "utf8"));
const areas = JSON.parse(fs.readFileSync(path.join(root, "public/data/areas.json"), "utf8"));

const titles = new Set(occ.map(o => o.t));
const areaTitles = new Set(areas.map(a => a.t));

function topRole(q) {
  const list = Search.filterRoles(q, occ);
  assert(list.length, `expected role matches for ${JSON.stringify(q)}`);
  return list[0].t;
}
function topArea(q) {
  const list = Search.filterAreas(q, areas);
  assert(list.length, `expected area matches for ${JSON.stringify(q)}`);
  return list[0].t;
}

// Every synonym must point at a title that exists in this site's data.
for (const [key, title] of Object.entries(Search.ROLE_SYNONYMS)) {
  assert(titles.has(title), `role synonym ${JSON.stringify(key)} maps to missing title ${JSON.stringify(title)}`);
}
for (const [key, title] of Object.entries(Search.AREA_SYNONYMS)) {
  assert(areaTitles.has(title), `area synonym ${JSON.stringify(key)} maps to missing title ${JSON.stringify(title)}`);
}

assert.strictEqual(occ.length, 281, "expected 281 roles");
assert.strictEqual(areas.filter(a => a.a !== "99").length, 393, "expected 393 metros");
assert.ok(areas.some(a => a.a === "99" && a.t === "United States (national)"));

assert.strictEqual(topRole("attorney"), "Lawyers");
assert.strictEqual(topRole("Attorney"), "Lawyers");
assert.strictEqual(topRole("ATTORNEY"), "Lawyers");
assert.strictEqual(topRole("lawyer"), "Lawyers");
assert.strictEqual(topRole("lawyers"), "Lawyers");
assert.strictEqual(topRole("personal injury attorney"), "Lawyers");
assert.strictEqual(topRole("paralegal"), "Paralegals and Legal Assistants");
assert.strictEqual(topRole("Paralegal"), "Paralegals and Legal Assistants");
assert.strictEqual(topRole("legal assistant"), "Paralegals and Legal Assistants");
assert.strictEqual(topRole("legal assistants"), "Paralegals and Legal Assistants");
assert.strictEqual(topRole("judge"), "Judges, Magistrate Judges, and Magistrates");
assert.strictEqual(topRole("legal secretary"), "Legal Secretaries and Administrative Assistants");
assert.strictEqual(topRole("recruiter"), "Human Resources Specialists");
assert.strictEqual(topRole("headhunter"), "Human Resources Specialists");
assert.strictEqual(topRole("nurse"), "Registered Nurses");
assert.strictEqual(topRole("RN"), "Registered Nurses");
assert.strictEqual(topRole("nurse practitioner"), "Nurse Practitioners");
assert.strictEqual(topRole("programmer"), "Software Developers");
assert.strictEqual(topRole("dev"), "Software Developers");
assert.strictEqual(topRole("software engineer"), "Software Developers");
assert.strictEqual(topRole("accountant"), "Accountants and Auditors");

// Substring / word match still works for official titles
assert.strictEqual(topRole("software developers"), "Software Developers");
assert.ok(Search.filterRoles("engineer", occ).some(o => o.t === "Civil Engineers"));
assert.ok(Search.filterRoles("engineer", occ)[0].t !== "Software Developers",
  "bare 'engineer' should not force Software Developers over other engineer titles");

assert.strictEqual(Search.filterRoles("zzzz-not-a-role", occ).length, 0);
assert.strictEqual(Search.filterRoles("", occ).length, 0);

assert.strictEqual(topArea("united states"), "United States (national)");
assert.strictEqual(topArea("nyc"), "New York-Newark-Jersey City, NY-NJ");
assert.strictEqual(topArea("dallas"), "Dallas-Fort Worth-Arlington, TX");

function lawyerCode() { return occ.find(o => o.t === "Lawyers").c; }
function paraCode() { return occ.find(o => o.t === "Paralegals and Legal Assistants").c; }
console.log("BLS title for attorney:", "Lawyers", lawyerCode());
console.log("BLS title for paralegal:", "Paralegals and Legal Assistants", paraCode());
console.log("search matching tests passed");

async function runJsdom() {
  let JSDOM;
  const candidates = [
    "/tmp/hc-jsdom/node_modules/jsdom",
    path.join(root, "node_modules/jsdom")
  ];
  for (const c of candidates) {
    try { JSDOM = require(c).JSDOM; break; } catch (e) { /* try next */ }
  }
  if (!JSDOM) {
    console.log("jsdom not installed; skipping DOM tests");
    return;
  }

  const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
  const searchSrc = fs.readFileSync(path.join(root, "public/search.js"), "utf8");
  const configSrc = fs.readFileSync(path.join(root, "public/config.js"), "utf8");
  const appSrc = fs.readFileSync(path.join(root, "public/app.js"), "utf8");
  const publicDir = path.join(root, "public");

  const virtualConsole = new (require(candidates.find(c => { try { require(c); return true; } catch { return false; } })).VirtualConsole ||
    function () { return { sendTo: () => {} }; })();

  const dom = new JSDOM(html, {
    url: "https://hirecostcalculator.com/",
    runScripts: "outside-only",
    pretendToBeVisual: true
  });
  const { window } = dom;
  window.fetch = async function (url) {
    const rel = String(url).replace(/^\.\//, "").replace(/^https:\/\/hirecostcalculator\.com\//, "").replace(/^https:\/\/markbabyname123\.github\.io\/hire-cost-calculator\//, "");
    const file = path.join(publicDir, rel);
    if (!fs.existsSync(file)) return { ok: false, status: 404, json: async () => ({}) };
    const body = fs.readFileSync(file, "utf8");
    return { ok: true, status: 200, json: async () => JSON.parse(body) };
  };

  window.eval(configSrc);
  window.eval(searchSrc);
  window.eval(appSrc);
  // init is async (fetch). Give it a tick.
  await new Promise(r => setTimeout(r, 50));
  for (let i = 0; i < 20; i++) {
    if (window.document.getElementById("role").value) break;
    await new Promise(r => setTimeout(r, 25));
  }

  const doc = window.document;
  const role = doc.getElementById("role");
  const list = doc.getElementById("role-list");
  const empty = doc.getElementById("role-empty");
  const btn = doc.getElementById("role-search");
  assert(role, "role input missing");
  assert(btn, "Search button missing");

  role.value = "attorney";
  role.dispatchEvent(new window.Event("input", { bubbles: true }));
  assert.equal(list.hidden, false, "dropdown should open for attorney");
  const options = [...list.querySelectorAll("[role=option]")];
  assert.ok(options.length >= 1, "expected attorney results");
  assert.equal(options[0].textContent, "Lawyers");

  role.dispatchEvent(new window.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
  assert.equal(options[0].getAttribute("aria-selected"), "true");
  role.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
  assert.equal(role.value, "Lawyers");
  assert.equal(list.hidden, true);

  role.value = "paralegal";
  role.dispatchEvent(new window.Event("input", { bubbles: true }));
  btn.click();
  assert.equal(role.value, "Paralegals and Legal Assistants");

  role.value = "zzzz-not-a-role";
  role.dispatchEvent(new window.Event("input", { bubbles: true }));
  assert.equal(empty.hidden, false);
  assert.equal(empty.textContent, "No matching role");

  async function waitFor(label, fn) {
    for (let i = 0; i < 40; i++) {
      if (fn()) return;
      await new Promise(r => setTimeout(r, 25));
    }
    throw new Error("timeout waiting for " + label + " (last: " + fn() + ")");
  }

  // Role Search should apply the top match and refresh the results heading
  role.value = "attorney";
  role.dispatchEvent(new window.Event("input", { bubbles: true }));
  btn.click();
  assert.equal(role.value, "Lawyers");
  await waitFor("lawyers heading", () => (doc.getElementById("hdr").textContent || "").startsWith("Lawyers in "));

  const metro = doc.getElementById("metro");
  const area = doc.getElementById("area");
  const metroEmpty = doc.getElementById("metro-empty");
  const hdr = doc.getElementById("hdr");
  assert.equal(metro.value, "United States (national)");
  assert.equal(area.value, "99");
  await waitFor("national lawyers heading", () => hdr.textContent === "Lawyers in United States (national)");

  // Search button applies the best metro match and updates the heading
  metro.value = "Chicago";
  metro.dispatchEvent(new window.Event("input", { bubbles: true }));
  doc.getElementById("metro-search").dispatchEvent(new window.MouseEvent("mousedown", { bubbles: true, cancelable: true }));
  assert.equal(metro.value, "Chicago-Naperville-Elgin, IL-IN");
  assert.equal(area.value, "16980");
  await waitFor("chicago heading", () => hdr.textContent === "Lawyers in Chicago-Naperville-Elgin, IL-IN");

  // Enter does the same
  metro.value = "dallas";
  metro.dispatchEvent(new window.Event("input", { bubbles: true }));
  metro.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
  assert.equal(metro.value, "Dallas-Fort Worth-Arlington, TX");
  assert.equal(area.value, "19100");
  await waitFor("dallas heading", () => hdr.textContent === "Lawyers in Dallas-Fort Worth-Arlington, TX");

  // No match keeps the previous metro and shows a friendly message
  metro.value = "zzzz-not-a-metro";
  metro.dispatchEvent(new window.Event("input", { bubbles: true }));
  doc.getElementById("metro-search").click();
  assert.equal(metroEmpty.hidden, false);
  assert.equal(metroEmpty.textContent, "No matching metro area");
  assert.equal(area.value, "19100");
  assert.equal(hdr.textContent, "Lawyers in Dallas-Fort Worth-Arlington, TX");

  // Clearing the metro field returns to national and updates the heading
  metro.value = "";
  metro.dispatchEvent(new window.Event("input", { bubbles: true }));
  assert.equal(area.value, "99");
  assert.equal(metro.value, "United States (national)");
  await waitFor("cleared to national", () => hdr.textContent === "Lawyers in United States (national)");

  // Form payload fields exist and Formspree endpoint is set
  assert.equal(window.CONFIG.FORM_ENDPOINT, "https://formspree.io/f/xwlogeyq");
  assert.equal(window.CONFIG.EMAIL, "daniel@drvstaffing.com");
  const form = doc.getElementById("lead");
  assert(form.querySelector("[name=role]"));
  assert(form.querySelector("[name=metro]"));
  assert(form.querySelector("[name=estimate]"));
  assert(form.querySelector("[name=name]"));
  assert(form.querySelector("[name=email]"));
  assert(form.querySelector("[name=message]"));
  assert(form.querySelector("[name=consent]"));

  console.log("jsdom typeahead and form field tests passed");
}

runJsdom().then(() => {
  console.log("all tests passed");
}).catch(err => {
  console.error(err);
  process.exit(1);
});
