"""Standalone portfolio examples with invented records. Python 3.9+."""

import json
import sqlite3
import xml.etree.ElementTree as ET
from pathlib import Path


def occupancy():
    db = sqlite3.connect(":memory:")
    try:
        return db.execute(
            Path(__file__).with_name("occupancy.sql").read_text()
        ).fetchall()
    finally:
        db.close()


def preview(catalog, sku, expected, replacement):
    """Build a review document, never a production import."""
    matches = [title for key, title in catalog if key == sku]
    if len(matches) != 1 or matches[0] != expected:
        raise ValueError("Missing, ambiguous or outdated record")
    replacement = replacement.strip()
    if not replacement or replacement == expected:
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
    folder = Path(__file__).parent / "docs" / "data"
    corpus = json.loads((folder / "library.json").read_text(encoding="utf-8"))
    scores = json.loads((folder / "cosines.json").read_text())["scores"]["es-es"]
    ids = [row[0] for row in corpus["documents"]]
    queries = [
        (query[1], [key for _, key in sorted(zip(row, ids), key=lambda pair: -pair[0])])
        for query, row in zip(corpus["queries"], scores)
    ]
    print("MiniLM retrieval · Spanish queries and passages")
    for cutoff in (1, 3, 5):
        recall, mrr = evaluate(queries, cutoff)
        print(f"k={cutoff}  Recall={recall:.2%}  MRR={mrr:.3f}")
