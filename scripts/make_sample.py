"""Writes OBVIOUSLY FAKE sample data so you can preview the site locally. Real data comes from build_data.py."""
import json, os
os.makedirs("public/data/area", exist_ok=True)
occ=[{"c":"15-1252","t":"Software Developers"},{"c":"13-2011","t":"Accountants and Auditors"},{"c":"41-3021","t":"Insurance Sales Agents"}]
areas=[{"a":"99","t":"United States (national)"},{"a":"33100","t":"Sample Metro A"},{"a":"45300","t":"Sample Metro B"}]
w=lambda m:[m*.6,m*.8,m,m*1.25,m*1.5,m*1.1,1000]
base={"15-1252":100000,"13-2011":70000,"41-3021":60000}
for a,f in (("99",1),("33100",1.1),("45300",.95)):
    json.dump({c:w(b*f) for c,b in base.items()},open(f"public/data/area/{a}.json","w"))
json.dump(occ,open("public/data/occupations.json","w")); json.dump(areas,open("public/data/areas.json","w"))
json.dump({"sample":True,"source":"SAMPLE"},open("public/data/meta.json","w"))
