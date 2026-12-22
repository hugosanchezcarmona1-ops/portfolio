import json
import sqlite3
import unittest

from inbox import FIXTURE, SCHEMA, SUMMARY, ingest


class InboxTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.execute(SCHEMA)
        self.batch = json.loads(FIXTURE.read_text(encoding="utf-8"))

    def test_replay_does_not_create_new_contacts(self):
        self.assertEqual(ingest(self.db, self.batch), 5)
        self.assertEqual(ingest(self.db, self.batch), 0)
        contacts = self.db.execute(SUMMARY).fetchall()
        self.assertEqual(len(contacts), 4)
        self.assertIn(("Instagram", "a01", "Alba", "e3", 2), contacts)

    def test_names_and_channel_local_ids_are_not_unique(self):
        first = self.batch[0]
        events = [
            first,
            dict(first, sender="other", id="new"),
            dict(first, channel="Email"),
        ]
        self.assertEqual(ingest(self.db, events), 3)
        self.assertEqual(len(self.db.execute(SUMMARY).fetchall()), 3)

    def test_conflict_rolls_back_the_batch(self):
        first, second = self.batch[:2]
        ingest(self.db, [first])
        with self.assertRaises(ValueError):
            ingest(self.db, [second, dict(first, es="unexpected edit")])
        self.assertEqual(
            self.db.execute("SELECT event_id FROM messages").fetchall(), [("e1",)]
        )
