import sqlite3

from portal_case import PortalCase
from database import db


class TransactionIntegrityTest(PortalCase):
    def test_failed_operation_rolls_back_previous_statements(self):
        with self.assertRaises(sqlite3.IntegrityError):
            with db() as conn:
                conn.execute(
                    "INSERT INTO users(name,email) VALUES('First','same@example.com')"
                )
                conn.execute(
                    "INSERT INTO users(name,email) VALUES('Second','same@example.com')"
                )
        with db() as conn:
            self.assertEqual(
                conn.execute("SELECT COUNT(*) FROM users").fetchone()[0], 0
            )

    def test_foreign_keys_are_enforced_on_new_connections(self):
        with self.assertRaises(sqlite3.IntegrityError):
            with db() as conn:
                conn.execute("INSERT INTO bookmarks(user,job) VALUES(99,101)")
        with db() as conn:
            self.assertEqual(
                conn.execute("SELECT COUNT(*) FROM bookmarks").fetchone()[0], 0
            )
