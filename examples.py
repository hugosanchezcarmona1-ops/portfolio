"""Standalone portfolio examples with invented records. Python 3.9+."""
from pathlib import Path
import sqlite3
import xml.etree.ElementTree as ET


def occupancy():
    db = sqlite3.connect(":memory:")
    try:
        return db.execute(Path(__file__).with_name("occupancy.sql").read_text()).fetchall()
    finally:
        db.close()


def preview(catalog, sku, expected, replacement):
    """Build a review document, never a production import."""
    matches = [title for key, title in catalog if key == sku]
    if len(matches) != 1 or matches[0] != expected:
        raise ValueError("Missing, ambiguous or outdated record")
    if not replacement.strip() or replacement == expected:
        raise ValueError("Empty or unchanged title")
    root = ET.Element("preview", sku=sku)
    ET.SubElement(root, "before").text = expected
    ET.SubElement(root, "after").text = replacement
    return ET.tostring(root, encoding="unicode")


def evaluate(cases, k):
    """One relevant document per query. Missing hits contribute zero."""
    if k < 1 or not cases:
        raise ValueError("Expected queries and a positive cutoff")
    hits = 0
    reciprocal = 0.0
    for target, ranking in cases:
        if target in ranking[:k]:
            hits += 1
            reciprocal += 1 / (ranking.index(target) + 1)
    return hits / len(cases), reciprocal / len(cases)


if __name__ == "__main__":
    print("Chair | busy min | free min | %")
    for row in occupancy():
        print(*row, sep=" | ")
    print(preview([("P01", "Linen")], "P01", "Linen", "Linen & cotton"))
    queries = [("returns", ["returns", "faq"]), ("delivery", ["faq", "delivery"]),
               ("sizes", ["faq", "returns", "sizes"])]
    for cutoff in (1, 2, 3):
        recall, mrr = evaluate(queries, cutoff)
        print(f"k={cutoff}  Recall={recall:.2%}  MRR={mrr:.3f}")
