# Cost-of-Hire & Salary Calculator

Free U.S. static site: BLS OEWS wage data, an editable hiring-cost model, and a "talk to a recruiter" lead form.

Live site: https://markbabyname123.github.io/hire-cost-calculator/

## Notes
- Wage ranges come from the U.S. Bureau of Labor Statistics Occupational Employment and Wage Statistics (OEWS) program.
- Hiring-cost figures (agency fee, HR time, ads, onboarding, vacancy cost, and similar inputs) are editable estimates, not BLS data. The default agency fee is 25% (standard agency fee); visitors can change it.
- The lead form posts to Formspree and is delivered to daniel@drvstaffing.com. If that request fails, the form falls back to a mailto link.
- Role and metro fields use typeahead search. Everyday names such as attorney, paralegal, recruiter, nurse, and software engineer are mapped to official BLS titles when those titles exist in the data.
- If BLS blocks an automated download, save the official May OEWS zips from https://www.bls.gov/oes/tables.htm as data/oesmYYnat.zip and data/oesmYYma.zip (national and metro; the metro zip does not include national estimates) and re-run `python scripts/build_data.py`.
- A combined data/oesm.zip is also accepted if you pack both workbooks into one archive.

## Local production build
    SITE_URL=https://markbabyname123.github.io/hire-cost-calculator python scripts/build_data.py
    python -m http.server -d public

## Local preview with obviously fake sample data (do not publish)
    python scripts/make_sample.py && python -m http.server -d public
