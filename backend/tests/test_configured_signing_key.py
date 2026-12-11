import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import auth


class SigningKeyTest(unittest.TestCase):
    def test_configured_key_skips_file_and_local_key_persists(self):
        with (
            tempfile.TemporaryDirectory() as name,
            patch.object(auth, "BASE", Path(name)),
        ):
            with patch.dict(os.environ, {"JWT_SECRET": "fixture-key"}):
                self.assertEqual(auth.signing_key(), "fixture-key")
                self.assertFalse((Path(name) / ".secret").exists())
            with patch.dict(os.environ, {"JWT_SECRET": ""}):
                key = auth.signing_key()
                self.assertEqual(auth.signing_key(), key)
                self.assertGreaterEqual(len(key), 32)
