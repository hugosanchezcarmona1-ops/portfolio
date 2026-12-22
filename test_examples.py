from unittest import TestCase
from xml.etree.ElementTree import fromstring

from examples import evaluate, occupancy, preview


class PortfolioTests(TestCase):
    def test_nested_overlapping_clipped_and_cancelled(self):
        self.assertEqual(occupancy(), [("A", 105, 15, 87.5), ("B", 0, 120, 0.0)])

    def test_escape_xml(self):
        xml = preview([("A", "Old")], "A", "Old", "<New> & more")
        self.assertEqual(fromstring(xml).findtext("after"), "<New> & more")

    def test_refuse_unsafe_changes(self):
        for rows in ([], [("A", "Other")], [("A", "Old")] * 2):
            with self.assertRaises(ValueError):
                preview(rows, "A", "Old", "New")

    def test_rank_and_miss(self):
        self.assertEqual(evaluate([("A", ["B", "A"]), ("B", [])], 2), (0.5, 0.25))

    def test_cutoff(self):
        self.assertEqual(evaluate([("A", ["B", "A"])], 1), (0, 0))
