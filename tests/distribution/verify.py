"""Independent SQLite oracle for the bundled two-export scenario."""
import csv
import json
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "public" / "distribution-fixtures"
db = sqlite3.connect(":memory:")
for table in ("management", "finance"):
    db.execute(f"""CREATE TABLE {table} (
        id TEXT PRIMARY KEY, date TEXT, type TEXT, related TEXT, sku TEXT,
        product TEXT, category TEXT, customer TEXT, channel TEXT, qty INTEGER,
        gross INTEGER, discount INTEGER, net INTEGER, cogs INTEGER)""")
    with (ROOT / f"{table}.csv").open(encoding="utf-8", newline="") as file:
        db.executemany(f"INSERT INTO {table} VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                       list(csv.reader(file))[1:])
    assert not db.execute(f"SELECT id FROM {table} WHERE type != 'control' AND net != gross-discount").fetchall()

def totals(net, cogs):
    return dict(net=net, cogs=cogs, margin=net-cogs, rate=(net-cogs)*100/net if net else None)

def get_totals(table, category, channel):
    row = db.execute(f"""SELECT COALESCE(SUM(net),0), COALESCE(SUM(cogs),0)
                         FROM {table} WHERE type != 'control' AND (?='' OR category=?)
                         AND (?='' OR channel=?)""", (category,category,channel,channel)).fetchone()
    return totals(*row)

def scenario(category, channel):
    reported = get_totals("management", category, channel)
    reconciled = get_totals("finance", category, channel)
    mismatches = db.execute("""WITH combined AS (
        SELECT id,category,channel,net,cogs FROM finance WHERE type != 'control'
        UNION ALL SELECT id,category,channel,-net,-cogs FROM management )
        SELECT id,SUM(net),SUM(cogs),SUM(net-cogs) FROM combined
        WHERE (?='' OR category=?) AND (?='' OR channel=?)
        GROUP BY id HAVING SUM(net)!=0 OR SUM(cogs)!=0
        ORDER BY ABS(SUM(net-cogs)) DESC,id""",
        (category,category,channel,channel)).fetchall()
    assert reported["margin"]+sum(x[3] for x in mismatches) == reconciled["margin"]
    return dict(category=category,channel=channel,reported=reported,reconciled=reconciled,
                exceptions=[dict(id=x[0],net=x[1],cogs=x[2],impact=x[3]) for x in mismatches])

cats = [""] + [x[0] for x in db.execute("SELECT DISTINCT category FROM management ORDER BY 1")]
channels = [""] + [x[0] for x in db.execute("SELECT DISTINCT channel FROM management ORDER BY 1")]
cases = [scenario(a,b) for a in cats for b in channels]
control = totals(*db.execute("SELECT net,cogs FROM finance WHERE type='control'").fetchone())
assert control == cases[0]["reconciled"]
assert (cases[0]["reported"]["net"], cases[0]["reported"]["cogs"], control["net"], control["cogs"]) == (1000000,880000,992500,884000)
assert [(x["id"],x["impact"]) for x in cases[0]["exceptions"]] == [("CRN-108",-7500),("INV-105",-4000)]
print(json.dumps(dict(control=control,cases=cases), ensure_ascii=False))
