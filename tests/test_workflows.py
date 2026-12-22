import json
import shutil
import sqlite3
import subprocess
import sys
import unittest
from pathlib import Path
from xml.etree import ElementTree as ET

from campaign import compile_brief
from examples import evaluate

ROOT = Path(__file__).resolve().parents[1]


class PortfolioWorkflows(unittest.TestCase):
    def test_cli_rejects_bad_reference_without_partial_xml(self):
        import tempfile

        with tempfile.TemporaryDirectory() as directory:
            brief = Path(directory) / "bad.txt"
            brief.write_text("# A\n> B\n@ NOPE", encoding="utf-8")
            run = subprocess.run(
                [sys.executable, ROOT / "campaign.py", brief],
                capture_output=True,
                check=False,
            )
            self.assertEqual((run.returncode, run.stdout), (2, b""))
            self.assertIn(b"Line 3", run.stderr)

    def test_validate_order_and_completeness(self):
        for brief in ("", "> text", "# A\n@ P01", "# A\n> B", "# C\n> D\n@ P02\n@ P02"):
            with self.subTest(brief=brief), self.assertRaises(ValueError):
                compile_brief(brief, "en")

    def test_sql_matches_interval_fixture_across_16_subsets(self):
        template = (ROOT / "occupancy.sql").read_text()
        start = template.index("bookings(")
        end = template.index("clipped AS")
        statement = (
            template[:start] + "bookings AS (SELECT * FROM entries),\n" + template[end:]
        )
        db = sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        db.execute("CREATE TABLE entries(chair,starts,ends,state)")
        for mask in range(16):
            db.execute("DELETE FROM entries")
            minutes = set()
            bookings = [(525, 585), (550, 560), (570, 615), (630, 690)]
            for i, (a, b) in enumerate(bookings):
                if mask & (1 << i):
                    db.execute(
                        "INSERT INTO entries VALUES ('A',?,?,'confirmed')", (a, b)
                    )
                    minutes.update(range(max(a, 540), min(b, 660)))
            db.execute("INSERT INTO entries VALUES ('B',540,660,'cancelled')")
            a, b = db.execute(statement).fetchall()
            self.assertEqual(a[1:3], (len(minutes), 120 - len(minutes)))
            self.assertEqual(b[1:3], (0, 120))

    @unittest.skipUnless(
        shutil.which("node"), "Node required for a cross-runtime check"
    )
    def test_python_and_browser_compile_equivalent_trees(self):
        briefs = [
            (ROOT / "research/brief.txt").read_text(encoding="utf-8"),
            "# Una página\n> <texto> & 'más'\n@ P02",
        ]
        for brief in briefs:
            compiled = subprocess.check_output(
                [
                    "node",
                    "--input-type=module",
                    "-e",
                    (
                        "import {compileBrief} from './docs/js/catalog.mjs';"
                        "console.log(compileBrief(process.argv[1],'es').xml)"
                    ),
                    brief,
                ],
                cwd=ROOT,
            )

            def elements(raw):
                return [
                    (item.tag, item.attrib, (item.text or "").strip())
                    for item in ET.fromstring(raw).iter()
                ]

            self.assertEqual(elements(compiled), elements(compile_brief(brief, "es")))

    def test_semantic_results_independently_recomputed(self):
        fixture = json.loads(
            (ROOT / "docs/data/library.json").read_text(encoding="utf-8")
        )
        scores = json.loads((ROOT / "docs/data/cosines.json").read_text())["scores"][
            "es-es"
        ]
        ids = [row[0] for row in fixture["documents"]]
        queries = [
            (q[1], [key for _, key in sorted(zip(row, ids), key=lambda pair: -pair[0])])
            for q, row in zip(fixture["queries"], scores)
        ]
        recall, mrr = evaluate(queries, 3)
        self.assertAlmostEqual(recall, 23 / 24)
        self.assertEqual(round(mrr, 4), 0.8403)
