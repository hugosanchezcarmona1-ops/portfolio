"""Idempotent receipt of fictional messages with SQLite. No outbound integrations."""

import json
import sqlite3
from contextlib import closing
from pathlib import Path

FIXTURE = Path(__file__).parent / "docs" / "data" / "events.json"
SCHEMA = """
CREATE TABLE IF NOT EXISTS messages (
    seq INTEGER PRIMARY KEY,
    channel TEXT NOT NULL,
    event_id TEXT NOT NULL,
    sender TEXT NOT NULL,
    name TEXT NOT NULL,
    es TEXT NOT NULL,
    en TEXT NOT NULL,
    UNIQUE (channel, event_id)
);
"""
SUMMARY = """
WITH ranked AS (
 SELECT channel, sender, name, event_id,
        COUNT(*) OVER (PARTITION BY channel,sender) AS messages,
        ROW_NUMBER() OVER (PARTITION BY channel,sender ORDER BY seq DESC) AS position
 FROM messages
)
SELECT channel, sender, name, event_id, messages
FROM ranked WHERE position=1 ORDER BY channel, sender
"""


def ingest(db: sqlite3.Connection, events: list[dict]) -> int:
    """Commit this batch atomically. Reject conflicting reuses of an event ID."""
    added = 0
    with db:
        for event in events:
            key = (event["channel"], event["id"])
            payload = (event["sender"], event["name"], event["es"], event["en"])
            cursor = db.execute(
                """INSERT INTO messages(channel,event_id,sender,name,es,en)
                   VALUES (?,?,?,?,?,?) ON CONFLICT(channel,event_id) DO NOTHING""",
                key + payload,
            )
            if cursor.rowcount:
                added += 1
            else:
                stored = db.execute(
                    "SELECT sender,name,es,en FROM messages WHERE channel=? AND event_id=?",
                    key,
                ).fetchone()
                if tuple(stored) != payload:
                    raise ValueError("Conflicting event ID")
    return added


if __name__ == "__main__":
    events = json.loads(FIXTURE.read_text(encoding="utf-8"))
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute(SCHEMA)
        print("Inserted on first pass:", ingest(db, events))
        print("Inserted on replay:", ingest(db, events))
        print("Channel | Sender | Display name | Latest event | Unique messages")
        for contact in db.execute(SUMMARY):
            print(*contact, sep=" | ")
