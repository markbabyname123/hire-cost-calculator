# Backlink plan: hirecostcalculator.com

Prepared Dec 1, 2026 (ET). Free tactics only, USA audience, no LinkedIn or Facebook, nothing emailed, nothing posted publicly. Everything below is a plan or a draft until Daniel says go.

## 1. What the site is (facts read from the live site and repo)

Cost of Hire & Salary Calculator by Role and City, at https://hirecostcalculator.com/ . It is a free, static, U.S.-only website operated by DRV Staffing.

- Visitors pick a U.S. role and a metro area (typeahead search), plus a pay position: 25th percentile, median, 75th percentile or 90th percentile.
- It shows annual wage ranges (10th, 25th, median, 75th, 90th percentile and mean) from U.S. Bureau of Labor Statistics OEWS data, May 2025 release. The data covers 281 occupations and 394 areas (national plus metro areas).
- An editable "hiring-cost assumptions" panel (labeled "not BLS data") estimates the cost of an in-house search versus an agency search. Defaults include a 25 percent agency fee, 30 percent benefits and payroll load, HR and manager hours, job ad cost, onboarding, vacant days and lost productivity. Visitors can change every default.
- 281 static role pages (for example /role/lawyers-23-1011.html) show the national median, the 25th to 75th percentile range, and a table of the 15 largest metros for that role, with a link back to the calculator.
- Limits: U.S. roles and metros only. If BLS does not publish a role for a metro, the tool shows national wages instead and says so. Wages at the BLS top-code are shown with a plus sign. Wages exclude bonuses, equity and benefits. Estimates are informational, not legal or financial advice. The calculator needs JavaScript (role pages work without it).
- It also has a "Talk to a recruiter" form (name, work email, optional company and phone, consent checkbox). The site does not claim any user numbers, ratings or awards, and none should be claimed in submissions.
- Source code: https://github.com/markbabyname123/hire-cost-calculator (public). Live site publishes from the gh-pages branch.

Honest pitch angle: a free, no-login, BLS-sourced salary and cost-to-hire tool with a transparent, editable model, plus a page per role. Disclose that DRV Staffing operates it and that it has an optional recruiter contact form. Several directories below reject or discount tools that act as lead generators, so describe it plainly.

Competing free tools already exist (for example Auris, Netchex, Andvaris, Ravio and Playroll), so expect some rejections. Do not claim "first" or "best".

## 2. Technical SEO status (checked Dec 1, 2026)

| Item | Status |
|---|---|
| sitemap.xml | Present, 283 URLs (home, privacy, 281 role pages) |
| robots.txt | Present, allows all, points at the sitemap |
| Canonical | Present on home, privacy and role pages |
| Title and meta description | Present on all pages checked |
| Structured data | Was missing. Added WebApplication JSON-LD on the home page (free, U.S. audience, publisher DRV Staffing). Committed to main and published to gh-pages. |
| GitHub repo homepage and topics | Set: homepage https://hirecostcalculator.com/ ; topics hiring, cost-of-hire, salary-calculator, hr-tools, recruiting, bls, oews, calculator |
| Google Search Console | Property https://hirecostcalculator.com/ was added to the connected Google account but is UNVERIFIED, so the sitemap cannot be submitted yet (403). The site already serves a Google HTML verification file, but it belongs to a different token than this account. Needs a browser step: in Search Console, verify via DNS TXT in Cloudflare (best, covers the whole domain), then submit https://hirecostcalculator.com/sitemap.xml . |
| Bing Webmaster Tools | Needs browser. Import from Google Search Console after it is verified, or verify by DNS TXT. Then submit the sitemap. |
| Not done (optional, small) | No Open Graph or Twitter card tags, and no About or methodology page. A short methodology page would help directory reviewers and give pitches something to link. |

## 3. Targets (about 25, all free; verified Dec 1, 2026)

"Verified" means the page loaded and the free path is stated on the page or in a search snippet of the vendor's own page. Items marked bot-blocked returned 403 to automated fetch and need a browser check. "Browser" means a human or browser step is required. Link type is stated where the directory says so.

### A. Best fit, do first

| # | Target | URL | Method | Free? / link | Pitch |
|---|---|---|---|---|---|
| 1 | Indie Hackers product page | https://www.indiehackers.com/products | Browser: sign in with the box Google account, Add a product | Free (loaded 200; same flow already used for Startup Jobs USA) | Free, no-login U.S. salary and cost-of-hire calculator on BLS OEWS data. No revenue or user claims. |
| 2 | TA Tech Finder | https://tatechfinder.com/for-vendors | Browser: "List your tool" form | Free basic listing, listed within 48 hours of verification (vendor page) | Cost-per-hire and salary benchmarking tool for U.S. hiring teams. Maps to "how much will this hire cost" hiring challenges. |
| 3 | HRStack | https://hrstack.tech/submit | Browser: form (loaded; 429 to bots at times) | "Listings are free and rankings are never for sale" (page). Listing auto-publishes, then a questionnaire is emailed | HR product listing, country US, category recruiting. Fit is partial since it is not an HRIS, so pick the closest category honestly. |
| 4 | The Free Tools Directory | https://thefreetoolsdirectory.com/submit | Browser: short form | Free, reviewed by their team (page and their calculators post) | Free browser-based calculator, no signup, category calculators or business. |
| 5 | Launching Next | https://www.launchingnext.com/submit/ | Browser: form (name, URL, headline, description) | Free; a 99 dollar fast-track upgrade is optional and must be declined | Choose "A side project" or "A bootstrapped startup" honestly. Marketing spend answer: 0 dollars. |

### B. Tool and startup directories

| # | Target | URL | Method | Free? / link | Pitch |
|---|---|---|---|---|---|
| 6 | SaaSHub | https://www.saashub.com/services/submit | Browser form | Free, manual approval. The page says AI agents should tell the human to submit it themselves, so Daniel (or a browser step he approves) should do this, not a script. Needs competitors listed and an email on the product domain for the verified badge. Rejects free subdomains (ours is a custom domain, fine) | Same one-line description. List competitors honestly. |
| 7 | Product Hunt | https://www.producthunt.com/ | Browser (bot-blocked 403) | Free. A launch is a public post under Daniel's name, so needs his OK and text approval | Draft in section 5. Low priority: crowded and the tool is simple. |
| 8 | AlternativeTo | https://alternativeto.net/ | Browser (bot-blocked 403): sign up, verify email, "Suggest new application" | Free, community moderated. A third-party check (Nov 30, 2026) says they decline simple online tools and the free queue is very slow. Parent report: earlier AlternativeTo attempt for Startup Jobs USA is waiting on an email confirmation | Low odds. Only if the account is already confirmed. Frame as alternative to paid salary benchmarking tools. |
| 9 | Startup Stash free application | https://startupstash.com/get-listed/ | Browser: "Apply for a free listing" | Free option exists but can take weeks. Paid plans (299 dollars and up) must be declined | Short one-liner. |
| 10 | dirtool | https://dirtool.com/ | Browser form | Free listing, hand reviewed, nofollow link (page). Paid boost must be declined | Free U.S. cost-of-hire calculator. Nofollow, so low SEO value but discoverability. |
| 11 | TinyLaunch | https://www.tinylaunch.com/ | Browser launch | Free launch; dofollow only if a TinyLaunch badge link is embedded on our site. Do NOT add the badge (reciprocal link). Take the free listing as is | Category: HR and Recruitment or Startup and Small Business. |
| 12 | OpenHunts | https://openhunts.com/ | Browser (sign in with Google or GitHub) | Has a pricing page, so confirm a free launch tier. Stop if payment is required | Business Tools category. |
| 13 | Peerlist project | https://peerlist.io/ | Browser, sign in with GitHub or Google | Free profile and project posts (home page loaded). Confirm no payment | Showcase the build: BLS OEWS data, static site. |
| 14 | SideProjectors showcase | https://www.sideprojectors.com/ | Browser: create account, submit as a showcase (not for sale) | FAQ says basic submission and browsing are free. Reviewed before approval | Showcase listing. Do not list it for sale. |

### C. Calculator and free-tool directories

| # | Target | URL | Method | Free? / link | Pitch |
|---|---|---|---|---|---|
| 15 | Ultimate Free Tools | https://ultimatefreetools.com/ | Browser, "Submit a tool" page (site bot-blocked 403) | Free, editor reviewed (site FAQ). Sponsored slots exist but are labelled | Free tool, finish the job with no signup. The recruiter form is optional, say so. |
| 16 | weblist.dev | https://weblist.dev/submit/ | Browser form | Free, no account, hand reviewed within about a week (page) | Free tool one-liner. |
| 17 | sitea.biz calculator directory | https://sitea.biz/submit | Browser form (email contact on page) | Free, no renewal. Their rules say "not a lead generator" and they remove calculators that become lead forms. Our recruiter form likely counts against us. Only submit if Daniel accepts a likely decline | Describe the formula and steps shown. Be upfront about the optional recruiter form. |

### D. HR and recruiting resource lists (GitHub pull requests; public action, needs Daniel's OK before opening)

| # | Target | URL | Method | Free? / link | Pitch |
|---|---|---|---|---|---|
| 18 | Sjamilla/awesome-recruitment | https://github.com/Sjamilla/awesome-recruitment | Pull request following CONTRIBUTING.md (name, https link, one-line description ending in a period) | Free. Repo is small (0 stars), so low value, but legitimate | One line: Free U.S. salary and cost-of-hire calculator using BLS OEWS wages. |
| 19 | Ninjahire/awesome-recruiter-tools | https://github.com/Ninjahire/awesome-recruiter-tools | Pull request into the Recruiting Analytics and Reporting section | Free, accepts PRs. The list is run by a vendor, so keep the entry plain | Same one line. |
| 20 | alianov/awesome-hr | https://github.com/alianov/awesome-hr | Pull request after reading CONTRIBUTING.md | Free but the list says it avoids vendor pay-to-play and wants directly useful, authoritative tools. A methodology page would help. Likely decline for now | Defer until a methodology page exists. |

### E. Communities (draft text only; every one is a public post, needs Daniel's OK and a check of each community's self-promotion rules first)

| # | Target | URL | Method | Notes |
|---|---|---|---|---|
| 21 | Show HN | https://news.ycombinator.com/showhn.html | Browser post by Daniel's account | Free, allowed for tools people can try. Links are nofollow, value is traffic and discovery. Draft in section 5. |
| 22 | r/SideProject | https://www.reddit.com/r/SideProject/ | Reddit post | Reddit blocks bots (403). Read sidebar rules first. Link value is nofollow |
| 23 | r/smallbusiness | https://www.reddit.com/r/smallbusiness/ | Reddit post | Strict self-promotion rules. Safer to answer real "what does a hire cost" questions than to post a link. Needs a rules check |
| 24 | dev.to article | https://dev.to/ | Write an article, for example "How I built a salary and cost-of-hire calculator from BLS OEWS data" | Free, links in dev.to posts are followed unless the post is flagged. Technical angle (data pipeline, static site, top-code handling) not a sales pitch |
| 25 | Hashnode article | https://hashnode.com/ | Same article with a canonical link back to the original, or a different angle | Free. Do not duplicate content without a canonical |
| 26 | X and Bluesky | https://bsky.app/ | Single post each | Nofollow. Low value, only if Daniel wants it. Draft in section 5 |

### Skipped on purpose

- BetaList: submission now ends at a paid plan.
- Uneed: launch costs 39.99 dollars (15 dollars relaunch), so paid.
- Startup Stash paid plans, SourceForge paid plans, dirtool boost, Launching Next fast-track.
- Capterra, GetApp, Software Advice and G2: free profile has no link to the website, requires packaged software with a trial or demo, and the signup validates through LinkedIn or a business email. Poor fit.
- SourcrLab: free, but it asks for its badge on our site, which is a reciprocal link.
- free-recruiting-software.com: open-source ATS software only.
- The AI Recruiting Tools List: AI tools only, not ours.
- DevHunt: developer tools only.
- Link exchanges, guest-post marketplaces, directory blasts, private blog networks: not allowed.

## 4. Order of work

1. Verify the domain in Search Console through a Cloudflare DNS TXT record, then submit the sitemap. Then import to Bing Webmaster and submit the sitemap there (browser step).
2. Add a short methodology page (what BLS OEWS is, May 2025 vintage, which numbers are editable assumptions, limits). Small safe change, and it helps every submission below (needs a deploy via gh-pages).
3. Browser submissions in this order: Indie Hackers, TA Tech Finder, HRStack, The Free Tools Directory, Launching Next, then the rest of B and C.
4. With Daniel's OK only: the GitHub pull requests and the community posts.

Reusable submission text (use as given, no invented stats):

- Name: Cost of Hire & Salary Calculator
- Tagline (under 60 characters): Free U.S. salary and cost-of-hire calculator
- Short description: Pick a U.S. role and metro area to see salary ranges from Bureau of Labor Statistics OEWS data, then estimate what an in-house or agency hire could cost using assumptions you can edit. Free, no login, U.S. only. Operated by DRV Staffing.
- Category: HR, recruiting, business calculators
- Audience: U.S. small business owners, hiring managers, recruiters

## 5. Draft text (not posted, not sent)

Show HN title: Show HN: Free U.S. salary and cost-of-hire calculator on BLS wage data

Show HN first comment: I built a free calculator that takes a U.S. role and metro area, shows wage percentiles from the BLS OEWS May 2025 release, and estimates an in-house versus agency cost of hire. The cost assumptions (agency fee, benefits load, hours, vacancy days) are defaults you can edit, and they are not BLS data. It covers U.S. roles and metros only, and where BLS does not publish a role for a metro it falls back to national wages and says so. There are also static pages for 281 roles. It is operated by DRV Staffing and has an optional contact form. Feedback welcome on what is wrong or missing. Link: https://hirecostcalculator.com/

Reddit (r/SideProject) title: I made a free salary and cost-of-hire calculator using BLS data (U.S. only)
Body: Pick a role and metro, see wage percentiles from BLS OEWS, and tweak the hiring cost assumptions yourself. No login. It runs on public data and the source is public. I would like to hear what a small business would want it to show that it does not. Operated by DRV Staffing, so there is an optional recruiter form you can ignore. https://hirecostcalculator.com/

X or Bluesky: Free U.S. salary and cost-of-hire calculator. Pick a role and metro, see BLS wage percentiles, edit the cost assumptions yourself. No login. https://hirecostcalculator.com/

Product Hunt tagline: Free U.S. salary and cost-of-hire calculator
Product Hunt description: Role and metro wage ranges from BLS OEWS data plus an editable estimate of in-house versus agency hiring cost. U.S. only. Free, no login.

dev.to outline: (1) why OEWS, what it publishes and what it does not, (2) building 281 static role pages from the OEWS workbooks, (3) top-coded wages and metros with missing roles, (4) keeping cost assumptions separate from BLS data, (5) link to the live tool and the public repo.

## 6. Outreach drafts (files only, nothing sent)

See outreach-drafts/ in this folder (3 drafts, no recipients filled in).
