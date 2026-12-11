import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import database


class DatabasePathTest(unittest.TestCase):
    def test_explicit_path_used_for_all_connections(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "alternate.db"
            with patch.dict(os.environ, {"CAREERCONNECT_DB_PATH": str(path)}):
                database.init_db()
                with database.db() as conn:
                    self.assertEqual(
                        conn.execute("SELECT COUNT(*) FROM jobs").fetchone()[0], 0
                    )
            self.assertTrue(path.exists())
